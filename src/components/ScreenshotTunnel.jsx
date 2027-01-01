import { useEffect, useRef, useState } from 'react';
import { POSTER_ASPECT, renderPosterCanvas } from '../data/serviceCards.js';

const clamp = (val, min, max) => (val < min ? min : val > max ? max : val);
const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / Math.max(edge1 - edge0, 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
};
const isPowerOf2 = (value) => (value & (value - 1)) === 0;

// Shared decoded Image cache so Intro -> Hero transition displays screenshots instantly
const IMAGE_CACHE = new Map();

function loadCachedImage(src, onLoad) {
  const existing = IMAGE_CACHE.get(src);
  if (existing?.complete && existing.naturalWidth > 0) {
    onLoad(existing);
    return () => {};
  }

  let cancelled = false;
  const img = existing || new Image();
  if (!existing) {
    img.decoding = 'async';
    img.crossOrigin = 'anonymous';
    IMAGE_CACHE.set(src, img);
  }

  const handleLoad = () => {
    if (!cancelled && img.naturalWidth > 0) {
      onLoad(img);
    }
  };

  img.addEventListener('load', handleLoad, { once: true });
  if (!existing) {
    img.src = src;
  } else if (img.complete && img.naturalWidth > 0) {
    handleLoad();
  }

  return () => {
    cancelled = true;
    img.removeEventListener('load', handleLoad);
  };
}

// Concave cylindrical lens curve parameters:
//   scaleY(t) = 1 + CY2*t^2 + CY4*t^4   (vertical flare height toward camera)
//   scaleX(t) = 1 + CX2*t^2 + CX4*t^4   (panoramic horizontal perspective stretch toward wings)
//   posX(t)   = t * (1 + (CX2/3)*t^2 + (CX4/5)*t^4)   [exact integral of scaleX(t) -> uniform gaps!]
const CURVE_CY2 = 0.88;
const CURVE_CY4 = 5.2;
const CURVE_CX2 = 1.2;
const CURVE_CX4 = 7.6;
const W_OVER_H = POSTER_ASPECT;
const GAP_FRAC = 0.08;

// Symmetric edge exit slit-scan, stepped echo & chromatic fringe tuning
const edgeStart = 0.55;     // where the edge distortion begins (0 = center, 1 = edge)
const smearStrength = 0.35; // how far pixels stretch horizontally toward the edge
const ghostSamples = 20;    // number of stepped trailing echoes
const ghostSpacing = 0.015; // spacing between echo slices
const chromaOffset = 0.008; // subtle cyan/orange RGB edge split

function evalCurveScaleY(t) {
  const t2 = t * t;
  return 1.0 + CURVE_CY2 * t2 + CURVE_CY4 * t2 * t2;
}

function evalCurvePosX(t) {
  const t2 = t * t;
  return t * (1.0 + (CURVE_CX2 / 3.0) * t2 + (CURVE_CX4 / 5.0) * t2 * t2);
}

function getLayoutConfig(mode, width, height) {
  // Responsive center card height & density so 9-12 cards curve dramatically on desktop
  // and 5-6 cards sweep gracefully on mobile without clipping hero buttons.
  const isMobile = width < 640;
  const isTablet = width >= 640 && width < 1024;
  const isShort = height < 620;

  if (mode === 'hero') {
    if (isMobile) {
      return {
        h0: clamp(height * 0.076, 48, 62),
        kRef: 3.3,
        horizonY: 0.77,
        blurStart: 0.52,
      };
    }
    if (isTablet) {
      return {
        h0: clamp(height * 0.080, 56, 70),
        kRef: 4.8,
        horizonY: 0.73,
        blurStart: 0.56,
      };
    }
    if (height < 760) {
      return {
        h0: clamp(height * 0.082, 52, 62),
        kRef: clamp(width / 225, 5.4, 6.2),
        horizonY: 0.73,
        blurStart: 0.59,
      };
    }
    return {
      h0: clamp(height * 0.086, 66, 94),
      kRef: clamp(width / 238, 5.7, 6.5),
      horizonY: 0.70,
      blurStart: 0.59,
    };
  }

  // Full-viewport intro mode (matching bold sweeping scale)
  if (isMobile) {
    return {
      h0: clamp(height * 0.080, 52, 66),
      kRef: 3.2,
      horizonY: 0.72,
      blurStart: 0.52,
    };
  }
  return {
    h0: clamp(height * 0.088, 68, 96),
    kRef: clamp(width / 238, 5.6, 6.5),
    horizonY: 0.69,
    blurStart: 0.59,
  };
}

