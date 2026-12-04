import { useCallback, useEffect, useRef, useState } from 'react';
import {
  create2DGalaxy,
  createWebGLGalaxy,
  generateStarBuffers,
  getDesiredStarCount,
  loadThree,
} from './galaxyCore.js';

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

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
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const startSwoopRef = useRef(null);
  const onRevealRef = useRef(onReveal);
  const onFinishRef = useRef(onFinish);
  onRevealRef.current = onReveal;
  onFinishRef.current = onFinish;

  const [uiVisible, setUiVisible] = useState(false);
  const [swooping, setSwooping] = useState(false);

  const handleTriggerSwoop = useCallback(() => {
    if (containerRef.current && containerRef.current.contains(document.activeElement)) {
      document.getElementById('main')?.focus?.({ preventScroll: true });
    }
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
    let engine = null;
    let mobile = window.innerWidth < 700;
    const starBuffers = generateStarBuffers(getDesiredStarCount(mobile));

    let phase = 'form';
    let t0 = performance.now();
    let tSwoop = 0;
    let hiddenSince = 0;
    let revealed = false;
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    let lastState = {
      t: 0,
      prevT: 0,
      cam: 3.2,
      prevCam: 3.2,
      spin: 0,
      prevSpin: 0,
      tilt: 1,
      yaw: 0,
      centerYRatio: mobile ? 0.4 : 0.46,
      isStreak: 0,
      swoopU: 0,
      flash: 0,
    };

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

    const handleResize = () => {
      mobile = window.innerWidth < 700;
      engine?.resize(window.innerWidth, window.innerHeight, mobile ? 0.4 : 0.46);
    };

    const renderFrame = (now) => {
      if (disposed || phase === 'done' || !engine) return;
      if (document.hidden) {
        rafId = 0;
        return;
      }

      engine.sampleQuality(now);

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
        if (ts > 2.85) {
          finish();
          return;
        }
      }

      px += (tx - px) * 0.05;
      py += (ty - py) * 0.05;

      const spin = t * 0.16 + (phase === 'swoop' ? u * u * 5 : 0);
      const prevSpin = prevT * 0.16 + (phase === 'swoop' ? uPrev * uPrev * 5 : 0);

      lastState = {
        t,
        prevT,
        cam,
        prevCam,
        spin,
        prevSpin,
        tilt: 1.0 + py * 0.18,
        yaw: px * 0.25,
        centerYRatio: mobile ? 0.4 : 0.46,
        isStreak,
        swoopU: u,
        flash,
      };
      engine.renderFrame(lastState);
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const onVisibilityChange = () => {
      if (disposed || phase === 'done') return;
      if (document.hidden) {
        hiddenSince = performance.now();
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        if (hiddenSince) {
          const pausedDelta = performance.now() - hiddenSince;
          t0 += pausedDelta;
          if (tSwoop) tSwoop += pausedDelta;
          hiddenSince = 0;
        }
        engine?.resetQualityWindow();
        if (!rafId && engine) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
      }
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
      if (!engine) return;
      engine.syncTheme();
      if (root.dataset.vtActive === '1') {
        engine.renderFrame(lastState);
      }
    });
    themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('visibilitychange', onVisibilityChange);

    loadThree()
      .then((THREE) => {
        if (disposed) return;
        engine =
          createWebGLGalaxy(THREE, canvas, starBuffers, { withFlash: true }) ||
          create2DGalaxy(canvas, starBuffers);

        if (!engine) {
          onRevealRef.current?.();
          onFinishRef.current?.();
          return;
        }

        // Start elapsed timers cleanly once shader & engine are ready
        t0 = performance.now();
        handleResize();
        engine.syncTheme();
        if (!document.hidden) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
      })
      .catch(() => {
        if (disposed) return;
        engine = create2DGalaxy(canvas, starBuffers);
        if (!engine) {
          onRevealRef.current?.();
          onFinishRef.current?.();
          return;
        }
        t0 = performance.now();
        handleResize();
        engine.syncTheme();
        if (!document.hidden) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
      });

    return () => {
      disposed = true;
      startSwoopRef.current = null;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      themeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      engine?.dispose();
      engine = null;
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      ref={containerRef}
      className={`intro-galaxy${swooping ? ' is-swooping' : ''}`}
      role="region"
      aria-label="Intro starfield animation"
    >
      <canvas ref={canvasRef} className="intro-canvas" aria-hidden="true" />

      <div className={`intro-ui${uiVisible ? ' is-visible' : ''}${swooping ? ' is-hiding' : ''}`}>
        <h2 className="intro-name">Mukesh Joshi</h2>
        <p className="intro-role">Software Developer · React · FastAPI</p>
        <button
          type="button"
          className="intro-enter"
          onClick={handleTriggerSwoop}
          tabIndex={uiVisible && !swooping ? 0 : -1}
        >
          Enter
        </button>
      </div>

      <button
        type="button"
        className={`intro-theme${swooping ? ' is-hiding' : ''}`}
        onClick={(e) => onToggleTheme?.(e)}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        tabIndex={swooping ? -1 : 0}
      >
        {theme === 'dark' ? <IconSunMini /> : <IconMoonMini />}
        <span>Theme</span>
      </button>

      <button
        type="button"
        className={`intro-skip${swooping ? ' is-hiding' : ''}`}
        onClick={handleTriggerSwoop}
        tabIndex={swooping ? -1 : 0}
      >
        Skip
      </button>
    </div>
  );
}
