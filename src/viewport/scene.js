/**
 * Mobile-first Three.js sculpting viewport for GNM Body v4.
 * Supports procedural MatCap shading, true quad-edge wireframe overlay,
 * silhouette inspection mode, smooth framing transitions, and 1-finger touch orbit.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createSculptMatcaps } from './matcaps.js';

export class SculptViewport {
  constructor(canvas, solver) {
    this.canvas = canvas;
    this.solver = solver;
    this.shadingMode = 'clay'; // 'clay' | 'gray' | 'chalk' | 'silhouette'
    this.showWireframe = false;
    this.currentFrame = 'full';
    this.currentAngle = 'front';
    this._camAnim = null;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(32, 1, 0.05, 30);
    this.camera.position.set(0.0, 0.95, 3.65);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.rotateSpeed = 0.78;
    this.controls.zoomSpeed = 0.9;
    this.controls.panSpeed = 0.7;
    this.controls.minDistance = 0.32;
    this.controls.maxDistance = 7.5;
    this.controls.maxPolarAngle = Math.PI * 0.92;
    this.controls.target.set(0, 0.88, 0.02);
    this.controls.addEventListener('start', () => {
      this._camAnim = null;
    });

    // Procedural studio matcaps
    this.matcaps = createSculptMatcaps();
    this.materials = {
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

    // Main character mesh geometry (shares solver vOut / vNorm buffers directly!)
    this.geometry = new THREE.BufferGeometry();
    this.posAttr = new THREE.BufferAttribute(solver.vOut, 3);
    this.posAttr.setUsage(THREE.DynamicDrawUsage);
    this.normAttr = new THREE.BufferAttribute(solver.vNorm, 3);
    this.normAttr.setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute('position', this.posAttr);
    this.geometry.setAttribute('normal', this.normAttr);
    this.geometry.setIndex(new THREE.BufferAttribute(solver.triangles, 1));

    this.mesh = new THREE.Mesh(this.geometry, this.materials.clay);
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);

    // True quad-edge wireframe overlay (no triangle diagonals!)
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

    // Minimalist sculptural turntable plinth & subtle ground shadow ring
    this.plinthGroup = this._createStudioPlinth();
    this.scene.add(this.plinthGroup);

    // Resize observer handles mobile drawer collapse/expand smoothly
    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(canvas.parentElement || canvas);
    this.resize();

    this._rafId = null;
    this._running = true;
    this._animate = this._animate.bind(this);
    this._animate();
  }

  _createStudioPlinth() {
    const group = new THREE.Group();

    // Radial soft shadow disc on floor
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
      new THREE.PlaneGeometry(1.75, 1.75),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.002;
    group.add(shadowPlane);

    // Subtle hairline turntable ring + cardinal ticks (clean sculptural plinth)
    const ringPts = [];
    const segs = 96;
    const rad = 0.62;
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

    // Small front directional notch on the ring so front/back orientation is always clear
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

  updateGeometry() {
    this.solver.computeNormals();
    this.posAttr.needsUpdate = true;
    this.normAttr.needsUpdate = true;
  }

  setShadingMode(mode) {
    if (!this.materials[mode]) return;
    this.shadingMode = mode;
    this.mesh.material = this.materials[mode];

    const isSilh = mode === 'silhouette';
    this.plinthGroup.visible = !isSilh;
    this.wireMat.color.setHex(mode === 'clay' ? 0x1a120e : mode === 'chalk' ? 0x26262a : 0x121418);
    this.wireMat.opacity = isSilh ? 0.0 : mode === 'chalk' ? 0.20 : 0.26;
    this.wireLines.visible = this.showWireframe && !isSilh;
  }

  setWireframe(enabled) {
    this.showWireframe = Boolean(enabled);
    this.wireLines.visible = this.showWireframe && this.shadingMode !== 'silhouette';
  }

  /**
   * Smoothly frame a body region ('full' | 'torso' | 'head' | 'hand')
   * at a turnaround angle ('front' | 'threeQuarter' | 'side' | 'back').
   */
  frameCamera(frame = this.currentFrame, angle = this.currentAngle, instant = false) {
    this.currentFrame = frame;
    this.currentAngle = angle;

    const metrics = this.solver.computeMetrics();
    const h = metrics.heightM || 1.71;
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
      dist = 0.62;
      elev = 0.14;
    } else {
      // Full body: leave comfortable vertical margin for top/bottom floating viewport chips
      const aspect = this.camera.aspect || 1;
      const baseDist = aspect < 1.25 ? h * 2.75 : h * 2.35;
      target = new THREE.Vector3(0, h * 0.50, 0.02);
      dist = Math.max(3.85, baseDist);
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

  _animate() {
    if (!this._running) return;
    this._rafId = requestAnimationFrame(this._animate);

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
    this.controls.dispose();
    this.renderer.dispose();
  }
}
