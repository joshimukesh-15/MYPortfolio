import { useEffect, useRef, useState } from 'react';

const clamp = (val, min, max) => (val < min ? min : val > max ? max : val);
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

function createPerspective(fovRad, aspect, near, far) {
  const f = 1.0 / Math.tan(fovRad * 0.5);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function createView(camY) {
  return new Float32Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, -camY, 0, 1,
  ]);
}

function getCameraConfig(mode, width, height) {
  const aspect = width / Math.max(height, 1);

  if (mode === 'hero') {
    // Strip mode: cards centered cleanly inside strip height with a gentle concave curve
    if (width < 560) {
      return { fovDeg: 15.5, camY: 0.08, cardCenterY: 0.02, aspect };
    }
    if (width < 920) {
      return { fovDeg: 12.6, camY: 0.07, cardCenterY: 0.02, aspect };
    }
    return { fovDeg: 10.6, camY: 0.06, cardCenterY: 0.02, aspect };
  }

  // Full-viewport intro mode: arc positioned cleanly beneath headline
  if (aspect < 0.72) {
    return { fovDeg: 64, camY: 0.96, cardCenterY: -0.62, aspect };
  }
  if (aspect < 1.05) {
    return { fovDeg: 56, camY: 0.82, cardCenterY: -0.58, aspect };
  }
  if (height < 580) {
    return { fovDeg: 48, camY: 0.76, cardCenterY: -0.56, aspect };
  }
  return { fovDeg: 45, camY: 0.66, cardCenterY: -0.46, aspect };
}

