const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const rand = (min, max) => min + Math.random() * (max - min);
const gaussRand = () => (Math.random() + Math.random() + Math.random()) / 3 - 0.5;
export const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);

let threeModulePromise = null;
// Monotonic session-wide adaptive quality tier:
// 0 = full quality, 1 = DPR capped at 1, 2 = DPR <= 1 + reduced star count
let sessionQualityTier = 0;

export function loadThree() {
  if (!threeModulePromise) {
    threeModulePromise = import('./threeSlim.js');
  }
  return threeModulePromise;
}

export function isThreeLoaded() {
  return Boolean(threeModulePromise);
}

export function isLowSpecDevice() {
  if (typeof navigator === 'undefined') return false;
  const lowCores =
    typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
  const lowMemory =
    typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4;
  return lowCores || lowMemory;
}

export function getEffectiveDpr(isMobile, tier = sessionQualityTier) {
  const rawDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const cap = tier >= 1 ? 1 : isMobile ? 1.5 : 2;
  return Math.min(rawDpr, cap);
}

export function getDesiredStarCount(isMobile, tier = sessionQualityTier) {
  const base = isLowSpecDevice() ? 1000 : isMobile ? 1500 : 2800;
  if (tier >= 2) {
    return Math.min(base, Math.max(500, Math.round(base * 0.55)));
  }
  return base;
}

export function getSessionQualityTier() {
  return sessionQualityTier;
}

export function createAdaptiveQualityMonitor({ onDropDpr, onDropStars }) {
  let avgFrameMs = 16.7;
  let above24MsDuration = 0;
  let lastNow = 0;

  return {
    reset() {
      lastNow = 0;
      avgFrameMs = 16.7;
      above24MsDuration = 0;
    },
    sample(now) {
      if (!lastNow) {
        lastNow = now;
        return;
      }
      const deltaMs = now - lastNow;
      lastNow = now;

      // Ignore tab switches, pauses, or huge timer stalls
      if (deltaMs <= 0 || deltaMs > 250) return;

      avgFrameMs = avgFrameMs * 0.88 + deltaMs * 0.12;

      if (avgFrameMs > 24) {
        above24MsDuration += deltaMs;
        if (above24MsDuration >= 1000) {
          above24MsDuration = 0;
          avgFrameMs = 16.7;
          if (sessionQualityTier < 1) {
            sessionQualityTier = 1;
            onDropDpr?.();
          } else if (sessionQualityTier < 2) {
            sessionQualityTier = 2;
            onDropStars?.();
          }
        }
      } else {
        above24MsDuration = Math.max(0, above24MsDuration - deltaMs * 0.5);
      }
    },
  };
}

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

