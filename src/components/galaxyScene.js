import {
  Scene,
  OrthographicCamera,
  WebGLRenderer,
  Group,
  Color,
  ShaderMaterial,
  BufferGeometry,
  Float32BufferAttribute,
  Mesh,
  LineBasicMaterial,
  LineSegments,
  Vector3,
  LineDashedMaterial,
  Line,
  PlaneGeometry,
  MeshBasicMaterial,
  Raycaster,
  Vector2,
  MathUtils,
  CanvasTexture,
  LinearMipmapLinearFilter,
  LinearFilter,
  DoubleSide,
} from 'three';

// Helper to draw clean vector icons on offscreen canvas
function drawTileIcon(ctx, id) {
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (id) {
    case 'python': {
      ctx.beginPath();
      ctx.arc(-14, -14, 18, Math.PI, 1.8 * Math.PI);
      ctx.arc(14, 14, 18, 0, 0.8 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-8, -18, 4, 0, Math.PI * 2);
      ctx.arc(8, 18, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'fastapi': {
      ctx.beginPath();
      ctx.moveTo(4, -36);
      ctx.lineTo(-24, 6);
      ctx.lineTo(0, 6);
      ctx.lineTo(-4, 36);
      ctx.lineTo(24, -6);
      ctx.lineTo(0, -6);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'react': {
      ctx.lineWidth = 4.5;
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.ellipse(0, 0, 36, 14, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'postgresql': {
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, -22, 28, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 11, 0, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 22, 28, 11, 0, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-28, -22);
      ctx.lineTo(-28, 22);
      ctx.moveTo(28, -22);
      ctx.lineTo(28, 22);
      ctx.stroke();
      break;
    }
    case 'javascript': {
      ctx.lineWidth = 5;
      // Clean { } braces icon for JS (ES6+)
      ctx.beginPath();
      ctx.moveTo(-10, -26);
      ctx.quadraticCurveTo(-20, -26, -20, -14);
      ctx.lineTo(-20, -6);
      ctx.quadraticCurveTo(-20, 0, -28, 0);
      ctx.quadraticCurveTo(-20, 0, -20, 6);
      ctx.lineTo(-20, 14);
      ctx.quadraticCurveTo(-20, 26, -10, 26);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(10, -26);
      ctx.quadraticCurveTo(20, -26, 20, -14);
      ctx.lineTo(20, -6);
      ctx.quadraticCurveTo(20, 0, 28, 0);
      ctx.quadraticCurveTo(20, 0, 20, 6);
      ctx.lineTo(20, 14);
      ctx.quadraticCurveTo(20, 26, 10, 26);
      ctx.stroke();
      break;
    }
    case 'tailwind': {
      ctx.lineWidth = 5;
      // Clean twin wave curves
      ctx.beginPath();
      ctx.moveTo(-26, -6);
      ctx.quadraticCurveTo(-14, -24, 0, -10);
      ctx.quadraticCurveTo(14, 4, 26, -12);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-26, 14);
      ctx.quadraticCurveTo(-14, -4, 0, 10);
      ctx.quadraticCurveTo(14, 24, 26, 8);
      ctx.stroke();
      break;
    }
    case 'smartats': {
      // Resume document with candidate matching badge
      ctx.lineWidth = 4.5;
      // Document frame (with folded top-right corner)
      ctx.beginPath();
      ctx.moveTo(-20, -30);
      ctx.lineTo(8, -30);
      ctx.lineTo(20, -18);
      ctx.lineTo(20, 28);
      ctx.lineTo(-20, 28);
      ctx.closePath();
      ctx.stroke();
      // Folded corner
      ctx.beginPath();
      ctx.moveTo(8, -30);
      ctx.lineTo(8, -18);
      ctx.lineTo(20, -18);
      ctx.stroke();
      // Resume lines
      ctx.beginPath();
      ctx.moveTo(-12, -18);
      ctx.lineTo(0, -18);
      ctx.moveTo(-12, -8);
      ctx.lineTo(12, -8);
      ctx.moveTo(-12, 2);
      ctx.lineTo(12, 2);
      ctx.moveTo(-12, 12);
      ctx.lineTo(4, 12);
      ctx.stroke();
      // Matching checkmark / target circle in bottom right
      ctx.beginPath();
      ctx.arc(14, 16, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.strokeStyle = '#1659c4';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(9, 16);
      ctx.lineTo(13, 20);
      ctx.lineTo(19, 13);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'flowstock': {
      ctx.lineWidth = 5;
      ctx.strokeRect(-26, -26, 20, 20);
      ctx.strokeRect(6, -26, 20, 20);
      ctx.strokeRect(-26, 6, 20, 20);
      ctx.strokeRect(6, 6, 20, 20);
      break;
    }
    default:
      break;
  }
}

// Generate offscreen canvas texture for squircle card
function createCardTexture(tile) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.save();
  ctx.shadowColor = tile.shadowColor;
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;

  const pad = 24;
  const w = size - pad * 2;
  const h = size - pad * 2;
  const radius = 56;

  ctx.beginPath();
  ctx.roundRect(pad, pad, w, h, radius);

  const grad = ctx.createLinearGradient(pad, pad, pad + w, pad + h);
  grad.addColorStop(0, tile.colors[0]);
  grad.addColorStop(1, tile.colors[1]);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(pad, pad, w, h, radius);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(size / 2, size / 2);
  drawTileIcon(ctx, tile.id);
  ctx.restore();

  const texture = new CanvasTexture(canvas);
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  return texture;
}

// Exact Archimedean spiral ribbon shaders from GetArtCraft
const RIBBON_VERTEX_SHADER = `
  attribute vec2 aN;
  attribute float aSide;
  attribute float aT;
  attribute float aArm;
  uniform float uTime;
  uniform float uSpeed;
  uniform float uWidth;
  uniform float uCount;
  uniform float uBaseW;
  uniform float uPulseW;
  varying float vG;
  varying float vSide;
  varying float vArm;

  void main() {
    float d = fract(aT * uCount - uTime * uSpeed + aArm * 0.618);
    float s = d - 0.5;
    float sig = uWidth * (s < 0.0 ? 1.7 : 0.55);
    float g = exp(-0.5 * (s / sig) * (s / sig));
    g *= smoothstep(0.04, 0.14, aT);
    vG = g;
    vSide = aSide;
    vArm = aArm;

    float w = uBaseW + uPulseW * g;
    vec3 pos = position + vec3(aN * (aSide * w * 0.5), 0.0);
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(pos, 1.0);
  }
`;

const RIBBON_FRAGMENT_SHADER = `
  precision highp float;
  uniform vec3 uColor;
  uniform float uAlpha;
  uniform vec3 uPulseColor;
  uniform float uPulseAlpha;
  uniform float uHue;
  varying float vG;
  varying float vSide;
  varying float vArm;

  vec3 hueRotate(vec3 color, float a) {
    const mat3 toYIQ = mat3(
      0.299, 0.587, 0.114,
      0.596, -0.274, -0.322,
      0.211, -0.523, 0.312);
    const mat3 toRGB = mat3(
      1.0, 0.956, 0.621,
      1.0, -0.272, -0.647,
      1.0, -1.106, 1.703);
    vec3 yiq = color * toYIQ;
    float h = atan(yiq.z, yiq.y) + a;
    float c = length(yiq.yz);
    return clamp(vec3(yiq.x, c * cos(h), c * sin(h)) * toRGB, 0.0, 1.0);
  }

  void main() {
    float edge = 1.0 - smoothstep(0.45, 1.0, abs(vSide));
    float g = clamp(vG, 0.0, 1.0);
    vec3 pulseCol = hueRotate(uPulseColor, vArm * uHue * 6.28318);
    vec3 col = mix(uColor, pulseCol, g);
    gl_FragColor = vec4(col, (uAlpha + uPulseAlpha * vG) * edge);
  }
`;

export function initGalaxyScene(container, { tiles = [], onHover, onTooltipMove }) {
  if (!container) return null;

  let width = container.clientWidth || window.innerWidth;
  let height = container.clientHeight || window.innerHeight;

  // 1. Scene, Camera & WebGLRenderer
  const scene = new Scene();
  const camera = new OrthographicCamera(
    -width / 2, width / 2, height / 2, -height / 2, 0.1, 1000
  );
  camera.position.z = 100;

  const renderer = new WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.domElement.style.position = 'absolute';
  renderer.domElement.style.top = '0';
  renderer.domElement.style.left = '0';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.pointerEvents = 'auto';
  container.appendChild(renderer.domElement);

  const galaxyGroup = new Group();
  scene.add(galaxyGroup);

  // 2. Galaxy Math Parameters (GetArtCraft exact tunables)
  const arms = width < 768 ? 3 : 6;
  const turns = 1.05;
  const thetaMax = turns * Math.PI * 2;
  const rMax = Math.max(360, Math.min(840, Math.hypot(width, height) * 0.44));
  const b = rMax / thetaMax;
  const thetaBirth = 0.08 * thetaMax;
  const thetaExit = (Math.hypot(width, height) / 2 + 120) / b;

  // Theme color detection & smooth interpolation:
  // Single-accent design: pure monochrome graphite in light mode,
  // clean single-accent blue pulses (#2d81ff) in dark mode (uHue = 0.0).
  const LIGHT_LINE = new Color('#1c1c22');
  const DARK_LINE = new Color('#2c2e3b');
  const LIGHT_PULSE = new Color('#101014');
  const DARK_PULSE = new Color('#2d81ff');
  const LIGHT_INK = new Color(0x101014);
  const DARK_INK = new Color(0xf2f1ee);

  let targetThemeMix = document.documentElement.getAttribute('data-theme') === 'dark' ? 1 : 0;
  let currentThemeMix = targetThemeMix;

  const baseLineColor = LIGHT_LINE.clone().lerp(DARK_LINE, currentThemeMix);
  const pulseAccentColor = LIGHT_PULSE.clone().lerp(DARK_PULSE, currentThemeMix);

  // 3. Ribbon ShaderMaterial
  const ribbonMaterial = new ShaderMaterial({
    vertexShader: RIBBON_VERTEX_SHADER,
    fragmentShader: RIBBON_FRAGMENT_SHADER,
    uniforms: {
      uTime: { value: 0 },
      uSpeed: { value: 0.22 },
      uWidth: { value: 0.045 },
      uCount: { value: 3.0 },
      uBaseW: { value: 1.4 },
      uPulseW: { value: 3.8 },
      uColor: { value: baseLineColor },
      uAlpha: { value: MathUtils.lerp(0.28, 0.38, currentThemeMix) },
      uPulseColor: { value: pulseAccentColor },
      uPulseAlpha: { value: MathUtils.lerp(0.42, 0.92, currentThemeMix) },
      uHue: { value: 0.0 },
    },
    transparent: true,
    side: DoubleSide,
    depthWrite: false,
  });

  // 4. Construct Archimedean Spiral Ribbon Mesh (200 segments per arm)
  const ribbonGeom = new BufferGeometry();
  const positions = [];
  const normals = [];
  const sides = [];
  const tVals = [];
  const armIdx = [];
  const indices = [];
  const tickPositions = [];

  for (let e = 0; e < arms; e++) {
    const baseAngle = (e * Math.PI * 2) / arms;
    const vertexOffset = (positions.length / 3);

    for (let n = 0; n <= 200; n++) {
      const u = 0.3 * thetaBirth + (n / 200) * (thetaExit - 0.3 * thetaBirth);
      const r = b * u;
      const theta = u + baseAngle;
      const px = r * Math.cos(theta);
      const py = r * Math.sin(theta);

      const gx = b * Math.cos(theta) - r * Math.sin(theta);
      const gy = b * Math.sin(theta) + r * Math.cos(theta);
      const len = Math.hypot(gx, gy) || 1;
      const nx = -gy / len;
      const ny = gx / len;

      for (const side of [-1, 1]) {
        positions.push(px, py, -2);
        normals.push(nx, ny);
        sides.push(side);
        tVals.push(n / 200);
        armIdx.push(e);
      }

      if (n < 200) {
        const idx = vertexOffset + 2 * n;
        indices.push(idx, idx + 1, idx + 2, idx + 1, idx + 3, idx + 2);
      }

      if (n > 20 && n % 14 === 0) {
        const tickLen = 6;
        tickPositions.push(px - nx * tickLen, py - ny * tickLen, -1);
        tickPositions.push(px + nx * tickLen, py + ny * tickLen, -1);
      }
    }
  }

  ribbonGeom.setAttribute('position', new Float32BufferAttribute(positions, 3));
  ribbonGeom.setAttribute('aN', new Float32BufferAttribute(normals, 2));
  ribbonGeom.setAttribute('aSide', new Float32BufferAttribute(sides, 1));
  ribbonGeom.setAttribute('aT', new Float32BufferAttribute(tVals, 1));
  ribbonGeom.setAttribute('aArm', new Float32BufferAttribute(armIdx, 1));
  ribbonGeom.setIndex(indices);

  const ribbonMesh = new Mesh(ribbonGeom, ribbonMaterial);
  galaxyGroup.add(ribbonMesh);

  // 5. Perpendicular tick lines along arms
  const tickGeom = new BufferGeometry();
  tickGeom.setAttribute('position', new Float32BufferAttribute(tickPositions, 3));
  const tickMat = new LineBasicMaterial({
    color: LIGHT_INK.clone().lerp(DARK_INK, currentThemeMix),
    transparent: true,
    opacity: MathUtils.lerp(0.16, 0.22, currentThemeMix),
  });
  const tickLines = new LineSegments(tickGeom, tickMat);
  galaxyGroup.add(tickLines);

  // 6. Concentric dashed rings & vernier tick marks
  const ringsGroup = new Group();
  const ringFractions = [0.28, 0.48, 0.70, 0.92];
  ringFractions.forEach((frac, idx) => {
    const radius = rMax * frac;
    const circleSegments = 96;
    const circlePoints = [];
    for (let i = 0; i <= circleSegments; i++) {
      const theta = (i * Math.PI * 2) / circleSegments;
      circlePoints.push(new Vector3(radius * Math.cos(theta), radius * Math.sin(theta), -3));
    }
    const circleGeom = new BufferGeometry().setFromPoints(circlePoints);
    const circleMat = new LineDashedMaterial({
      color: LIGHT_INK.clone().lerp(DARK_INK, currentThemeMix),
      transparent: true,
      opacity: (idx === 1 || idx === 2)
        ? MathUtils.lerp(0.10, 0.14, currentThemeMix)
        : MathUtils.lerp(0.06, 0.08, currentThemeMix),
      dashSize: 6,
      gapSize: 6,
    });
    const circleLine = new Line(circleGeom, circleMat);
    circleLine.computeLineDistances();
    ringsGroup.add(circleLine);
  });
  galaxyGroup.add(ringsGroup);

  // 7. 3D Textured Squircle Cards
  const cardMeshes = [];
  const cardSize = width < 768 ? 64 : 88;
  const cardGeom = new PlaneGeometry(cardSize, cardSize);

  tiles.forEach((tile, i) => {
    const texture = createCardTexture(tile);
    const cardMat = new MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
    });
    const cardMesh = new Mesh(cardGeom, cardMat);
    cardMesh.userData = {
      tile,
      index: i,
      tiltX: 0,
      tiltY: 0,
      tugX: 0,
      tugY: 0,
    };
    galaxyGroup.add(cardMesh);
    cardMeshes.push(cardMesh);
  });

  // 8. Animation & Physics Loop (Reverse-engineered from getartcraft.com via REA)
  let animId = 0;
  let isPaused = false;
  let isHeroVisible = true;
  let isModalOpen = false;
  let lastTime = performance.now();
  let idleProgress = 0;
  let spin = 0;
  let conveyorSpeedScale = 1.0;
  let currentHitMesh = null;
  let lastReportedHit = undefined;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const idleSpeedCyclesPerMin = 0.57;
  const scrollScrub = 0.45 / 1000;
  const spinDegPerMin = 15;

  const raycaster = new Raycaster();
  const mouse = new Vector2(-999, -999);
  const targetScaleVec = new Vector3(1, 1, 1);
  let pointerActive = false;
  let pointerWorldX = 0;
  let pointerWorldY = 0;
  let cachedCanvasRect = renderer.domElement.getBoundingClientRect();

  const updateCanvasRect = () => {
    if (!renderer.domElement) return;
    cachedCanvasRect = renderer.domElement.getBoundingClientRect();
  };

  function onPointerMove(e) {
    if (!renderer.domElement || isModalOpen) return;
    const rect = cachedCanvasRect;
    const top = rect.top - window.scrollY;
    const bottom = rect.bottom - window.scrollY;
    if (bottom < 0 || top > window.innerHeight) {
      pointerActive = false;
      currentHitMesh = null;
      if (lastReportedHit !== null) {
        lastReportedHit = null;
        onHover?.(null);
      }
      return;
    }
    const cx = e.clientX - rect.left;
    const cy = e.clientY - top;
    mouse.x = (cx / Math.max(1, rect.width)) * 2 - 1;
    mouse.y = -(cy / Math.max(1, rect.height)) * 2 + 1;
    pointerWorldX = cx - width / 2;
    pointerWorldY = height / 2 - cy;
    pointerActive = true;
    if (lastReportedHit) {
      onTooltipMove?.({ x: e.clientX, y: e.clientY });
    }
  }

  function onPointerLeave() {
    mouse.x = -999;
    mouse.y = -999;
    pointerActive = false;
    currentHitMesh = null;
    if (lastReportedHit !== null) {
      lastReportedHit = null;
      onHover?.(null);
    }
  }

  function onCanvasClick() {
    if (!currentHitMesh || isModalOpen) return;
    const tile = currentHitMesh.userData?.tile;
    if (!tile) return;

    currentHitMesh.scale.set(1.35, 1.35, 1);

    if (tile.id === 'smartats' || tile.id === 'flowstock') {
      const el = document.getElementById('projects');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      const el = document.getElementById('skills');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  const syncLoopState = () => {
    const scrollY = window.scrollY || 0;
    isHeroVisible = scrollY < Math.max(1, height) * 0.98;
    const shouldPause = document.hidden || !isHeroVisible || isModalOpen;

    if (shouldPause && !isPaused) {
      isPaused = true;
      if (animId) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
      if (lastReportedHit !== null) {
        lastReportedHit = null;
        currentHitMesh = null;
        onHover?.(null);
      }
    } else if (!shouldPause && isPaused) {
      isPaused = false;
      lastTime = performance.now();
      animId = requestAnimationFrame(render);
    }
  };

  const onModalToggle = (event) => {
    isModalOpen = Boolean(event?.detail?.open);
    syncLoopState();
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave);
  window.addEventListener('click', onCanvasClick);
  window.addEventListener('scroll', syncLoopState, { passive: true });
  document.addEventListener('visibilitychange', syncLoopState);
  window.addEventListener('portfolio:modal-toggle', onModalToggle);

  function applyThemeMix(mix) {
    ribbonMaterial.uniforms.uColor.value.copy(LIGHT_LINE).lerp(DARK_LINE, mix);
    ribbonMaterial.uniforms.uAlpha.value = MathUtils.lerp(0.28, 0.38, mix);
    ribbonMaterial.uniforms.uPulseColor.value.copy(LIGHT_PULSE).lerp(DARK_PULSE, mix);
    ribbonMaterial.uniforms.uPulseAlpha.value = MathUtils.lerp(0.42, 0.92, mix);
    ribbonMaterial.uniforms.uHue.value = 0.0;
    tickMat.color.copy(LIGHT_INK).lerp(DARK_INK, mix);
    tickMat.opacity = MathUtils.lerp(0.16, 0.22, mix);
    ringsGroup.children.forEach((child, idx) => {
      if (child.material) {
        child.material.color.copy(LIGHT_INK).lerp(DARK_INK, mix);
        child.material.opacity = (idx === 1 || idx === 2)
          ? MathUtils.lerp(0.10, 0.14, mix)
          : MathUtils.lerp(0.06, 0.08, mix);
      }
    });
  }

  function render(now) {
    if (isPaused) {
      animId = 0;
      return;
    }

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (Math.abs(targetThemeMix - currentThemeMix) > 0.001) {
      const themeBlend = prefersReducedMotion ? 1 : (1 - Math.exp(-8 * dt));
      currentThemeMix += (targetThemeMix - currentThemeMix) * themeBlend;
      applyThemeMix(currentThemeMix);
    }

    // Detect hovered card only while pointer is active inside hero bounds
    let hitMesh = null;
    if (pointerActive) {
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(cardMeshes);
      hitMesh = intersects.length > 0 ? intersects[0].object : null;
    }
    currentHitMesh = hitMesh;

    if (hitMesh !== lastReportedHit) {
      lastReportedHit = hitMesh;
      if (hitMesh) {
        renderer.domElement.style.cursor = 'pointer';
        onHover?.(hitMesh.userData.tile);
      } else {
        renderer.domElement.style.cursor = 'default';
        onHover?.(null);
      }
    }

    // Smooth conveyor deceleration when hovering a card (holdTau braking)
    const targetConveyorFactor = hitMesh ? 0.2 : 1.0;
    conveyorSpeedScale += (targetConveyorFactor - conveyorSpeedScale) * (1 - Math.exp(-8 * dt));

    if (!prefersReducedMotion) {
      idleProgress += dt * (idleSpeedCyclesPerMin / 60) * conveyorSpeedScale;
      spin += dt * MathUtils.degToRad(spinDegPerMin) / 60;
      ribbonMaterial.uniforms.uTime.value += dt;
    }

    const scrollY = window.scrollY || 0;
    const G = idleProgress + scrollY * scrollScrub;

    // Fluid scroll-coupled rotation & parallax
    const scrollSpin = scrollY * 0.00065;
    galaxyGroup.rotation.z = spin + scrollSpin;
    galaxyGroup.position.y = -scrollY * 0.16;

    // Deep atmospheric scroll fade as hero leaves viewport
    if (renderer.domElement) {
      const heroFade = Math.max(0, 1 - scrollY / (Math.max(1, height) * 0.95));
      renderer.domElement.style.opacity = String(heroFade * 0.95);
    }

    const cosSpin = Math.cos(spin + scrollSpin);
    const sinSpin = Math.sin(spin + scrollSpin);
    const spring = 1 - Math.exp(-12 * dt);

    for (let i = 0; i < cardMeshes.length; i++) {
      const mesh = cardMeshes[i];
      const armIndex = i % arms;
      const armBaseAngle = (armIndex * Math.PI * 2) / arms;

      const slotOffset = (Math.floor(i / arms) * 0.48 + 0.18);
      const o = ((slotOffset + G) % 1 + 1) % 1;
      const thetaArm = thetaBirth + o * (thetaExit - thetaBirth);
      const r = b * thetaArm;
      const angle = thetaArm + armBaseAngle;

      const px = r * Math.cos(angle);
      const py = r * Math.sin(angle);

      // Card position in world coordinates
      const wx = cosSpin * px - sinSpin * py;
      const wy = sinSpin * px + cosSpin * py;

      const isTargeted = mesh === hitMesh;
      let targetTiltX = 0;
      let targetTiltY = 0;
      let targetTugLocalX = 0;
      let targetTugLocalY = 0;

      // 3D Tilt & Magnetic Tug physics toward pointer
      if (pointerActive && !prefersReducedMotion) {
        const dx = pointerWorldX - wx;
        const dy = pointerWorldY - wy;
        const distSq = dx * dx + dy * dy;
        const fieldPx = Math.min(width, height) * 0.42; // ~340px field radius

        if (distSq < fieldPx * fieldPx) {
          const influence = Math.exp(-distSq / (fieldPx * fieldPx));
          const dist = Math.max(1, Math.sqrt(distSq));
          const ux = dx / dist;
          const uy = dy / dist;

          // Convert world pointer direction to local galaxyGroup coordinates
          const localDirX = cosSpin * ux + sinSpin * uy;
          const localDirY = -sinSpin * ux + cosSpin * uy;

          if (!isTargeted) {
            // Targeted card straightens to 0; neighboring cards lean toward cursor
            const maxTilt = MathUtils.degToRad(20) * influence;
            targetTiltX = localDirY * maxTilt;
            targetTiltY = -localDirX * maxTilt;

            // Magnetic translation pull ("Tug")
            const tugMag = 16 * influence;
            targetTugLocalX = localDirX * tugMag;
            targetTugLocalY = localDirY * tugMag;
          }
        }
      }

      // Smooth exponential spring physics for fluid responsiveness
      mesh.userData.tiltX += (targetTiltX - mesh.userData.tiltX) * spring;
      mesh.userData.tiltY += (targetTiltY - mesh.userData.tiltY) * spring;
      mesh.userData.tugX += (targetTugLocalX - mesh.userData.tugX) * spring;
      mesh.userData.tugY += (targetTugLocalY - mesh.userData.tugY) * spring;

      mesh.position.set(px + mesh.userData.tugX, py + mesh.userData.tugY, isTargeted ? 12 : 2);
      mesh.rotation.set(mesh.userData.tiltX, mesh.userData.tiltY, -spin);

      // Smooth hover scale (reuse shared Vector3 to eliminate per-frame allocations)
      const targetScale = isTargeted ? 1.2 : 1.0;
      targetScaleVec.set(targetScale, targetScale, 1);
      mesh.scale.lerp(targetScaleVec, 0.18);
    }

    renderer.render(scene, camera);
    animId = requestAnimationFrame(render);
  }

  syncLoopState();
  if (!isPaused) {
    animId = requestAnimationFrame(render);
  }

  function onResize() {
    width = container.clientWidth || window.innerWidth;
    height = container.clientHeight || window.innerHeight;
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    updateCanvasRect();
    syncLoopState();
  }

  window.addEventListener('resize', onResize);

  const observer = new MutationObserver(() => {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    targetThemeMix = dark ? 1 : 0;
    // During View Transitions snapshot capture, sync & paint WebGL frame immediately
    if (document.documentElement.dataset.vtActive === '1') {
      currentThemeMix = targetThemeMix;
      applyThemeMix(currentThemeMix);
      renderer.render(scene, camera);
    }
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  return () => {
    if (animId) cancelAnimationFrame(animId);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('click', onCanvasClick);
    window.removeEventListener('scroll', syncLoopState);
    document.removeEventListener('visibilitychange', syncLoopState);
    window.removeEventListener('portfolio:modal-toggle', onModalToggle);
    observer.disconnect();
    renderer.dispose();
    ribbonGeom.dispose();
    ribbonMaterial.dispose();
    tickGeom.dispose();
    tickMat.dispose();
    cardMeshes.forEach((mesh) => {
      mesh.geometry.dispose();
      mesh.material.map?.dispose();
      mesh.material.dispose();
    });
    if (renderer.domElement.parentElement) {
      renderer.domElement.parentElement.removeChild(renderer.domElement);
    }
  };
}
