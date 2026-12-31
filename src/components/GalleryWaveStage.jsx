import { useEffect, useRef, useState } from 'react';

const TEX_SIZE = 1024;
const SLIDE_ASPECT = 1.6;
const SEG_X = 48;
const SEG_Y = 20;

const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);

function compileShader(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const msg = gl.getShaderInfoLog(s) || 'GalleryWaveStage shader compile failed';
    gl.deleteShader(s);
    throw new Error(msg);
  }
  return s;
}

function paintContainTexture(targetCanvas, img, bgHex) {
  const ctx = targetCanvas.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

  const natW = img.naturalWidth || 1600;
  const natH = img.naturalHeight || 1000;
  const imgRatio = natW / Math.max(natH, 1);

  // Use clean top-aligned cover crop when ratio is within ±14% of 16:10 (e.g. FlowStock 1600x1056)
  // so there are zero dark letterbox pillars along the rounded card edges in dark mode.
  if (Math.abs(imgRatio - SLIDE_ASPECT) / SLIDE_ASPECT <= 0.14) {
    let sx = 0;
    let sy = 0;
    let sw = natW;
    let sh = natH;
    if (imgRatio > SLIDE_ASPECT) {
      sw = sh * SLIDE_ASPECT;
      sx = (natW - sw) * 0.5;
    } else if (imgRatio < SLIDE_ASPECT) {
      sh = sw / SLIDE_ASPECT;
      sy = 0;
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, TEX_SIZE, TEX_SIZE);
    return;
  }

  // Fallback contain fit for very different aspect ratios
  let dw = TEX_SIZE;
  let dh = TEX_SIZE;
  let dx = 0;
  let dy = 0;
  if (imgRatio > SLIDE_ASPECT) {
    dh = TEX_SIZE * (SLIDE_ASPECT / imgRatio);
    dy = (TEX_SIZE - dh) * 0.5;
  } else {
    dw = TEX_SIZE * (imgRatio / SLIDE_ASPECT);
    dx = (TEX_SIZE - dw) * 0.5;
  }
  ctx.drawImage(img, dx, dy, dw, dh);
}

function paintFallbackSlide(targetCanvas, label, isDark) {
  const ctx = targetCanvas.getContext('2d');
  ctx.fillStyle = isDark ? '#121216' : '#e9e8e4';
  ctx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  ctx.fillStyle = isDark ? 'rgba(242,241,238,0.68)' : 'rgba(16,16,20,0.58)';
  ctx.font = '600 32px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label || 'Loading…', TEX_SIZE * 0.5, TEX_SIZE * 0.5);
}

