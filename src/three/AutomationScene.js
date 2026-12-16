import * as THREE from 'three';

const MODE_PALETTES = {
  'ai-bot': {
    primary: new THREE.Color('#8b5cf6'),
    secondary: new THREE.Color('#06b6d4'),
    accent: new THREE.Color('#a855f7'),
    pulseSpeed: 0.46,
    activeGroup: 0,
  },
  marketing: {
    primary: new THREE.Color('#3b82f6'),
    secondary: new THREE.Color('#8b5cf6'),
    accent: new THREE.Color('#38bdf8'),
    pulseSpeed: 0.56,
    activeGroup: 1,
  },
  'custom-app': {
    primary: new THREE.Color('#2563eb'),
    secondary: new THREE.Color('#a855f7'),
    accent: new THREE.Color('#22d3ee'),
    pulseSpeed: 0.4,
    activeGroup: 2,
  },
};

export class AutomationScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.isDisposed = false;
    this.isVisible = true;
    this.rafId = null;
    this.clock = new THREE.Clock();
    this.mode = 'ai-bot';
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.drag = {
      active: false,
      lastX: 0,
      lastY: 0,
      velX: 0,
      velY: 0,
      rotX: 0.22,
      rotY: 0.4,
    };

    if (!this.canvas) return;

    try {
      this.initRenderer();
      this.initScene();
      this.bindEvents();
      this.resize();
      this.start();
    } catch (err) {
      console.warn('[Codisarte] WebGL no disponible en AutomationScene:', err);
    }
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
    this.camera.position.set(0, 0.35, 7.2);

    const ambient = new THREE.AmbientLight(0x8fa8ff, 0.85);
    this.scene.add(ambient);

    this.keyLight = new THREE.PointLight(0x8b5cf6, 4.2, 20);
    this.keyLight.position.set(3.5, 3.0, 4.5);
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.PointLight(0x06b6d4, 3.2, 18);
    this.fillLight.position.set(-3.8, -2.5, 3.2);
    this.scene.add(this.fillLight);

    this.graphGroup = new THREE.Group();
    this.scene.add(this.graphGroup);

    this.createCentralHub();
    this.createSatelliteNodes();
    this.createPipelinesAndPulses();
  }

  createCentralHub() {
    // Inner glowing octahedron core
    const hubGeo = new THREE.OctahedronGeometry(0.82, 1);
    this.hubMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x8b5cf6,
      emissiveIntensity: 0.9,
      roughness: 0.22,
      metalness: 0.65,
    });
    this.hubMesh = new THREE.Mesh(hubGeo, this.hubMat);
    this.graphGroup.add(this.hubMesh);

    // Outer geometric cage
    const cageGeo = new THREE.OctahedronGeometry(1.18, 0);
    this.cageMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    this.cageMesh = new THREE.Mesh(cageGeo, this.cageMat);
    this.graphGroup.add(this.cageMesh);

    // Equatorial halo ring
    const ringGeo = new THREE.TorusGeometry(1.48, 0.02, 14, 96);
    this.hubRingMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.65,
    });
    this.hubRing = new THREE.Mesh(ringGeo, this.hubRingMat);
    this.hubRing.rotation.x = Math.PI * 0.44;
    this.graphGroup.add(this.hubRing);
  }

  createSatelliteNodes() {
    this.satellites = [];
    // 6 nodes distributed around the 3D sphere (representing WhatsApp, CRM, Web, IA, DB, Analytics)
    const positions = [
      new THREE.Vector3(2.45, 1.05, 0.55),
      new THREE.Vector3(2.2, -1.15, -0.75),
      new THREE.Vector3(-2.35, 1.1, -0.55),
      new THREE.Vector3(-2.25, -1.1, 0.8),
      new THREE.Vector3(0.15, 2.25, -1.15),
      new THREE.Vector3(-0.2, -2.2, 1.15),
    ];

    const geometries = [
      new THREE.IcosahedronGeometry(0.28, 1),
      new THREE.BoxGeometry(0.4, 0.4, 0.4),
      new THREE.OctahedronGeometry(0.3, 0),
      new THREE.DodecahedronGeometry(0.27, 0),
      new THREE.IcosahedronGeometry(0.28, 0),
      new THREE.BoxGeometry(0.38, 0.38, 0.38),
    ];

    positions.forEach((pos, idx) => {
      const nodeGroup = new THREE.Group();
      nodeGroup.position.copy(pos);

      const mat = new THREE.MeshStandardMaterial({
        color: 0x60a5fa,
        emissive: idx % 2 === 0 ? 0x3b82f6 : 0x8b5cf6,
        emissiveIntensity: 0.85,
        roughness: 0.25,
        metalness: 0.6,
      });

      const mesh = new THREE.Mesh(geometries[idx], mat);
      nodeGroup.add(mesh);

      const haloGeo = new THREE.TorusGeometry(0.42, 0.012, 10, 48);
      const haloMat = new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? 0x06b6d4 : 0xa855f7,
        transparent: true,
        opacity: 0.45,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = Math.PI * 0.35 * (idx + 1);
      nodeGroup.add(halo);

      this.graphGroup.add(nodeGroup);
      this.satellites.push({
        group: nodeGroup,
        mesh,
        halo,
        mat,
        haloMat,
        basePos: pos.clone(),
        groupIndex: idx % 3,
        phase: idx * 1.1,
      });
    });
  }

  createPipelinesAndPulses() {
    this.pipelines = [];
    this.pulses = [];
    const origin = new THREE.Vector3(0, 0, 0);

    // Hub-to-satellite curved pipelines
    this.satellites.forEach((sat, idx) => {
      const mid = sat.basePos.clone().multiplyScalar(0.5);
      mid.y += idx % 2 === 0 ? 0.55 : -0.55;
      mid.z += idx % 2 === 0 ? -0.4 : 0.4;

      const curve = new THREE.CatmullRomCurve3([origin, mid, sat.basePos]);
      const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.018, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: 0x6366f1,
        transparent: true,
        opacity: 0.38,
      });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      this.graphGroup.add(tube);
      this.pipelines.push({ curve, tubeMat, groupIndex: sat.groupIndex });

      // 3 animated pulses per pipeline
      for (let p = 0; p < 3; p++) {
        const pulseGeo = new THREE.SphereGeometry(0.058, 12, 12);
        const pulseMat = new THREE.MeshBasicMaterial({
          color: p % 2 === 0 ? 0x22d3ee : 0xc084fc,
          transparent: true,
          opacity: 0.95,
        });
        const pulse = new THREE.Mesh(pulseGeo, pulseMat);
        this.graphGroup.add(pulse);
        this.pulses.push({
          mesh: pulse,
          mat: pulseMat,
          curve,
          offset: p / 3 + idx * 0.13,
          reverse: idx % 2 === 1 && p === 1,
          groupIndex: sat.groupIndex,
        });
      }
    });

    // Cross-link outer pipelines between neighboring satellites
    const pairs = [
      [0, 4],
      [4, 2],
      [1, 5],
      [5, 3],
      [0, 1],
      [2, 3],
    ];

    pairs.forEach(([aIdx, bIdx], i) => {
      const pA = this.satellites[aIdx].basePos;
      const pB = this.satellites[bIdx].basePos;
      const mid = pA.clone().add(pB).multiplyScalar(0.56);
      const curve = new THREE.CatmullRomCurve3([pA, mid, pB]);
      const tubeGeo = new THREE.TubeGeometry(curve, 28, 0.012, 6, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: 0x3b82f6,
        transparent: true,
        opacity: 0.22,
      });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      this.graphGroup.add(tube);
      this.pipelines.push({ curve, tubeMat, groupIndex: i % 3 });

      const pulseGeo = new THREE.SphereGeometry(0.045, 10, 10);
      const pulseMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const pulse = new THREE.Mesh(pulseGeo, pulseMat);
      this.graphGroup.add(pulse);
      this.pulses.push({
        mesh: pulse,
        mat: pulseMat,
        curve,
        offset: i * 0.21,
        reverse: i % 2 === 0,
        groupIndex: i % 3,
      });
    });
  }

  setMode(mode) {
    if (!MODE_PALETTES[mode]) return;
    this.mode = mode;
    const palette = MODE_PALETTES[mode];

    if (this.hubMat) {
      this.hubMat.color.copy(palette.primary);
      this.hubMat.emissive.copy(palette.accent);
    }
    if (this.cageMat) this.cageMat.color.copy(palette.secondary);
    if (this.hubRingMat) this.hubRingMat.color.copy(palette.accent);
    if (this.keyLight) this.keyLight.color.copy(palette.primary);
    if (this.fillLight) this.fillLight.color.copy(palette.secondary);

    this.satellites.forEach((sat) => {
      const isHighlighted = sat.groupIndex === palette.activeGroup;
      sat.mat.emissive.copy(isHighlighted ? palette.secondary : palette.primary);
      sat.mat.emissiveIntensity = isHighlighted ? 1.45 : 0.65;
      sat.haloMat.color.copy(isHighlighted ? palette.secondary : palette.accent);
      sat.haloMat.opacity = isHighlighted ? 0.85 : 0.35;
    });

    this.pipelines.forEach((pipe) => {
      const isHighlighted = pipe.groupIndex === palette.activeGroup;
      pipe.tubeMat.color.copy(isHighlighted ? palette.secondary : palette.primary);
      pipe.tubeMat.opacity = isHighlighted ? 0.62 : 0.22;
    });
  }

  bindEvents() {
    this._onPointerDown = (e) => {
      this.drag.active = true;
      this.drag.lastX = e.clientX;
      this.drag.lastY = e.clientY;
      this.canvas.style.cursor = 'grabbing';
    };

    this._onPointerMove = (e) => {
      if (!this.drag.active) return;
      const dx = e.clientX - this.drag.lastX;
      const dy = e.clientY - this.drag.lastY;
      this.drag.lastX = e.clientX;
      this.drag.lastY = e.clientY;
      this.drag.velY = dx * 0.008;
      this.drag.velX = dy * 0.008;
      this.drag.rotY += this.drag.velY;
      this.drag.rotX = THREE.MathUtils.clamp(this.drag.rotX + this.drag.velX, -1.1, 1.1);
    };

    this._onPointerUp = () => {
      this.drag.active = false;
      this.canvas.style.cursor = 'grab';
    };

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('pointerup', this._onPointerUp, { passive: true });

    this._resizeObserver = new ResizeObserver(() => {
      if (this._resizeRaf) cancelAnimationFrame(this._resizeRaf);
      this._resizeRaf = requestAnimationFrame(() => this.resize());
    });
    if (this.canvas.parentElement) {
      this._resizeObserver.observe(this.canvas.parentElement);
    }

    this._intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        this.isVisible = Boolean(entry && entry.isIntersecting);
        if (this.isVisible) {
          this.clock.getDelta();
          this.start();
        } else {
          this.stop();
        }
      },
      { threshold: 0.05 }
    );
    this._intersectionObserver.observe(this.canvas);
  }

  resize() {
    if (!this.renderer || !this.camera || !this.canvas.parentElement) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const width = Math.max(rect.width, 280);
    const height = Math.max(rect.height, 280);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);
  }

  start() {
    if (this.rafId || this.isDisposed || !this.isVisible) return;
    if (this.reducedMotion) {
      this.renderFrame(0.016);
      return;
    }
    const tick = () => {
      if (this.isDisposed || !this.isVisible) return;
      this.rafId = requestAnimationFrame(tick);
      const dt = Math.min(this.clock.getDelta(), 0.05);
      this.renderFrame(dt);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  renderFrame(dt) {
    if (!this.renderer || !this.scene || !this.camera) return;

    const elapsed = this.clock.elapsedTime;
    const palette = MODE_PALETTES[this.mode] || MODE_PALETTES['ai-bot'];

    if (!this.drag.active) {
      this.drag.rotY += dt * 0.24 + this.drag.velY;
      this.drag.rotX = THREE.MathUtils.clamp(this.drag.rotX + this.drag.velX, -1.1, 1.1);
      this.drag.velX *= 0.92;
      this.drag.velY *= 0.92;
    }

    this.graphGroup.rotation.y = this.drag.rotY;
    this.graphGroup.rotation.x = this.drag.rotX;

    this.hubMesh.rotation.y += dt * 0.55;
    this.hubMesh.rotation.x += dt * 0.3;
    this.cageMesh.rotation.y -= dt * 0.35;
    this.hubRing.rotation.z += dt * 0.42;

    this.satellites.forEach((sat) => {
      sat.mesh.rotation.y += dt * 0.7;
      sat.mesh.rotation.x += dt * 0.4;
      sat.halo.rotation.z -= dt * 0.8;
      const bob = Math.sin(elapsed * 1.6 + sat.phase) * 0.07;
      sat.group.position.y = sat.basePos.y + bob;
    });

    const tmpVec = new THREE.Vector3();
    for (const p of this.pulses) {
      const speed = p.groupIndex === palette.activeGroup ? palette.pulseSpeed * 1.32 : palette.pulseSpeed;
      let t = (elapsed * speed + p.offset) % 1;
      if (p.reverse) t = 1 - t;
      p.curve.getPointAt(t, tmpVec);
      p.mesh.position.copy(tmpVec);
      const scale = p.groupIndex === palette.activeGroup ? 1.25 : 0.85;
      p.mesh.scale.setScalar(scale);
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.isDisposed = true;
    this.stop();
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    if (this._resizeObserver) this._resizeObserver.disconnect();
    if (this._intersectionObserver) this._intersectionObserver.disconnect();

    if (this.scene) {
      this.scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    }
    if (this.renderer) this.renderer.dispose();
  }
}
