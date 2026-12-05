import { useEffect, useRef } from 'react';
import {
  create2DGalaxy,
  createWebGLGalaxy,
  generateStarBuffers,
  getDesiredStarCount,
  isThreeLoaded,
  loadThree,
} from './galaxyCore.js';

export default function HeroGalaxy({ active = true, paused = false }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const externalPausedRef = useRef(paused);
  const syncLoopRef = useRef(null);

  externalPausedRef.current = paused;

  useEffect(() => {
    syncLoopRef.current?.();
  }, [paused]);

  useEffect(() => {
    if (!active) {
      syncLoopRef.current = null;
      return undefined;
    }

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    const root = document.documentElement;
    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    let disposed = false;
    let rafId = 0;
    let idleHandle = 0;
    let timerHandle = 0;
    let engine = null;
    let inViewport = true;
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    let spinAngle = 0;
    let lastNow = 0;

    const measureSize = () => {
      const width = Math.max(1, container.clientWidth || window.innerWidth);
      const height = Math.max(1, container.clientHeight || window.innerHeight);
      const mobile = width < 700;
      return { width, height, mobile, centerYRatio: mobile ? 0.42 : 0.48 };
    };

    const initialSize = measureSize();
    const starBuffers = generateStarBuffers(getDesiredStarCount(initialSize.mobile));

    const drawStaticOrCurrent = (elapsedSec = 0) => {
      if (!engine) return;
      const { centerYRatio } = measureSize();
      engine.renderFrame({
        t: 10 + elapsedSec,
        cam: 3.2,
        spin: spinAngle,
        tilt: reducedMotionMq.matches ? 1.0 : 1.0 + py * 0.18,
        yaw: reducedMotionMq.matches ? 0 : px * 0.25,
        centerYRatio,
        isStreak: 0,
        swoopU: 0,
        flash: 0,
      });
    };

    const shouldRunLoop = () =>
      !disposed &&
      Boolean(engine) &&
      !reducedMotionMq.matches &&
      inViewport &&
      !document.hidden &&
      !externalPausedRef.current;

    const tick = (now) => {
      if (!shouldRunLoop()) {
        rafId = 0;
        return;
      }

      engine.sampleQuality(now);

      const dt = lastNow ? Math.min(0.05, Math.max(0, (now - lastNow) / 1000)) : 0;
      lastNow = now;

      spinAngle += dt * 0.14;
      px += (tx - px) * 0.05;
      py += (ty - py) * 0.05;

      drawStaticOrCurrent(spinAngle);
      rafId = window.requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (shouldRunLoop()) {
        if (!rafId) {
          lastNow = performance.now();
          engine?.resetQualityWindow();
          rafId = window.requestAnimationFrame(tick);
        }
      } else {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        lastNow = 0;
      }
    };
    syncLoopRef.current = syncLoop;

    const handleResize = () => {
      if (!engine) return;
      const { width, height, centerYRatio } = measureSize();
      engine.resize(width, height, centerYRatio);
      drawStaticOrCurrent(spinAngle);
    };

    const onPointerMove = (e) => {
      if (reducedMotionMq.matches) return;
      tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    const onPointerLeave = () => {
      tx = 0;
      ty = 0;
    };

    const themeObserver = new MutationObserver(() => {
      if (!engine) return;
      engine.syncTheme();
      if (root.dataset.vtActive === '1' || reducedMotionMq.matches || !rafId) {
        drawStaticOrCurrent(spinAngle);
      }
    });
    themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    let io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          inViewport = Boolean(entry && entry.isIntersecting);
          syncLoop();
        },
        { threshold: 0.02 }
      );
      io.observe(container);
    }

    const onReducedMotionChange = () => {
      if (reducedMotionMq.matches) {
        px = 0;
        py = 0;
        drawStaticOrCurrent(spinAngle);
      }
      syncLoop();
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    document.addEventListener('visibilitychange', syncLoop);
    reducedMotionMq.addEventListener('change', onReducedMotionChange);

    const initEngine = () => {
      if (disposed) return;
      loadThree()
        .then((THREE) => {
          if (disposed) return;
          engine =
            createWebGLGalaxy(THREE, canvas, starBuffers, { withFlash: false }) ||
            create2DGalaxy(canvas, starBuffers);
          if (!engine) return;

          const { width, height, centerYRatio } = measureSize();
          engine.resize(width, height, centerYRatio);
          engine.syncTheme();
          drawStaticOrCurrent(spinAngle);
          canvas.classList.add('is-ready');
          syncLoop();
        })
        .catch(() => {
          if (disposed) return;
          engine = create2DGalaxy(canvas, starBuffers);
          if (!engine) return;
          const { width, height, centerYRatio } = measureSize();
          engine.resize(width, height, centerYRatio);
          engine.syncTheme();
          drawStaticOrCurrent(spinAngle);
          canvas.classList.add('is-ready');
          syncLoop();
        });
    };

    let startRafId = 0;
    if (isThreeLoaded()) {
      startRafId = window.requestAnimationFrame(initEngine);
    } else if ('requestIdleCallback' in window) {
      idleHandle = window.requestIdleCallback(initEngine, { timeout: 1200 });
    } else {
      timerHandle = window.setTimeout(initEngine, 80);
    }

    return () => {
      disposed = true;
      canvas.classList.remove('is-ready');
      syncLoopRef.current = null;
      if (startRafId) {
        window.cancelAnimationFrame(startRafId);
      }
      if (idleHandle && 'cancelIdleCallback' in window) {
        window.cancelIdleCallback(idleHandle);
      }
      if (timerHandle) {
        window.clearTimeout(timerHandle);
      }
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      io?.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', syncLoop);
      reducedMotionMq.removeEventListener('change', onReducedMotionChange);
      engine?.dispose();
      engine = null;
    };
  }, [active]);

  return (
    <div ref={containerRef} className="hero-galaxy" aria-hidden="true">
      {active ? <canvas ref={canvasRef} className="hero-galaxy-canvas" aria-hidden="true" /> : null}
    </div>
  );
}
