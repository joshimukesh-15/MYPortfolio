import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AdditiveBlending,
  BufferAttribute,
  Color,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  NormalBlending,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from 'three';

const rand = (min, max) => min + Math.random() * (max - min);
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);

function hslToRgbUnit(hDeg, sPct, lPct) {
  const h = (((hDeg % 360) + 360) % 360) / 360;
  const s = clamp01(sPct / 100);
  const l = clamp01(lPct / 100);
  if (s === 0) return [l, l, l];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  return [hue2rgb(h + 1 / 3), hue2rgb(h), hue2rgb(h - 1 / 3)];
}

function parseCssColorToRgbTuple(cssValue, fallbackTuple) {
  if (!cssValue) return fallbackTuple;
  const raw = cssValue.trim();
  if (raw.startsWith('#')) {
    const hex = raw.slice(1);
    const full =
      hex.length === 3
        ? hex
            .split('')
            .map((c) => c + c)
            .join('')
        : hex;
    if (full.length === 6) {
      const r = Number.parseInt(full.slice(0, 2), 16);
      const g = Number.parseInt(full.slice(2, 4), 16);
      const b = Number.parseInt(full.slice(4, 6), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return {
          hex: `#${full}`,
          rgb: `${r},${g},${b}`,
          unit: [r / 255, g / 255, b / 255],
        };
      }
    }
  }
  const rgbMatch = raw.match(/rgba?\((\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
  if (rgbMatch) {
    const r = Number.parseInt(rgbMatch[1], 10);
    const g = Number.parseInt(rgbMatch[2], 10);
    const b = Number.parseInt(rgbMatch[3], 10);
    return {
      hex: raw,
      rgb: `${r},${g},${b}`,
      unit: [r / 255, g / 255, b / 255],
    };
  }
  return fallbackTuple;
}

function readThemePalette() {
  const root = document.documentElement;
  const isLight = root.getAttribute('data-theme') === 'light';
  const styles = getComputedStyle(root);
  const bg = parseCssColorToRgbTuple(
    styles.getPropertyValue('--bg'),
    isLight
      ? { hex: '#f2f1ee', rgb: '242,241,238', unit: [242 / 255, 241 / 255, 238 / 255] }
      : { hex: '#121316', rgb: '18,19,22', unit: [18 / 255, 19 / 255, 22 / 255] }
  );
  const bgRaised = parseCssColorToRgbTuple(
    styles.getPropertyValue('--bg-raised'),
    isLight
      ? { hex: '#faf9f7', rgb: '250,249,247', unit: [250 / 255, 249 / 255, 247 / 255] }
      : { hex: '#18191f', rgb: '24,25,31', unit: [24 / 255, 25 / 255, 31 / 255] }
  );
  const ink = parseCssColorToRgbTuple(
    styles.getPropertyValue('--ink'),
    isLight
      ? { hex: '#101014', rgb: '16,16,20', unit: [16 / 255, 16 / 255, 20 / 255] }
      : { hex: '#f2f1ee', rgb: '242,241,238', unit: [242 / 255, 241 / 255, 238 / 255] }
  );
  const accent = parseCssColorToRgbTuple(styles.getPropertyValue('--accent'), {
    hex: '#2d81ff',
    rgb: '45,129,255',
    unit: [45 / 255, 129 / 255, 255 / 255],
  });
  return { isLight, bg, bgRaised, ink, accent };
}

function createStarColorPair(core, radial) {
  let darkHsl;
  if (core) {
    darkHsl = [40, 22, rand(88, 96)];
  } else if (Math.random() < 0.14) {
    darkHsl = [40, 15, 92];
  } else if (radial < 0.45) {
    darkHsl = [rand(206, 216), 100, rand(72, 86)];
  } else {
    darkHsl = [rand(212, 222), 100, rand(56, 72)];
  }

  let lightHsl;
  if (core) {
    lightHsl = [226, 55, rand(16, 26)];
  } else if (Math.random() < 0.14) {
    lightHsl = [240, 10, 14];
  } else if (radial < 0.45) {
    lightHsl = [rand(212, 220), 90, rand(44, 56)];
  } else {
    lightHsl = [rand(216, 226), 85, rand(36, 50)];
  }

  return {
    darkRgb: hslToRgbUnit(darkHsl[0], darkHsl[1], darkHsl[2]),
    lightRgb: hslToRgbUnit(lightHsl[0], lightHsl[1], lightHsl[2]),
    darkCss: `hsl(${darkHsl[0].toFixed(1)} ${darkHsl[1]}% ${darkHsl[2].toFixed(1)}%)`,
    lightCss: `hsl(${lightHsl[0].toFixed(1)} ${lightHsl[1]}% ${lightHsl[2].toFixed(1)}%)`,
  };
}

function generateStarBuffers(isMobile) {
  const count = isMobile ? 1500 : 2800;
  const arms = 4;

  const startAttr = new Float32Array(count * 3);
  const goalAttr = new Float32Array(count * 3);
  const paramsAttr = new Float32Array(count * 4);
  const darkAttr = new Float32Array(count * 3);
  const lightAttr = new Float32Array(count * 3);
  const fallbackList = new Array(count);

  for (let i = 0; i < count; i += 1) {
    const core = Math.random() < 0.16;
    const radial = core ? Math.pow(Math.random(), 2) * 0.2 : Math.pow(Math.random(), 0.72);
    const r = radial * 2.2;
    const arm = (i % arms) * ((Math.PI * 2) / arms);
    const angle = arm + r * 2.25 + (Math.random() - 0.5) * (core ? 2.5 : 0.3 + radial * 0.45);
    const gx = Math.cos(angle) * r;
    const gz = Math.sin(angle) * r;
    const gy = (Math.random() - 0.5) * (core ? 0.24 : 0.1 + radial * 0.12);

    const a = rand(0, Math.PI * 2);
    const e = rand(-0.9, 0.9);
    const R = rand(4.5, 11);
    const sx = Math.cos(a) * Math.cos(e) * R;
    const sy = Math.sin(e) * R * 0.6;
    const sz = Math.sin(a) * Math.cos(e) * R;

    const d = (1 - radial) * 0.35 + Math.random() * 0.55;
    const sz2 = core ? rand(1.1, 2.3) : rand(0.9, 1.9);
    const al = core ? rand(0.65, 1) : rand(0.42, 0.95);
    const ph = rand(0, Math.PI * 2);
    const { darkRgb, lightRgb, darkCss, lightCss } = createStarColorPair(core, radial);

    const i3 = i * 3;
    const i4 = i * 4;
    startAttr[i3] = sx;
    startAttr[i3 + 1] = sy;
    startAttr[i3 + 2] = sz;

    goalAttr[i3] = gx;
    goalAttr[i3 + 1] = gy;
    goalAttr[i3 + 2] = gz;

    paramsAttr[i4] = d;
    paramsAttr[i4 + 1] = sz2;
    paramsAttr[i4 + 2] = al;
    paramsAttr[i4 + 3] = ph;

    darkAttr[i3] = darkRgb[0];
    darkAttr[i3 + 1] = darkRgb[1];
    darkAttr[i3 + 2] = darkRgb[2];

    lightAttr[i3] = lightRgb[0];
    lightAttr[i3 + 1] = lightRgb[1];
    lightAttr[i3 + 2] = lightRgb[2];

    fallbackList[i] = {
      sx,
      sy,
      sz,
      gx,
      gy,
      gz,
      d,
      sz2,
      al,
      ph,
      darkCss,
      lightCss,
      lx: 0,
      ly: 0,
      lv: false,
    };
  }

  return { count, startAttr, goalAttr, paramsAttr, darkAttr, lightAttr, fallbackList };
}

const BG_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
  }
`;

const BG_FRAGMENT_SHADER = `
  uniform vec3 uBg;
  uniform vec3 uInk;
  uniform vec3 uAccent;
  uniform vec2 uCenterPx;
  uniform vec2 uResolution;
  uniform float uGlowRadius;
  uniform float uFlash;
  uniform float uSwoopU;
  uniform float uLightMix;
  varying vec2 vUv;

  void main() {
    vec2 fragPx = vec2(vUv.x * uResolution.x, (1.0 - vUv.y) * uResolution.y);
    float dist = length(fragPx - uCenterPx);
    float r = clamp(dist / max(1.0, uGlowRadius), 0.0, 1.0);

    vec3 glowCoreDark = uInk;
    vec3 glowCoreLight = uAccent;
    vec3 coreCol = mix(glowCoreDark, glowCoreLight, uLightMix);

    float coreAlpha = mix(0.45 + uFlash * 0.5, 0.22 + uFlash * 0.3, uLightMix);
    float midAlpha = mix(0.16, 0.10, uLightMix) + uSwoopU * 0.2;

    float wCore = 1.0 - smoothstep(0.0, 0.35, r);
    float wMid = (1.0 - smoothstep(0.0, 1.0, r)) * smoothstep(0.0, 0.35, r);

    vec3 col = uBg;
    if (uLightMix < 0.5) {
      col += coreCol * (coreAlpha * wCore) + uAccent * (midAlpha * (1.0 - smoothstep(0.2, 1.0, r)));
    } else {
      col = mix(col, coreCol, coreAlpha * wCore * 0.45 + uAccent.b * 0.0);
      col = mix(col, uAccent, midAlpha * (1.0 - r) * 0.35);
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

const STAR_VERTEX_SHADER = `
  attribute vec2 aQuad;
  attribute vec3 aStart;
  attribute vec3 aGoal;
  attribute vec4 aParams;
  attribute vec3 aColorDark;
  attribute vec3 aColorLight;

  uniform float uTime;
  uniform float uPrevTime;
  uniform float uCam;
  uniform float uPrevCam;
  uniform float uSpin;
  uniform float uPrevSpin;
  uniform float uTilt;
  uniform float uYaw;
  uniform float uFocal;
  uniform float uStreak;
  uniform float uLightMix;
  uniform vec2 uCenterPx;
  uniform vec2 uResolution;

  varying vec2 vQuad;
  varying float vAlpha;
  varying vec3 vColor;

  vec2 projectStar(float tVal, float camVal, float spinVal, out float depthOut, out float progressOut) {
    float lin = clamp((tVal - aParams.x * 1.6) / 1.7, 0.0, 1.0);
    float inv = 1.0 - lin;
    float p = 1.0 - inv * inv * inv;
    progressOut = p;

    vec3 pos = mix(aStart, aGoal, p);
    float sp = sin(spinVal);
    float cp = cos(spinVal);
    float ct = cos(uTilt);
    float st = sin(uTilt);

    float rx = pos.x * cp - pos.z * sp;
    float rz = pos.x * sp + pos.z * cp;
    float yy = pos.y * ct - rz * st;
    float zz = pos.y * st + rz * ct;
    rx += uYaw * zz * 0.3;

    float depth = zz + camVal;
    depthOut = depth;
    if (depth < 0.06) {
      return vec2(99999.0);
    }
    float k = uFocal / depth;
    return vec2(uCenterPx.x + rx * k, uCenterPx.y + yy * k);
  }

  void main() {
    float currDepth;
    float currProg;
    vec2 currPx = projectStar(uTime, uCam, uSpin, currDepth, currProg);

    if (
      currDepth < 0.06 ||
      currPx.x < -60.0 ||
      currPx.x > uResolution.x + 60.0 ||
      currPx.y < -60.0 ||
      currPx.y > uResolution.y + 60.0
    ) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      vAlpha = 0.0;
      return;
    }

    float starSize = aParams.y * min(1.8, 1.6 / currDepth + 0.3);
    float halfSize = max(0.65, starSize * 0.55);
    float alpha = aParams.z * (0.75 + 0.25 * sin(uTime * 2.4 + aParams.w)) * min(1.0, currProg * 1.6);

    vec2 finalPx;
    if (uStreak > 0.5) {
      float prevDepth;
      float prevProg;
      vec2 prevPx = projectStar(uPrevTime, uPrevCam, uPrevSpin, prevDepth, prevProg);
      if (prevDepth < 0.06) {
        prevPx = currPx;
      }
      vec2 delta = currPx - prevPx;
      float len = length(delta);
      vec2 dirNorm = len > 0.001 ? delta / len : vec2(1.0, 0.0);
      vec2 perp = vec2(-dirNorm.y, dirNorm.x);
      float halfW = max(0.45, starSize * 0.38);
      float tAlong = aQuad.y * 0.5 + 0.5;
      finalPx = mix(currPx, prevPx, tAlong) + perp * (aQuad.x * halfW) + dirNorm * (aQuad.y * halfW * 0.5);
    } else {
      finalPx = currPx + aQuad * halfSize;
    }

    vec2 ndc = vec2(
      (finalPx.x / uResolution.x) * 2.0 - 1.0,
      1.0 - (finalPx.y / uResolution.y) * 2.0
    );

    gl_Position = vec4(ndc, 0.0, 1.0);
    vQuad = aQuad;
    vAlpha = alpha;
    vColor = mix(aColorDark, aColorLight, uLightMix);
  }
`;

const STAR_FRAGMENT_SHADER = `
  uniform float uStreak;
  varying vec2 vQuad;
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    if (vAlpha <= 0.004) discard;
    float alpha = vAlpha;
    if (uStreak > 0.5) {
      float edge = 1.0 - smoothstep(0.55, 1.0, abs(vQuad.x));
      float tailFade = mix(1.0, 0.16, vQuad.y * 0.5 + 0.5);
      alpha *= edge * tailFade;
    }
    gl_FragColor = vec4(vColor, alpha);
  }
`;

const FLASH_FRAGMENT_SHADER = `
  uniform vec3 uFlashColor;
  uniform float uFlashAlpha;
  void main() {
    if (uFlashAlpha <= 0.002) discard;
    gl_FragColor = vec4(uFlashColor, uFlashAlpha);
  }
`;

function IconSunMini() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
    </svg>
  );
}

function IconMoonMini() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

export default function IntroGalaxy({
  active,
  theme,
  onToggleTheme,
  onReveal,
  onFinish,
}) {
  const canvasRef = useRef(null);
  const startSwoopRef = useRef(null);
  const onRevealRef = useRef(onReveal);
  const onFinishRef = useRef(onFinish);
  onRevealRef.current = onReveal;
  onFinishRef.current = onFinish;

  const [uiVisible, setUiVisible] = useState(false);
  const [swooping, setSwooping] = useState(false);

  const handleTriggerSwoop = useCallback(() => {
    startSwoopRef.current?.();
  }, []);

  useEffect(() => {
    if (!active) {
      setUiVisible(false);
      setSwooping(false);
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const root = document.documentElement;
    let disposed = false;
    let rafId = 0;
    let mobile = window.innerWidth < 700;
    let cssWidth = Math.max(1, window.innerWidth);
    let cssHeight = Math.max(1, window.innerHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);

    let phase = 'form';
    let t0 = performance.now();
    let tSwoop = 0;
    let revealed = false;
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;

    let palette = readThemePalette();
    const starBuffers = generateStarBuffers(mobile);

    const startSwoop = () => {
      if (disposed || phase === 'swoop' || phase === 'done') return;
      phase = 'swoop';
      tSwoop = performance.now();
      setSwooping(true);
    };
    startSwoopRef.current = startSwoop;

    const finish = () => {
      if (disposed || phase === 'done') return;
      phase = 'done';
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      onFinishRef.current?.();
    };

    // Try GPU-accelerated WebGL first
    let renderer = null;
    try {
      renderer = new WebGLRenderer({
        canvas,
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
      });
    } catch (_) {
      renderer = null;
    }

    if (renderer) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(cssWidth, cssHeight, false);
      renderer.autoClear = true;

      const scene = new Scene();
      const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

      const bgColor = new Color(palette.bg.unit[0], palette.bg.unit[1], palette.bg.unit[2]);
      const inkColor = new Color(palette.ink.unit[0], palette.ink.unit[1], palette.ink.unit[2]);
      const accentColor = new Color(
        palette.accent.unit[0],
        palette.accent.unit[1],
        palette.accent.unit[2]
      );
      const flashColor = new Color(
        palette.isLight ? palette.bgRaised.unit[0] : 230 / 255,
        palette.isLight ? palette.bgRaised.unit[1] : 238 / 255,
        palette.isLight ? palette.bgRaised.unit[2] : 252 / 255
      );
      const centerUniform = new Vector2(cssWidth * 0.5, cssHeight * (mobile ? 0.4 : 0.46));
      const resolutionUniform = new Vector2(cssWidth, cssHeight);

      const bgGeom = new PlaneGeometry(1, 1);
      const bgMat = new ShaderMaterial({
        vertexShader: BG_VERTEX_SHADER,
        fragmentShader: BG_FRAGMENT_SHADER,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uBg: { value: bgColor },
          uInk: { value: inkColor },
          uAccent: { value: accentColor },
          uCenterPx: { value: centerUniform },
          uResolution: { value: resolutionUniform },
          uGlowRadius: { value: Math.min(cssWidth, cssHeight) * 0.16 },
          uFlash: { value: 0 },
          uSwoopU: { value: 0 },
          uLightMix: { value: palette.isLight ? 1 : 0 },
        },
      });
      const bgMesh = new Mesh(bgGeom, bgMat);
      bgMesh.frustumCulled = false;
      bgMesh.renderOrder = 0;
      scene.add(bgMesh);

      const quadGeom = new InstancedBufferGeometry();
      const quadPositions = new Float32Array([
        -1, -1, 0,
         1, -1, 0,
         1,  1, 0,
        -1,  1, 0,
      ]);
      const quadCoords = new Float32Array([
        -1, -1,
         1, -1,
         1,  1,
        -1,  1,
      ]);
      quadGeom.setAttribute('position', new BufferAttribute(quadPositions, 3));
      quadGeom.setAttribute('aQuad', new BufferAttribute(quadCoords, 2));
      quadGeom.setIndex([0, 1, 2, 0, 2, 3]);
      quadGeom.instanceCount = starBuffers.count;
      quadGeom.setAttribute('aStart', new InstancedBufferAttribute(starBuffers.startAttr, 3));
      quadGeom.setAttribute('aGoal', new InstancedBufferAttribute(starBuffers.goalAttr, 3));
      quadGeom.setAttribute('aParams', new InstancedBufferAttribute(starBuffers.paramsAttr, 4));
      quadGeom.setAttribute('aColorDark', new InstancedBufferAttribute(starBuffers.darkAttr, 3));
      quadGeom.setAttribute('aColorLight', new InstancedBufferAttribute(starBuffers.lightAttr, 3));

      const starMat = new ShaderMaterial({
        vertexShader: STAR_VERTEX_SHADER,
        fragmentShader: STAR_FRAGMENT_SHADER,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        side: DoubleSide,
        blending: palette.isLight ? NormalBlending : AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uPrevTime: { value: 0 },
          uCam: { value: 3.2 },
          uPrevCam: { value: 3.2 },
          uSpin: { value: 0 },
          uPrevSpin: { value: 0 },
          uTilt: { value: 1.0 },
          uYaw: { value: 0 },
          uFocal: { value: Math.min(cssWidth, cssHeight * 1.05) * 0.42 * 3.2 },
          uStreak: { value: 0 },
          uLightMix: { value: palette.isLight ? 1 : 0 },
          uCenterPx: { value: centerUniform },
          uResolution: { value: resolutionUniform },
        },
      });
      const starMesh = new Mesh(quadGeom, starMat);
      starMesh.frustumCulled = false;
      starMesh.renderOrder = 1;
      scene.add(starMesh);

      const flashGeom = new PlaneGeometry(1, 1);
      const flashMat = new ShaderMaterial({
        vertexShader: BG_VERTEX_SHADER,
        fragmentShader: FLASH_FRAGMENT_SHADER,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uFlashColor: { value: flashColor },
          uFlashAlpha: { value: 0 },
        },
      });
      const flashMesh = new Mesh(flashGeom, flashMat);
      flashMesh.frustumCulled = false;
      flashMesh.renderOrder = 2;
      flashMesh.visible = false;
      scene.add(flashMesh);

      const syncWebglTheme = () => {
        palette = readThemePalette();
        bgColor.setRGB(palette.bg.unit[0], palette.bg.unit[1], palette.bg.unit[2]);
        inkColor.setRGB(palette.ink.unit[0], palette.ink.unit[1], palette.ink.unit[2]);
        accentColor.setRGB(palette.accent.unit[0], palette.accent.unit[1], palette.accent.unit[2]);
        flashColor.setRGB(
          palette.isLight ? palette.bgRaised.unit[0] : 230 / 255,
          palette.isLight ? palette.bgRaised.unit[1] : 238 / 255,
          palette.isLight ? palette.bgRaised.unit[2] : 252 / 255
        );
        const lightFlag = palette.isLight ? 1 : 0;
        bgMat.uniforms.uLightMix.value = lightFlag;
        starMat.uniforms.uLightMix.value = lightFlag;
        const targetBlending = palette.isLight ? NormalBlending : AdditiveBlending;
        if (starMat.blending !== targetBlending) {
          starMat.blending = targetBlending;
          starMat.needsUpdate = true;
        }
      };

      const onResizeWebgl = () => {
        mobile = window.innerWidth < 700;
        cssWidth = Math.max(1, window.innerWidth);
        cssHeight = Math.max(1, window.innerHeight);
        dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
        renderer.setPixelRatio(dpr);
        renderer.setSize(cssWidth, cssHeight, false);
        resolutionUniform.set(cssWidth, cssHeight);
        centerUniform.set(cssWidth * 0.5, cssHeight * (mobile ? 0.4 : 0.46));
        starMat.uniforms.uFocal.value = Math.min(cssWidth, cssHeight * 1.05) * 0.42 * 3.2;
      };

      const renderWebgl = (now) => {
        if (disposed || phase === 'done') return;

        const t = (now - t0) / 1000;
        if (phase === 'form' && t > 3.4) {
          phase = 'hold';
          setUiVisible(true);
        }
        if (phase === 'hold' && t > 9) {
          startSwoop();
        }

        let ts = 0;
        let u = 0;
        let cam = 3.2;
        let flash = 0;
        let prevT = t;
        let prevCam = cam;
        let uPrev = 0;
        let isStreak = 0;

        if (phase === 'swoop') {
          ts = (now - tSwoop) / 1000;
          u = clamp01(ts / 2.1);
          cam = 3.2 - 3.05 * u * u * u;
          flash = clamp01((u - 0.72) / 0.26);
          if (u > 0.12) {
            isStreak = 1;
            const trailDt = 0.018 + 0.055 * u;
            prevT = Math.max(0, t - trailDt);
            uPrev = clamp01((ts - trailDt) / 2.1);
            prevCam = 3.2 - 3.05 * uPrev * uPrev * uPrev;
          }
          if (u > 0.86 && !revealed) {
            revealed = true;
            onRevealRef.current?.();
          }
          if (ts > 3.6) {
            finish();
            return;
          }
        }

        px += (tx - px) * 0.05;
        py += (ty - py) * 0.05;

        const spin = t * 0.16 + (phase === 'swoop' ? u * u * 5 : 0);
        const prevSpin = prevT * 0.16 + (phase === 'swoop' ? uPrev * uPrev * 5 : 0);

        bgMat.uniforms.uGlowRadius.value = Math.min(cssWidth, cssHeight) * (0.16 + u * u * 2.4);
        bgMat.uniforms.uFlash.value = flash;
        bgMat.uniforms.uSwoopU.value = u;

        starMat.uniforms.uTime.value = t;
        starMat.uniforms.uPrevTime.value = prevT;
        starMat.uniforms.uCam.value = cam;
        starMat.uniforms.uPrevCam.value = prevCam;
        starMat.uniforms.uSpin.value = spin;
        starMat.uniforms.uPrevSpin.value = prevSpin;
        starMat.uniforms.uTilt.value = 1.0 + py * 0.18;
        starMat.uniforms.uYaw.value = px * 0.25;
        starMat.uniforms.uStreak.value = isStreak;

        if (flash > 0.002) {
          flashMesh.visible = true;
          flashMat.uniforms.uFlashAlpha.value = flash * flash * 0.95;
        } else {
          flashMesh.visible = false;
        }

        renderer.render(scene, camera);
        rafId = window.requestAnimationFrame(renderWebgl);
      };

      const onPointerMove = (e) => {
        tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      };

      const onKeyDown = (e) => {
        if (e.key === 'Enter' && !disposed && phase !== 'swoop' && phase !== 'done') {
          const activeEl = document.activeElement;
          if (activeEl && activeEl.tagName === 'BUTTON') return;
          e.preventDefault();
          startSwoop();
        }
      };

      const themeObserver = new MutationObserver(syncWebglTheme);
      themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

      window.addEventListener('resize', onResizeWebgl, { passive: true });
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('keydown', onKeyDown);

      onResizeWebgl();
      rafId = window.requestAnimationFrame(renderWebgl);

      return () => {
        disposed = true;
        startSwoopRef.current = null;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        themeObserver.disconnect();
        window.removeEventListener('resize', onResizeWebgl);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('keydown', onKeyDown);
        bgGeom.dispose();
        bgMat.dispose();
        quadGeom.dispose();
        starMat.dispose();
        flashGeom.dispose();
        flashMat.dispose();
        renderer.dispose();
      };
    }

    // Canvas 2D fallback if WebGL is unavailable
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      onRevealRef.current?.();
      onFinishRef.current?.();
      return undefined;
    }

    let width = 0;
    let height = 0;
    const resize2d = () => {
      mobile = window.innerWidth < 700;
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      width = canvas.width = Math.floor(window.innerWidth * dpr);
      height = canvas.height = Math.floor(window.innerHeight * dpr);
    };

    const sync2dTheme = () => {
      palette = readThemePalette();
    };

    resize2d();
    ctx.fillStyle = palette.bg.hex;
    ctx.fillRect(0, 0, width, height);

    const frame2d = (now) => {
      if (disposed || phase === 'done') return;

      const t = (now - t0) / 1000;
      if (phase === 'form' && t > 3.4) {
        phase = 'hold';
        setUiVisible(true);
      }
      if (phase === 'hold' && t > 9) {
        startSwoop();
      }

      let ts = 0;
      let u = 0;
      let cam = 3.2;
      let flash = 0;

      if (phase === 'swoop') {
        ts = (now - tSwoop) / 1000;
        u = clamp01(ts / 2.1);
        cam = 3.2 - 3.05 * u * u * u;
        flash = clamp01((u - 0.72) / 0.26);
        if (u > 0.86 && !revealed) {
          revealed = true;
          onRevealRef.current?.();
        }
        if (ts > 3.6) {
          finish();
          return;
        }
      }

      px += (tx - px) * 0.05;
      py += (ty - py) * 0.05;

      const isLight = palette.isLight;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle =
        phase === 'swoop'
          ? `rgba(${palette.bg.rgb},${0.28 - 0.12 * u})`
          : palette.bg.hex;
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height * (mobile ? 0.4 : 0.46);
      const focal = Math.min(width, height * 1.05) * 0.42 * 3.2;
      const spin = t * 0.16 + (phase === 'swoop' ? u * u * 5 : 0);
      const sp = Math.sin(spin);
      const cp = Math.cos(spin);
      const tilt = 1.0 + py * 0.18;
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      const yaw = px * 0.25;

      ctx.globalCompositeOperation = isLight ? 'multiply' : 'lighter';
      const streak = phase === 'swoop' && u > 0.12;
      const stars = starBuffers.fallbackList;
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        const p = easeOutCubic(clamp01((t - s.d * 1.6) / 1.7));
        const x = s.sx + (s.gx - s.sx) * p;
        const y = s.sy + (s.gy - s.sy) * p;
        const z = s.sz + (s.gz - s.sz) * p;

        let rx = x * cp - z * sp;
        const rz = x * sp + z * cp;
        const yy = y * ct - rz * st;
        const zz = y * st + rz * ct;
        rx += yaw * zz * 0.3;

        const depth = zz + cam;
        if (depth < 0.06) {
          s.lv = false;
          continue;
        }
        const k = focal / depth;
        const X = cx + rx * k;
        const Y = cy + yy * k;
        if (X < -60 || X > width + 60 || Y < -60 || Y > height + 60) {
          s.lv = false;
          continue;
        }

        const size = s.sz2 * dpr * Math.min(1.8, 1.6 / depth + 0.3);
        ctx.globalAlpha = s.al * (0.75 + 0.25 * Math.sin(t * 2.4 + s.ph)) * Math.min(1, p * 1.6);
        const col = isLight ? s.lightCss : s.darkCss;

        if (streak && s.lv) {
          ctx.strokeStyle = col;
          ctx.lineWidth = Math.max(0.6, size * 0.7);
          ctx.beginPath();
          ctx.moveTo(s.lx, s.ly);
          ctx.lineTo(X, Y);
          ctx.stroke();
        } else {
          ctx.fillStyle = col;
          ctx.fillRect(X - size / 2, Y - size / 2, size, size);
        }
        s.lx = X;
        s.ly = Y;
        s.lv = true;
      }

      ctx.globalAlpha = 1;
      if (flash > 0) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = isLight
          ? `rgba(${palette.bgRaised.rgb},${flash * flash * 0.95})`
          : `rgba(230,238,252,${flash * flash * 0.95})`;
        ctx.fillRect(0, 0, width, height);
      }

      rafId = window.requestAnimationFrame(frame2d);
    };

    const onPointerMove = (e) => {
      tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    const onKeyDown = (e) => {
      if (e.key === 'Enter' && !disposed && phase !== 'swoop' && phase !== 'done') {
        const activeEl = document.activeElement;
        if (activeEl && activeEl.tagName === 'BUTTON') return;
        e.preventDefault();
        startSwoop();
      }
    };

    const themeObserver = new MutationObserver(sync2dTheme);
    themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    window.addEventListener('resize', resize2d, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    rafId = window.requestAnimationFrame(frame2d);

    return () => {
      disposed = true;
      startSwoopRef.current = null;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      themeObserver.disconnect();
      window.removeEventListener('resize', resize2d);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [active]);

  if (!active) return null;

  return (
    <div className={`intro-galaxy${swooping ? ' is-swooping' : ''}`}>
      <canvas ref={canvasRef} className="intro-canvas" aria-hidden="true" />

      <div className={`intro-ui${uiVisible ? ' is-visible' : ''}${swooping ? ' is-hiding' : ''}`}>
        <h2 className="intro-name">Mukesh Joshi</h2>
        <p className="intro-role">Software Developer · React · FastAPI</p>
        <button
          type="button"
          className="intro-enter"
          onClick={handleTriggerSwoop}
        >
          Enter
        </button>
      </div>

      <button
        type="button"
        className={`intro-theme${swooping ? ' is-hiding' : ''}`}
        onClick={(e) => onToggleTheme?.(e)}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      >
        {theme === 'dark' ? <IconSunMini /> : <IconMoonMini />}
        <span>Theme</span>
      </button>

      <button
        type="button"
        className={`intro-skip${swooping ? ' is-hiding' : ''}`}
        onClick={handleTriggerSwoop}
      >
        Skip
      </button>
    </div>
  );
}
