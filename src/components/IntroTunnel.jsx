import { useCallback, useEffect, useRef, useState } from 'react';
import ScreenshotTunnel from './ScreenshotTunnel.jsx';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

const INTRO_SCROLL_DURATION = 1.6; // fast card scroll showcase (seconds)
const INTRO_EXIT_DURATION = 0.62;  // smooth swoop handoff into Hero (seconds)

export default function IntroTunnel({
  active,
  items = [],
  onReveal,
  onFinish,
  onSelectProject,
}) {
  const progressBarRef = useRef(null);
  const motionStateRef = useRef({ alpha: 1, dropY: 0, velOverride: 5.2 });
  const startExitRef = useRef(null);
  const onRevealRef = useRef(onReveal);
  const onFinishRef = useRef(onFinish);
  const onSelectProjectRef = useRef(onSelectProject);

  onRevealRef.current = onReveal;
  onFinishRef.current = onFinish;
  onSelectProjectRef.current = onSelectProject;

  const [exiting, setExiting] = useState(false);

  const handleSkip = useCallback(() => {
    startExitRef.current?.({ mode: 'skip' });
  }, []);

  const handleCardSelect = useCallback((payload) => {
    startExitRef.current?.({ mode: 'card', payload });
  }, []);

  useEffect(() => {
    if (!active) {
      setExiting(false);
      return undefined;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      onRevealRef.current?.();
      onFinishRef.current?.();
      return undefined;
    }

    motionStateRef.current = { alpha: 1, dropY: 0, velOverride: 5.2 };

    let disposed = false;
    let rafId = 0;
    let phase = 'scroll'; // 'scroll' | 'exit' | 'done'
    let tStart = performance.now();
    let tExit = 0;
    let exitMode = 'auto';
    let exitPayload = null;
    let revealed = false;

    const startExit = ({ mode = 'auto', payload = null } = {}) => {
      if (disposed || phase === 'exit' || phase === 'done') return;
      phase = 'exit';
      exitMode = mode;
      exitPayload = payload;
      tExit = performance.now();
      setExiting(true);

      if (mode === 'skip' && !revealed) {
        revealed = true;
        onRevealRef.current?.({ mode, payload });
      }
    };
    startExitRef.current = startExit;

    const finish = () => {
      if (disposed || phase === 'done') return;
      phase = 'done';
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      const hasTarget = Boolean(
        exitMode === 'card' &&
          (exitPayload?.project || exitPayload?.projectSlug || exitPayload?.targetHash)
      );
      const savedPayload = exitPayload;
      onFinishRef.current?.({ skipScrollTop: hasTarget });
      if (hasTarget) {
        onSelectProjectRef.current?.(savedPayload);
      }
    };

    const tick = (now) => {
      if (disposed || phase === 'done') return;

      if (phase === 'scroll') {
        const elapsed = (now - tStart) / 1000;
        const p = clamp01(elapsed / INTRO_SCROLL_DURATION);

        // Smooth energetic rush (slots/sec) easing cleanly right before handoff
        const easeOut = 1 - Math.pow(1 - p, 2.2);
        motionStateRef.current.velOverride = 5.2 - easeOut * 2.6;
        motionStateRef.current.alpha = 1;
        motionStateRef.current.dropY = 0;

        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
        }

        if (elapsed >= INTRO_SCROLL_DURATION) {
          startExit({ mode: 'auto' });
        }
      } else if (phase === 'exit') {
        const ts = (now - tExit) / 1000;
        const duration = exitMode === 'skip' ? 0.36 : INTRO_EXIT_DURATION;
        const u = clamp01(ts / duration);

        // Final forward momentum burst + clean fade straight into Hero
        motionStateRef.current.velOverride = 2.6 + Math.sin(u * Math.PI * 0.5) * 3.2;
        motionStateRef.current.dropY = -0.22 * u * u;
        motionStateRef.current.alpha = 1 - Math.pow(clamp01(u / 0.78), 1.65);

        if (progressBarRef.current) {
          progressBarRef.current.style.transform = 'scaleX(1)';
        }

        if (u >= (exitMode === 'skip' ? 0.05 : 0.2) && !revealed) {
          revealed = true;
          onRevealRef.current?.({ mode: exitMode, payload: exitPayload });
        }
        if (u >= 1) {
          finish();
          return;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        startExit({ mode: 'skip' });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      startExitRef.current = null;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      className={`intro-tunnel intro-tunnel--fast${exiting ? ' is-exiting' : ''}`}
      role="region"
      aria-label="Fast portfolio preview intro"
    >
      <ScreenshotTunnel
        items={items}
        mode="intro"
        active={active}
        exiting={exiting}
        interactive={!exiting}
        initialVelocity={5.2}
        autoDriftSlotsPerSec={0}
        motionStateRef={motionStateRef}
        onSelectItem={handleCardSelect}
        className="intro-tunnel-stage"
        ariaLabel="Fast scrolling project previews"
      />

      <div className={`intro-tunnel-copy is-visible intro-tunnel-copy--fast${exiting ? ' is-hiding' : ''}`}>
        <p className="intro-tunnel-eyebrow hud-label">
          <span className="intro-tunnel-dot" aria-hidden="true" />
          Software Developer · React · FastAPI · Node.js
        </p>

        <h2 className="intro-tunnel-headline display">
          <span className="it-line">
            <span className="it-strong">Mukesh</span>{' '}
            <span className="it-soft">Joshi.</span>
          </span>
        </h2>

        <p className="intro-tunnel-sub">
          Full-Stack · UI / UX · System Design · APIs
        </p>
      </div>

      <button
        type="button"
        className={`intro-skip${exiting ? ' is-hiding' : ''}`}
        onClick={handleSkip}
        tabIndex={exiting ? -1 : 0}
      >
        Skip
      </button>

      <div className={`intro-tunnel-progress${exiting ? ' is-hiding' : ''}`} aria-hidden="true">
        <span ref={progressBarRef} className="intro-tunnel-progress-bar" />
      </div>
    </div>
  );
}
