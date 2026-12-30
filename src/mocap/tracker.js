/**
 * Lazy-loaded MediaPipe Tasks Vision camera tracker (Pose + Face + Hands)
 * designed for mobile HTTPS browsers (iOS Safari & Android Chrome).
 *
 * Loads WASM and official Google MediaPipe .task models on demand only when
 * the user starts live motion capture, keeping sculpt startup instant.
 */

const MEDIAPIPE_WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm';
const POSE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
const FACE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const HAND_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

const MOUTH_ROI_W = 24;
const MOUTH_ROI_H = 16;

/**
 * Pure pixel classifier for inner-mouth tongue detection.
 * Inspects an elliptical interior mask inside the cropped inner-lip ROI
 * (excluding outer lip border & white teeth) to estimate tongue extension
 * and directional centroid { out, left, right, up, down, coverage }.
 */
export function analyzeMouthPixels(rgba, width, height, mirrorCamera = true) {
  let scoreSum = 0;
  let weightX = 0;
  let weightY = 0;
  let innerCount = 0;

  for (let y = 0; y < height; y++) {
    const ny = ((y + 0.5) / height) * 2 - 1;
    for (let x = 0; x < width; x++) {
      const nx = ((x + 0.5) / width) * 2 - 1;
      // Tight elliptical interior excludes outer lip borders & corners
      if (nx * nx + ny * ny > 0.68) continue;
      innerCount++;
      const off = (y * width + x) * 4;
      const r = rgba[off];
      const g = rgba[off + 1];
      const b = rgba[off + 2];
      // Warm pink/red flesh over dark mouth interior, rejecting ivory teeth & dim warm shadow
      const maxGB = g > b ? g : b;
      if (r > 110 && r > g * 1.24 && r > b * 1.18 && r - maxGB > 26) {
        const s = Math.min(1, ((r - maxGB) / 65) * (r / 150));
        scoreSum += s;
        weightX += nx * s;
        weightY += ny * s;
      }
    }
  }

  const coverage = innerCount > 0 ? scoreSum / innerCount : 0;
  const out = Math.max(0, Math.min(1.2, (coverage - 0.15) * 3.1));
  if (out < 0.02 || scoreSum < 1e-4) {
    return { out: 0, left: 0, right: 0, up: 0, down: 0, coverage };
  }

  const cx = weightX / scoreSum; // -1..+1 in camera image X
  const cy = weightY / scoreSum; // -1..+1 in camera image Y (+down)
  // In selfie mirror mode, image right (+cx) corresponds to avatar anatomical right (-X)
  const dirX = mirrorCamera ? -cx : cx;
  const dirScale = Math.min(1, out * 1.5);

  return {
    out,
    left: Math.max(0, Math.min(1.2, dirX * 1.65)) * dirScale,
    right: Math.max(0, Math.min(1.2, -dirX * 1.65)) * dirScale,
    up: Math.max(0, Math.min(1.2, -cy * 1.65)) * dirScale,
    down: Math.max(0, Math.min(1.2, cy * 1.65)) * dirScale,
    coverage,
  };
}

export class MediaPipeMocapTracker {
  constructor() {
    this.vision = null;
    this.fileset = null;
    this.poseLandmarker = null;
    this.faceLandmarker = null;
    this.handLandmarker = null;
    this.videoEl = null;
    this.stream = null;
    this.facingMode = 'user'; // 'user' (selfie) | 'environment' (rear tripod)
    this.lastVideoTime = -1;
    this.lastTimestampMs = 0;
    this._mouthCanvas = null;
    this._mouthCtx = null;
  }

  async _ensureFileset(onStatus) {
    if (!this.vision) {
      if (onStatus) onStatus('Loading MediaPipe Vision runtime...');
      this.vision = await import('@mediapipe/tasks-vision');
    }
    if (!this.fileset) {
      this.fileset = await this.vision.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
    }
  }