function wrapSlotOffset(delta, count) {
  let d = delta % count;
  if (d > count * 0.5) d -= count;
  if (d < -count * 0.5) d += count;
  return d;
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function buildPlaceholderCanvas(item, isDark) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = isDark ? '#141418' : '#e6e4df';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.fillStyle = isDark ? '#1d1d24' : '#dad7d0';
  ctx.fillRect(0, 0, c.width, 54);
  ctx.fillStyle = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(16,16,20,0.12)';
  ctx.fillRect(22, 20, 92, 14);
  ctx.fillRect(22, 92, 196, 26);
  ctx.fillRect(22, 142, 280, 16);
  ctx.fillRect(22, 196, c.width - 44, 244);

  ctx.fillStyle = isDark ? 'rgba(242,241,238,0.68)' : 'rgba(16,16,20,0.60)';
  ctx.font = '600 22px Inter, system-ui, sans-serif';
  ctx.fillText(item.projectName, 24, c.height - 34);
  return c;
}

function buildCardImageCanvas(img, isDark) {
  // Power-of-two (512x512) texture for WebGL1 mipmap completeness.
  // The curved 16:10 quad restores true screenshot proportions seamlessly.
  const w = 512;
  const h = 512;
  const targetRatio = 1.6;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = isDark ? '#141418' : '#e9e8e4';
  ctx.fillRect(0, 0, w, h);

  const natW = img.naturalWidth || 480;
  const natH = img.naturalHeight || 300;
  const imgRatio = natW / Math.max(natH, 1);
  let sx = 0;
  let sy = 0;
  let sw = natW;
  let sh = natH;

  if (imgRatio > targetRatio) {
    sw = sh * targetRatio;
    sx = (natW - sw) * 0.5;
  } else if (imgRatio < targetRatio) {
    sh = sw / targetRatio;
    sy = 0;
  }

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  return c;
}

function buildRingSlots(items) {
  if (!items || !items.length) return [];
  // Double unique items symmetrically so identical screenshots sit 180° apart
  const targetSlots = items.length <= 16 ? items.length * 2 : items.length;
  return Array.from({ length: targetSlots }, (_, idx) => items[idx % items.length]);
}

