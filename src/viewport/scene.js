/**
 * Mobile-first Three.js sculpting viewport for Diva GNM Base Mesh.
 * Supports procedural MatCap shading, true quad-edge wireframe overlay,
 * silhouette inspection, live Mocap animation hook, and Nomad-style touch 3D
 * sculpting (1 finger on mesh sculpts, 1 finger on background or 2 fingers orbits/zooms).
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createSculptMatcaps } from './matcaps.js';

export class SculptViewport {
  constructor(canvas, solver) {
    this.canvas = canvas;
    this.solver = solver;
    this.shadingMode = 'clay';
    this.showWireframe = false;
    this.currentFrame = 'full';
    this.currentAngle = 'front';
    this._camAnim = null;
    this._frameCallback = null;

    // Sculpting state
    this.sculptEnabled = false;
    this.sculptConfig = {
      brush: 'grab', // 'grab' | 'inflate' | 'clay' | 'smooth'
      radius: 0.09,
      strength: 0.65,
      invert: false,
      mirrorX: true,
      protectEyesMouth: true,
    };
    this.onStrokeStart = null;
    this.onMeshSculpted = null;
    this.onStrokeEnd = null;

    this._raycaster = new THREE.Raycaster();
    this._ndc = new THREE.Vector2();
    this._activePointers = new Set();
    this._sculptPointerId = null;
    this._isSculpting = false;
    this._strokeModified = false;
    this._grabData = null;
    this._grabPlane = new THREE.Plane();
    this._lastGrabWorld = new THREE.Vector3();
    this._lastStampPos = new THREE.Vector3();
    this._tmpVecA = new THREE.Vector3();
    this._tmpVecB = new THREE.Vector3();
    this._tmpQuat = new THREE.Quaternion();
    this._zAxis = new THREE.Vector3(0, 0, 1);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(32, 1, 0.05, 40);
    this.camera.position.set(0.0, 0.95, 4.1);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.rotateSpeed = 0.78;
    this.controls.zoomSpeed = 0.9;
    this.controls.panSpeed = 0.7;
    this.controls.minDistance = 0.25;
    this.controls.maxDistance = 10.5;
    this.controls.maxPolarAngle = Math.PI * 0.92;
    this.controls.target.set(0, 0.88, 0.02);
    this.controls.addEventListener('start', () => {
      this._camAnim = null;
    });

    // Procedural studio matcaps + Painted Anatomy (vertex colors over chalk matcap)
    this.matcaps = createSculptMatcaps();
    this.materials = {
      anatomy: new THREE.MeshMatcapMaterial({
        matcap: this.matcaps.chalk,
        vertexColors: true,
        side: THREE.FrontSide,
      }),
      clay: new THREE.MeshMatcapMaterial({
        matcap: this.matcaps.clay,
        side: THREE.FrontSide,
      }),
      gray: new THREE.MeshMatcapMaterial({
        matcap: this.matcaps.gray,
        side: THREE.FrontSide,
      }),
      chalk: new THREE.MeshMatcapMaterial({
        matcap: this.matcaps.chalk,
        side: THREE.FrontSide,
      }),
      silhouette: new THREE.MeshBasicMaterial({
        color: 0x0b0c0e,
        side: THREE.FrontSide,
      }),
    };

    // Sculptural Painted Anatomy vertex colors indexed by 8-part anatomy ID
    // 0=skin, 1=sclera, 2=iris, 3=pupil, 4=cornea, 5=teeth, 6=gums, 7=tongue
    const PART_RGB = [
      [0.87, 0.67, 0.58], // 0 skin: warm studio sculptural clay-peach
      [0.97, 0.96, 0.95], // 1 sclera: clean eye white
      [0.30, 0.48, 0.42], // 2 iris: sculptural deep sage-hazel
      [0.03, 0.03, 0.04], // 3 pupil: jet black
      [0.92, 0.96, 1.00], // 4 cornea (rendered on corneaMesh in anatomy mode)
      [0.96, 0.94, 0.88], // 5 teeth: warm ivory
      [0.76, 0.38, 0.42], // 6 gums: soft anatomical rose
      [0.88, 0.33, 0.39], // 7 tongue: vivid coral-pink
    ];
    const vertColors = new Float32Array(solver.numVertices * 3);
    const vp = solver.vertPart;
    for (let i = 0; i < solver.numVertices; i++) {
      const rgb = PART_RGB[vp[i]] || PART_RGB[0];
      vertColors[i * 3] = rgb[0];
      vertColors[i * 3 + 1] = rgb[1];
      vertColors[i * 3 + 2] = rgb[2];
    }

    // Main character mesh geometry (shares solver vOut / vNorm buffers directly)
    this.geometry = new THREE.BufferGeometry();
    this.posAttr = new THREE.BufferAttribute(solver.vOut, 3);
    this.posAttr.setUsage(THREE.DynamicDrawUsage);
    this.normAttr = new THREE.BufferAttribute(solver.vNorm, 3);
    this.normAttr.setUsage(THREE.DynamicDrawUsage);
    this.colorAttr = new THREE.BufferAttribute(vertColors, 3);
    this.geometry.setAttribute('position', this.posAttr);
    this.geometry.setAttribute('normal', this.normAttr);
    this.geometry.setAttribute('color', this.colorAttr);

    this.fullIndexAttr = new THREE.BufferAttribute(solver.triangles, 1);
    this.nonCorneaIndexAttr = new THREE.BufferAttribute(solver.nonCorneaTriangles, 1);
    this.geometry.setIndex(this.nonCorneaIndexAttr);
    // Generous static bounding sphere so raycasting works on 3m hyper-unreal giants without recomputing every stamp
    this.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.2, 0), 6.0);

    this.shadingMode = 'anatomy';
    this.mesh = new THREE.Mesh(this.geometry, this.materials.anatomy);
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);

    // Crisp glass-catchlight cornea overlay (black-base specular matcap keeps pupils jet-black)
    this.corneaGeo = new THREE.BufferGeometry();
    this.corneaGeo.setAttribute('position', this.posAttr);
    this.corneaGeo.setAttribute('normal', this.normAttr);
    this.corneaGeo.setIndex(new THREE.BufferAttribute(solver.corneaTriangles, 1));
    this.corneaMat = new THREE.MeshMatcapMaterial({
      matcap: this.matcaps.cornea,
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
    });
    this.corneaMesh = new THREE.Mesh(this.corneaGeo, this.corneaMat);
    this.corneaMesh.frustumCulled = false;
    this.corneaMesh.renderOrder = 1;
    this.corneaMesh.visible = true;
    this.scene.add(this.corneaMesh);

    // True quad-edge wireframe overlay
    this.wireGeo = new THREE.BufferGeometry();
    this.wireGeo.setAttribute('position', this.posAttr);
    this.wireGeo.setIndex(new THREE.BufferAttribute(solver.quadEdgeIndices, 1));
    this.wireMat = new THREE.LineBasicMaterial({
      color: 0x1a1512,
      transparent: true,
      opacity: 0.24,
      depthTest: true,
    });
    this.wireLines = new THREE.LineSegments(this.wireGeo, this.wireMat);
    this.wireLines.visible = false;
    this.wireLines.frustumCulled = false;
    this.wireLines.renderOrder = 2;
    this.scene.add(this.wireLines);

    // 3D Sculpt Brush Rings (Primary + X-Mirror Ghost)
    this.brushRing = this._createBrushRing(0xf0884e, 0.92);
    this.mirrorRing = this._createBrushRing(0xffffff, 0.42);
    this.scene.add(this.brushRing);
    this.scene.add(this.mirrorRing);

    // Studio turntable plinth
    this.plinthGroup = this._createStudioPlinth();
    this.scene.add(this.plinthGroup);

    // Bind sculpting pointer events in capture phase so we intercept mesh hits before OrbitControls
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onPointerLeave = this._onPointerLeave.bind(this);

    canvas.addEventListener('pointerdown', this._onPointerDown, { capture: true });
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
    canvas.addEventListener('pointerleave', this._onPointerLeave);

    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(canvas.parentElement || canvas);
    this.resize();

    this._rafId = null;
    this._running = true;
    this._animate = this._animate.bind(this);
    this._animate();
  }

  _createBrushRing(colorHex, opacity) {
    const pts = [];
    const segs = 48;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a), Math.sin(a), 0));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity,
      depthTest: false,
    });
    const line = new THREE.Line(geo, mat);
    line.visible = false;
    line.renderOrder = 10;
    return line;
  }

  _createStudioPlinth() {
    const group = new THREE.Group();

    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const ctx = shadowCanvas.getContext('2d');
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    grad.addColorStop(0.0, 'rgba(0, 0, 0, 0.42)');
    grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.16)');
    grad.addColorStop(0.75, 'rgba(0, 0, 0, 0.04)');
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.85, 1.85),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.002;
    group.add(shadowPlane);

    const ringPts = [];
    const segs = 96;
    const rad = 0.65;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.cos(a) * rad, 0.001, Math.sin(a) * rad));
    }
    const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
    this.ringMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.12,
    });
    group.add(new THREE.Line(ringGeo, this.ringMat));

    const notchPts = [
      new THREE.Vector3(-0.04, 0.001, rad),
      new THREE.Vector3(0.0, 0.001, rad + 0.055),
      new THREE.Vector3(0.04, 0.001, rad),
    ];
    const notchGeo = new THREE.BufferGeometry().setFromPoints(notchPts);
    this.notchMat = new THREE.LineBasicMaterial({
      color: 0xe08250,
      transparent: true,
      opacity: 0.55,
    });
    group.add(new THREE.Line(notchGeo, this.notchMat));

    return group;
  }

  setFrameCallback(cb) {
    this._frameCallback = cb;
  }

  setSculptEnabled(enabled) {
    this.sculptEnabled = Boolean(enabled);
    if (!this.sculptEnabled) {
      this._finishSculptStroke();
      this._hideBrushRings();
    }
  }

  setSculptConfig(partial) {
    Object.assign(this.sculptConfig, partial);
    if (this.brushRing.visible) {
      const r = this.sculptConfig.radius;
      this.brushRing.scale.set(r, r, r);
      this.mirrorRing.scale.set(r, r, r);
      this.mirrorRing.visible = this.sculptConfig.mirrorX;
    }
  }

  _hideBrushRings() {
    this.brushRing.visible = false;
    this.mirrorRing.visible = false;
  }

  _positionBrushRings(hitPoint, hitNormal) {
    const r = this.sculptConfig.radius;
    const n = this._tmpVecA.copy(hitNormal).normalize();
    this.brushRing.position.copy(hitPoint).addScaledVector(n, 0.003);
    this._tmpQuat.setFromUnitVectors(this._zAxis, n);
    this.brushRing.quaternion.copy(this._tmpQuat);
    this.brushRing.scale.set(r, r, r);
    this.brushRing.visible = true;

    if (this.sculptConfig.mirrorX) {
      const mn = this._tmpVecB.set(-n.x, n.y, n.z).normalize();
      this.mirrorRing.position.set(-hitPoint.x, hitPoint.y, hitPoint.z).addScaledVector(mn, 0.003);
      this._tmpQuat.setFromUnitVectors(this._zAxis, mn);
      this.mirrorRing.quaternion.copy(this._tmpQuat);
      this.mirrorRing.scale.set(r, r, r);
      this.mirrorRing.visible = true;
    } else {
      this.mirrorRing.visible = false;
    }
  }

  _raycastMesh(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    this._ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this._ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this._raycaster.setFromCamera(this._ndc, this.camera);
    const hits = this._raycaster.intersectObject(this.mesh, false);
    if (!hits || hits.length === 0) return null;
    const hit = hits[0];
    const normal = hit.face ? hit.face.normal.clone().normalize() : new THREE.Vector3(0, 0, 1);
    return { point: hit.point, normal };
  }

  _onPointerDown(e) {
    this._activePointers.add(e.pointerId);

    // 2+ fingers -> always yield to OrbitControls for smooth pinch-zoom / pan
    if (this._activePointers.size > 1) {
      if (this._isSculpting) {
        this._finishSculptStroke();
      }
      this.controls.enabled = true;
      return;
    }

    if (!this.sculptEnabled) return;
    if (e.pointerType === 'mouse' && (e.button !== 0 || e.altKey)) return;

    const hit = this._raycastMesh(e.clientX, e.clientY);
    if (!hit) {
      // Touching empty background orbits cleanly (Nomad Sculpt style)
      this.controls.enabled = true;
      return;
    }

    // Intercept before OrbitControls receives pointerdown
    e.stopImmediatePropagation();
    e.preventDefault();
    this.controls.enabled = false;
    this._camAnim = null;

    this._isSculpting = true;
    this._sculptPointerId = e.pointerId;
    this._strokeModified = false;

    if (this.onStrokeStart) this.onStrokeStart();

    const cfg = this.sculptConfig;
    this._positionBrushRings(hit.point, hit.normal);

    if (cfg.brush === 'grab') {
      const camDir = new THREE.Vector3();
      this.camera.getWorldDirection(camDir);
      this._grabPlane.setFromNormalAndCoplanarPoint(camDir.negate(), hit.point);
      this._lastGrabWorld.copy(hit.point);
      this._grabData = this.solver.beginGrabStroke(
        [hit.point.x, hit.point.y, hit.point.z],
        cfg.radius,
        cfg.mirrorX,
        cfg.protectEyesMouth
      );
    } else {
      this._lastStampPos.copy(hit.point);
      const changed = this.solver.applyBrushStamp({
        brush: cfg.brush,
        hitPoint: [hit.point.x, hit.point.y, hit.point.z],
        hitNormal: [hit.normal.x, hit.normal.y, hit.normal.z],
        radius: cfg.radius,
        strength: cfg.strength,
        invert: cfg.invert,
        mirrorX: cfg.mirrorX,
        protectEyesMouth: cfg.protectEyesMouth,
      });
      if (changed) {
        this._strokeModified = true;
        if (this.onMeshSculpted) this.onMeshSculpted();
      }
    }
  }

  _onPointerMove(e) {
    if (!this.sculptEnabled) return;

    if (!this._isSculpting) {
      // Desktop hover preview ring
      if (e.pointerType === 'mouse' && e.target === this.canvas) {
        const hit = this._raycastMesh(e.clientX, e.clientY);
        if (hit) {
          this._positionBrushRings(hit.point, hit.normal);
        } else {
          this._hideBrushRings();
        }
      }
      return;
    }

    if (e.pointerId !== this._sculptPointerId) return;

    const cfg = this.sculptConfig;

    if (cfg.brush === 'grab') {
      const rect = this.canvas.getBoundingClientRect();
      this._ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this._ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this._raycaster.setFromCamera(this._ndc, this.camera);
      const nextWorld = new THREE.Vector3();
      if (this._raycaster.ray.intersectPlane(this._grabPlane, nextWorld)) {
        const dx = nextWorld.x - this._lastGrabWorld.x;
        const dy = nextWorld.y - this._lastGrabWorld.y;
        const dz = nextWorld.z - this._lastGrabWorld.z;
        if (dx * dx + dy * dy + dz * dz > 1e-10) {
          this._lastGrabWorld.copy(nextWorld);
          const changed = this.solver.applyGrabDelta(
            this._grabData,
            [dx, dy, dz],
            cfg.strength
          );
          if (changed) {
            this._strokeModified = true;
            this.brushRing.position.copy(nextWorld);
            if (cfg.mirrorX) {
              this.mirrorRing.position.set(-nextWorld.x, nextWorld.y, nextWorld.z);
            }
            if (this.onMeshSculpted) this.onMeshSculpted();
          }
        }
      }
      return;
    }

    // Surface brush (inflate / clay / smooth) with spacing interpolation
    const hit = this._raycastMesh(e.clientX, e.clientY);
    if (!hit) return;

    this._positionBrushRings(hit.point, hit.normal);
    const dist = hit.point.distanceTo(this._lastStampPos);
    const spacing = Math.max(0.008, cfg.radius * 0.24);
    if (dist < spacing * 0.5) return;

    const steps = Math.min(5, Math.max(1, Math.floor(dist / spacing)));
    let anyChanged = false;
    for (let s = 1; s <= steps; s++) {
      const f = s / steps;
      const px = this._lastStampPos.x + (hit.point.x - this._lastStampPos.x) * f;
      const py = this._lastStampPos.y + (hit.point.y - this._lastStampPos.y) * f;
      const pz = this._lastStampPos.z + (hit.point.z - this._lastStampPos.z) * f;
      const changed = this.solver.applyBrushStamp({
        brush: cfg.brush,
        hitPoint: [px, py, pz],
        hitNormal: [hit.normal.x, hit.normal.y, hit.normal.z],
        radius: cfg.radius,
        strength: cfg.strength,
        invert: cfg.invert,
        mirrorX: cfg.mirrorX,
        protectEyesMouth: cfg.protectEyesMouth,
      });
      if (changed) anyChanged = true;
    }
    this._lastStampPos.copy(hit.point);
    if (anyChanged) {
      this._strokeModified = true;
      if (this.onMeshSculpted) this.onMeshSculpted();
    }
  }

  _onPointerUp(e) {
    this._activePointers.delete(e.pointerId);
    if (this._isSculpting && e.pointerId === this._sculptPointerId) {
      this._finishSculptStroke();
    }
    if (this._activePointers.size === 0) {
      this.controls.enabled = true;
    }
  }

  _onPointerLeave() {
    if (!this._isSculpting) {
      this._hideBrushRings();
    }
  }

  _finishSculptStroke() {
    const modified = this._strokeModified;
    this._isSculpting = false;
    this._sculptPointerId = null;
    this._grabData = null;
    this._strokeModified = false;
    this.controls.enabled = true;
    if (this.onStrokeEnd) this.onStrokeEnd(modified);
  }

  updateGeometry() {
    this.solver.computeNormals();
    this.posAttr.needsUpdate = true;
    this.normAttr.needsUpdate = true;
  }

  setShadingMode(mode) {
    if (!this.materials[mode]) return;
    this.shadingMode = mode;
    this.mesh.material = this.materials[mode];

    const isAnat = mode === 'anatomy';
    const isSilh = mode === 'silhouette';
    this.geometry.setIndex(isAnat ? this.nonCorneaIndexAttr : this.fullIndexAttr);
    this.corneaMesh.visible = isAnat;

    this.plinthGroup.visible = !isSilh;
    this.wireMat.color.setHex(
      mode === 'clay' || isAnat ? 0x1a120e : mode === 'chalk' ? 0x26262a : 0x121418
    );
    this.wireMat.opacity = isSilh ? 0.0 : mode === 'chalk' || isAnat ? 0.20 : 0.26;
    this.wireLines.visible = this.showWireframe && !isSilh;
  }

  setWireframe(enabled) {
    this.showWireframe = Boolean(enabled);
    this.wireLines.visible = this.showWireframe && this.shadingMode !== 'silhouette';
  }

  frameCamera(frame = this.currentFrame, angle = this.currentAngle, instant = false) {
    this.currentFrame = frame;
    this.currentAngle = angle;

    const metrics = this.solver.computeMetrics();
    const h = Math.max(0.75, metrics.heightM || 1.71);
    const headY = metrics.headCenterY || h * 0.91;

    const azimuthMap = {
      front: 0,
      threeQuarter: 0.58,
      side: Math.PI * 0.5,
      back: Math.PI,
    };
    const az = azimuthMap[angle] ?? 0;

    let target, dist, elev;
    if (frame === 'head') {
      target = new THREE.Vector3(0, headY, 0.05);
      dist = 0.78;
      elev = 0.02;
    } else if (frame === 'torso') {
      target = new THREE.Vector3(0, h * 0.67, 0.02);
      dist = 1.65;
      elev = 0.05;
    } else if (frame === 'hand') {
      const lHandIdx = this.solver.jointMap['left_hand'] * 3;
      const hx = this.solver.jBind[lHandIdx] || 0.55;
      const hy = this.solver.jBind[lHandIdx + 1] || 1.0;
      const hz = this.solver.jBind[lHandIdx + 2] || 0.03;
      target = new THREE.Vector3(hx * 1.08, hy - 0.04, hz + 0.02);
      dist = 0.65;
      elev = 0.14;
    } else {
      const aspect = this.camera.aspect || 1;
      const baseDist = aspect < 1.25 ? h * 2.75 : h * 2.35;
      target = new THREE.Vector3(0, h * 0.50, 0.02);
      dist = Math.max(3.1, baseDist);
      elev = 0.05;
    }

    const pos = new THREE.Vector3(
      target.x + Math.sin(az) * dist,
      target.y + elev * dist,
      target.z + Math.cos(az) * dist
    );

    if (instant) {
      this._camAnim = null;
      this.camera.position.copy(pos);
      this.controls.target.copy(target);
      this.controls.update();
      return;
    }

    this._camAnim = {
      startTime: performance.now(),
      duration: 340,
      fromPos: this.camera.position.clone(),
      toPos: pos,
      fromTarget: this.controls.target.clone(),
      toTarget: target,
    };
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = Math.max(1, parent.clientWidth);
    const h = Math.max(1, parent.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  _animate(nowMs) {
    if (!this._running) return;
    this._rafId = requestAnimationFrame(this._animate);

    if (this._frameCallback) {
      this._frameCallback((nowMs || performance.now()) * 0.001);
    }

    if (this._camAnim) {
      const t = Math.min(1, (performance.now() - this._camAnim.startTime) / this._camAnim.duration);
      const ease = 1 - Math.pow(1 - t, 3);
      this.camera.position.lerpVectors(this._camAnim.fromPos, this._camAnim.toPos, ease);
      this.controls.target.lerpVectors(this._camAnim.fromTarget, this._camAnim.toTarget, ease);
      if (t >= 1) this._camAnim = null;
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this._running = false;
    if (this._rafId) cancelAnimationFrame(this._rafId);
    this._ro.disconnect();
    this.canvas.removeEventListener('pointerdown', this._onPointerDown, { capture: true });
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    this.canvas.removeEventListener('pointerleave', this._onPointerLeave);
    this.geometry.dispose();
    this.corneaGeo.dispose();
    this.corneaMat.dispose();
    this.wireGeo.dispose();
    this.wireMat.dispose();
    for (const m of Object.values(this.materials)) m.dispose();
    for (const t of Object.values(this.matcaps)) t.dispose();
    this.controls.dispose();
    this.renderer.dispose();
  }
}
