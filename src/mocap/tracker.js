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

  /**
   * Run active MediaPipe detectors on the latest camera video frame.
   * Returns null if video hasn't advanced a frame yet.
   */
  detectFrame(mode = 'upper', includeHands = false) {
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
    };
  }
}