function normalizeAngle(a) {
  let r = a % (Math.PI * 2);
  if (r > Math.PI) r -= Math.PI * 2;
  if (r < -Math.PI) r += Math.PI * 2;
  return r;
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
  // Power-of-two (512x512) texture guarantees WebGL1 mipmap completeness.
  // The 16:10 curved quad restores the true screenshot aspect ratio cleanly.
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
  // Double unique items symmetrically so duplicates sit 180° apart (never both in view)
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
  autoDriftSlotsPerSec = 0.28,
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

    // 16:10 curved quads sized cleanly around a full cylindrical ring
    const CARD_W = 1.44;
    const CARD_H = 0.90;
    const GAP_RATIO = 0.095;
    const STEP_ANGLE = (Math.PI * 2) / count;
    const RADIUS = (CARD_W * (1 + GAP_RATIO)) / STEP_ANGLE;
    const AUTO_DRIFT = reducedMotion ? 0 : autoDriftSlotsPerSec * STEP_ANGLE;

    let disposed = false;
    let rafId = 0;
    let inViewport = true;
    let enterProgress = mode === 'intro' ? 0 : 0.35;
    let rotation = mode === 'hero' ? STEP_ANGLE * 1.4 : 0;
    let velocity = reducedMotion ? 0 : initialVelocity;
    let isDragging = false;
    let lastX = 0;
    let lastMs = 0;
    let dragDist = 0;
    let hoveredIdx = -1;
    let lastExitBoostApplied = 0;

    let viewWidth = Math.max(1, wrap.clientWidth || window.innerWidth);
    let viewHeight = Math.max(1, wrap.clientHeight || window.innerHeight);
    let currentCam = getCameraConfig(mode, viewWidth, viewHeight);
    let projMat = createPerspective(
      (currentCam.fovDeg * Math.PI) / 180,
      currentCam.aspect,
      0.1,
      48
    );
    let viewMat = createView(currentCam.camY);

    let isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    const loadedImages = new Array(items.length).fill(null);
    const cardCanvases = items.map((item) => buildPlaceholderCanvas(item, isDark));

    let useWebGL = false;
    let gl = null;
    let program = null;
    let vs = null;
    let fs = null;
    let vbo = null;
    let ibo = null;
    let indexCount = 0;
    let textures = [];
    let aPosLoc = -1;
    let aUvLoc = -1;
    let uProjLoc = null;
    let uViewLoc = null;
    let uAngleLoc = null;
    let uTexLoc = null;
    let uHoverLoc = null;
    let uViewportHLoc = null;
    let uProjYScaleLoc = null;
    let uVelKickLoc = null;
    let uGlobalAlphaLoc = null;
    let uRimStrengthLoc = null;
    let uCardOffsetYLoc = null;
    let uIsDarkLoc = null;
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

        const vsSource = `
          attribute vec3 aPos;
          attribute vec2 aUv;
          uniform mat4 uProj;
          uniform mat4 uView;
          uniform float uAngle;
          uniform float uHover;
          uniform float uCardOffsetY;
          uniform float uViewportH;
          uniform float uProjYScale;
          varying vec2 vUv;
          varying float vPixelH;
          varying float vNdcX;

          void main() {
            float c = cos(uAngle);
            float s = sin(uAngle);
            vec3 pos = aPos;
            pos.y += uCardOffsetY + uHover * 0.065;
            vec3 world = vec3(
              pos.x * c + pos.z * s,
              pos.y,
              -pos.x * s + pos.z * c
            );
            vec4 clip = uProj * uView * vec4(world, 1.0);
            vNdcX = clip.x / max(clip.w, 0.0001);
            vPixelH = (${CARD_H.toFixed(3)} * uProjYScale * 0.5 * uViewportH) / max(clip.w, 0.2);
            vUv = aUv;
            gl_Position = clip;
          }
        `;

        const fsSource = `
          precision highp float;
          uniform sampler2D uTex;
          uniform float uHover;
          uniform float uVelKick;
          uniform float uGlobalAlpha;
          uniform float uRimStrength;
          uniform float uIsDark;
          varying vec2 vUv;
          varying float vPixelH;
          varying float vNdcX;

          float sdRoundedBox(vec2 p, vec2 b, float r) {
            vec2 q = abs(p) - b + vec2(r);
            return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
          }

          void main() {
            float absX = abs(vNdcX);
            float edgeMask = smoothstep(0.54, 1.0, absX);
            float edgeBlur = pow(edgeMask, 1.5);

            float sampleInwardDir = (vNdcX >= 0.0) ? -1.0 : 1.0;
            float blurSpan = min(0.24 * edgeBlur + uVelKick * 0.16 * (0.28 + edgeMask * 0.72), 0.36);

            vec2 uvClamped = clamp(vUv, 0.004, 0.996);
            vec3 color = texture2D(uTex, uvClamped).rgb;

            if (blurSpan > 0.001) {
              vec3 accum = color * 0.44;
              float totalW = 0.44;

              for (int i = 1; i <= 14; i++) {
                float fi = float(i) / 14.0;
                float stepWeight = 0.24 + 0.12 * step(0.5, fract(float(i) * 0.5));
                float w = exp(-fi * 1.92) * stepWeight;
                float uTap = clamp(vUv.x + sampleInwardDir * blurSpan * fi, 0.004, 0.996);
                accum += texture2D(uTex, vec2(uTap, uvClamped.y)).rgb * w;
                totalW += w;
              }
              color = accum / max(totalW, 0.001);

              float chroma = clamp(blurSpan * 0.025, 0.0, 0.007);
              if (chroma > 0.0005) {
                float rCh = texture2D(uTex, vec2(clamp(vUv.x + sampleInwardDir * chroma, 0.004, 0.996), uvClamped.y)).r;
                float bCh = texture2D(uTex, vec2(clamp(vUv.x - sampleInwardDir * chroma, 0.004, 0.996), uvClamped.y)).b;
                color.r = mix(color.r, rCh, edgeMask * 0.36);
                color.b = mix(color.b, bCh, edgeMask * 0.36);
              }
            }

            color = mix(color, color * 1.04 + vec3(0.014), uHover);

            // Aspect-aware rounded-rect SDF alpha mask for 16:10 frames
            vec2 p = vUv - 0.5;
            vec2 pAspect = vec2(p.x * 1.6, p.y);
            float d = sdRoundedBox(pAspect, vec2(0.788, 0.492), 0.044);
            float aa = clamp(1.4 / max(vPixelH, 24.0), 0.0025, 0.022);
            float alpha = 1.0 - smoothstep(-aa, aa, d);
            if (alpha < 0.004) discard;

            float rimMask = smoothstep(-0.022, -0.004, d) * (1.0 - smoothstep(-0.004, aa, d));
            vec3 rimColor = mix(vec3(0.06, 0.06, 0.08), vec3(0.95, 0.95, 0.98), uIsDark);
            vec3 hoverRim = vec3(0.176, 0.506, 1.0);
            color = mix(color, mix(rimColor, hoverRim, uHover * 0.85), rimMask * mix(uRimStrength, 0.85, uHover));

            float wingFade = 1.0 - smoothstep(0.94, 1.24, absX) * 0.46;
            float finalAlpha = alpha * uGlobalAlpha * wingFade;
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

        aPosLoc = gl.getAttribLocation(program, 'aPos');
        aUvLoc = gl.getAttribLocation(program, 'aUv');
        uProjLoc = gl.getUniformLocation(program, 'uProj');
        uViewLoc = gl.getUniformLocation(program, 'uView');
        uAngleLoc = gl.getUniformLocation(program, 'uAngle');
        uTexLoc = gl.getUniformLocation(program, 'uTex');
        uHoverLoc = gl.getUniformLocation(program, 'uHover');
        uViewportHLoc = gl.getUniformLocation(program, 'uViewportH');
        uProjYScaleLoc = gl.getUniformLocation(program, 'uProjYScale');
        uVelKickLoc = gl.getUniformLocation(program, 'uVelKick');
        uGlobalAlphaLoc = gl.getUniformLocation(program, 'uGlobalAlpha');
        uRimStrengthLoc = gl.getUniformLocation(program, 'uRimStrength');
        uCardOffsetYLoc = gl.getUniformLocation(program, 'uCardOffsetY');
        uIsDarkLoc = gl.getUniformLocation(program, 'uIsDark');

        const SEG_X = 40;
        const SEG_Y = 6;
        const halfArc = (CARD_W / RADIUS) * 0.5;
        const verts = [];
        const indices = [];

        for (let iy = 0; iy <= SEG_Y; iy++) {
          const v = iy / SEG_Y;
          const y = (0.5 - v) * CARD_H;
          for (let ix = 0; ix <= SEG_X; ix++) {
            const u = ix / SEG_X;
            const theta = (u - 0.5) * 2.0 * halfArc;
            verts.push(Math.sin(theta) * RADIUS, y, -Math.cos(theta) * RADIUS, u, v);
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

    const orderIndices = Array.from({ length: count }, (_, i) => i);

    const drawFrame = (dt) => {
      enterProgress = reducedMotion ? 1 : Math.min(1, enterProgress + dt / (mode === 'intro' ? 0.42 : 0.65));
      const enterEase = 1 - Math.pow(1 - enterProgress, 3);

      const mState = motionStateRef?.current || { boost: 0, dropY: 0, alpha: 1, velOverride: null };
      if (mState.boost > lastExitBoostApplied) {
        velocity += mState.boost - lastExitBoostApplied;
        lastExitBoostApplied = mState.boost;
      }

      const drift = !exitingRef.current && !isDragging && hoveredIdx < 0 ? AUTO_DRIFT : 0;
      if (!isDragging) {
        if (typeof mState.velOverride === 'number' && !reducedMotion) {
          rotation += mState.velOverride * dt;
          velocity = mState.velOverride;
        } else {
          rotation += (velocity + drift) * dt;
          const damping = mode === 'intro' ? 1.15 : 2.9;
          velocity *= Math.exp(-damping * dt);
          if (Math.abs(velocity) < 0.0005) velocity = 0;
        }
      }

      const velKick = clamp((Math.abs(velocity) - 0.12) * 0.52, 0, 1.0);
      const globalAlpha = enterEase * clamp(mState.alpha ?? 1, 0, 1);
      const introDrop = mode === 'intro' ? -(1 - enterEase) * 0.14 : 0;
      const cardOffsetY = currentCam.cardCenterY + introDrop + (mState.dropY || 0);

      if (useWebGL && gl) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.disable(gl.CULL_FACE);
        gl.enable(gl.DEPTH_TEST);
        gl.depthMask(false);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

        gl.useProgram(program);
        gl.uniformMatrix4fv(uProjLoc, false, projMat);
        gl.uniformMatrix4fv(uViewLoc, false, viewMat);
        gl.uniform1i(uTexLoc, 0);
        gl.uniform1f(uViewportHLoc, canvas.height);
        gl.uniform1f(uProjYScaleLoc, projMat[5]);
        gl.uniform1f(uVelKickLoc, velKick);
        gl.uniform1f(uGlobalAlphaLoc, globalAlpha);
        gl.uniform1f(uRimStrengthLoc, isDark ? 0.28 : 0.18);
        gl.uniform1f(uCardOffsetYLoc, cardOffsetY);
        gl.uniform1f(uIsDarkLoc, isDark ? 1.0 : 0.0);

        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.enableVertexAttribArray(aPosLoc);
        gl.vertexAttribPointer(aPosLoc, 3, gl.FLOAT, false, 20, 0);
        gl.enableVertexAttribArray(aUvLoc);
        gl.vertexAttribPointer(aUvLoc, 2, gl.FLOAT, false, 20, 12);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);

        orderIndices.sort(
          (a, b) =>
            Math.abs(normalizeAngle(b * STEP_ANGLE + rotation)) -
            Math.abs(normalizeAngle(a * STEP_ANGLE + rotation))
        );

        for (let k = 0; k < count; k++) {
          const i = orderIndices[k];
          const angle = normalizeAngle(i * STEP_ANGLE + rotation);
          if (Math.abs(angle) > 1.38) continue;
          const texIdx = i % items.length;
          gl.uniform1f(uAngleLoc, angle);
          gl.uniform1f(uHoverLoc, i === hoveredIdx ? 1.0 : 0.0);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, textures[texIdx]);
          gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
        }
      } else if (ctx2d) {
        const w = canvas.width;
        const h = canvas.height;
        ctx2d.clearRect(0, 0, w, h);
        const visible = [];
        for (let i = 0; i < count; i++) {
          const a = normalizeAngle(i * STEP_ANGLE + rotation);
          if (Math.abs(a) < 1.32) visible.push({ i, a });
        }
        visible.sort((p, q) => Math.abs(q.a) - Math.abs(p.a));

        visible.forEach(({ i, a }) => {
          const ndcX = Math.sin(a) / 0.86;
          const absX = Math.abs(ndcX);
          const ch = mode === 'hero' ? h * 0.68 : h * 0.22;
          const cw = ch * (CARD_W / CARD_H);
          const x = w * 0.5 + Math.sin(a) * w * 0.58;
          const baseY = mode === 'hero' ? h * 0.5 : h * 0.68;
          const y = baseY - (i === hoveredIdx ? 10 : 0);
          const texIdx = i % items.length;

          ctx2d.save();
          ctx2d.globalAlpha = globalAlpha * (1 - Math.max(0, absX - 0.9) * 0.8);
          if (absX > 0.54) {
            const edgeZone = Math.min(1, (absX - 0.54) / 0.46);
            const dir = ndcX >= 0 ? 1 : -1;
            for (let s = 5; s >= 1; s--) {
              ctx2d.save();
              ctx2d.globalAlpha = globalAlpha * (0.16 / s) * edgeZone;
              const ox = x - dir * s * (12 * edgeZone);
              drawRoundedRectPath(ctx2d, ox - cw * 0.5, y - ch * 0.5, cw, ch, 10);
              ctx2d.clip();
              ctx2d.drawImage(cardCanvases[texIdx], ox - cw * 0.5, y - ch * 0.5, cw, ch);
              ctx2d.restore();
            }
          }
          drawRoundedRectPath(ctx2d, x - cw * 0.5, y - ch * 0.5, cw, ch, 10);
          ctx2d.clip();
          ctx2d.drawImage(cardCanvases[texIdx], x - cw * 0.5, y - ch * 0.5, cw, ch);
          ctx2d.restore();
        });
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewWidth = Math.max(1, wrap.clientWidth || window.innerWidth);
      viewHeight = Math.max(1, wrap.clientHeight || window.innerHeight);
      canvas.width = Math.floor(viewWidth * dpr);
      canvas.height = Math.floor(viewHeight * dpr);
      currentCam = getCameraConfig(mode, viewWidth, viewHeight);
      projMat = createPerspective(
        (currentCam.fovDeg * Math.PI) / 180,
        currentCam.aspect,
        0.1,
        48
      );
      viewMat = createView(currentCam.camY);
      if (useWebGL && gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      drawFrame(0);
    };

    // Load (or reuse cached) project screenshot thumbnails
    let loadedTotal = 0;
    const cancelLoads = items.map((item, idx) =>
      loadCachedImage(item.src, (img) => {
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
      })
    );

    const pickCardAt = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return -1;
      const localX = clientX - rect.left;
      const localY = clientY - rect.top;
      if (localX < 0 || localX > rect.width || localY < 0 || localY > rect.height) {
        return -1;
      }

      const ndcX = (localX / rect.width) * 2 - 1;
      const ndcY = 1 - (localY / rect.height) * 2;
      const fovTan = Math.tan((currentCam.fovDeg * Math.PI) / 360);
      const viewAngle = Math.atan2(ndcX * fovTan * currentCam.aspect, 1.0);

      if (mode === 'intro') {
        const zDist = Math.max(1.0, RADIUS * Math.cos(viewAngle));
        const centerNdcY = (currentCam.cardCenterY - currentCam.camY) / (zDist * fovTan);
        if (ndcY > centerNdcY + 0.42 || ndcY < centerNdcY - 0.42) return -1;
      } else if (ndcY > 0.96 || ndcY < -0.96) {
        return -1;
      }

      let bestIdx = -1;
      let bestDist = Infinity;
      for (let i = 0; i < count; i++) {
        const a = normalizeAngle(i * STEP_ANGLE + rotation);
        if (Math.abs(a) > 1.25) continue;
        const dist = Math.abs(a - viewAngle);
        if (dist < STEP_ANGLE * 0.47 && dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }
      return bestIdx;
    };

    const onPointerDown = (e) => {
      if (!interactiveRef.current || exitingRef.current) return;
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
        const dAngle = -dx * 0.0026;
        rotation += dAngle;
        velocity = clamp((dAngle / dt) * 0.55, -2.8, 2.8);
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
        pillRef.current.style.left = `${clamp(e.clientX, 118, window.innerWidth - 118)}px`;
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
          const slot = slots[hit];
          onSelectItemRef.current?.({
            project: slot.project,
            screenIndex: slot.screenIndex,
          });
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
      // In hero mode, preserve vertical page scrolling — react only to horizontal gestures
      if (mode === 'hero') {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        velocity = clamp(velocity + e.deltaX * 0.0014, -2.6, 2.6);
      } else {
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        velocity = clamp(velocity + delta * 0.0014, -2.8, 2.8);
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
