import { useCallback, useEffect, useRef, useState } from 'react';

const rand = (min, max) => min + Math.random() * (max - min);
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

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
        return { hex: `#${full}`, rgb: `${r},${g},${b}` };
      }
    }
  }
  const rgbMatch = raw.match(/rgba?\((\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
  if (rgbMatch) {
    return {
      hex: raw,
      rgb: `${rgbMatch[1]},${rgbMatch[2]},${rgbMatch[3]}`,
    };
  }
  return fallbackTuple;
}

function createStarColor(core, radial, isLight) {
  if (isLight) {
    if (core) return `hsl(226 55% ${rand(16, 26).toFixed(1)}%)`;
    if (Math.random() < 0.14) return 'hsl(240 10% 14%)';
    return radial < 0.45
      ? `hsl(${rand(212, 220).toFixed(1)} 90% ${rand(44, 56).toFixed(1)}%)`
      : `hsl(${rand(216, 226).toFixed(1)} 85% ${rand(36, 50).toFixed(1)}%)`;
  }
  if (core) return `hsl(40 22% ${rand(88, 96).toFixed(1)}%)`;
  if (Math.random() < 0.14) return 'hsl(40 15% 92%)';
  return radial < 0.45
    ? `hsl(${rand(206, 216).toFixed(1)} 100% ${rand(72, 86).toFixed(1)}%)`
    : `hsl(${rand(212, 222).toFixed(1)} 100% ${rand(56, 72).toFixed(1)}%)`;
}

function buildStars(isMobile, isLight) {
  const count = isMobile ? 1500 : 2800;
  const arms = 4;
  const stars = new Array(count);

  for (let i = 0; i < count; i += 1) {
    const core = Math.random() < 0.16;
    const radial = core
      ? Math.pow(Math.random(), 2.2) * 0.28
      : 0.06 + Math.pow(Math.random(), 0.75) * 0.94;
    const arm = i % arms;
    const angle = arm * ((Math.PI * 2) / arms) + radial * 5.2 + rand(-1, 1) * (0.05 + radial * 0.42);
    const gx = Math.cos(angle) * radial;
    const gz = Math.sin(angle) * radial;
    const gy = rand(-1, 1) * 0.035 * (1.2 - radial);

    const sa = rand(0, Math.PI * 2);
    const sb = Math.acos(rand(-1, 1));
    const sr = rand(2.2, 5.5);

    stars[i] = {
      gx,
      gy,
      gz,
      sx: Math.sin(sb) * Math.cos(sa) * sr,
      sy: Math.cos(sb) * sr,
      sz: Math.sin(sb) * Math.sin(sa) * sr,
      d: Math.random() * 0.5,
      sz2: core ? rand(1.2, 2.6) : rand(0.6, 1.8),
      core,
      radial,
      col: createStarColor(core, radial, isLight),
      al: core ? rand(0.5, 1) : rand(0.3, 0.95),
      ph: rand(0, Math.PI * 2),
      lx: 0,
      ly: 0,
      lv: false,
    };
  }
  return stars;
}

function IconSunMini() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function IconMoonMini() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M20.99 12.49a9 9 0 1 1-9.47-9.47c.4-.02.62.46.4.8a6 6 0 0 0 8.27 8.27c.34-.22.82 0 .8.4Z" />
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
  const enterBtnRef = useRef(null);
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
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      onRevealRef.current?.();
      onFinishRef.current?.();
      return undefined;
    }

    const root = document.documentElement;
    let disposed = false;
    let rafId = 0;
    let mobile = window.innerWidth < 700;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let phase = 'form';
    let t0 = performance.now();
    let tSwoop = 0;
    let revealed = false;
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;

    const readThemePalette = () => {
      const isLight = root.getAttribute('data-theme') === 'light';
      const styles = getComputedStyle(root);
      const bg = parseCssColorToRgbTuple(
        styles.getPropertyValue('--bg'),
        isLight ? { hex: '#f2f1ee', rgb: '242,241,238' } : { hex: '#121316', rgb: '18,19,22' }
      );
      const bgRaised = parseCssColorToRgbTuple(
        styles.getPropertyValue('--bg-raised'),
        isLight ? { hex: '#faf9f7', rgb: '250,249,247' } : { hex: '#18191f', rgb: '24,25,31' }
      );
      const ink = parseCssColorToRgbTuple(
        styles.getPropertyValue('--ink'),
        isLight ? { hex: '#101014', rgb: '16,16,20' } : { hex: '#f2f1ee', rgb: '242,241,238' }
      );
      const accent = parseCssColorToRgbTuple(
        styles.getPropertyValue('--accent'),
        { hex: '#2d81ff', rgb: '45,129,255' }
      );
      return { isLight, bg, bgRaised, ink, accent };
    };

    let palette = readThemePalette();
    const stars = buildStars(mobile, palette.isLight);

    const rebuildStarColors = () => {
      palette = readThemePalette();
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        s.col = createStarColor(s.core, s.radial, palette.isLight);
      }
    };

    const resize = () => {
      mobile = window.innerWidth < 700;
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      width = canvas.width = Math.floor(window.innerWidth * dpr);
      height = canvas.height = Math.floor(window.innerHeight * dpr);
    };

    resize();
    ctx.fillStyle = palette.bg.hex;
    ctx.fillRect(0, 0, width, height);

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

    const frame = (now) => {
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

      const glowRadius = Math.min(width, height) * (0.16 + u * u * 2.4);
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowRadius);
      gradient.addColorStop(
        0,
        isLight
          ? `rgba(${palette.accent.rgb},${0.22 + flash * 0.3})`
          : `rgba(${palette.ink.rgb},${0.45 + flash * 0.5})`
      );
      gradient.addColorStop(
        0.35,
        `rgba(${palette.accent.rgb},${(isLight ? 0.1 : 0.16) + u * 0.2})`
      );
      gradient.addColorStop(1, `rgba(${palette.bg.rgb},0)`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      const streak = phase === 'swoop' && u > 0.12;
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

        if (streak && s.lv) {
          ctx.strokeStyle = s.col;
          ctx.lineWidth = Math.max(0.6, size * 0.7);
          ctx.beginPath();
          ctx.moveTo(s.lx, s.ly);
          ctx.lineTo(X, Y);
          ctx.stroke();
        } else {
          ctx.fillStyle = s.col;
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

      rafId = window.requestAnimationFrame(frame);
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

    const themeObserver = new MutationObserver(() => {
      rebuildStarColors();
    });
    themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    rafId = window.requestAnimationFrame(frame);

    return () => {
      disposed = true;
      startSwoopRef.current = null;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      themeObserver.disconnect();
      window.removeEventListener('resize', resize);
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
          ref={enterBtnRef}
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