export function readThemePalette() {
  const root = document.documentElement;
  const isLight = root.getAttribute('data-theme') === 'light';
  const styles = getComputedStyle(root);
  const bg = parseCssColorToRgbTuple(
    styles.getPropertyValue('--bg'),
    isLight
      ? { hex: '#f2f1ee', rgb: '242,241,238', unit: [242 / 255, 241 / 255, 238 / 255] }
      : { hex: '#070709', rgb: '7,7,9', unit: [7 / 255, 7 / 255, 9 / 255] }
  );
  const bgRaised = parseCssColorToRgbTuple(
    styles.getPropertyValue('--bg-raised'),
    isLight
      ? { hex: '#faf9f7', rgb: '250,249,247', unit: [250 / 255, 249 / 255, 247 / 255] }
      : { hex: '#101012', rgb: '16,16,18', unit: [16 / 255, 16 / 255, 18 / 255] }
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
  const warmAccent = !core && Math.random() < 0.24;
  let darkHsl;
  if (core) {
    darkHsl = [38, 28, rand(90, 98)];
  } else if (warmAccent) {
    darkHsl = [rand(24, 36), 90, rand(64, 78)];
  } else if (Math.random() < 0.18) {
    darkHsl = [210, 20, rand(90, 96)];
  } else if (radial < 0.45) {
    darkHsl = [rand(204, 214), 100, rand(72, 86)];
  } else {
    darkHsl = [rand(210, 222), 96, rand(58, 74)];
  }

  let lightHsl;
  if (core) {
    lightHsl = [226, 65, rand(14, 24)];
  } else if (warmAccent) {
    lightHsl = [rand(22, 32), 82, rand(34, 46)];
  } else if (Math.random() < 0.18) {
    lightHsl = [235, 16, 14];
  } else if (radial < 0.45) {
    lightHsl = [rand(212, 220), 94, rand(32, 46)];
  } else {
    lightHsl = [rand(216, 226), 90, rand(26, 40)];
  }

  return {
    darkRgb: hslToRgbUnit(darkHsl[0], darkHsl[1], darkHsl[2]),
    lightRgb: hslToRgbUnit(lightHsl[0], lightHsl[1], lightHsl[2]),
    darkCss: `hsl(${darkHsl[0].toFixed(1)} ${darkHsl[1]}% ${darkHsl[2].toFixed(1)}%)`,
    lightCss: `hsl(${lightHsl[0].toFixed(1)} ${lightHsl[1]}% ${lightHsl[2].toFixed(1)}%)`,
  };
}

export function generateStarBuffers(count) {
  const startAttr = new Float32Array(count * 3);
  const goalAttr = new Float32Array(count * 3);
  const paramsAttr = new Float32Array(count * 4);
  const darkAttr = new Float32Array(count * 3);
  const lightAttr = new Float32Array(count * 3);
  const fallbackList = new Array(count);

  const spiralTwist = (r) => Math.log(1 + r * 2.55) * 2.75;

  // Star-forming knots placed cleanly along the two primary arms + two secondary spurs
  const knots = [];
  for (let k = 0; k < 16; k += 1) {
    const isPrimary = k < 12;
    const armIdx = k % 2;
    const armOffset = isPrimary ? armIdx * Math.PI : armIdx * Math.PI + Math.PI * 0.48;
    const rKnot = rand(0.42, 2.08);
    const thetaKnot = armOffset + spiralTwist(rKnot) + gaussRand() * 0.12;
    knots.push({
      x: Math.cos(thetaKnot) * rKnot,
      z: Math.sin(thetaKnot) * rKnot,
      r: rKnot / 2.3,
    });
  }

  for (let i = 0; i < count; i += 1) {
    const roll = Math.random();
    let gx;
    let gy;
    let gz;
    let radial;
    let core = false;
    let knotStar = false;

    if (roll < 0.18) {
      // Smooth 3D central galactic bulge (no cross/bar alignment)
      core = true;
      radial = Math.pow(Math.random(), 1.85) * 0.2;
      const rCore = radial * 1.85;
      const theta = rand(0, Math.PI * 2);
      const phi = Math.acos(rand(-1, 1));
      gx = Math.sin(phi) * Math.cos(theta) * rCore;
      gz = Math.sin(phi) * Math.sin(theta) * rCore;
      gy = Math.cos(phi) * rCore * 0.42;
    } else if (roll < 0.40) {
      // Bright star-forming knots hugging the spiral ridge
      knotStar = true;
      const knot = knots[i % knots.length];
      radial = clamp01(knot.r);
      const jitterR = rand(0.015, 0.13);
      const jitterA = rand(0, Math.PI * 2);
      gx = knot.x + Math.cos(jitterA) * jitterR;
      gz = knot.z + Math.sin(jitterA) * jitterR;
      gy = gaussRand() * 0.07;
    } else if (roll < 0.91) {
      // Structured logarithmic spiral arms: 2 primary + 2 finer secondary spurs
      const isPrimaryArm = Math.random() < 0.68;
      const armBase = isPrimaryArm
        ? (i % 2) * Math.PI
        : (i % 2) * Math.PI + Math.PI * 0.48;
      radial = 0.13 + Math.pow(Math.random(), 0.82) * 0.87;
      const r = radial * 2.32;
      const crossSpread = gaussRand() * (isPrimaryArm ? 0.2 + radial * 0.34 : 0.15 + radial * 0.26);
      const angle = armBase + spiralTwist(r) + crossSpread;
      const radiusNoise = gaussRand() * (0.05 + radial * 0.09);
      const rFinal = Math.max(0.22, r + radiusNoise);
      gx = Math.cos(angle) * rFinal;
      gz = Math.sin(angle) * rFinal;
      gy = gaussRand() * (0.07 + radial * 0.11);
    } else {
      // Sparse outer disk/halo field stars for photographic depth
      radial = rand(0.25, 1.0);
      const rField = radial * 2.45;
      const theta = rand(0, Math.PI * 2);
      gx = Math.cos(theta) * rField;
      gz = Math.sin(theta) * rField;
      gy = gaussRand() * 0.24;
    }

    const a = rand(0, Math.PI * 2);
    const e = rand(-0.9, 0.9);
    const R = rand(4.5, 11);
    const sx = Math.cos(a) * Math.cos(e) * R;
    const sy = Math.sin(e) * R * 0.6;
    const sz = Math.sin(a) * Math.cos(e) * R;

    const d = (core ? 0.08 : 0.16 + radial * 0.56) + Math.random() * 0.18;
    const heroStar = knotStar ? Math.random() < 0.34 : !core && Math.random() < 0.08;
    const sz2 = core
      ? rand(1.6, 3.0)
      : heroStar
        ? rand(2.8, 4.6)
        : rand(1.15, 2.3);
    const al = core ? rand(0.86, 1) : heroStar ? rand(0.92, 1) : rand(0.6, 0.96);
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

export const BG_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
  }
`;

export const BG_FRAGMENT_SHADER = `
  uniform vec3 uBg;
  uniform vec3 uInk;
  uniform vec3 uAccent;
  uniform vec2 uCenterPx;
  uniform vec2 uResolution;
  uniform float uGlowRadius;
  uniform float uGlowGain;
  uniform float uFlash;
  uniform float uSwoopU;
  uniform float uLightMix;
  varying vec2 vUv;

  void main() {
    vec2 fragPx = vec2(vUv.x * uResolution.x, (1.0 - vUv.y) * uResolution.y);
    float dist = length(fragPx - uCenterPx);
    float normDist = dist / max(1.0, uGlowRadius);

    // Smooth exponential nucleus + corona (no hard circular edge) revealed once galaxy forms
    float wNucleus = exp(-normDist * normDist * 14.0) * uGlowGain;
    float wCore = exp(-normDist * normDist * 2.8) * uGlowGain;
    float wHalo = exp(-normDist * normDist * 0.65) * uGlowGain;

    vec3 coreCol = mix(uInk, uAccent, uLightMix);
    float nucleusAlpha = mix(0.56 + uFlash * 0.50, 0.16 + uFlash * 0.28, uLightMix);
    float coreAlpha = mix(0.22 + uFlash * 0.45, 0.14 + uFlash * 0.30, uLightMix);
    float midAlpha = mix(0.025, 0.07, uLightMix) + uSwoopU * 0.18;

    vec3 col = uBg;
    if (uLightMix < 0.5) {
      col += uInk * (nucleusAlpha * wNucleus) + coreCol * (coreAlpha * wCore) + uAccent * (midAlpha * wHalo);
    } else {
      col = mix(col, coreCol, clamp((nucleusAlpha * wNucleus + coreAlpha * wCore) * 0.42, 0.0, 1.0));
      col = mix(col, uAccent, clamp(midAlpha * wHalo * 0.38, 0.0, 1.0));
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

export const STAR_VERTEX_SHADER = `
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
  varying float vLightMix;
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

    float starSize = aParams.y * min(2.8, 2.3 / currDepth + 0.55);
    float halfSize = max(1.5, starSize * 1.35);
    float alpha = aParams.z * (0.82 + 0.18 * sin(uTime * 2.4 + aParams.w)) * min(1.0, currProg * 1.6);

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
    vLightMix = uLightMix;
    vColor = mix(aColorDark, aColorLight, uLightMix);
  }
`;

export const STAR_FRAGMENT_SHADER = `
  uniform float uStreak;
  varying vec2 vQuad;
  varying float vAlpha;
  varying float vLightMix;
  varying vec3 vColor;

  void main() {
    if (vAlpha <= 0.004) discard;
    float alpha = vAlpha;
    vec3 col = vColor;
    if (uStreak > 0.5) {
      float edge = 1.0 - smoothstep(0.45, 1.0, abs(vQuad.x));
      float tailFade = mix(1.0, 0.16, vQuad.y * 0.5 + 0.5);
      alpha *= edge * tailFade;
    } else {
      float r = length(vQuad);
      if (r > 1.0) discard;
      float halo = pow(max(0.0, 1.0 - r), 2.35) * 0.85;
      float hotCore = smoothstep(0.38, 0.0, r);
      alpha *= clamp(halo + hotCore * 0.95, 0.0, 1.0);
      col = mix(col, vec3(1.0), hotCore * (1.0 - vLightMix) * 0.85);
    }
    gl_FragColor = vec4(col, alpha);
  }
`;

export const FLASH_FRAGMENT_SHADER = `
  uniform vec3 uFlashColor;
  uniform float uFlashAlpha;
  void main() {
    if (uFlashAlpha <= 0.002) discard;
    gl_FragColor = vec4(uFlashColor, uFlashAlpha);
  }
`;

/**
 * Create a Three.js WebGL galaxy instance with shared shaders, theme sync,
 * adaptive quality, and forced WebGL context cleanup.
 */
export function createWebGLGalaxy(THREE, canvas, starBuffers, { withFlash = false } = {}) {
  const {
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
  } = THREE;

  let renderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'default',
    });
  } catch (_) {
    return null;
  }

  let palette = readThemePalette();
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
  const centerUniform = new Vector2(1, 1);
  const resolutionUniform = new Vector2(1, 1);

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
      uGlowRadius: { value: 180 },
      uGlowGain: { value: 0 },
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
      uFocal: { value: 600 },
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

  let flashGeom = null;
  let flashMat = null;
  let flashMesh = null;
  if (withFlash) {
    flashGeom = new PlaneGeometry(1, 1);
    flashMat = new ShaderMaterial({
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
    flashMesh = new Mesh(flashGeom, flashMat);
    flashMesh.frustumCulled = false;
    flashMesh.renderOrder = 2;
    flashMesh.visible = false;
    scene.add(flashMesh);
  }

  let cssW = 1;
  let cssH = 1;
  let isMobile = false;

  const resize = (width, height, centerYRatio) => {
    cssW = Math.max(1, width);
    cssH = Math.max(1, height);
    isMobile = cssW < 700;
    const dpr = getEffectiveDpr(isMobile);
    renderer.setPixelRatio(dpr);
    renderer.setSize(cssW, cssH, false);
    resolutionUniform.set(cssW, cssH);
    centerUniform.set(cssW * 0.5, cssH * centerYRatio);
    starMat.uniforms.uFocal.value = Math.min(cssW, cssH * 1.05) * 0.42 * 3.2;
  };

  const syncTheme = () => {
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

  const renderFrame = ({
    t,
    prevT = t,
    cam = 3.2,
    prevCam = 3.2,
    spin,
    prevSpin = spin,
    tilt = 1.0,
    yaw = 0,
    isStreak = 0,
    swoopU = 0,
    flash = 0,
  }) => {
    const formation = clamp01((t - 2.0) / 1.4);
    const glowGain = Math.max(formation * formation * (3 - 2 * formation), clamp01(swoopU * 3));
    bgMat.uniforms.uGlowRadius.value = Math.min(cssW, cssH) * (0.24 + swoopU * swoopU * 2.4);
    bgMat.uniforms.uGlowGain.value = glowGain;
    bgMat.uniforms.uFlash.value = flash;
    bgMat.uniforms.uSwoopU.value = swoopU;

    starMat.uniforms.uTime.value = t;
    starMat.uniforms.uPrevTime.value = prevT;
    starMat.uniforms.uCam.value = cam;
    starMat.uniforms.uPrevCam.value = prevCam;
    starMat.uniforms.uSpin.value = spin;
    starMat.uniforms.uPrevSpin.value = prevSpin;
    starMat.uniforms.uTilt.value = tilt;
    starMat.uniforms.uYaw.value = yaw;
    starMat.uniforms.uStreak.value = isStreak;

    if (flashMesh && flashMat) {
      if (flash > 0.002) {
        flashMesh.visible = true;
        flashMat.uniforms.uFlashAlpha.value = flash * flash * 0.95;
      } else {
        flashMesh.visible = false;
      }
    }

    renderer.render(scene, camera);
  };

  const qualityMonitor = createAdaptiveQualityMonitor({
    onDropDpr: () => {
      renderer.setPixelRatio(getEffectiveDpr(isMobile));
      renderer.setSize(cssW, cssH, false);
    },
    onDropStars: () => {
      quadGeom.instanceCount = Math.min(
        starBuffers.count,
        getDesiredStarCount(isMobile)
      );
    },
  });

  const dispose = () => {
    bgGeom.dispose();
    bgMat.dispose();
    quadGeom.dispose();
    starMat.dispose();
    flashGeom?.dispose();
    flashMat?.dispose();
    renderer.dispose();
    try {
      renderer.forceContextLoss();
    } catch (_) {}
  };

  return {
    resize,
    syncTheme,
    renderFrame,
    sampleQuality: qualityMonitor.sample,
    resetQualityWindow: qualityMonitor.reset,
    dispose,
  };
}

/**
 * Shared Canvas 2D fallback renderer for both IntroGalaxy and HeroGalaxy
 * when WebGL context creation fails.
 */
export function create2DGalaxy(canvas, starBuffers) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  let palette = readThemePalette();
  let cssWidth = 1;
  let cssHeight = 1;
  let width = 1;
  let height = 1;
  let dpr = 1;
  let activeCount = starBuffers.count;

  const resize = (w, h) => {
    cssWidth = Math.max(1, w);
    cssHeight = Math.max(1, h);
    const mobile = cssWidth < 700;
    dpr = getEffectiveDpr(mobile);
    width = canvas.width = Math.max(1, Math.floor(cssWidth * dpr));
    height = canvas.height = Math.max(1, Math.floor(cssHeight * dpr));
  };

  const syncTheme = () => {
    palette = readThemePalette();
  };

  const renderFrame = ({
    t,
    cam = 3.2,
    spin,
    tilt = 1.0,
    yaw = 0,
    centerYRatio,
    isStreak = 0,
    swoopU = 0,
    flash = 0,
  }) => {
    const isLight = palette.isLight;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle =
      swoopU > 0
        ? `rgba(${palette.bg.rgb},${0.28 - 0.12 * swoopU})`
        : palette.bg.hex;
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height * centerYRatio;
    const focal = Math.min(width, height * 1.05) * 0.42 * 3.2;
    const sp = Math.sin(spin);
    const cp = Math.cos(spin);
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);

    ctx.globalCompositeOperation = isLight ? 'multiply' : 'lighter';
    const stars = starBuffers.fallbackList;
    const limit = Math.min(activeCount, stars.length);

    for (let i = 0; i < limit; i += 1) {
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

      const size = s.sz2 * dpr * Math.min(2.2, 1.9 / depth + 0.45);
      ctx.globalAlpha = s.al * (0.82 + 0.18 * Math.sin(t * 2.4 + s.ph)) * Math.min(1, p * 1.6);
      const col = isLight ? s.lightCss : s.darkCss;

      if (isStreak && s.lv) {
        ctx.strokeStyle = col;
        ctx.lineWidth = Math.max(0.6, size * 0.7);
        ctx.beginPath();
        ctx.moveTo(s.lx, s.ly);
        ctx.lineTo(X, Y);
        ctx.stroke();
      } else {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(X, Y, Math.max(0.9, size * 0.65), 0, Math.PI * 2);
        ctx.fill();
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
  };

  const qualityMonitor = createAdaptiveQualityMonitor({
    onDropDpr: () => {
      resize(cssWidth, cssHeight);
    },
    onDropStars: () => {
      activeCount = Math.min(activeCount, getDesiredStarCount(cssWidth < 700));
    },
  });

  return {
    resize,
    syncTheme,
    renderFrame,
    sampleQuality: qualityMonitor.sample,
    resetQualityWindow: qualityMonitor.reset,
    dispose: () => {},
  };
}