  async ensureModels(mode = 'upper', includeHands = false, onStatus = null) {
    await this._ensureFileset(onStatus);
    const { PoseLandmarker, FaceLandmarker, HandLandmarker } = this.vision;

    const createWithFallback = async (Factory, baseOpts, extraOpts) => {
      try {
        return await Factory.createFromOptions(this.fileset, {
          baseOptions: { ...baseOpts, delegate: 'GPU' },
          runningMode: 'VIDEO',
          ...extraOpts,
        });
      } catch {
        return await Factory.createFromOptions(this.fileset, {
          baseOptions: { ...baseOpts, delegate: 'CPU' },
          runningMode: 'VIDEO',
          ...extraOpts,
        });
      }
    };

    if ((mode === 'full' || mode === 'upper') && !this.poseLandmarker) {
      if (onStatus) onStatus('Loading Pose tracker...');
      this.poseLandmarker = await createWithFallback(
        PoseLandmarker,
        { modelAssetPath: POSE_MODEL_URL },
        { numPoses: 1, minPoseDetectionConfidence: 0.45, minTrackingConfidence: 0.45 }
      );
    }

    if (!this.faceLandmarker) {
      if (onStatus) onStatus('Loading Face & ARKit blendshape tracker...');
      this.faceLandmarker = await createWithFallback(
        FaceLandmarker,
        { modelAssetPath: FACE_MODEL_URL },
        {
          numFaces: 1,
          outputFaceBlendshapes: true,
          outputFacialTransformationMatrixes: true,
          minFaceDetectionConfidence: 0.45,
          minTrackingConfidence: 0.45,
        }
      );
    }

    if (includeHands && !this.handLandmarker) {
      if (onStatus) onStatus('Loading Hand finger tracker...');
      this.handLandmarker = await createWithFallback(
        HandLandmarker,
        { modelAssetPath: HAND_MODEL_URL },
        { numHands: 2, minHandDetectionConfidence: 0.45, minTrackingConfidence: 0.45 }
      );
    }
  }

  async startCamera(videoEl, { facingMode = 'user', withAudio = true } = {}) {
    this.stopCamera();
    this.videoEl = videoEl;
    this.facingMode = facingMode;
    this.lastVideoTime = -1;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Camera access requires HTTPS or localhost');
    }

    const constraints = {
      video: {
        facingMode: { ideal: facingMode },
        width: { ideal: 640 },
        height: { ideal: 480 },
        frameRate: { ideal: 30 },
      },
      audio: withAudio
        ? {
            echoCancellation: false,
            noiseSuppression: true,
            autoGainControl: true,
          }
        : false,
    };