export default function ScreenshotTunnel({
  items = [],
  mode = 'hero',
  active = true,
  paused = false,
  exiting = false,
  interactive = true,
  initialVelocity = 0,
  autoDriftSlotsPerSec = 0.38,
  motionStateRef = null,
  onSelectItem,
  onReadyProgress,
  className = '',
  ariaLabel = 'Interactive project screenshot tunnel',
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const pillRef = useRef(null);

  const onSelectItemRef = useRef(onSelectItem);
  const onReadyProgressRef = useRef(onReadyProgress);
  const pausedRef = useRef(paused);
  const exitingRef = useRef(exiting);
  const interactiveRef = useRef(interactive);
  const syncLoopRef = useRef(null);

  onSelectItemRef.current = onSelectItem;
  onReadyProgressRef.current = onReadyProgress;
  pausedRef.current = paused;
  exitingRef.current = exiting;
  interactiveRef.current = interactive;

  const [hoveredItem, setHoveredItem] = useState(null);

  useEffect(() => {
    syncLoopRef.current?.();
  }, [paused, exiting]);

  useEffect(() => {
    if (!active || !items.length) {
      setHoveredItem(null);
      syncLoopRef.current = null;
      return undefined;
    }

    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;

    const slots = buildRingSlots(items);
    const count = slots.length;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let disposed = false;
    let rafId = 0;
    let inViewport = true;
    let enterProgress = mode === 'intro' ? 0 : 0.35;

    // Track scroll position in "slot units" so physics matches video feel precisely
    let scrollSlots = mode === 'hero' ? 1.2 : 0.0;
    // Note: in video, cards drift smoothly LEFT -> RIGHT (+scrollSlots)
    const AUTO_DRIFT = reducedMotion ? 0 : autoDriftSlotsPerSec;
    let velocitySlots = reducedMotion ? 0 : initialVelocity;
    let isDragging = false;
    let lastX = 0;
    let lastMs = 0;
    let dragDist = 0;
    let hoveredIdx = -1;

    let viewWidth = Math.max(1, wrap.clientWidth || window.innerWidth);
    let viewHeight = Math.max(1, wrap.clientHeight || window.innerHeight);
    let layout = getLayoutConfig(mode, viewWidth, viewHeight);
    let isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    const loadedImages = new Array(items.length).fill(null);
    const cardCanvases = items.map((item) =>
      typeof item.painter === 'function'
        ? renderPosterCanvas(item.painter)
        : buildPlaceholderCanvas(item, isDark)
    );

    // WebGL1 state
    let useWebGL = false;
    let gl = null;
    let program = null;
    let vs = null;
    let fs = null;
    let vbo = null;
    let ibo = null;
    let indexCount = 0;
    let textures = [];
    let aUvLoc = -1;
    let uSlotOffsetLoc = null;
    let uHalfSlotWLoc = null;
    let uKRefLoc = null;
    let uViewSizeLoc = null;
    let uH0Loc = null;
    let uSlotPxLoc = null;
    let uHorizonYLoc = null;
    let uDropPxLoc = null;
    let uHoverLoc = null;
    let uTexLoc = null;
    let uAlphaLoc = null;
    let uBlurExtraLoc = null;
    let uBlurStartLoc = null;
    let uIsEchoLoc = null;
    let uIsDarkLoc = null;
    let uRimStrengthLoc = null;
    let anisoExt = null;
    let maxAniso = 0;
    let ctx2d = null;

    const uploadCanvasToTexture = (tex, srcCanvas) => {
      if (!gl || !tex) return;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (isPowerOf2(srcCanvas.width) && isPowerOf2(srcCanvas.height)) {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        if (anisoExt && maxAniso > 0) {
          gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, maxAniso);
        }
        gl.generateMipmap(gl.TEXTURE_2D);
      } else {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      }
    };

    const refreshTheme = () => {
      isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      items.forEach((item, idx) => {
        if (typeof item.painter === 'function') return;
        if (!loadedImages[idx]) {
          const ph = buildPlaceholderCanvas(item, isDark);
          cardCanvases[idx] = ph;
          if (useWebGL && textures[idx]) {
            uploadCanvasToTexture(textures[idx], ph);
          }
        }
      });
      if (!rafId) drawFrame(0);
    };

    const compileShader = (type, src) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const msg = gl.getShaderInfoLog(shader) || 'Shader compile failed';
        gl.deleteShader(shader);
        throw new Error(msg);
      }
      return shader;
    };

    const initWebGL = () => {
      try {
        gl =
          canvas.getContext('webgl', {
            alpha: true,
            antialias: true,
            premultipliedAlpha: true,
            powerPreference: 'high-performance',
          }) ||
          canvas.getContext('experimental-webgl', {
            alpha: true,
            antialias: true,
            premultipliedAlpha: true,
          });
        if (!gl) return false;

        // Per-vertex concave IMAX bowl projection with panoramic horizontal perspective stretch on outer wings
        const vsSource = `
          attribute vec2 aUv;
          uniform float uSlotOffset;
          uniform float uHalfSlotW;
          uniform float uKRef;
          uniform vec2 uViewSize;
          uniform float uH0;
          uniform float uSlotPx;
          uniform float uHorizonY;
          uniform float uDropPx;
          uniform float uHover;
          varying vec2 vUv;
          varying float vNdcX;
          varying float vCardH;

          void main() {
            float slot = uSlotOffset + (aUv.x - 0.5) * 2.0 * uHalfSlotW;
            float t = slot / uKRef;
            float t2 = t * t;
            float scY = 1.0 + ${CURVE_CY2.toFixed(2)} * t2 + ${CURVE_CY4.toFixed(2)} * t2 * t2;
            float posXNorm = t * (1.0 + (${(CURVE_CX2 / 3.0).toFixed(4)}) * t2 + (${(CURVE_CX4 / 5.0).toFixed(4)}) * t2 * t2);

            float xPx = uViewSize.x * 0.5 + posXNorm * (uSlotPx * uKRef);
            float cardH = uH0 * scY;
            float yCenterPx = uViewSize.y * uHorizonY + uDropPx - uHover * min(16.0, cardH * 0.14);
            float yPx = yCenterPx + (aUv.y - 0.5) * cardH;

            float ndcX = (xPx / max(uViewSize.x, 1.0)) * 2.0 - 1.0;
            float ndcY = 1.0 - (yPx / max(uViewSize.y, 1.0)) * 2.0;

            vUv = aUv;
            vNdcX = ndcX;
            vCardH = cardH;
            gl_Position = vec4(ndcX, ndcY, 0.0, 1.0);
          }
        `;

        // Symmetric slit-scan pixel extrusion, 20-tap stepped horizontal echo trail & cyan/orange chroma fringe
        const fsSource = `
          precision highp float;
          uniform sampler2D uTex;
          uniform float uHover;
          uniform float uAlpha;
          uniform float uBlurExtra;
          uniform float uBlurStart;
          uniform float uIsEcho;
          uniform float uIsDark;
          uniform float uRimStrength;
          varying vec2 vUv;
          varying float vNdcX;
          varying float vCardH;

          float sdRoundedBox(vec2 p, vec2 b, float r) {
            vec2 q = abs(p) - b + vec2(r);
            return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
          }

          void main() {
            float screenX = vNdcX;
            float edgeAmt = smoothstep(${edgeStart.toFixed(2)}, 1.0, abs(screenX));
            float dir = sign(screenX); // -1 on left edge, +1 on right edge

            // Unified mirror coordinate across left/right edges (0 at inner edge, 1 at outer edge)
            float uFromInner = 0.5 + dir * (vUv.x - 0.5);

            // Slit-scan UV extrusion (completely sharp & undistorted where abs(screenX) < edgeStart)
            float slitShift = ${smearStrength.toFixed(3)} * edgeAmt * edgeAmt * pow(max(uFromInner, 0.0), 2.2);
            float sWarped = clamp(uFromInner - slitShift, 0.003, 0.997);
            float uBase = edgeAmt > 0.0005
              ? clamp(0.5 + dir * (sWarped - 0.5), 0.003, 0.997)
              : clamp(vUv.x, 0.003, 0.997);
            float yClamped = clamp(vUv.y, 0.003, 0.997);

            // Chromatic channel shift scaled symmetrically along dir (cyan outward, warm orange inward)
            float cSplit = ${chromaOffset.toFixed(4)} * edgeAmt;
            float rBase = texture2D(uTex, vec2(clamp(uBase + dir * cSplit, 0.003, 0.997), yClamped)).r;
            float gBase = texture2D(uTex, vec2(uBase, yClamped)).g;
            float bBase = texture2D(uTex, vec2(clamp(uBase - dir * cSplit, 0.003, 0.997), yClamped)).b;
            vec3 color = vec3(rBase, gBase, bBase);

            // Stepped Horizontal Ghost / Echo Trail stepping inward along (-dir)
            if (edgeAmt > 0.001) {
              float stepSpan = (${ghostSpacing.toFixed(4)} + uBlurExtra * 0.0035) * edgeAmt;
              float w0 = 1.0;
              vec3 accum = color * w0;
              float totalW = w0;
              for (int i = 1; i <= ${ghostSamples}; i++) {
                float fi = float(i);
                float w = exp(-fi * 0.17) * 0.34 * edgeAmt;
                float tapU = uBase - dir * stepSpan * fi;
                if (tapU >= 0.002 && tapU <= 0.998) {
                  float rT = texture2D(uTex, vec2(clamp(tapU + dir * cSplit, 0.002, 0.998), yClamped)).r;
                  float gT = texture2D(uTex, vec2(tapU, yClamped)).g;
                  float bT = texture2D(uTex, vec2(clamp(tapU - dir * cSplit, 0.002, 0.998), yClamped)).b;
                  accum += vec3(rT, gT, bT) * w;
                  totalW += w;
                }
              }
              color = accum / max(totalW, 0.001);
            }

            // Subtle hover brighten
            color = mix(color, color * 1.04 + vec3(0.014), uHover * (1.0 - uIsEcho));

            // Aspect-aware rounded-rect SDF alpha mask with thin cyan/orange outer edge halo
            vec2 p = vUv - 0.5;
            vec2 pAspect = vec2(p.x * ${W_OVER_H.toFixed(2)}, p.y);
            vec2 boxHalf = vec2(${(W_OVER_H * 0.5 - 0.012).toFixed(3)}, 0.488);
            float d = sdRoundedBox(pAspect, boxHalf, 0.046);
            float aa = clamp(1.35 / max(vCardH, 24.0), 0.003, 0.028);
            float maskAlpha = 1.0 - smoothstep(-aa, aa, d);

            float fringeShift = cSplit * ${W_OVER_H.toFixed(2)} * 1.35;
            float maskOuter = 1.0 - smoothstep(-aa, aa, sdRoundedBox(pAspect - vec2(dir * fringeShift, 0.0), boxHalf, 0.046));
            float maskInner = 1.0 - smoothstep(-aa, aa, sdRoundedBox(pAspect + vec2(dir * fringeShift, 0.0), boxHalf, 0.046));
            float cyanBand = max(maskOuter - maskAlpha, 0.0);
            float warmBand = max(maskAlpha - maskInner, 0.0) * smoothstep(0.55, 0.95, uFromInner);
            float edgeMaskA = max(maskAlpha, maskOuter * 0.65);
            if (edgeMaskA < 0.004) discard;

            color = mix(color, vec3(0.16, 0.72, 1.0), clamp(cyanBand * edgeAmt * 0.75, 0.0, 0.55));
            color = mix(color, vec3(1.0, 0.44, 0.14), clamp(warmBand * edgeAmt * 0.45, 0.0, 0.35));

            // Hairline border rim on primary cards, relaxing cleanly in the outer exit zone
            float rimMask = smoothstep(-0.022, -0.004, d) * (1.0 - smoothstep(-0.004, aa, d));
            vec3 rimColor = mix(vec3(0.07, 0.07, 0.09), vec3(0.95, 0.95, 0.98), uIsDark);
            vec3 hoverRim = vec3(0.176, 0.506, 1.0);
            float rimFactor = mix(uRimStrength * (1.0 - edgeAmt * 0.85), 0.9, uHover) * (1.0 - uIsEcho);
            color = mix(color, mix(rimColor, hoverRim, uHover * 0.88), rimMask * rimFactor);

            float finalAlpha = edgeMaskA * uAlpha;
            if (finalAlpha < 0.004) discard;

            gl_FragColor = vec4(color * finalAlpha, finalAlpha);
          }
        `;

        vs = compileShader(gl.VERTEX_SHADER, vsSource);
        fs = compileShader(gl.FRAGMENT_SHADER, fsSource);
        program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
          throw new Error(gl.getProgramInfoLog(program) || 'Program link failed');
        }

        aUvLoc = gl.getAttribLocation(program, 'aUv');
        uSlotOffsetLoc = gl.getUniformLocation(program, 'uSlotOffset');
        uHalfSlotWLoc = gl.getUniformLocation(program, 'uHalfSlotW');
        uKRefLoc = gl.getUniformLocation(program, 'uKRef');
        uViewSizeLoc = gl.getUniformLocation(program, 'uViewSize');
        uH0Loc = gl.getUniformLocation(program, 'uH0');
        uSlotPxLoc = gl.getUniformLocation(program, 'uSlotPx');
        uHorizonYLoc = gl.getUniformLocation(program, 'uHorizonY');
        uDropPxLoc = gl.getUniformLocation(program, 'uDropPx');
        uHoverLoc = gl.getUniformLocation(program, 'uHover');
        uTexLoc = gl.getUniformLocation(program, 'uTex');
        uAlphaLoc = gl.getUniformLocation(program, 'uAlpha');
        uBlurExtraLoc = gl.getUniformLocation(program, 'uBlurExtra');
        uBlurStartLoc = gl.getUniformLocation(program, 'uBlurStart');
        uIsEchoLoc = gl.getUniformLocation(program, 'uIsEcho');
        uIsDarkLoc = gl.getUniformLocation(program, 'uIsDark');
        uRimStrengthLoc = gl.getUniformLocation(program, 'uRimStrength');

        // Finely subdivided quad in UV space so curved top & bottom edges stay razor-smooth
        const SEG_X = 28;
        const SEG_Y = 2;
        const verts = [];
        const indices = [];

        for (let iy = 0; iy <= SEG_Y; iy++) {
          const v = iy / SEG_Y;
          for (let ix = 0; ix <= SEG_X; ix++) {
            const u = ix / SEG_X;
            verts.push(u, v);
          }
        }

        for (let iy = 0; iy < SEG_Y; iy++) {
          for (let ix = 0; ix < SEG_X; ix++) {
            const a = iy * (SEG_X + 1) + ix;
            const b = a + 1;
            const c = a + (SEG_X + 1);
            const d = c + 1;
            indices.push(a, c, b, b, c, d);
          }
        }

        vbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);

        ibo = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
        indexCount = indices.length;

        try {
          anisoExt =
            gl.getExtension('EXT_texture_filter_anisotropic') ||
            gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic') ||
            gl.getExtension('MOZ_EXT_texture_filter_anisotropic');
          if (anisoExt) {
            maxAniso = Math.min(16, gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT));
          }
        } catch (_) {}

        textures = cardCanvases.map((srcCanvas) => {
          const tex = gl.createTexture();
          uploadCanvasToTexture(tex, srcCanvas);
          return tex;
        });

        useWebGL = true;
        return true;
      } catch (_) {
        useWebGL = false;
        return false;
      }
    };

    if (!initWebGL()) {
      ctx2d = canvas.getContext('2d');
    }

    const computeCardMetrics = (slotOffset) => {
      const { h0, kRef, horizonY } = layout;
      const w0 = h0 * W_OVER_H;
      const slotPx = w0 * (1 + GAP_FRAC);
      const halfSlotW = 0.5 / (1 + GAP_FRAC);
      const t = slotOffset / kRef;
      const posXNorm = evalCurvePosX(t);
      const xCenterPx = viewWidth * 0.5 + posXNorm * (slotPx * kRef);
      const ndcX = (xCenterPx / Math.max(viewWidth, 1)) * 2 - 1;
      const tIn = (slotOffset - halfSlotW) / kRef;
      const tOut = (slotOffset + halfSlotW) / kRef;
      const x0 = viewWidth * 0.5 + evalCurvePosX(tIn) * (slotPx * kRef);
      const x1 = viewWidth * 0.5 + evalCurvePosX(tOut) * (slotPx * kRef);
      const hIn = h0 * evalCurveScaleY(tIn);
      const hOut = h0 * evalCurveScaleY(tOut);
      const maxH = Math.max(hIn, hOut);
      const cy = viewHeight * horizonY;
      return { x0, x1, y0: cy - maxH * 0.5, y1: cy + maxH * 0.5, ndcX, maxH, slotPx, halfSlotW };
    };

    const drawFrame = (dt) => {
      enterProgress = reducedMotion
        ? 1
        : Math.min(1, enterProgress + dt / (mode === 'intro' ? 0.38 : 0.55));
      const enterEase = 1 - Math.pow(1 - enterProgress, 3);

      const mState = motionStateRef?.current || { alpha: 1, dropY: 0, velOverride: null };
      const drift = !exitingRef.current && !isDragging && hoveredIdx < 0 ? AUTO_DRIFT : 0;

      if (!isDragging) {
        if (typeof mState.velOverride === 'number' && !reducedMotion) {
          scrollSlots += mState.velOverride * dt;
          velocitySlots = mState.velOverride;
        } else {
          scrollSlots += (velocitySlots + drift) * dt;
          velocitySlots *= Math.exp(-3.1 * dt);
          if (Math.abs(velocitySlots) < 0.002) velocitySlots = 0;
        }
      }

      const globalAlpha = enterEase * clamp(mState.alpha ?? 1, 0, 1);
      const dropPx = (mode === 'intro' ? (1 - enterEase) * 28 : (1 - enterEase) * 16) + (mState.dropY || 0) * -180;
      const speedKick = clamp((Math.abs(velocitySlots) - 0.55) * 0.22, 0, 1.0);

      const { h0, kRef, horizonY, blurStart } = layout;
      const w0 = h0 * W_OVER_H;
      const slotPx = w0 * (1 + GAP_FRAC);
      const halfSlotW = 0.5 / (1 + GAP_FRAC);

      // Collect visible cards sorted outer -> center so inner/hovered cards layer cleanly
      const visible = [];
      for (let i = 0; i < count; i++) {
        const offset = wrapSlotOffset(i + scrollSlots, count);
        if (Math.abs(offset) > kRef * 1.18) continue;
        const m = computeCardMetrics(offset);
        if (m.x1 < -viewWidth * 0.32 || m.x0 > viewWidth * 1.32) continue;
        visible.push({ i, offset, m });
      }
      visible.sort((a, b) => Math.abs(b.offset) - Math.abs(a.offset));

      if (useWebGL && gl) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.disable(gl.CULL_FACE);
        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

        gl.useProgram(program);
        gl.uniform1f(uHalfSlotWLoc, halfSlotW);
        gl.uniform1f(uKRefLoc, kRef);
        gl.uniform2f(uViewSizeLoc, viewWidth, viewHeight);
        gl.uniform1f(uH0Loc, h0);
        gl.uniform1f(uSlotPxLoc, slotPx);
        gl.uniform1f(uHorizonYLoc, horizonY);
        gl.uniform1f(uDropPxLoc, dropPx);
        gl.uniform1f(uBlurStartLoc, blurStart);
        gl.uniform1f(uIsDarkLoc, isDark ? 1.0 : 0.0);
        gl.uniform1f(uRimStrengthLoc, isDark ? 0.22 : 0.14);
        gl.uniform1i(uTexLoc, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.enableVertexAttribArray(aUvLoc);
        gl.vertexAttribPointer(aUvLoc, 2, gl.FLOAT, false, 8, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);

        // Pass 1: Symmetric outer stepped slices extending off both viewport edges
        const echoCount = 10;
        for (let k = 0; k < visible.length; k++) {
          const { i, offset, m } = visible[k];
          const edgeAmt = smoothstep(edgeStart, 1.0, Math.abs(m.ndcX));
          if (edgeAmt < 0.02) continue;

          const dir = Math.sign(m.ndcX);
          const echoStep = (ghostSpacing * 1.35 + speedKick * 0.015) * edgeAmt;
          const texIdx = i % items.length;
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, textures[texIdx]);
          gl.uniform1f(uHoverLoc, 0.0);
          gl.uniform1f(uIsEchoLoc, 1.0);

          for (let s = echoCount; s >= 1; s--) {
            const echoAlpha = Math.exp(-s * 0.25) * 0.58 * edgeAmt * globalAlpha;
            if (echoAlpha < 0.01) continue;
            gl.uniform1f(uSlotOffsetLoc, offset + dir * s * echoStep);
            gl.uniform1f(uAlphaLoc, echoAlpha);
            gl.uniform1f(uBlurExtraLoc, speedKick * 0.5 + s * 0.08);
            gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
          }
        }

        // Pass 2: Primary curved cards on top (hovered card drawn last if any)
        let hoveredEntry = null;
        for (let k = 0; k < visible.length; k++) {
          const entry = visible[k];
          if (entry.i === hoveredIdx) {
            hoveredEntry = entry;
            continue;
          }
          const texIdx = entry.i % items.length;
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, textures[texIdx]);
          gl.uniform1f(uSlotOffsetLoc, entry.offset);
          gl.uniform1f(uHoverLoc, 0.0);
          gl.uniform1f(uIsEchoLoc, 0.0);
          gl.uniform1f(uAlphaLoc, globalAlpha);
          gl.uniform1f(uBlurExtraLoc, speedKick);
          gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
        }

        if (hoveredEntry) {
          const texIdx = hoveredEntry.i % items.length;
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, textures[texIdx]);
          gl.uniform1f(uSlotOffsetLoc, hoveredEntry.offset);
          gl.uniform1f(uHoverLoc, 1.0);
          gl.uniform1f(uIsEchoLoc, 0.0);
          gl.uniform1f(uAlphaLoc, globalAlpha);
          gl.uniform1f(uBlurExtraLoc, 0.0);
          gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
        }
      } else if (ctx2d) {
        const dpr = canvas.width / Math.max(viewWidth, 1);
        ctx2d.save();
        ctx2d.scale(dpr, dpr);
        ctx2d.clearRect(0, 0, viewWidth, viewHeight);
        visible.forEach(({ i, offset, m }) => {
          const texIdx = i % items.length;
          const cw = m.x1 - m.x0;
          const ch = m.maxH;
          const cy = viewHeight * horizonY + dropPx - (i === hoveredIdx ? 10 : 0);
          const edgeAmt = smoothstep(edgeStart, 1.0, Math.abs(m.ndcX));
          if (edgeAmt > 0.02) {
            const dir = Math.sign(m.ndcX);
            for (let s = Math.min(ghostSamples, 12); s >= 1; s--) {
              ctx2d.save();
              ctx2d.globalAlpha = Math.exp(-s * 0.28) * 0.45 * edgeAmt * globalAlpha;
              const ox = m.x0 + dir * s * (ghostSpacing * viewWidth * 0.35) * edgeAmt;
              drawRoundedRectPath(ctx2d, ox, cy - ch * 0.5, cw, ch, 10);
              ctx2d.clip();
              ctx2d.drawImage(cardCanvases[texIdx], ox, cy - ch * 0.5, cw, ch);
              ctx2d.restore();
            }
          }
          ctx2d.save();
          ctx2d.globalAlpha = globalAlpha;
          drawRoundedRectPath(ctx2d, m.x0, cy - ch * 0.5, cw, ch, 10);
          ctx2d.clip();
          ctx2d.drawImage(cardCanvases[texIdx], m.x0, cy - ch * 0.5, cw, ch);
          ctx2d.restore();
        });
        ctx2d.restore();
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewWidth = Math.max(1, wrap.clientWidth || window.innerWidth);
      viewHeight = Math.max(1, wrap.clientHeight || window.innerHeight);
      canvas.width = Math.floor(viewWidth * dpr);
      canvas.height = Math.floor(viewHeight * dpr);
      layout = getLayoutConfig(mode, viewWidth, viewHeight);
      if (useWebGL && gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      drawFrame(0);
    };

    // Re-paint procedural poster cards once webfonts finish loading, or load image URLs
    let loadedTotal = 0;
    const hasPainters = items.some((item) => typeof item.painter === 'function');
    const repaintPosters = () => {
      if (disposed) return;
      items.forEach((item, idx) => {
        if (typeof item.painter !== 'function') return;
        const fresh = renderPosterCanvas(item.painter);
        cardCanvases[idx] = fresh;
        if (useWebGL && textures[idx]) {
          uploadCanvasToTexture(textures[idx], fresh);
        }
      });
      if (!rafId) drawFrame(0);
    };

    if (hasPainters && typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(repaintPosters);
    }

    const cancelLoads = items.map((item, idx) => {
      if (typeof item.painter === 'function' || !item.src) {
        loadedTotal += 1;
        return () => {};
      }
      return loadCachedImage(item.src, (img) => {
        if (disposed) return;
        loadedImages[idx] = img;
        const processed = buildCardImageCanvas(img, isDark);
        cardCanvases[idx] = processed;
        if (useWebGL && textures[idx]) {
          uploadCanvasToTexture(textures[idx], processed);
        }
        loadedTotal += 1;
        onReadyProgressRef.current?.(loadedTotal, items.length);
        if (!rafId) drawFrame(0);
      });
    });

    const pickCardAt = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return -1;
      const lx = clientX - rect.left;
      const ly = clientY - rect.top;
      if (lx < 0 || lx > rect.width || ly < 0 || ly > rect.height) return -1;

      const { kRef } = layout;
      let bestIdx = -1;
      let bestDist = Infinity;

      for (let i = 0; i < count; i++) {
        const offset = wrapSlotOffset(i + scrollSlots, count);
        if (Math.abs(offset) > kRef * 1.15) continue;
        const m = computeCardMetrics(offset);
        if (lx >= m.x0 && lx <= m.x1 && ly >= m.y0 && ly <= m.y1) {
          const dist = Math.abs(lx - (m.x0 + m.x1) * 0.5);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = i;
          }
        }
      }
      return bestIdx;
    };

    const onPointerDown = (e) => {
      if (!interactiveRef.current || exitingRef.current) return;
      // Only grab when clicking inside the curved tunnel band itself
      const hit = pickCardAt(e.clientX, e.clientY);
      if (mode === 'hero' && hit < 0) return;

      isDragging = true;
      lastX = e.clientX;
      lastMs = performance.now();
      dragDist = 0;
      canvas.classList.add('is-dragging');
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (_) {}
    };

    const onPointerMove = (e) => {
      if (!interactiveRef.current || exitingRef.current) return;
      const now = performance.now();
      if (isDragging) {
        const dx = e.clientX - lastX;
        const dt = Math.max(8, now - lastMs) / 1000;
        lastX = e.clientX;
        lastMs = now;
        dragDist += Math.abs(dx);
        const dSlots = dx / Math.max(120, layout.h0 * W_OVER_H * 1.5);
        scrollSlots += dSlots;
        velocitySlots = clamp((dSlots / dt) * 0.55, -7.5, 7.5);
        if (hoveredIdx >= 0) {
          hoveredIdx = -1;
          setHoveredItem(null);
        }
        if (reducedMotion) drawFrame(0);
        return;
      }

      if (e.pointerType === 'touch') return;
      const hit = pickCardAt(e.clientX, e.clientY);
      if (hit !== hoveredIdx) {
        hoveredIdx = hit;
        if (hit >= 0) {
          canvas.classList.add('is-hovering');
          setHoveredItem(slots[hit]);
        } else {
          canvas.classList.remove('is-hovering');
          setHoveredItem(null);
        }
      }
      if (hit >= 0 && pillRef.current) {
        const pillW = pillRef.current.offsetWidth;
        const halfPill = Math.max(pillW > 40 ? pillW * 0.5 : 172, 130) + 14;
        const vpW = document.documentElement.clientWidth || window.innerWidth;
        pillRef.current.style.left = `${clamp(e.clientX, halfPill, vpW - halfPill)}px`;
        pillRef.current.style.top = `${Math.max(e.clientY - 12, 72)}px`;
      }
    };

    const endDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;
      canvas.classList.remove('is-dragging');
      if (e.type === 'pointerup' && dragDist <= 6 && interactiveRef.current && !exitingRef.current) {
        const hit = pickCardAt(e.clientX, e.clientY);
        if (hit >= 0) {
          onSelectItemRef.current?.(slots[hit]);
        }
      }
    };

    const onPointerLeave = () => {
      hoveredIdx = -1;
      setHoveredItem(null);
      canvas.classList.remove('is-hovering');
    };

    const onWheel = (e) => {
      if (!interactiveRef.current || exitingRef.current) return;
      if (mode === 'hero') {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        velocitySlots = clamp(velocitySlots - e.deltaX * 0.008, -7.0, 7.0);
      } else {
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        velocitySlots = clamp(velocitySlots - delta * 0.008, -7.5, 7.5);
      }
    };

    const shouldRun = () =>
      !disposed &&
      !document.hidden &&
      !pausedRef.current &&
      (mode === 'intro' || inViewport) &&
      (!reducedMotion || exitingRef.current);

    let lastFrame = performance.now();
    const tick = (now) => {
      if (!shouldRun()) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
      lastFrame = now;
      drawFrame(dt);
      rafId = window.requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (shouldRun()) {
        if (!rafId) {
          lastFrame = performance.now();
          rafId = window.requestAnimationFrame(tick);
        }
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    syncLoopRef.current = syncLoop;

    let io = null;
    if (mode === 'hero' && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          inViewport = Boolean(entries[0]?.isIntersecting);
          syncLoop();
        },
        { threshold: 0.02 }
      );
      io.observe(wrap);
    }

    let ro = null;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(() => resize());
      ro.observe(wrap);
    }

    const themeObserver = new MutationObserver(refreshTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    const onVisibilityChange = () => syncLoop();

    resize();
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (reducedMotion) {
      drawFrame(0);
    }
    syncLoop();

    return () => {
      disposed = true;
      syncLoopRef.current = null;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      cancelLoads.forEach((cancel) => cancel());
      io?.disconnect();
      ro?.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', endDrag);
      canvas.removeEventListener('pointercancel', endDrag);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (gl) {
        textures.forEach((tex) => tex && gl.deleteTexture(tex));
        if (vbo) gl.deleteBuffer(vbo);
        if (ibo) gl.deleteBuffer(ibo);
        if (program) gl.deleteProgram(program);
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
      }
    };
  }, [active, items, mode, initialVelocity, autoDriftSlotsPerSec]);

  if (!active) return null;

  return (
    <div ref={wrapRef} className={`st-tunnel-wrap ${className}`.trim()}>
      <canvas ref={canvasRef} className="st-tunnel-canvas" aria-label={ariaLabel} />
      <div
        ref={pillRef}
        className={`intro-tunnel-pill${hoveredItem && !exiting && interactive ? ' is-visible' : ''}`}
        aria-hidden="true"
      >
        {hoveredItem ? (
          <>
            <span className="it-pill-num">{hoveredItem.indexLabel}</span>
            <span className="it-pill-title">{hoveredItem.projectName}</span>
            <span className="it-pill-cat">· {hoveredItem.label}</span>
          </>
        ) : null}
      </div>
    </div>
  );
}