export default function GalleryWaveStage({
  screens = [],
  activeIndex = 0,
  onChangeIndex,
  onVerticalDragStart,
  onReadyChange,
  onUnsupported,
  className = '',
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const onChangeIndexRef = useRef(onChangeIndex);
  const onVerticalDragStartRef = useRef(onVerticalDragStart);
  const onReadyChangeRef = useRef(onReadyChange);
  const onUnsupportedRef = useRef(onUnsupported);
  const targetScrollRef = useRef(activeIndex);
  const lastReportedIdxRef = useRef(activeIndex);
  const readyRef = useRef(false);

  onChangeIndexRef.current = onChangeIndex;
  onVerticalDragStartRef.current = onVerticalDragStart;
  onReadyChangeRef.current = onReadyChange;
  onUnsupportedRef.current = onUnsupported;

  const [isReady, setIsReady] = useState(false);

  const total = screens.length;

  // Shortest-path cyclic scroll when parent updates activeIndex (arrows, keys, thumbs)
  useEffect(() => {
    if (total <= 1) {
      targetScrollRef.current = 0;
      lastReportedIdxRef.current = 0;
      return;
    }
    if (activeIndex === lastReportedIdxRef.current) return;

    const currentTarget = targetScrollRef.current;
    const currentWrapped = ((Math.round(currentTarget) % total) + total) % total;
    let delta = activeIndex - currentWrapped;
    if (delta > total * 0.5) delta -= total;
    if (delta < -total * 0.5) delta += total;
    targetScrollRef.current = Math.round(currentTarget) + delta;
    lastReportedIdxRef.current = activeIndex;
  }, [activeIndex, total]);

  useEffect(() => {
    if (!total) return undefined;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      onUnsupportedRef.current?.();
      return undefined;
    }

    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;

    let gl = null;
    let program = null;
    let vs = null;
    let fs = null;
    let posBuf = null;
    let uvBuf = null;
    let idxBuf = null;
    let textures = [];
    let indexCount = 0;
    let disposed = false;
    let rafId = 0;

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
      if (!gl) {
        onUnsupportedRef.current?.();
        return undefined;
      }

      const vsSource = `
        attribute vec2 aPos;
        attribute vec2 aUv;

        uniform vec2 uResolution;
        uniform float uOffsetX;
        uniform float uCardW;
        uniform float uCardH;
        uniform float uWaveAmp;
        uniform float uPhase;

        varying vec2 vUv;
        varying float vCardH;

        void main() {
          float worldX = uOffsetX + aPos.x * uCardW;
          float worldY = aPos.y * uCardH;

          // Velocity-driven sine ribbon warp (0.0 at rest -> razor flat)
          float nx = worldX / max(uResolution.x * 0.5, 1.0);
          float waveY = sin(nx * 2.55 + uPhase) * uWaveAmp
                      + sin(nx * 1.25 - uPhase * 0.45) * uWaveAmp * 0.2;
          worldY += waveY;

          float ndcX = worldX / max(uResolution.x * 0.5, 1.0);
          float ndcY = worldY / max(uResolution.y * 0.5, 1.0);
          gl_Position = vec4(ndcX, ndcY, 0.0, 1.0);
          vUv = aUv;
          vCardH = uCardH;
        }
      `;

      const fsSource = `
        precision highp float;
        uniform sampler2D uTex;
        uniform float uIsDark;
        uniform float uWaveRatio;
        uniform float uSlideAlpha;
        varying vec2 vUv;
        varying float vCardH;

        float sdRoundedBox(vec2 p, vec2 b, float r) {
          vec2 q = abs(p) - b + vec2(r);
          return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
        }

        void main() {
          vec3 col = texture2D(uTex, clamp(vUv, 0.001, 0.999)).rgb;

          // Aspect-aware rounded-rect SDF matching --radius-md so the border bends with the wave
          vec2 p = vUv - 0.5;
          vec2 pAspect = vec2(p.x * ${SLIDE_ASPECT.toFixed(2)}, p.y);
          float d = sdRoundedBox(pAspect, vec2(${(SLIDE_ASPECT * 0.5 - 0.004).toFixed(3)}, 0.496), 0.038);
          float aa = clamp(1.3 / max(vCardH, 40.0), 0.002, 0.016);
          float alpha = (1.0 - smoothstep(-aa, aa, d)) * uSlideAlpha;
          if (alpha < 0.004) discard;

          // Subtle crisp hairline frame around each waving slide
          float rimMask = smoothstep(-0.014, -0.003, d) * (1.0 - smoothstep(-0.003, aa, d));
          vec3 rimColor = mix(vec3(0.06, 0.06, 0.08), vec3(0.95, 0.95, 0.98), uIsDark);
          float rimStrength = mix(0.20, 0.30, clamp(uWaveRatio, 0.0, 1.0));
          col = mix(col, rimColor, rimMask * rimStrength);

          gl_FragColor = vec4(col * alpha, alpha);
        }
      `;

      vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
      fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) || 'GalleryWaveStage link failed');
      }
      gl.useProgram(program);
    } catch (_) {
      onUnsupportedRef.current?.();
      return undefined;
    }

    const positions = [];
    const uvs = [];
    const indices = [];

    for (let iy = 0; iy <= SEG_Y; iy++) {
      const v = iy / SEG_Y;
      const y = 0.5 - v;
      for (let ix = 0; ix <= SEG_X; ix++) {
        const u = ix / SEG_X;
        const x = u - 0.5;
        positions.push(x, y);
        uvs.push(u, v);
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
    indexCount = indices.length;

    posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
    const aPosLoc = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPosLoc);
    gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

    uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW);
    const aUvLoc = gl.getAttribLocation(program, 'aUv');
    gl.enableVertexAttribArray(aUvLoc);
    gl.vertexAttribPointer(aUvLoc, 2, gl.FLOAT, false, 0, 0);

    idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    const uResolutionLoc = gl.getUniformLocation(program, 'uResolution');
    const uOffsetXLoc = gl.getUniformLocation(program, 'uOffsetX');
    const uCardWLoc = gl.getUniformLocation(program, 'uCardW');
    const uCardHLoc = gl.getUniformLocation(program, 'uCardH');
    const uWaveAmpLoc = gl.getUniformLocation(program, 'uWaveAmp');
    const uPhaseLoc = gl.getUniformLocation(program, 'uPhase');
    const uTexLoc = gl.getUniformLocation(program, 'uTex');
    const uIsDarkLoc = gl.getUniformLocation(program, 'uIsDark');
    const uWaveRatioLoc = gl.getUniformLocation(program, 'uWaveRatio');
    const uSlideAlphaLoc = gl.getUniformLocation(program, 'uSlideAlpha');

    let anisoExt = null;
    let maxAniso = 0;
    try {
      anisoExt =
        gl.getExtension('EXT_texture_filter_anisotropic') ||
        gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic') ||
        gl.getExtension('MOZ_EXT_texture_filter_anisotropic');
      if (anisoExt) {
        maxAniso = Math.min(16, gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT));
      }
    } catch (_) {}

    const texCanvas = document.createElement('canvas');
    texCanvas.width = TEX_SIZE;
    texCanvas.height = TEX_SIZE;

    const getThemeInfo = () => {
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      return { isDark: dark, bgHex: dark ? '#0b0b0f' : '#e9e8e4' };
    };

    let themeInfo = getThemeInfo();
    const loadedImgs = new Array(total).fill(null);

    const uploadTex = (idx, sourceCanvas) => {
      const tex = textures[idx];
      if (!gl || !tex) return;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (anisoExt && maxAniso > 0) {
        gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, maxAniso);
      }
      gl.generateMipmap(gl.TEXTURE_2D);
    };

    textures = screens.map((shot, idx) => {
      const tex = gl.createTexture();
      paintFallbackSlide(texCanvas, shot.label, themeInfo.isDark);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texCanvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      return tex;
    });

    const loadSlideImage = (shot, idx, priority) => {
      const img = new Image();
      img.decoding = 'async';
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (disposed || img.naturalWidth <= 0) return;
        loadedImgs[idx] = img;
        paintContainTexture(texCanvas, img, themeInfo.bgHex);
        uploadTex(idx, texCanvas);
        if (priority && !readyRef.current) {
          readyRef.current = true;
          setIsReady(true);
          onReadyChangeRef.current?.(true);
        }
      };
      img.src = shot.src;
    };

    // Load active slide first for instant frame-1 crispness, then remaining slides
    const startIdx = clamp(activeIndex, 0, total - 1);
    loadSlideImage(screens[startIdx], startIdx, true);
    screens.forEach((shot, idx) => {
      if (idx !== startIdx) loadSlideImage(shot, idx, false);
    });

    // Layout & wave physics
    let vw = Math.max(1, wrap.clientWidth || 800);
    let vh = Math.max(1, wrap.clientHeight || 500);
    let slideW = 640;
    let slideH = 400;
    let stride = 668;

    const updateLayout = () => {
      vw = Math.max(1, wrap.clientWidth || 800);
      vh = Math.max(1, wrap.clientHeight || 500);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);

      // Keep slide big & sharp at rest with guaranteed headroom for 1.2x sine wave crests
      const maxH = Math.max(140, vh * 0.78);
      const maxW = Math.max(192, vw * (vw < 540 ? 0.90 : 0.84));
      if (maxW / SLIDE_ASPECT <= maxH) {
        slideW = maxW;
        slideH = slideW / SLIDE_ASPECT;
      } else {
        slideH = maxH;
        slideW = slideH * SLIDE_ASPECT;
      }
      stride = slideW + Math.max(18, slideW * 0.045);
    };

    let currentScroll = startIdx;
    targetScrollRef.current = startIdx;
    lastReportedIdxRef.current = startIdx;
    let smoothVel = 0;
    let waveAmp = 0;
    let isDragging = false;
    let gestureAxis = null;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let wheelTimer = 0;

    const commitNearestIndex = () => {
      const snapped = Math.round(targetScrollRef.current);
      targetScrollRef.current = snapped;
      const wrapped = ((snapped % total) + total) % total;
      if (wrapped !== lastReportedIdxRef.current) {
        lastReportedIdxRef.current = wrapped;
        onChangeIndexRef.current?.(wrapped);
      }
    };

    const onPointerDown = (e) => {
      if (e.button > 0) return;
      isDragging = true;
      gestureAxis = null;
      downX = e.clientX;
      downY = e.clientY;
      lastX = e.clientX;
      canvas.classList.add('is-dragging');
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (_) {}
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      const dxTotal = e.clientX - downX;
      const dyTotal = e.clientY - downY;

      if (!gestureAxis) {
        if (Math.abs(dxTotal) < 7 && Math.abs(dyTotal) < 7) return;
        if (Math.abs(dxTotal) > Math.abs(dyTotal) * 1.1) {
          gestureAxis = 'x';
        } else if (dyTotal > 8 && window.matchMedia('(max-width: 760px)').matches) {
          gestureAxis = 'y';
          isDragging = false;
          canvas.classList.remove('is-dragging');
          try {
            canvas.releasePointerCapture(e.pointerId);
          } catch (_) {}
          onVerticalDragStartRef.current?.(e);
          return;
        }
      }

      if (gestureAxis === 'x' && total > 1) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        targetScrollRef.current -= dx / Math.max(stride, 120);
      } else {
        lastX = e.clientX;
      }
    };

    const endDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;
      canvas.classList.remove('is-dragging');
      if (gestureAxis === 'x' && total > 1) {
        commitNearestIndex();
      }
      gestureAxis = null;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch (_) {}
    };

    const onWheel = (e) => {
      if (total <= 1) return;
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 0.7 && Math.abs(e.deltaX) < 4) return;
      e.preventDefault();
      targetScrollRef.current += e.deltaX / (stride * 1.1);
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        commitNearestIndex();
      }, 140);
    };

    const refreshTheme = () => {
      themeInfo = getThemeInfo();
      screens.forEach((shot, idx) => {
        if (loadedImgs[idx]) {
          paintContainTexture(texCanvas, loadedImgs[idx], themeInfo.bgHex);
        } else {
          paintFallbackSlide(texCanvas, shot.label, themeInfo.isDark);
        }
        uploadTex(idx, texCanvas);
      });
    };

    const themeObserver = new MutationObserver(refreshTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    let ro = null;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(updateLayout);
      ro.observe(wrap);
    }

    let lastNow = performance.now();
    const render = (now) => {
      if (disposed) return;
      rafId = window.requestAnimationFrame(render);

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const frameScale = dt * 60;

      const prev = currentScroll;
      const lerp = 1 - Math.pow(1 - (isDragging ? 0.28 : 0.12), frameScale);
      currentScroll += (targetScrollRef.current - currentScroll) * lerp;
      const instantVel = (currentScroll - prev) / dt;
      smoothVel += (instantVel - smoothVel) * (1 - Math.pow(1 - 0.22, frameScale));

      // Elastic silk wave amplitude: 0.0 when still, smooth clipped-free bend (±0.105 * slideH) in motion
      const targetAmp = Math.tanh(smoothVel * 0.45) * 0.105 * slideH;
      waveAmp += (targetAmp - waveAmp) * (1 - Math.pow(1 - 0.16, frameScale));
      if (Math.abs(waveAmp) < 0.08 && Math.abs(smoothVel) < 0.01) {
        waveAmp = 0;
      }

      const waveRatio = clamp(Math.abs(waveAmp) / Math.max(slideH * 0.105, 1), 0, 1);
      const wavePhase = currentScroll * 1.9;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      gl.uniform2f(uResolutionLoc, vw, vh);
      gl.uniform1f(uCardWLoc, slideW);
      gl.uniform1f(uCardHLoc, slideH);
      gl.uniform1f(uWaveAmpLoc, waveAmp);
      gl.uniform1f(uPhaseLoc, wavePhase);
      gl.uniform1i(uTexLoc, 0);
      gl.uniform1f(uIsDarkLoc, themeInfo.isDark ? 1.0 : 0.0);
      gl.uniform1f(uWaveRatioLoc, waveRatio);

      const centerIdx = Math.round(currentScroll);
      const span = total <= 1 ? 0 : 1;
      for (let off = -span; off <= span; off++) {
        const i = centerIdx + off;
        const slideIdx = ((i % total) + total) % total;
        const distFromCenter = Math.abs(i - currentScroll);
        const slideAlpha = clamp(1.0 - Math.max(0, distFromCenter - 0.15) * 0.42, 0.56, 1.0);
        const offsetX = (i - currentScroll) * stride;
        gl.uniform1f(uOffsetXLoc, offsetX);
        gl.uniform1f(uSlideAlphaLoc, slideAlpha);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textures[slideIdx]);
        gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
      }
    };

    updateLayout();
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', updateLayout);
    rafId = window.requestAnimationFrame(render);

    return () => {
      disposed = true;
      readyRef.current = false;
      window.clearTimeout(wheelTimer);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      ro?.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', endDrag);
      canvas.removeEventListener('pointercancel', endDrag);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', updateLayout);
      if (gl) {
        textures.forEach((tex) => tex && gl.deleteTexture(tex));
        if (posBuf) gl.deleteBuffer(posBuf);
        if (uvBuf) gl.deleteBuffer(uvBuf);
        if (idxBuf) gl.deleteBuffer(idxBuf);
        if (program) gl.deleteProgram(program);
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
      }
    };
  }, [screens, total]);

  return (
    <div ref={wrapRef} className={`gallery-wave-wrap${isReady ? ' is-ready' : ''} ${className}`.trim()}>
      <canvas
        ref={canvasRef}
        className="gallery-wave-canvas"
        aria-label={`Interactive wavy screenshot ribbon showing ${screens[activeIndex]?.label || 'project preview'}`}
      />
    </div>
  );
}