    try {
      this.stream = await navigator.mediaDevices.getUserMedia(constraints);
    } catch (err) {
      if (withAudio) {
        // Fallback to video-only if mic permission was denied or unavailable
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: constraints.video,
          audio: false,
        });
      } else {
        throw err;
      }
    }

    videoEl.srcObject = this.stream;
    videoEl.playsInline = true;
    videoEl.muted = true;
    await videoEl.play();
    return this.stream;
  }

  stopCamera() {
    if (this.stream) {
      for (const track of this.stream.getTracks()) track.stop();
      this.stream = null;
    }
    if (this.videoEl) {
      this.videoEl.srcObject = null;
    }
    this.lastVideoTime = -1;
  }

  _detectCameraTongue(video, faceLandmarks, jawOpen, mirrorCamera) {
    if (!faceLandmarks || faceLandmarks.length < 309 || jawOpen < 0.20) return null;
    const upLip = faceLandmarks[13];
    const loLip = faceLandmarks[14];
    const cL = faceLandmarks[78];
    const cR = faceLandmarks[308];
    if (!upLip || !loLip || !cL || !cR) return null;

    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const x0 = Math.max(0, Math.floor(Math.min(cL.x, cR.x) * vw));
    const x1 = Math.min(vw, Math.ceil(Math.max(cL.x, cR.x) * vw));
    const y0 = Math.max(0, Math.floor(Math.min(upLip.y, loLip.y) * vh));
    const y1 = Math.min(vh, Math.ceil(Math.max(upLip.y, loLip.y) * vh));
    const bw = x1 - x0;
    const bh = y1 - y0;
    if (bw < 8 || bh < 5) return null;

    if (!this._mouthCanvas) {
      this._mouthCanvas = document.createElement('canvas');
      this._mouthCanvas.width = MOUTH_ROI_W;
      this._mouthCanvas.height = MOUTH_ROI_H;
      this._mouthCtx = this._mouthCanvas.getContext('2d', { willReadFrequently: true });
    }
    if (!this._mouthCtx) return null;

    try {
      this._mouthCtx.drawImage(video, x0, y0, bw, bh, 0, 0, MOUTH_ROI_W, MOUTH_ROI_H);
      const img = this._mouthCtx.getImageData(0, 0, MOUTH_ROI_W, MOUTH_ROI_H);
      return analyzeMouthPixels(img.data, MOUTH_ROI_W, MOUTH_ROI_H, mirrorCamera);
    } catch {
      return null;
    }
  }

  /**
   * Run active MediaPipe detectors on the latest camera video frame.
   * Returns null if video hasn't advanced a frame yet.
   */
  detectFrame(mode = 'upper', includeHands = false, options = {}) {
    const { detectCameraTongue = true, mirrorCamera = true } = options;
    const video = this.videoEl;
    if (!video || video.readyState < 2 || video.videoWidth === 0) return null;
    if (video.currentTime === this.lastVideoTime) return null;
    this.lastVideoTime = video.currentTime;

    let ts = Math.round(performance.now());
    if (ts <= this.lastTimestampMs) ts = this.lastTimestampMs + 1;
    this.lastTimestampMs = ts;

    let poseWorldLandmarks = null;
    let poseImageLandmarks = null;
    let faceMatrix4 = null;
    let arkitScores = null;
    let handLandmarks = null;
    let cameraTongue = null;

    if ((mode === 'full' || mode === 'upper') && this.poseLandmarker) {
      const pRes = this.poseLandmarker.detectForVideo(video, ts);
      if (pRes.worldLandmarks && pRes.worldLandmarks.length > 0) {
        poseWorldLandmarks = pRes.worldLandmarks[0];
      }
      if (pRes.landmarks && pRes.landmarks.length > 0) {
        poseImageLandmarks = pRes.landmarks[0];
      }
    }

    if (this.faceLandmarker) {
      const fRes = this.faceLandmarker.detectForVideo(video, ts);
      if (fRes.facialTransformationMatrixes && fRes.facialTransformationMatrixes.length > 0) {
        faceMatrix4 = fRes.facialTransformationMatrixes[0].data;
      }
      if (fRes.faceBlendshapes && fRes.faceBlendshapes.length > 0) {
        const cats = fRes.faceBlendshapes[0].categories;
        arkitScores = Object.create(null);
        for (let i = 0; i < cats.length; i++) {
          arkitScores[cats[i].categoryName] = cats[i].score;
        }
      }
      if (detectCameraTongue && fRes.faceLandmarks && fRes.faceLandmarks.length > 0 && arkitScores) {
        cameraTongue = this._detectCameraTongue(
          video,
          fRes.faceLandmarks[0],
          arkitScores.jawOpen || 0,
          mirrorCamera
        );
      }
    }

    if (includeHands && this.handLandmarker) {
      const hRes = this.handLandmarker.detectForVideo(video, ts);
      if (hRes.landmarks && hRes.landmarks.length > 0) {
        handLandmarks = hRes.landmarks.map((lms, idx) => ({
          landmarks: lms,
          handedness: hRes.handednesses?.[idx]?.[0]?.categoryName || 'Right',
        }));
      }
    }

    return {
      poseWorldLandmarks,
      poseImageLandmarks,
      faceMatrix4,
      arkitScores,
      handLandmarks,
      cameraTongue,
    };
  }
}
