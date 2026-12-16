import * as THREE from 'three';

function createGlowTexture(innerColor, midColor) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.35, midColor);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export class HeroScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.isDisposed = false;
    this.rafId = null;
    this.clock = new THREE.Clock();
    this.pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    this.scrollProgress = 0;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!this.canvas) return;

    try {
      this.initRenderer();
      this.initScene();
      this.bindEvents();
      this.onResize();
      this.start();
    } catch (err) {
      console.warn('[Codisarte] WebGL no disponible en HeroScene:', err);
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
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.set(0, 0, 7.6);

    // Ambient & colored rim lights for geometric lattice & rings
    const ambient = new THREE.AmbientLight(0x6d7cff, 0.7);
    this.scene.add(ambient);

    const blueLight = new THREE.PointLight(0x3b82f6, 3.2, 18);
    blueLight.position.set(4.5, 3.2, 4.5);
    this.scene.add(blueLight);

    const purpleLight = new THREE.PointLight(0xa855f7, 3.4, 18);
    purpleLight.position.set(-4.2, -2.5, 3.8);
    this.scene.add(purpleLight);

    const cyanLight = new THREE.PointLight(0x06b6d4, 2.0, 14);
    cyanLight.position.set(0, 3.6, -2.0);
    this.scene.add(cyanLight);

    // Master sculpture group
    this.coreGroup = new THREE.Group();
    this.scene.add(this.coreGroup);

    this.createQuantumCore();
    this.createWireframeLattice();
    this.createOrbitalRings();
    this.createCodisarteNodes();
    this.createSynapseWeb();
    this.createStarfield();
  }

  createQuantumCore() {
    const geometry = new THREE.IcosahedronGeometry(1.42, 48);

    this.coreUniforms = {
      uTime: { value: 0 },
      uBlue: { value: new THREE.Color('#2563eb') },
      uPurple: { value: new THREE.Color('#8b5cf6') },
      uMagenta: { value: new THREE.Color('#a855f7') },
      uCyan: { value: new THREE.Color('#06b6d4') },
    };

    const material = new THREE.ShaderMaterial({
      uniforms: this.coreUniforms,
      transparent: true,
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        varying float vDisplacement;

        float waveField(vec3 p, float t) {
          float w1 = sin(p.x * 2.4 + t * 1.15) * cos(p.y * 2.1 - t * 0.9) * sin(p.z * 2.3 + t * 0.75);
          float w2 = sin((p.x + p.y) * 3.8 - t * 1.45) * 0.45;
          float w3 = cos((p.y - p.z) * 4.2 + t * 1.1) * 0.25;
          return (w1 + w2 + w3) * 0.14;
        }

        void main() {
          float disp = waveField(position, uTime);
          vDisplacement = disp;
          vec3 displaced = position + normal * disp;
          vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
          vViewPosition = -mvPosition.xyz;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uBlue;
        uniform vec3 uPurple;
        uniform vec3 uMagenta;
        uniform vec3 uCyan;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        varying float vDisplacement;

        void main() {
          vec3 normal = normalize(vNormal);
          vec3 viewDir = normalize(vViewPosition);
          float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.35);

          float blendWave = 0.5 + 0.5 * sin(vDisplacement * 14.0 + uTime * 0.9);
          vec3 base = mix(uBlue, uPurple, smoothstep(-0.14, 0.16, vDisplacement));
          base = mix(base, uMagenta, blendWave * 0.48);

          vec3 rimColor = mix(uPurple, uCyan, fresnel * 0.75);
          vec3 color = mix(base * 0.72, rimColor * 1.42, fresnel);

          // Specular energy streak
          float spec = pow(max(dot(reflect(-normalize(vec3(0.5, 0.8, 0.6)), normal), viewDir), 0.0), 14.0);
          color += uCyan * spec * 0.45;

          float alpha = mix(0.84, 0.98, fresnel);
          gl_FragColor = vec4(color, alpha);
        }
      `,
    });

    this.coreMesh = new THREE.Mesh(geometry, material);
    this.coreGroup.add(this.coreMesh);

    // Subtle inner wireframe shell hugging the core
    const innerWireGeo = new THREE.IcosahedronGeometry(1.76, 2);
    const innerWireMat = new THREE.MeshBasicMaterial({
      color: 0x6366f1,
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    });
    this.innerWire = new THREE.Mesh(innerWireGeo, innerWireMat);
    this.coreGroup.add(this.innerWire);
  }

  createWireframeLattice() {
    const outerGeo = new THREE.IcosahedronGeometry(2.18, 1);
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    this.outerLattice = new THREE.Mesh(outerGeo, outerMat);
    this.coreGroup.add(this.outerLattice);
  }

  createOrbitalRings() {
    this.rings = [];
    const configs = [
      { radius: 2.35, tube: 0.014, color: 0x3b82f6, rot: [Math.PI * 0.36, 0.2, 0.15], opacity: 0.65 },
      { radius: 2.7, tube: 0.012, color: 0xa855f7, rot: [-Math.PI * 0.28, 0.55, -0.3], opacity: 0.52 },
      { radius: 3.02, tube: 0.01, color: 0x06b6d4, rot: [Math.PI * 0.14, -0.45, Math.PI * 0.42], opacity: 0.36 },
    ];

    configs.forEach((cfg) => {
      const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 16, 120);
      const mat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
      });
      const ring = new THREE.Mesh(geo, mat);
      ring.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
      this.coreGroup.add(ring);
      this.rings.push(ring);
    });
  }

  createCodisarteNodes() {
    // 4 signature orbital nodes echoing the 4 dots of Codisarte's geometric "A" logo
    const glowTex = createGlowTexture('rgba(255,255,255,0.95)', 'rgba(6,182,212,0.42)');
    const purpleGlowTex = createGlowTexture('rgba(255,255,255,0.95)', 'rgba(168,85,247,0.45)');

    const specs = [
      { radius: 2.35, speed: 0.62, phase: 0.0, size: 0.085, color: 0x06b6d4, tiltX: Math.PI * 0.36, tiltZ: 0.15, tex: glowTex },
      { radius: 2.7, speed: -0.48, phase: 1.7, size: 0.095, color: 0xa855f7, tiltX: -Math.PI * 0.28, tiltZ: -0.3, tex: purpleGlowTex },
      { radius: 3.02, speed: 0.38, phase: 3.3, size: 0.075, color: 0x3b82f6, tiltX: Math.PI * 0.14, tiltZ: Math.PI * 0.42, tex: glowTex },
      { radius: 2.15, speed: 0.74, phase: 4.9, size: 0.08, color: 0x22d3ee, tiltX: 0.6, tiltZ: -0.7, tex: glowTex },
    ];

    this.orbitalNodes = specs.map((spec) => {
      const group = new THREE.Group();
      const sphereGeo = new THREE.SphereGeometry(spec.size, 20, 20);
      const sphereMat = new THREE.MeshBasicMaterial({ color: spec.color });
      const sphere = new THREE.Mesh(sphereGeo, sphereMat);
      group.add(sphere);

      const spriteMat = new THREE.SpriteMaterial({
        map: spec.tex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.scale.set(spec.size * 7.5, spec.size * 7.5, 1);
      group.add(sprite);

      this.coreGroup.add(group);
      return { group, ...spec };
    });
  }

  createSynapseWeb() {
    const pointCount = 34;
    const points = [];
    for (let i = 0; i < pointCount; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / pointCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 2.0 + (i % 3) * 0.28;
      points.push(
        new THREE.Vector3(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.sin(phi) * Math.sin(theta),
          r * Math.cos(phi)
        )
      );
    }

    const linePositions = [];
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        if (points[i].distanceTo(points[j]) < 1.55) {
          linePositions.push(points[i].x, points[i].y, points[i].z);
          linePositions.push(points[j].x, points[j].y, points[j].z);
        }
      }
    }

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.16,
    });
    this.synapseLines = new THREE.LineSegments(lineGeo, lineMat);
    this.coreGroup.add(this.synapseLines);
  }

  createStarfield() {
    const count = 1400;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const scales = new Float32Array(count);

    const palette = [
      new THREE.Color('#3b82f6'),
      new THREE.Color('#8b5cf6'),
      new THREE.Color('#a855f7'),
      new THREE.Color('#06b6d4'),
    ];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 28;
      positions[i3 + 1] = (Math.random() - 0.5) * 20;
      positions[i3 + 2] = (Math.random() - 0.5) * 18 - 2;

      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
      scales[i] = 0.6 + Math.random() * 1.9;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));

    this.starUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    };

    const mat = new THREE.ShaderMaterial({
      uniforms: this.starUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute float aScale;
        attribute vec3 color;
        uniform float uTime;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vColor = color;
          vec3 pos = position;
          pos.y += sin(uTime * 0.25 + position.x * 0.4) * 0.18;
          pos.x += cos(uTime * 0.2 + position.z * 0.35) * 0.12;
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = aScale * 24.0 * uPixelRatio * (1.0 / -mvPosition.z);
          vAlpha = smoothstep(-16.0, 2.0, pos.z) * 0.72;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float strength = smoothstep(0.5, 0.05, dist);
          gl_FragColor = vec4(vColor, strength * vAlpha);
        }
      `,
    });

    this.starfield = new THREE.Points(geo, mat);
    this.scene.add(this.starfield);
  }

  bindEvents() {
    this._onPointerMove = (e) => {
      this.pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    this._onScroll = () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      this.scrollProgress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    };

    this._onResize = () => this.onResize();

    this._onVisibilityChange = () => {
      if (document.hidden) {
        this.stop();
      } else {
        this.clock.getDelta();
        this.start();
      }
    };

    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('scroll', this._onScroll, { passive: true });
    window.addEventListener('resize', this._onResize, { passive: true });
    document.addEventListener('visibilitychange', this._onVisibilityChange);
  }

  onResize() {
    if (!this.renderer || !this.camera) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);
    if (this.starUniforms) {
      this.starUniforms.uPixelRatio.value = dpr;
    }
  }

  start() {
    if (this.rafId || this.isDisposed) return;
    if (this.reducedMotion) {
      this.renderFrame(0.016);
      return;
    }
    const tick = () => {
      if (this.isDisposed) return;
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
    const isDesktop = window.innerWidth >= 980;

    // Smooth pointer lerp
    this.pointer.x += (this.pointer.targetX - this.pointer.x) * 0.06;
    this.pointer.y += (this.pointer.targetY - this.pointer.y) * 0.06;

    // Update shaders
    if (this.coreUniforms) this.coreUniforms.uTime.value = elapsed;
    if (this.starUniforms) this.starUniforms.uTime.value = elapsed;

    // Scroll choreography: right-framed in Hero on desktop, gently receding into ambient depth while scrolling
    const heroFade = Math.min(this.scrollProgress * 3.8, 1);
    const targetCoreX = isDesktop
      ? THREE.MathUtils.lerp(2.15, 0.35, heroFade)
      : THREE.MathUtils.lerp(0.85, 0.15, heroFade);
    const targetCoreY = isDesktop
      ? THREE.MathUtils.lerp(0.05, -0.35 + Math.sin(this.scrollProgress * Math.PI) * 0.45, heroFade)
      : THREE.MathUtils.lerp(1.55, 0.1, heroFade);
    const targetCoreZ = THREE.MathUtils.lerp(isDesktop ? 0 : -2.2, -5.2, heroFade);
    const targetScale = isDesktop
      ? THREE.MathUtils.lerp(1.0, 0.78, heroFade)
      : THREE.MathUtils.lerp(0.64, 0.5, heroFade);

    if (this.canvas) {
      this.canvas.style.opacity = String(THREE.MathUtils.lerp(1, 0.42, heroFade));
    }

    this.coreGroup.position.x += (targetCoreX + this.pointer.x * 0.22 - this.coreGroup.position.x) * 0.07;
    this.coreGroup.position.y += (targetCoreY + this.pointer.y * 0.18 - this.coreGroup.position.y) * 0.07;
    this.coreGroup.position.z += (targetCoreZ - this.coreGroup.position.z) * 0.07;
    this.coreGroup.scale.setScalar(
      this.coreGroup.scale.x + (targetScale - this.coreGroup.scale.x) * 0.07
    );

    // Core rotation
    this.coreMesh.rotation.y += dt * 0.22;
    this.coreMesh.rotation.x = Math.sin(elapsed * 0.25) * 0.14 + this.pointer.y * 0.2;
    this.innerWire.rotation.y -= dt * 0.18;
    this.outerLattice.rotation.y += dt * 0.12;
    this.outerLattice.rotation.z += dt * 0.08;
    this.synapseLines.rotation.y -= dt * 0.09;

    // Rings rotation
    if (this.rings.length >= 3) {
      this.rings[0].rotation.z += dt * 0.28;
      this.rings[1].rotation.x += dt * 0.2;
      this.rings[2].rotation.y -= dt * 0.24;
    }

    // Orbiting Codisarte signature dots
    const vec = new THREE.Vector3();
    for (const node of this.orbitalNodes) {
      const angle = elapsed * node.speed + node.phase;
      vec.set(Math.cos(angle) * node.radius, Math.sin(angle) * node.radius, 0);
      vec.applyEuler(new THREE.Euler(node.tiltX, 0, node.tiltZ));
      node.group.position.copy(vec);
    }

    // Gentle camera drift
    this.camera.position.x += (this.pointer.x * 0.35 - this.camera.position.x) * 0.05;
    this.camera.position.y += (this.pointer.y * 0.24 - this.camera.position.y) * 0.05;
    this.camera.lookAt(0, 0, 0);

    if (this.starfield) {
      this.starfield.rotation.y = elapsed * 0.018 + this.scrollProgress * 0.45;
      this.starfield.rotation.x = this.pointer.y * 0.05;
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.isDisposed = true;
    this.stop();
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('scroll', this._onScroll);
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVisibilityChange);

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
