import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Analytics, track } from '@vercel/analytics/react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useDragControls,
  useMotionValue,
  useTransform,
} from 'motion/react';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import ScreenshotTunnel from './components/ScreenshotTunnel.jsx';
import SectionHeader from './components/SectionHeader.jsx';
import './styles.css';

const IntroTunnel = lazy(() => import('./components/IntroTunnel.jsx'));

const BASE_URL = import.meta.env.BASE_URL || './';
const EMAIL = 'joshimukesh2005@gmail.com';
const GITHUB_URL = 'https://github.com/joshimukesh-15';
const LINKEDIN_URL = 'https://www.linkedin.com/in/mukesh-joshi-433290379/';
const RESUME_URL = `${BASE_URL}Mukesh_Joshi_Resume.pdf`;
const FORMSPREE_ID = (import.meta.env.VITE_FORMSPREE_ID || '').trim();

function trackAnalytics(eventName, properties) {
  try {
    track(eventName, properties);
  } catch (_) {}
}

const NAV_LINKS = [
  { href: '#projects', label: 'Projects' },
  { href: '#skills', label: 'Skills' },
  { href: '#about', label: 'About' },
  { href: '#contact', label: 'Contact' },
];

/* ------------------------------------------------------------------ */
/* Icons                                                               */
/* ------------------------------------------------------------------ */

function IconArrowUpRight() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

function IconArrowRight() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

function IconDownload() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m7 10 5 5 5-5" />
      <path d="M12 15V3" />
    </svg>
  );
}

function IconGitHub() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.1c-3.2.7-3.88-1.36-3.88-1.36-.52-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.05 11.05 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.41-5.26 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function IconLinkedIn() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45Z" />
    </svg>
  );
}

function IconMail() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="2" y="4" width="20" height="16" rx="1" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function IconCopy() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="9" y="9" width="12" height="12" rx="1" />
      <path d="M5 15V4a1 1 0 0 1 1-1h11" />
    </svg>
  );
}

function IconMoon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M20.99 12.49a9 9 0 1 1-9.47-9.47c.4-.02.62.46.4.8a6 6 0 0 0 8.27 8.27c.34-.22.82 0 .8.4Z" />
    </svg>
  );
}

function IconSun() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function IconMenu() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M4 5h16M4 12h16M4 19h16" />
    </svg>
  );
}

function IconClose() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function IconChevronLeft() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function IconChevronRight() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Chrome                                                              */
/* ------------------------------------------------------------------ */

function TopProgress() {
  return (
    <div className="top-progress" aria-hidden="true">
      <span id="top-progress-bar" />
    </div>
  );
}

function CopyToast({ toastMessage }) {
  return (
    <div className={`copy-toast${toastMessage ? ' is-visible' : ''}`} role="status" aria-live="polite">
      {toastMessage || 'Email copied to clipboard'}
    </div>
  );
}

function Navigation({ theme, onToggleTheme, menuOpen, onToggleMenu }) {
  const menuBtnRef = useRef(null);
  const mobileNavRef = useRef(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const mobileNav = mobileNavRef.current;
    if (!menuOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        menuBtnRef.current?.focus({ preventScroll: true });
      }
      return undefined;
    }

    wasOpenRef.current = true;
    const focusable = [
      menuBtnRef.current,
      ...(mobileNav ? Array.from(mobileNav.querySelectorAll('a, button')) : []),
    ].filter(Boolean);

    const firstPanelLink = mobileNav?.querySelector('a, button');
    if (firstPanelLink) {
      window.requestAnimationFrame(() => firstPanelLink.focus({ preventScroll: true }));
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onToggleMenu(false);
        return;
      }

      if (event.key === 'Tab' && focusable.length > 0) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, onToggleMenu]);

  return (
    <>
      <header className="site-nav" id="site-nav">
        <div className="site-nav-bar">
          <a href="#top" className="nav-brand">
            <span className="nav-brand-mark">MJ</span>
            <span className="nav-brand-name">Mukesh Joshi</span>
          </a>

          <nav className="nav-menu" aria-label="Main">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="nav-cell nav-link hud-label" data-nav-link>
                {link.label}
              </a>
            ))}
          </nav>

          <div className="nav-right">
            <button
              type="button"
              className="nav-cell nav-icon"
              onClick={(e) => onToggleTheme(e)}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              <span className="theme-toggle-icons" aria-hidden="true">
                <span className={`theme-icon theme-icon--sun${theme === 'dark' ? ' is-active' : ''}`}>
                  <IconSun />
                </span>
                <span className={`theme-icon theme-icon--moon${theme !== 'dark' ? ' is-active' : ''}`}>
                  <IconMoon />
                </span>
              </span>
            </button>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="nav-cell nav-icon nav-icon--desktop"
              aria-label="GitHub profile"
              title="GitHub profile"
            >
              <IconGitHub />
            </a>
            <a
              href={RESUME_URL}
              download="Mukesh_Joshi_Resume.pdf"
              className="nav-cell nav-cta hud-label"
              onClick={() => trackAnalytics('resume downloaded', { location: 'nav' })}
              aria-label="Download Resume PDF"
            >
              <IconDownload />
              <span>Resume</span>
            </a>
            <button
              ref={menuBtnRef}
              type="button"
              className="nav-cell nav-icon nav-menu-btn"
              onClick={() => onToggleMenu()}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
            >
              {menuOpen ? <IconClose /> : <IconMenu />}
            </button>
          </div>
        </div>
      </header>

      <div
        ref={mobileNavRef}
        className={`mobile-nav${menuOpen ? ' is-open' : ''}`}
        id="mobile-nav"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
        inert={!menuOpen || undefined}
      >
        {NAV_LINKS.map((link, index) => (
          <a key={link.href} href={link.href} className="mobile-nav-link" onClick={() => onToggleMenu(false)}>
            <span className="hud-label mobile-nav-num">0{index + 1}</span>
            <span>{link.label}</span>
            <IconArrowUpRight />
          </a>
        ))}
        <div className="mobile-nav-foot">
          <a
            href={RESUME_URL}
            download="Mukesh_Joshi_Resume.pdf"
            className="btn btn--solid"
            onClick={() => trackAnalytics('resume downloaded', { location: 'mobile-menu' })}
          >
            <IconDownload /> Download resume
          </a>
          <a href={`mailto:${EMAIL}`} className="btn btn--outline">
            <IconMail /> Send email
          </a>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Scroll ruler                                                        */
/* ------------------------------------------------------------------ */

const RULER_UNIT = 90.6;

function ScrollRuler() {
  const trackRef = useRef(null);
  const needleRef = useRef(null);
  const readoutRef = useRef(null);
  const metricsRef = useRef({ maxScroll: 1, travel: 500 });
  const [units, setUnits] = useState(60);

  useEffect(() => {
    let rafId = 0;

    const updatePositions = () => {
      rafId = 0;
      const y = window.scrollY;
      const { maxScroll, travel } = metricsRef.current;
      const progress = Math.min(1, Math.max(0, y / maxScroll));
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(0, ${-y}px, 0)`;
      }
      if (needleRef.current) {
        needleRef.current.style.transform = `translate3d(0, ${progress * travel}px, 0)`;
      }
      if (readoutRef.current) {
        readoutRef.current.textContent = `${String(Math.round(progress * 100)).padStart(3, '0')}%`;
      }
    };

    const measure = () => {
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 48;
      metricsRef.current = {
        maxScroll: Math.max(1, docHeight - winHeight),
        travel: Math.max(0, winHeight - navH - 96),
      };
      const next = Math.ceil(docHeight / RULER_UNIT) + 2;
      setUnits((prev) => (prev === next ? prev : next));
      updatePositions();
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updatePositions);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (observer) observer.observe(document.body);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      if (observer) observer.disconnect();
    };
  }, []);

  return (
    <div className="page-ruler" aria-hidden="true">
      <div className="pr-track" ref={trackRef} style={{ height: units * RULER_UNIT }}>
        {Array.from({ length: units }, (_, i) => (
          <span
            key={i}
            className={`pr-tick${i % 5 === 0 ? ' is-major' : ''}`}
            style={{ top: i * RULER_UNIT }}
          >
            {i % 5 === 0 ? <b>{i}</b> : null}
          </span>
        ))}
      </div>
      <div className="pr-needle" ref={needleRef}>
        <span className="pr-needle-line" />
        <span className="pr-needle-readout" ref={readoutRef}>000%</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dock chrome: corner mark, section list and edge label               */
/* ------------------------------------------------------------------ */

const DOCK_SECTIONS = [
  { id: 'projects', name: 'Projects', short: 'Projects' },
  { id: 'skills', name: 'Skills', short: 'Skills' },
  { id: 'about', name: 'About', short: 'About' },
  { id: 'contact', name: 'Contact', short: 'Contact' },
];

function PlainLetters({ text, cls }) {
  return text.split('').map((char, i) =>
    char === ' ' ? (
      <span key={`p-${i}`} className="fl-space" aria-hidden="true">&nbsp;</span>
    ) : (
      <span key={`${char}-${i}`} className={cls} aria-hidden="true">{char}</span>
    )
  );
}

function DockChrome() {
  const [activeId, setActiveId] = useState(null);
  const prevIdRef = useRef(null);
  const railMemory = useRef(null);

  useEffect(() => {
    let raf = 0;
    const compute = () => {
      raf = 0;
      const line = window.innerHeight * 0.4;
      let found = null;
      DOCK_SECTIONS.forEach((item) => {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= line) found = item.id;
      });
      setActiveId((prev) => (prev === found ? prev : found));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const active = DOCK_SECTIONS.find((item) => item.id === activeId) || null;

  useLayoutEffect(() => {
    const prevId = prevIdRef.current;
    prevIdRef.current = activeId;
    const prevMemory = railMemory.current;

    const rail = Array.from(document.querySelectorAll('.rail-label .rl'));
    const corner = Array.from(document.querySelectorAll('.dock-section .cl'));
    const centre = (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };

    if (activeId && rail.length) {
      const cs = getComputedStyle(rail[0]);
      railMemory.current = {
        id: activeId,
        font: {
          family: cs.fontFamily,
          weight: cs.fontWeight,
          stretch: cs.fontStretch,
          size: parseFloat(cs.fontSize) || 24,
          spacing: cs.letterSpacing,
        },
        letters: rail.map((el) => ({ char: el.textContent, ...centre(el) })),
      };
    } else {
      railMemory.current = null;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wide = window.matchMedia('(min-width: 1081px)').matches;
    if (!wide || reduced) {
      rail.forEach((el) => { el.style.opacity = '1'; });
      return undefined;
    }

    const ghosts = [];
    const animations = [];
    const restore = [];
    const timers = [];

    const makeGhost = (char, font) => {
      const g = document.createElement('span');
      g.textContent = char.toUpperCase();
      g.setAttribute('aria-hidden', 'true');
      g.style.cssText =
        'position:fixed;left:0;top:0;margin:0;z-index:95;pointer-events:none;' +
        'white-space:pre;line-height:1;will-change:transform;opacity:0;' +
        `color:var(--ink-strong);font-family:${font.family};font-weight:${font.weight};` +
        `font-stretch:${font.stretch};font-size:${font.size}px;letter-spacing:${font.spacing};`;
      document.body.appendChild(g);
      ghosts.push(g);
      return g;
    };

    const fly = (ghost, from, to, o) => {
      const gw = ghost.offsetWidth;
      const gh = ghost.offsetHeight;
      const at = (p, rot, sc) =>
        `translate(${p.x - gw / 2}px, ${p.y - gh / 2}px) rotate(${rot}deg) scale(${sc})`;
      const mid = { x: (from.x + to.x) / 2 - 90, y: (from.y + to.y) / 2 };
      const animation = ghost.animate(
        [
          { transform: at(from, o.fromRot, o.fromScale), opacity: 0 },
          { opacity: 1, offset: 0.1 },
          { transform: at(mid, (o.fromRot + o.toRot) / 2 + o.jitter, 1), offset: 0.5 },
          { transform: at(to, o.toRot, o.toScale), opacity: 1 },
        ],
        {
          duration: o.duration,
          delay: o.delay,
          easing: 'cubic-bezier(0.33, 0, 0.2, 1)',
          fill: 'both',
        }
      );
      animation.onfinish = () => {
        ghost.remove();
        if (o.done) o.done();
      };
      animations.push(animation);
    };

    /* 1 + 2: new section */
    if (activeId && rail.length) {
      const font = railMemory.current.font;
      const listLetters = Array.from(
        document.querySelectorAll(`.side-nav a[data-sec="${activeId}"] .sl`)
      );

      if (listLetters.length === rail.length) {
        const n = rail.length;
        const listSize = parseFloat(getComputedStyle(listLetters[0]).fontSize) || font.size;
        rail.forEach((el) => { el.style.opacity = '0'; restore.push(el); });

        rail.forEach((el, i) => {
          const delay = (n - 1 - i) * 55; /* last letter leads */
          fly(makeGhost(el.textContent, font), centre(listLetters[i]), centre(el), {
            delay,
            duration: 1100,
            fromRot: 0,
            toRot: -90,
            fromScale: listSize / font.size,
            toScale: 1,
            jitter: (i % 2 ? 1 : -1) * 32,
            done: () => { el.style.opacity = '1'; },
          });
        });

        /* the end of the name lifts off the rail into the corner */
        const offset = n - corner.length;
        corner.forEach((letter, j) => {
          const idx = Math.min(n - 1, Math.max(0, offset + j));
          const source = rail[idx];
          const a = centre(source);
          const b = letter.getBoundingClientRect();
          const dx = a.x - (b.left + b.width / 2);
          const dy = a.y - (b.top + b.height / 2);
          const delay = (n - 1 - idx) * 55 + 950 + (corner.length - 1 - j) * 70;
          const spin = j % 2 === 0 ? -1 : 1;

          animations.push(
            letter.animate(
              [
                { transform: `translate(${dx}px, ${dy}px) rotate(${spin * 70}deg) scale(0.55)`, opacity: 0 },
                { opacity: 1, offset: 0.12 },
                {
                  transform: `translate(${dx * 0.45 - 70}px, ${dy * 0.45}px) rotate(${-spin * 28}deg) scale(0.92)`,
                  offset: 0.55,
                },
                { transform: 'translate(0px, 0px) rotate(0deg) scale(1)', opacity: 1 },
              ],
              { duration: 1150, delay, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' }
            )
          );
          animations.push(
            source.animate(
              [{ opacity: 1 }, { opacity: 0, offset: 0.02 }, { opacity: 0, offset: 0.8 }, { opacity: 1 }],
              { duration: 1900, delay, fill: 'forwards' }
            )
          );
        });
      } else {
        rail.forEach((el) => { el.style.opacity = '1'; });
      }
    }

    /* 3: previous section's letters fall back into the list */
    if (prevId && prevMemory && prevMemory.id === prevId) {
      const targets = Array.from(
        document.querySelectorAll(`.side-nav a[data-sec="${prevId}"] .sl`)
      );
      if (targets.length === prevMemory.letters.length) {
        const listSize = parseFloat(getComputedStyle(targets[0]).fontSize) || prevMemory.font.size;
        targets.forEach((el) => { el.style.opacity = '0'; restore.push(el); });

        prevMemory.letters.forEach((L, i) => {
          fly(makeGhost(L.char, prevMemory.font), { x: L.x, y: L.y }, centre(targets[i]), {
            delay: i * 45,
            duration: 1000,
            fromRot: -90,
            toRot: 0,
            fromScale: 1,
            toScale: listSize / prevMemory.font.size,
            jitter: (i % 2 ? -1 : 1) * 32,
            done: () => { targets[i].style.opacity = '1'; },
          });
        });
      }
    }

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      animations.forEach((animation) => animation.cancel());
      ghosts.forEach((g) => g.remove());
      restore.forEach((el) => { el.style.opacity = '1'; });
    };
  }, [activeId]);

  return (
    <>
      <a href="#top" className="dock-mark" aria-label="Mukesh Joshi, back to top">
        <span className="dock-mark-word" aria-hidden="true">
          {WORDMARK.split('').map((char, index) =>
            char === ' ' ? (
              <span key={`ds-${index}`} className="dm-space">&nbsp;</span>
            ) : (
              <span key={`d-${char}-${index}`} className="dm-letter">{char}</span>
            )
          )}
        </span>
        <span className={`dock-section${active ? ' is-visible' : ''}`} aria-hidden="true">
          {active ? (
            <span key={active.id} className="fl-run">
              <PlainLetters text={active.short} cls="cl" />
            </span>
          ) : null}
        </span>
      </a>

      <nav className={`side-nav${activeId ? '' : ' is-hero-hidden'}`} aria-label="Sections">
        {DOCK_SECTIONS.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            data-sec={item.id}
            className={item.id === activeId ? 'is-active' : undefined}
            aria-label={item.name}
          >
            <PlainLetters text={item.name} cls="sl" />
          </a>
        ))}
      </nav>

      <span className={`rail-label${active ? ' is-visible' : ''}`} aria-hidden="true">
        {active ? (
          <span key={active.id} className="fl-run">
            <PlainLetters text={active.name} cls="rl" />
          </span>
        ) : null}
      </span>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

const WORDMARK = 'MUKESH JOSHI';

function Hero({
  introStage = 'idle',
  introActive = false,
  paused = false,
  tunnelItems = [],
  onSelectScreen,
  onReplayIntro,
}) {
  const introClass =
    introStage === 'holding'
      ? ' hero--intro-holding'
      : introStage === 'revealing'
        ? ' hero--intro-revealing'
        : '';

  return (
    <section id="top" className={`hero${introClass}`}>
      {!introActive && onReplayIntro ? (
        <button
          type="button"
          className="intro-replay"
          onClick={onReplayIntro}
          aria-label="Replay landing intro animation"
        >
          <span aria-hidden="true">↻</span>
          <span>Replay intro</span>
        </button>
      ) : null}

      <div className="hero-stage">
        <div className="hero-center">
          <p className="hero-badge hud-label">
            <i aria-hidden="true" />
            Software Developer · Open to 2027 internships
          </p>

          <h1 className="hero-wordmark" aria-label="Mukesh Joshi">
            {WORDMARK.split('').map((char, index) =>
              char === ' ' ? (
                <span key={`space-${index}`} className="wm-letter wm-letter--space" aria-hidden="true">
                  &nbsp;
                </span>
              ) : (
                <span key={`${char}-${index}`} className="wm-letter" aria-hidden="true">
                  {char}
                </span>
              )
            )}
          </h1>

          <h2 className="hero-title display">
            I build full-stack web apps with <em>FastAPI and React.</em>
          </h2>

          <p className="hero-lede">
            BCA (Hons) student at Ganpat University building relational backends with Python,
            FastAPI, and PostgreSQL, paired with clean React interfaces.
          </p>

          <div className="hero-actions">
            <a href="#projects" className="btn btn--solid">
              View projects
              <IconArrowRight />
            </a>
            <a
              href={RESUME_URL}
              download="Mukesh_Joshi_Resume.pdf"
              className="btn btn--outline"
              onClick={() => trackAnalytics('resume downloaded', { location: 'hero' })}
            >
              <IconDownload />
              Résumé
            </a>
          </div>
        </div>
      </div>

      <div className="hero-tunnel-band">
        <ScreenshotTunnel
          items={tunnelItems}
          mode="hero"
          active={introStage !== 'holding'}
          paused={paused || introStage === 'holding'}
          interactive={!introActive}
          autoDriftSlotsPerSec={0.28}
          onSelectItem={onSelectScreen}
          className="hero-tunnel-stage"
          ariaLabel="Interactive showcase of FlowStock and MONVE screenshots"
        />

        <div className="hero-tunnel-bar hud-label">
          <span className="hero-tunnel-hint">Drag to explore</span>
          <a href="#projects" className="hero-scroll hud-label">
            Scroll
            <span aria-hidden="true">↓</span>
          </a>
          <a href="#projects" className="hero-tunnel-count">
            {tunnelItems.length} screens
          </a>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

const PROJECTS = [
  {
    index: '01',
    slug: 'flowstock',
    category: 'Inventory & Order Management',
    name: 'FlowStock',
    status: 'In progress',
    screenshot: '/screenshots/flowstock/operations-cockpit.webp',
    screenshots: [
      {
        src: '/screenshots/flowstock/operations-cockpit.webp',
        thumb: '/screenshots/flowstock/operations-cockpit-thumb.webp',
        w: 1600,
        h: 1056,
        tw: 480,
        th: 317,
        label: 'Operations Cockpit',
        caption: 'Multi-facility executive cockpit with real-time inventory valuations, stockout runway alerts, and capacity gauges.',
      },
      {
        src: '/screenshots/flowstock/order-orchestration.webp',
        thumb: '/screenshots/flowstock/order-orchestration-thumb.webp',
        w: 1600,
        h: 1056,
        tw: 480,
        th: 317,
        label: 'Order Allocation',
        caption: 'Sales order processing console with lifecycle state validation, SKU reservations, and dispatch fulfillment.',
      },
      {
        src: '/screenshots/flowstock/gst-invoicing.webp',
        thumb: '/screenshots/flowstock/gst-invoicing-thumb.webp',
        w: 1600,
        h: 1056,
        tw: 480,
        th: 317,
        label: 'GST Invoicing',
        caption: 'B2B GST tax invoice engine tracking collections, receivables, payment status, and ledger postings.',
      },
      {
        src: '/screenshots/flowstock/warehouse-bins.webp',
        thumb: '/screenshots/flowstock/warehouse-bins-thumb.webp',
        w: 1600,
        h: 1056,
        tw: 480,
        th: 317,
        label: 'Warehouses & Stock',
        caption: 'Multi-facility warehouse capacity monitor and inter-depot stock transfer lifecycle tracking.',
      },
      {
        src: '/screenshots/flowstock/carrier-logistics.webp',
        thumb: '/screenshots/flowstock/carrier-logistics-thumb.webp',
        w: 1600,
        h: 1056,
        tw: 480,
        th: 317,
        label: 'Carrier Logistics',
        caption: 'Shipment dispatch manifest tracking AWB numbers, freight spend, and delivery checkpoints.',
      },
      {
        src: '/screenshots/flowstock/landing-hero.webp',
        thumb: '/screenshots/flowstock/landing-hero-thumb.webp',
        w: 1600,
        h: 1000,
        tw: 480,
        th: 300,
        label: 'Landing Overview',
        caption: 'Overview introducing the double-entry inventory ledger, carrier integrations, and forecasting architecture.',
      },
      {
        src: '/screenshots/flowstock/login.webp',
        thumb: '/screenshots/flowstock/login-thumb.webp',
        w: 1600,
        h: 1000,
        tw: 480,
        th: 300,
        label: 'Tenant Sign-In',
        caption: 'JWT-authenticated multi-tenant login portal supporting role-based organization access.',
      },
    ],
    // TODO: Add deployed live demo URL when hosted
    liveUrl: '',
    codeUrl: 'https://github.com/joshimukesh-15/FlowStock',
    problem:
      'Small multi-branch teams need separate workspace data for tracking stock levels, purchase orders, sales orders, and invoices in one system.',
    built:
      'A multi-tenant full-stack application with separated FastAPI routers, service logic, and PostgreSQL tables, paired with a React dashboard for stock, orders, and invoicing.',
    role:
      'Solo developer — modelled the PostgreSQL schema, implemented backend API routes and role checks, and built the frontend views.',
    tech: ['Python', 'FastAPI', 'PostgreSQL', 'React.js', 'Tailwind CSS'],
  },
  {
    index: '02',
    slug: 'monve',
    category: 'Full-Stack E-Commerce Platform',
    name: 'MONVE',
    status: 'Completed',
    screenshot: '/screenshots/monve/home-light.webp',
    screenshots: [
      {
        src: '/screenshots/monve/home-light.webp',
        thumb: '/screenshots/monve/home-light-thumb.webp',
        w: 1024,
        h: 640,
        tw: 480,
        th: 300,
        label: 'Storefront Home (Light)',
        caption: 'Monochrome editorial landing page with synchronized 20-item archive rail and alabaster light theme.',
      },
      {
        src: '/screenshots/monve/home-dark.webp',
        thumb: '/screenshots/monve/home-dark-thumb.webp',
        w: 1024,
        h: 640,
        tw: 480,
        th: 300,
        label: 'Storefront Home (Dark)',
        caption: 'Zero-flash pure monochrome dark mode driven by CSS tokens and a synchronized in-place color morph.',
      },
      {
        src: '/screenshots/monve/shop-audio-gaming-light.webp',
        thumb: '/screenshots/monve/shop-audio-gaming-light-thumb.webp',
        w: 1024,
        h: 640,
        tw: 480,
        th: 300,
        label: '5-Column Catalog Grid',
        caption: 'Compact 5-column storefront showcasing Audio and Gaming lines with stock badges and density toggle.',
      },
      {
        src: '/screenshots/monve/gaming-dark.webp',
        thumb: '/screenshots/monve/gaming-dark-thumb.webp',
        w: 1024,
        h: 640,
        tw: 480,
        th: 300,
        label: 'Gaming & Consoles',
        caption: 'Department view with underline category tabs, live search, sort listbox, and URL-synced filters.',
      },
      {
        src: '/screenshots/monve/pdp-ps5-pro-light.webp',
        thumb: '/screenshots/monve/pdp-ps5-pro-light-thumb.webp',
        w: 1024,
        h: 640,
        tw: 480,
        th: 300,
        label: 'Product Detail Page',
        caption: 'Studio detail view with 1.5x zoom, pincode delivery ETA lookup, animated wishlist, and hardware specs.',
      },
      {
        src: '/screenshots/monve/bag-drawer-light.webp',
        thumb: '/screenshots/monve/bag-drawer-light-thumb.webp',
        w: 1024,
        h: 640,
        tw: 480,
        th: 300,
        label: 'Animated Bag Drawer',
        caption: 'Slide-over shopping bag drawer with monochrome empty-tote motion and quick department links.',
      },
      {
        src: '/screenshots/monve/admin-dark.webp',
        thumb: '/screenshots/monve/admin-dark-thumb.webp',
        w: 1024,
        h: 640,
        tw: 480,
        th: 300,
        label: 'Admin Ops Dashboard',
        caption: 'RBAC-protected operations console tracking live revenue by division, orders, inventory, and stock alerts.',
      },
      {
        src: '/screenshots/monve/home-footer-light.webp',
        thumb: '/screenshots/monve/home-footer-light-thumb.webp',
        w: 1024,
        h: 640,
        tw: 480,
        th: 300,
        label: 'Newsletter & Footer',
        caption: 'Home-only editorial newsletter signup and footer housing FAQ, Privacy Policy, and Terms links.',
      },
    ],
    // TODO: Add deployed live demo URL when hosted
    liveUrl: '',
    codeUrl: 'https://github.com/joshimukesh-15/MONVE',
    problem:
      'Multi-category storefronts often suffer from slow catalog browsing, theme flicker, and checkout race conditions where concurrent orders oversell limited stock.',
    built:
      'A monochrome full-stack e-commerce monorepo pairing a React 19 and Tailwind CSS v4 storefront (20 products across Footwear, Apparel, Audio, and Gaming) with a zero-dependency Node.js REST API featuring HTTP-only cookie auth, RBAC, atomic checkout transactions, Idempotency-Key replay safety, TTL catalog caching, and HMAC-verified webhooks.',
    role:
      'Solo developer — designed the monochrome UI and motion system, built the REST API, concurrency-safe checkout engine, PostgreSQL schema, GitHub Actions CI, and 31 automated tests.',
    tech: ['React.js', 'Node.js', 'PostgreSQL', 'Tailwind CSS', 'Redis'],
  },
];

function buildIntroTunnelItems(projects) {
  const maxLen = Math.max(0, ...projects.map((p) => (p.screenshots || []).length));
  const items = [];
  let seq = 1;
  for (let i = 0; i < maxLen; i++) {
    for (const project of projects) {
      const shot = project.screenshots?.[i];
      if (!shot) continue;
      items.push({
        id: `${project.slug}-${i}`,
        project,
        projectName: project.name,
        screenIndex: i,
        src: shot.thumb || shot.src,
        label: shot.label,
        category: project.category,
        indexLabel: String(seq).padStart(2, '0'),
      });
      seq += 1;
    }
  }
  return items;
}

const INTRO_TUNNEL_ITEMS = buildIntroTunnelItems(PROJECTS);

function getDeepLinkProject(hash) {
  if (!hash) return null;
  const normalized = hash.replace(/^#\/?/, '').toLowerCase();
  const match = normalized.match(/^projects\/([a-z0-9-]+)$/);
  if (!match) return null;
  return PROJECTS.find((p) => p.slug === match[1]) || null;
}

const GALLERY_SPRING = { type: 'spring', stiffness: 300, damping: 30 };

const GALLERY_CHROME_EXIT = {
  opacity: 0,
  y: 6,
  transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] },
};

const SLIDE_VARIANTS = {
  enter: (dir) => ({
    x: dir === 0 ? 0 : dir * 44,
    opacity: dir === 0 ? 1 : 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: GALLERY_SPRING,
  },
  exit: (dir) => ({
    x: dir === 0 ? 0 : dir * -44,
    opacity: 0,
    transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] },
  }),
};

function ProjectGalleryDialog({ request, onClosed }) {
  const panelRef = useRef(null);
  const shellRef = useRef(null);
  const closeBtnRef = useRef(null);
  const onClosedRef = useRef(onClosed);
  onClosedRef.current = onClosed;

  const [activeIndex, setActiveIndex] = useState(0);
  const [navDirection, setNavDirection] = useState(0);
  const [isAnimating, setIsAnimating] = useState(true);
  const [failedSrcs, setFailedSrcs] = useState(() => new Set());
  const [failedThumbs, setFailedThumbs] = useState(() => new Set());
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 760px)').matches : false
  );

  const project = request?.project || null;
  const screens = project?.screenshots || [];
  const total = screens.length;
  const current = screens[activeIndex] || screens[0] || null;

  const closedRef = useRef(false);
  const pushedHistoryRef = useRef(false);
  const closedByPopstateRef = useRef(false);
  const gestureRef = useRef(null);

  const dragControls = useDragControls();
  const dragY = useMotionValue(0);
  const dragBackdropOpacity = useTransform(dragY, [0, 320], [1, 0]);

  useEffect(() => {
    const startIdx =
      typeof request?.initialIndex === 'number' && request.initialIndex >= 0 && request.initialIndex < total
        ? request.initialIndex
        : 0;
    setActiveIndex(startIdx);
    setNavDirection(0);
    setFailedSrcs(new Set());
    setFailedThumbs(new Set());
  }, [request?.key, request?.initialIndex, total]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)');
    const onChange = () => setIsMobileViewport(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const requestClose = useCallback(() => {
    if (closedRef.current) return;
    closedRef.current = true;
    setIsAnimating(true);

    if (pushedHistoryRef.current && !closedByPopstateRef.current) {
      pushedHistoryRef.current = false;
      window.history.back();
    }
    onClosedRef.current?.();
  }, []);

  // Push deep-link hash & history entry so Close/Esc/Back restore the previous hash cleanly
  useEffect(() => {
    if (!project || total <= 0) return undefined;

    closedRef.current = false;
    closedByPopstateRef.current = false;
    pushedHistoryRef.current = false;

    const currentState = window.history.state;
    const targetHash = `#projects/${project.slug}`;
    if (window.location.hash.toLowerCase() === targetHash) {
      window.history.replaceState(
        { ...(currentState || {}) },
        '',
        `${window.location.pathname}${window.location.search}#projects`
      );
    }
    if (!window.history.state || window.history.state.projectGallery !== project.index) {
      window.history.pushState(
        { ...(window.history.state || {}), projectGallery: project.index, gallerySlug: project.slug },
        '',
        `${window.location.pathname}${window.location.search}${targetHash}`
      );
      pushedHistoryRef.current = true;
    }

    const onPopState = () => {
      if (closedRef.current) return;
      closedByPopstateRef.current = true;
      pushedHistoryRef.current = false;
      closedRef.current = true;
      setIsAnimating(true);
      onClosedRef.current?.();
    };

    window.addEventListener('popstate', onPopState);
    const rafId = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('popstate', onPopState);
    };
  }, [project, total]);

  const selectScreen = useCallback(
    (nextIndex, explicitDir = 0) => {
      if (total <= 1 || nextIndex === activeIndex) return;
      setNavDirection(explicitDir || (nextIndex > activeIndex ? 1 : -1));
      setActiveIndex(nextIndex);
    },
    [activeIndex, total]
  );

  const step = useCallback(
    (delta) => {
      if (total <= 1) return;
      setNavDirection(delta > 0 ? 1 : -1);
      setActiveIndex((prev) => (prev + delta + total) % total);
    },
    [total]
  );

  // Keyboard handling: Esc dismiss, ArrowLeft/ArrowRight navigation, Tab focus trap
  useEffect(() => {
    if (!project || total <= 0) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        requestClose();
        return;
      }

      if (total > 1 && event.key === 'ArrowRight') {
        event.preventDefault();
        step(1);
        return;
      }

      if (total > 1 && event.key === 'ArrowLeft') {
        event.preventDefault();
        step(-1);
        return;
      }

      if (event.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
          )
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && (!panelRef.current.contains(document.activeElement) || document.activeElement === first)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (!panelRef.current.contains(document.activeElement) || document.activeElement === last)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, total, step, requestClose]);

  // Preload adjacent slides on mobile, remaining slides on desktop
  useEffect(() => {
    if (!project || total <= 1) return undefined;

    const isCompactOrTouch = window.matchMedia('(max-width: 760px), (hover: none)').matches;
    const targets = isCompactOrTouch
      ? [screens[(activeIndex + 1) % total], screens[(activeIndex - 1 + total) % total]]
      : screens.filter((_, idx) => idx !== activeIndex);

    const seen = new Set([current?.src]);
    const preloaded = [];
    targets.forEach((item) => {
      if (!item?.src || seen.has(item.src)) return;
      seen.add(item.src);
      const preloadImg = new Image();
      preloadImg.decoding = 'async';
      preloadImg.src = item.src;
      preloaded.push(preloadImg);
    });

    return () => {
      preloaded.length = 0;
    };
  }, [project, screens, total, activeIndex, current]);

  if (!project || !current) return null;

  const handleHeaderDragStart = (event) => {
    if (!isMobileViewport || event.button > 0) return;
    if (event.target instanceof Element && event.target.closest('button')) return;
    if (shellRef.current && shellRef.current.scrollTop > 2) return;
    dragControls.start(event);
  };

  const handleFramePointerDown = (event) => {
    if (event.button > 0) return;
    gestureRef.current = {
      x: event.clientX,
      y: event.clientY,
      axis: null,
      downEvent: event,
    };
  };

  const handleFramePointerMove = (event) => {
    const g = gestureRef.current;
    if (!g || g.axis) return;
    const dx = event.clientX - g.x;
    const dy = event.clientY - g.y;
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;

    if (Math.abs(dx) > Math.abs(dy) * 1.15) {
      g.axis = 'x';
    } else if (dy > 8 && isMobileViewport && (!shellRef.current || shellRef.current.scrollTop <= 2)) {
      g.axis = 'y';
      dragControls.start(g.downEvent);
    }
  };

  const handleFramePointerEnd = (event) => {
    const g = gestureRef.current;
    gestureRef.current = null;
    if (!g || g.axis === 'y' || total <= 1) return;
    const dx = event.clientX - g.x;
    const dy = event.clientY - g.y;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      step(dx < 0 ? 1 : -1);
    }
  };

  const handleDragEnd = (_, info) => {
    setIsAnimating(false);
    if (info.offset.y > 120 || info.velocity.y > 500) {
      requestClose();
    }
  };

  const sharedLayoutId = activeIndex === 0 ? `pg-frame-${project.index}` : undefined;

  return (
    <div
      className="pg-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-gallery-title"
      data-lenis-prevent
    >
      <motion.div
        className="pg-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] } }}
        exit={{ opacity: 0, transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] } }}
        onClick={requestClose}
        aria-hidden="true"
      >
        <motion.div
          className="pg-backdrop-fill"
          style={isMobileViewport ? { opacity: dragBackdropOpacity } : undefined}
        />
      </motion.div>

      <motion.div
        ref={panelRef}
        className={`pg-panel${isAnimating ? ' is-animating' : ''}`}
        drag={isMobileViewport ? 'y' : false}
        dragControls={dragControls}
        dragListener={false}
        dragDirectionLock
        dragConstraints={{ top: 0 }}
        dragElastic={0.2}
        dragSnapToOrigin
        style={
          isMobileViewport
            ? { y: dragY, borderRadius: 'var(--radius-lg)' }
            : { borderRadius: 'var(--radius-lg)' }
        }
        onDragStart={() => setIsAnimating(true)}
        onDragEnd={handleDragEnd}
        exit={isMobileViewport ? { opacity: 0, transition: { duration: 0.22 } } : undefined}
      >
        <motion.div
          className="pg-panel-chrome"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] } }}
          exit={{ opacity: 0, transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] } }}
        />

        <div ref={shellRef} className="pg-shell">
          <motion.header
            className="pg-header"
            onPointerDown={handleHeaderDragStart}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, transition: { ...GALLERY_SPRING, delay: 0.04 } }}
            exit={{ opacity: 0, y: 6, transition: { duration: 0.14, delay: 0.03, ease: [0.22, 1, 0.36, 1] } }}
          >
            {isMobileViewport ? (
              <div className="pg-drag-handle" aria-hidden="true">
                <span />
              </div>
            ) : null}

            <div className="pg-header-row">
              <div className="pg-title-group">
                <span className="hud-label pg-meta">
                  {project.index} / {project.category} ·{' '}
                  <span className="pg-meta-count" aria-live="polite" aria-atomic="true">
                    {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                  </span>
                </span>
                <h1 id="project-gallery-title" className="display pg-title">
                  {project.name} — {current.label}
                </h1>
              </div>

              <div className="pg-controls">
                <button
                  ref={closeBtnRef}
                  type="button"
                  className="pg-close-btn hud-label"
                  onClick={requestClose}
                  aria-label="Close screenshot gallery"
                >
                  Close
                  <IconClose />
                </button>

                {total > 1 ? (
                  <div className="pg-nav-group" role="group" aria-label="Navigate screenshots">
                    <button
                      type="button"
                      className="pg-icon-btn"
                      onClick={() => step(-1)}
                      aria-label="Previous screenshot"
                    >
                      <IconChevronLeft />
                    </button>
                    <button
                      type="button"
                      className="pg-icon-btn"
                      onClick={() => step(1)}
                      aria-label="Next screenshot"
                    >
                      <IconChevronRight />
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </motion.header>

          <figure className="pg-stage">
            <motion.div
              className="pg-stage-surface"
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] } }}
              exit={{ opacity: 0, transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] } }}
            />

            <motion.div
              className={`pg-frame${isAnimating ? ' is-animating' : ''}`}
              layoutId={sharedLayoutId}
              style={{ borderRadius: 'var(--radius-md)' }}
              transition={GALLERY_SPRING}
              onLayoutAnimationStart={() => setIsAnimating(true)}
              onLayoutAnimationComplete={() => setIsAnimating(false)}
              onPointerDown={handleFramePointerDown}
              onPointerMove={handleFramePointerMove}
              onPointerUp={handleFramePointerEnd}
              onPointerCancel={() => { gestureRef.current = null; }}
            >
              <motion.div
                className="pg-frame-content"
                initial={activeIndex === 0 ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1, transition: GALLERY_SPRING }}
                exit={
                  activeIndex === 0
                    ? undefined
                    : { opacity: 0, scale: 0.94, transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] } }
                }
              >
                <AnimatePresence initial={false} mode="popLayout" custom={navDirection}>
                  {failedSrcs.has(current.src) ? (
                    <motion.div
                      key={`${current.src}-fallback`}
                      custom={navDirection}
                      variants={SLIDE_VARIANTS}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      className="pg-img-fallback"
                      role="img"
                      aria-label={`${project.name} — ${current.label} preview unavailable`}
                    >
                      <span className="hud-label">Preview unavailable</span>
                      <span>{project.name} — {current.label}</span>
                    </motion.div>
                  ) : (
                    <motion.img
                      key={current.src}
                      custom={navDirection}
                      variants={SLIDE_VARIANTS}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      src={current.src}
                      width={current.w || 1600}
                      height={current.h || 1000}
                      alt={`${project.name} — ${current.label}`}
                      className="pg-image"
                      decoding="async"
                      draggable={false}
                      onError={() =>
                        setFailedSrcs((prev) => {
                          const next = new Set(prev);
                          next.add(current.src);
                          return next;
                        })
                      }
                    />
                  )}
                </AnimatePresence>
              </motion.div>
            </motion.div>

            <motion.figcaption
              className="pg-caption"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0, transition: { ...GALLERY_SPRING, delay: 0.08 } }}
              exit={{ opacity: 0, y: 6, transition: { duration: 0.14, delay: 0.015, ease: [0.22, 1, 0.36, 1] } }}
            >
              <span className="hud-label pg-caption-index">
                Screen {String(activeIndex + 1).padStart(2, '0')}
              </span>
              <p className="pg-caption-text">{current.caption}</p>
            </motion.figcaption>
          </figure>

          {total > 1 ? (
            <motion.div
              className="pg-thumbs"
              role="group"
              aria-label="All project screenshots"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0, transition: { ...GALLERY_SPRING, delay: 0.11 } }}
              exit={GALLERY_CHROME_EXIT}
            >
              {screens.map((item, i) => {
                const isSelected = i === activeIndex;
                const thumbSrc = item.thumb || item.src;
                return (
                  <motion.button
                    key={item.src}
                    type="button"
                    className={`pg-thumb${isSelected ? ' is-active' : ''}`}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => selectScreen(i)}
                    aria-current={isSelected ? 'true' : undefined}
                  >
                    {isSelected ? (
                      <motion.span
                        layoutId="pg-thumb-indicator"
                        className="pg-thumb-indicator"
                        transition={GALLERY_SPRING}
                        aria-hidden="true"
                      />
                    ) : null}
                    <div className="pg-thumb-frame">
                      {failedThumbs.has(thumbSrc) ? (
                        <span className="pg-thumb-fallback hud-label" aria-hidden="true">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                      ) : (
                        <img
                          src={thumbSrc}
                          width={item.tw || 480}
                          height={item.th || 300}
                          alt=""
                          className="pg-thumb-img"
                          loading="lazy"
                          decoding="async"
                          onError={() =>
                            setFailedThumbs((prev) => {
                              const next = new Set(prev);
                              next.add(thumbSrc);
                              return next;
                            })
                          }
                        />
                      )}
                    </div>
                    <span className="hud-label pg-thumb-label">
                      <em>{String(i + 1).padStart(2, '0')}</em>
                      <span className="pg-thumb-name">{item.label}</span>
                    </span>
                  </motion.button>
                );
              })}
            </motion.div>
          ) : null}
        </div>
      </motion.div>
    </div>
  );
}

function ProjectCard({ project, index, onOpenGallery }) {
  const isReversed = index % 2 === 1;
  const screens = project.screenshots || [];
  const leadSrc = project.screenshot || screens[0]?.src || '';
  const leadW = screens[0]?.w || 1600;
  const leadH = screens[0]?.h || 1000;
  const hasGallery = screens.length > 0;
  const triggerRectRef = useRef(null);
  const [leadBroken, setLeadBroken] = useState(false);
  const [canHover, setCanHover] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(hover: hover) and (pointer: fine)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const onChange = () => setCanHover(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handleTriggerPointerEnter = (event) => {
    if (event.pointerType !== 'mouse') return;
    triggerRectRef.current = event.currentTarget.getBoundingClientRect();
  };

  const handleTriggerPointerMove = (event) => {
    if (event.pointerType !== 'mouse') return;
    const rect = triggerRectRef.current || event.currentTarget.getBoundingClientRect();
    triggerRectRef.current = rect;
    if (!rect.width || !rect.height) return;
    const px = ((event.clientX - rect.left) / rect.width) * 100;
    const py = ((event.clientY - rect.top) / rect.height) * 100;
    event.currentTarget.style.setProperty('--px', `${px.toFixed(1)}%`);
    event.currentTarget.style.setProperty('--py', `${py.toFixed(1)}%`);
  };

  const handleTriggerPointerLeave = () => {
    triggerRectRef.current = null;
  };

  return (
    <article
      className={`project-card${isReversed ? ' project-card--reverse' : ''}`}
      data-reveal
    >
      <div className="project-media">
        {leadSrc ? (
          hasGallery ? (
            <motion.button
              type="button"
              className="project-media-trigger"
              data-project-slug={project.slug}
              whileHover={canHover ? { y: -2 } : undefined}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              onClick={(event) => onOpenGallery(project, event.currentTarget)}
              onPointerEnter={handleTriggerPointerEnter}
              onPointerMove={handleTriggerPointerMove}
              onPointerLeave={handleTriggerPointerLeave}
              aria-label={`Open ${project.name} gallery (${screens.length} screenshots)`}
            >
              <span className="project-screenshot-frame">
                <motion.span
                  className="project-screenshot-layer"
                  layoutId={`pg-frame-${project.index}`}
                  style={{ borderRadius: 'var(--radius-md)' }}
                  transition={GALLERY_SPRING}
                >
                  {leadBroken ? (
                    <span
                      className="project-img-fallback"
                      role="img"
                      aria-label={`${project.name} preview unavailable`}
                    >
                      <span className="hud-label">Preview unavailable</span>
                      <span>{project.name}</span>
                    </span>
                  ) : (
                    <img
                      src={leadSrc}
                      width={leadW}
                      height={leadH}
                      alt={`${project.name} application interface`}
                      className="project-screenshot"
                      loading="lazy"
                      decoding="async"
                      onError={() => setLeadBroken(true)}
                    />
                  )}
                  <span className="project-media-sheen" aria-hidden="true" />
                </motion.span>
              </span>
              <span className="project-media-bar">
                <span className="hud-label">
                  {String(screens.length).padStart(2, '0')} {screens.length === 1 ? 'Screen' : 'Screens'} · Preview
                </span>
                <span className="hud-label project-media-cta">
                  View gallery
                  <IconArrowUpRight />
                </span>
              </span>
            </motion.button>
          ) : (
            leadBroken ? (
              <div
                className="project-screenshot project-img-fallback"
                role="img"
                aria-label={`${project.name} preview unavailable`}
              >
                <span className="hud-label">Preview unavailable</span>
                <span>{project.name}</span>
              </div>
            ) : (
              <img
                src={leadSrc}
                width={leadW}
                height={leadH}
                alt={`${project.name} application interface`}
                className="project-screenshot"
                loading="lazy"
                decoding="async"
                onError={() => setLeadBroken(true)}
              />
            )
          )
        ) : (
          <div className="project-placeholder" aria-label={`${project.name} 16:10 screenshot placeholder`}>
            <div className="project-placeholder-bar">
              <span className="hud-label">{project.index} / {project.name}</span>
              <span className="hud-label">16:10 Frame</span>
            </div>
            <div className="project-placeholder-body">
              <span className="hud-label project-placeholder-tag">TODO: Add screenshot</span>
              <p className="project-placeholder-hint">
                Drop a 16:10 preview image in <code>public/</code> and set <code>screenshot</code> in <code>PROJECTS</code>.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="project-copy">
        <div className="project-topline">
          <span className="hud-label project-index">{project.index}</span>
          <span className="hud-label project-category">{project.category}</span>
          <span className="project-status hud-label">
            <i aria-hidden="true" />
            {project.status}
          </span>
        </div>

        <h3 className="project-name display">{project.name}</h3>

        <dl className="project-breakdown">
          <div className="project-detail">
            <dt className="hud-label">Problem</dt>
            <dd>{project.problem}</dd>
          </div>
          <div className="project-detail">
            <dt className="hud-label">What I built</dt>
            <dd>{project.built}</dd>
          </div>
          <div className="project-detail">
            <dt className="hud-label">My role</dt>
            <dd>{project.role}</dd>
          </div>
        </dl>

        <ul className="project-tech">
          {project.tech.map((item) => (
            <li key={item} className="hud-label">{item}</li>
          ))}
        </ul>

        <div className="project-actions">
          {project.liveUrl ? (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn--solid">
              Live demo
              <IconArrowUpRight />
            </a>
          ) : (
            <span className="project-demo-todo hud-label" title="TODO: Add live demo URL in PROJECTS">
              Live demo · TODO
            </span>
          )}
          <a href={project.codeUrl} target="_blank" rel="noopener noreferrer" className="text-link">
            Code
            <IconArrowUpRight />
          </a>
        </div>
      </div>
    </article>
  );
}

function ProjectsSection({ onOpenGallery }) {
  return (
    <section id="projects" className="section">
      <div className="wrap">
        <SectionHeader num="01" name="Projects" meta="Selected case studies" />

        <div className="section-head" data-reveal>
          <h2 className="display section-title">
            Featured <em>Projects.</em>
          </h2>
          <p className="section-lede">
            Full-stack applications built from database schema to React UI, with source
            code open on GitHub.
          </p>
        </div>

        <div className="project-lineup">
          {PROJECTS.map((project, index) => (
            <ProjectCard
              key={project.name}
              project={project}
              index={index}
              onOpenGallery={onOpenGallery}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Skills                                                              */
/* ------------------------------------------------------------------ */

const SKILL_DOMAINS = [
  {
    id: 'backend',
    category: 'Backend & Databases',
    meta: 'APIs & relational data',
    skills: ['Python', 'FastAPI', 'PostgreSQL'],
    highlight: 'Building REST APIs, request validation, and relational database schemas.',
  },
  {
    id: 'frontend',
    category: 'Frontend Development',
    meta: 'Interfaces & styling',
    skills: ['React.js', 'JavaScript (ES6+)', 'HTML5', 'CSS', 'Tailwind CSS', 'Bootstrap'],
    highlight: 'Component-driven interfaces with responsive layouts and clean CSS architecture.',
  },
  {
    id: 'workflow',
    category: 'Version Control',
    meta: 'Collaboration & workflow',
    skills: ['Git & GitHub'],
    highlight: 'Branching, pull requests, and maintaining readable project repositories.',
  },
];

const SKILL_FILTERS = [
  { id: 'all', label: 'All skills' },
  { id: 'backend', label: 'Backend & DB' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'workflow', label: 'Version control' },
];

const MARQUEE_SKILLS = SKILL_DOMAINS.flatMap((domain) => domain.skills);

function SkillsMarquee() {
  return (
    <div className="skills-marquee" aria-label="Core technologies marquee">
      <div className="skills-marquee-track">
        <ul className="skills-marquee-group">
          {MARQUEE_SKILLS.map((skill) => (
            <li key={skill} className="skills-marquee-item hud-label">
              <span className="skills-marquee-dot" aria-hidden="true" />
              {skill}
            </li>
          ))}
        </ul>
        <ul className="skills-marquee-group skills-marquee-group--dup" aria-hidden="true">
          {MARQUEE_SKILLS.map((skill) => (
            <li key={`dup-${skill}`} className="skills-marquee-item hud-label">
              <span className="skills-marquee-dot" aria-hidden="true" />
              {skill}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function SkillsSection() {
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredDomains = activeCategory === 'all'
    ? SKILL_DOMAINS
    : SKILL_DOMAINS.filter((domain) => domain.id === activeCategory);

  return (
    <section id="skills" className="section section--tint">
      <div className="wrap">
        <SectionHeader num="02" name="Skills" meta="Core technologies" />

        <div className="section-head" data-reveal>
          <h2 className="display section-title">
            Core <em>Toolkit.</em>
          </h2>
          <p className="section-lede">
            The languages, frameworks, and tools I actively use in my coursework and projects.
          </p>
        </div>

        <div className="filter-bar" role="tablist" aria-label="Skill domains" data-reveal>
          {SKILL_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === filter.id}
              className={`filter-cell hud-label${activeCategory === filter.id ? ' is-active' : ''}`}
              onClick={() => setActiveCategory(filter.id)}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="skill-grid" data-count={filteredDomains.length}>
          {filteredDomains.map((domain) => (
            <article className="skill-card" key={domain.id} data-reveal>
              <div className="skill-card-top">
                <span className="hud-label skill-meta">{domain.meta}</span>
                <span className="skill-dot" aria-hidden="true" />
              </div>
              <h3 className="skill-title display">{domain.category}</h3>
              <p className="skill-highlight">{domain.highlight}</p>
              <ul className="skill-tags">
                {domain.skills.map((skill) => (
                  <li key={skill} className="hud-label">{skill}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

const ABOUT_FACTS = [
  { key: 'Role', value: 'Software Developer (Student)' },
  { key: 'Core stack', value: 'Python · FastAPI · PostgreSQL · React' },
  { key: 'Education', value: 'BCA (Hons) · Ganpat University (2028)' },
  { key: 'Location', value: 'Gujarat, India' },
  { key: 'Languages', value: 'English · Hindi · Gujarati' },
  { key: 'Status', value: 'Open to 2027 software developer internships' },
];

const CERTIFICATIONS = [
  {
    date: 'April 2026',
    name: 'Data Science Essentials with Python',
    org: 'Cisco Networking Academy',
    // TODO: Add Credly / Cisco verification URL
    credentialUrl: '',
  },
  {
    date: 'February 2026',
    name: 'Introduction to Data Science',
    org: 'Cisco Networking Academy',
    // TODO: Add Credly / Cisco verification URL
    credentialUrl: '',
  },
];

function AboutSection() {
  return (
    <section id="about" className="section">
      <div className="wrap">
        <SectionHeader num="03" name="About" meta="Profile, education & certifications" />

        <div className="about-grid">
          <div className="about-copy" data-reveal>
            <h2 className="display section-title about-title">
              About <em>me.</em>
            </h2>
            <p>
              I am a BCA (Hons) student at Ganpat University focused on full-stack web
              development. I enjoy structuring clear REST backends with <b>Python</b>,{' '}
              <b>FastAPI</b>, and <b>PostgreSQL</b> alongside responsive interfaces in{' '}
              <b>React</b>.
            </p>
            <p>
              My recent projects include <b>FlowStock</b>, a multi-tenant inventory and order
              management application, and <b>MONVE</b>, a full-stack monochrome e-commerce
              platform with atomic checkout transactions.
            </p>
            <div className="about-links">
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="text-link">
                <IconGitHub /> GitHub
              </a>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="text-link">
                <IconLinkedIn /> LinkedIn
              </a>
            </div>
          </div>

          <dl className="fact-table" data-reveal>
            {ABOUT_FACTS.map((fact) => (
              <div className="fact-row" key={fact.key}>
                <dt className="hud-label">{fact.key}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="background-grid">
          <div className="background-col" data-reveal>
            <h3 className="background-heading hud-label">Education</h3>
            <div className="edu-card">
              <div className="edu-top">
                <span className="hud-label edu-year">2024 — 2028</span>
                <span className="hud-label edu-status">In progress</span>
              </div>
              <h4 className="edu-degree display">Bachelor of Computer Applications</h4>
              <p className="edu-org">Ganpat University · BCA (Hons)</p>
              <p className="edu-copy">
                Coursework across data structures, relational databases, operating systems,
                and web development.
              </p>
            </div>

            <div className="background-note">
              <span className="hud-label">Currently</span>
              <p>Developing FlowStock and preparing for 2027 software developer internships.</p>
            </div>
          </div>

          <div className="background-col" data-reveal>
            <h3 className="background-heading hud-label">Certifications</h3>
            {CERTIFICATIONS.map((cert) => (
              <div className="cert-card" key={cert.name}>
                <span className="hud-label cert-date">{cert.date}</span>
                <h4 className="cert-name display">{cert.name}</h4>
                <p className="cert-org">{cert.org}</p>
                <div className="cert-foot">
                  <span className="hud-label cert-badge"><i aria-hidden="true" /> Certified</span>
                  {cert.credentialUrl ? (
                    <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer" className="text-link text-link--muted">
                      Verify <IconArrowUpRight />
                    </a>
                  ) : (
                    <span className="hud-label cert-todo" title="TODO: Add credential URL in CERTIFICATIONS">
                      Verify · TODO
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */

function ContactSection({ onCopyEmail }) {
  const [fields, setFields] = useState({ name: '', email: '', message: '', gotcha: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  const validateFields = (values) => {
    const next = {};
    if (!values.name.trim() || values.name.trim().length < 2) {
      next.name = 'Enter your name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!values.message.trim() || values.message.trim().length < 10) {
      next.message = 'Write a short message (at least 10 characters).';
    }
    return next;
  };

  const handleFieldChange = (field) => (event) => {
    const value = event.target.value;
    setFields((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (fields.gotcha) {
      setStatus({ type: 'success', text: 'Message received. Thank you for reaching out.' });
      return;
    }

    const nextErrors = validateFields(fields);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus({ type: 'error', text: 'Please fix the highlighted fields above.' });
      return;
    }

    if (!FORMSPREE_ID) {
      setStatus({
        type: 'error',
        text: 'Contact form endpoint is not configured yet (VITE_FORMSPREE_ID). Please use Copy address or Send email below.',
      });
      return;
    }

    setSubmitting(true);
    setStatus({ type: '', text: '' });
    try {
      const response = await fetch(`https://formspree.io/f/${encodeURIComponent(FORMSPREE_ID)}`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: fields.name.trim(),
          email: fields.email.trim(),
          message: fields.message.trim(),
        }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        const msg =
          data?.errors?.map((e) => e.message).join(' ') ||
          'Could not send message right now. Please use Copy address below.';
        throw new Error(msg);
      }
      setFields({ name: '', email: '', message: '', gotcha: '' });
      setErrors({});
      setStatus({
        type: 'success',
        text: 'Message sent successfully. Thanks for reaching out — I will respond soon.',
      });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err?.message || 'Network error while sending. Please use Copy address below.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section section--contact">
      <div className="wrap">
        <SectionHeader num="04" name="Contact" meta="Direct inquiry" />

        <div className="contact-panel" data-reveal>
          <div className="contact-main">
            <h2 className="display contact-title">
              Get in <em>touch.</em>
            </h2>
            <p className="contact-lede">
              Open to software developer internships and entry-level opportunities for 2027.
              If you have an open role or want to connect, feel free to reach out.
            </p>

            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <div className="contact-hp" aria-hidden="true">
                <label htmlFor="contact-company">Company</label>
                <input
                  id="contact-company"
                  name="_gotcha"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={fields.gotcha}
                  onChange={handleFieldChange('gotcha')}
                />
              </div>

              <div className="contact-form-row">
                <div className="contact-field">
                  <label htmlFor="contact-name" className="hud-label contact-label">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    className="contact-input"
                    value={fields.name}
                    onChange={handleFieldChange('name')}
                    aria-invalid={errors.name ? 'true' : undefined}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                  />
                  {errors.name ? (
                    <span id="contact-name-error" className="contact-field-error">
                      {errors.name}
                    </span>
                  ) : null}
                </div>

                <div className="contact-field">
                  <label htmlFor="contact-email-input" className="hud-label contact-label">
                    Email
                  </label>
                  <input
                    id="contact-email-input"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    className="contact-input"
                    value={fields.email}
                    onChange={handleFieldChange('email')}
                    aria-invalid={errors.email ? 'true' : undefined}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                  />
                  {errors.email ? (
                    <span id="contact-email-error" className="contact-field-error">
                      {errors.email}
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="contact-field">
                <label htmlFor="contact-message" className="hud-label contact-label">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={4}
                  className="contact-textarea"
                  value={fields.message}
                  onChange={handleFieldChange('message')}
                  aria-invalid={errors.message ? 'true' : undefined}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                />
                {errors.message ? (
                  <span id="contact-message-error" className="contact-field-error">
                    {errors.message}
                  </span>
                ) : null}
              </div>

              {status.text ? (
                <p
                  role="status"
                  aria-live="polite"
                  className={`contact-form-status${status.type === 'success' ? ' is-success' : ' is-error'}`}
                >
                  {status.text}
                </p>
              ) : null}

              <div className="contact-actions">
                <button type="submit" className="btn btn--solid" disabled={submitting}>
                  <IconMail />
                  {submitting ? 'Sending...' : 'Send message'}
                </button>
                <button type="button" className="btn btn--outline" onClick={() => onCopyEmail(EMAIL)}>
                  <IconCopy />
                  Copy address
                </button>
              </div>
            </form>

            <a href={`mailto:${EMAIL}`} className="contact-email">{EMAIL}</a>
          </div>

          <dl className="dispatch-table">
            <div className="dispatch-row">
              <dt className="hud-label">Status</dt>
              <dd className="is-live"><i aria-hidden="true" /> Open to 2027 internships</dd>
            </div>
            <div className="dispatch-row">
              <dt className="hud-label">Location</dt>
              <dd>Gujarat, India · IST / UTC+5:30</dd>
            </div>
            <div className="dispatch-row">
              <dt className="hud-label">Direct email</dt>
              <dd>{EMAIL}</dd>
            </div>
            <div className="dispatch-row">
              <dt className="hud-label">Preferred roles</dt>
              <dd>Software developer · Backend · Full-stack</dd>
            </div>
            <div className="dispatch-row">
              <dt className="hud-label">Work type</dt>
              <dd>Internship · Remote or hybrid</dd>
            </div>
            <div className="dispatch-row dispatch-row--links">
              <dt className="hud-label">Elsewhere</dt>
              <dd>
                <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn <IconArrowUpRight /></a>
                <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub <IconArrowUpRight /></a>
              </dd>
            </div>
          </dl>
        </div>

        <p className="contact-foot hud-label">
          Open source on GitHub · Built with React and Vite
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand-col">
          <a href="#top" className="footer-brand display">Mukesh Joshi</a>
          <p className="footer-tagline">
            Software Developer · BCA (Hons) student building web applications with FastAPI and React.
          </p>
          <a href={`mailto:${EMAIL}`} className="footer-mail">{EMAIL}</a>
        </div>

        <nav className="footer-col" aria-label="Sections">
          <span className="hud-label footer-col-title">Sections</span>
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="footer-link">{link.label}</a>
          ))}
        </nav>

        <div className="footer-col">
          <span className="hud-label footer-col-title">Elsewhere</span>
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="footer-link">GitHub</a>
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="footer-link">LinkedIn</a>
          <a
            href={RESUME_URL}
            download="Mukesh_Joshi_Resume.pdf"
            className="footer-link"
            onClick={() => trackAnalytics('resume downloaded', { location: 'footer' })}
          >
            Résumé
          </a>
          <a href={`mailto:${EMAIL}`} className="footer-link">Email</a>
        </div>

        <div className="footer-col">
          <span className="hud-label footer-col-title">Details</span>
          <span className="footer-meta">Gujarat, India</span>
          <span className="footer-meta">IST / UTC+5:30</span>
          <span className="footer-meta">Open to 2027 internships</span>
        </div>
      </div>

      <div className="footer-base">
        <span className="hud-label">© {new Date().getFullYear()} Mukesh Joshi</span>
        <span className="hud-label">Software Developer Portfolio</span>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */

const INTRO_SEEN_KEY = 'mukesh-portfolio-intro-seen';

function shouldPlayInitialIntro() {
  if (typeof window === 'undefined') return false;
  try {
    if (getDeepLinkProject(window.location.hash)) return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return window.sessionStorage.getItem(INTRO_SEEN_KEY) !== '1';
  } catch (_) {
    return false;
  }
}

export default function App() {
  const [toastMessage, setToastMessage] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [galleryRequest, setGalleryRequest] = useState(null);
  const [introActive, setIntroActive] = useState(shouldPlayInitialIntro);
  const [introStage, setIntroStage] = useState(() => (shouldPlayInitialIntro() ? 'holding' : 'idle'));
  const [introRunId, setIntroRunId] = useState(0);
  const revealSettleTimerRef = useRef(null);
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('mukesh-portfolio-theme');
      if (saved === 'light' || saved === 'dark') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch (_) {
      return 'light';
    }
  });
  const toastTimerRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('mukesh-portfolio-theme', theme);
    } catch (_) {}
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#070709' : '#f2f1ee');
    }
  }, [theme]);

  const toggleTheme = (event) => {
    const root = document.documentElement;
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const applyFallbackCrossfade = () => {
      root.classList.add('theme-anim');
      window.setTimeout(() => root.classList.remove('theme-anim'), 450);
      setTheme(nextTheme);
    };

    if (typeof document.startViewTransition !== 'function' || reducedMotion) {
      applyFallbackCrossfade();
      return;
    }

    const rect = event?.currentTarget?.getBoundingClientRect?.();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : 24;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    root.dataset.vtActive = '1';
    const transition = document.startViewTransition(() => {
      root.setAttribute('data-theme', nextTheme);
      flushSync(() => {
        setTheme(nextTheme);
      });
    });

    transition.ready
      .then(() => {
        delete root.dataset.vtActive;
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 640,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {
        delete root.dataset.vtActive;
      });

    transition.finished.finally(() => {
      delete root.dataset.vtActive;
    });
  };

  const animationsApiRef = useRef(null);
  const animationsCleanupRef = useRef(null);
  const animationsInitializedRef = useRef(false);
  const animationsBootPromiseRef = useRef(null);
  const skipHeroIntroOnInitRef = useRef(introActive || Boolean(getDeepLinkProject(typeof window !== 'undefined' ? window.location.hash : '')));

  const setSmoothScrollPaused = useCallback((paused) => {
    document.documentElement.classList.toggle('lenis-stopped', paused);
    animationsApiRef.current?.setPortfolioSmoothScrollPaused?.(paused);
  }, []);

  const ensureAnimationsBooted = useCallback(() => {
    if (animationsInitializedRef.current || animationsBootPromiseRef.current) {
      return animationsBootPromiseRef.current;
    }
    animationsBootPromiseRef.current = import('./animations.js')
      .then((mod) => {
        if (animationsInitializedRef.current) return;
        animationsInitializedRef.current = true;
        animationsApiRef.current = mod;
        animationsCleanupRef.current = mod.initPortfolioAnimations({
          skipHeroIntro: skipHeroIntroOnInitRef.current,
        });
      })
      .catch(() => {
        animationsBootPromiseRef.current = null;
      });
    return animationsBootPromiseRef.current;
  }, []);

  useEffect(() => {
    if (introActive || animationsInitializedRef.current) return undefined;

    let cancelled = false;
    let idleHandle = 0;
    let timerHandle = 0;

    const bootAnimations = () => {
      if (cancelled) return;
      ensureAnimationsBooted();
    };

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      idleHandle = window.requestIdleCallback(bootAnimations, { timeout: 1400 });
    } else {
      timerHandle = window.setTimeout(bootAnimations, 120);
    }

    return () => {
      cancelled = true;
      if (idleHandle && typeof window !== 'undefined' && 'cancelIdleCallback' in window) {
        window.cancelIdleCallback(idleHandle);
      }
      if (timerHandle) {
        window.clearTimeout(timerHandle);
      }
    };
  }, [introActive, ensureAnimationsBooted]);

  useEffect(
    () => () => {
      animationsCleanupRef.current?.();
      animationsCleanupRef.current = null;
      animationsInitializedRef.current = false;
      animationsBootPromiseRef.current = null;
    },
    []
  );

  useEffect(() => {
    const root = document.documentElement;
    if (introActive) {
      root.classList.add('intro-active');
      document.body.classList.add('intro-open');
      setSmoothScrollPaused(true);
      try {
        window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
      } catch (_) {}
    } else {
      root.classList.remove('intro-active');
      document.body.classList.remove('intro-open');
      if (!scrollLockRef.current) {
        setSmoothScrollPaused(false);
      }
    }
    return () => {
      root.classList.remove('intro-active');
      root.classList.remove('intro-revealing');
      document.body.classList.remove('intro-open');
    };
  }, [introActive, setSmoothScrollPaused]);

  useEffect(() => () => {
    if (revealSettleTimerRef.current) {
      window.clearTimeout(revealSettleTimerRef.current);
      revealSettleTimerRef.current = null;
    }
  }, []);

  const handleIntroReveal = useCallback(() => {
    if (revealSettleTimerRef.current) {
      window.clearTimeout(revealSettleTimerRef.current);
      revealSettleTimerRef.current = null;
    }
    document.documentElement.classList.add('intro-revealing');
    setIntroStage('revealing');
    ensureAnimationsBooted();
    revealSettleTimerRef.current = window.setTimeout(() => {
      document.documentElement.classList.remove('intro-revealing');
      setIntroStage('idle');
      revealSettleTimerRef.current = null;
    }, 2800);
  }, [ensureAnimationsBooted]);

  const handleIntroFinish = useCallback((options) => {
    if (revealSettleTimerRef.current) {
      window.clearTimeout(revealSettleTimerRef.current);
      revealSettleTimerRef.current = null;
    }
    document.documentElement.classList.remove('intro-active', 'intro-revealing');
    document.body.classList.remove('intro-open');
    setIntroStage('idle');
    setIntroActive(false);
    setSmoothScrollPaused(false);
    if (!options?.skipScrollTop) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      window.requestAnimationFrame(() => {
        window.dispatchEvent(new Event('scroll'));
      });
    }
  }, [setSmoothScrollPaused]);

  const handleReplayIntro = useCallback(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    if (revealSettleTimerRef.current) {
      window.clearTimeout(revealSettleTimerRef.current);
      revealSettleTimerRef.current = null;
    }
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
    window.dispatchEvent(new Event('scroll'));
    document.documentElement.classList.remove('intro-revealing');
    document.documentElement.classList.add('intro-active');
    document.body.classList.add('intro-open');
    setSmoothScrollPaused(true);
    setIntroStage('holding');
    setIntroRunId((prev) => prev + 1);
    setIntroActive(true);
  }, [setSmoothScrollPaused]);

  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen);
    return () => document.body.classList.remove('menu-open');
  }, [menuOpen]);

  useEffect(() => () => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
  }, []);

  const handleCopyEmail = (email) => {
    const done = () => {
      setToastMessage(`Copied ${email}`);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => {
        setToastMessage('');
        toastTimerRef.current = null;
      }, 2600);
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).then(done).catch(() => {
        window.location.href = `mailto:${email}`;
      });
    } else {
      window.location.href = `mailto:${email}`;
    }
  };

  const scrollLockRef = useRef(null);
  const lastTriggerRef = useRef(null);

  const lockBodyScroll = useCallback(() => {
    if (scrollLockRef.current) return;
    const savedY = window.scrollY || 0;
    const scrollbarGap = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
    scrollLockRef.current = {
      savedY,
      prevBodyStyle: {
        position: document.body.style.position,
        top: document.body.style.top,
        left: document.body.style.left,
        right: document.body.style.right,
        width: document.body.style.width,
        overflow: document.body.style.overflow,
        paddingRight: document.body.style.paddingRight,
      },
    };
    setSmoothScrollPaused(true);
    document.documentElement.style.setProperty('--scrollbar-gap', `${scrollbarGap}px`);
    document.body.classList.add('gallery-open');
    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
    if (scrollbarGap > 0) {
      document.body.style.paddingRight = `${scrollbarGap}px`;
    }
  }, [setSmoothScrollPaused]);

  const unlockBodyScroll = useCallback(() => {
    const saved = scrollLockRef.current;
    if (!saved) return;
    scrollLockRef.current = null;
    const { savedY, prevBodyStyle } = saved;
    Object.assign(document.body.style, prevBodyStyle);
    document.body.classList.remove('gallery-open');
    document.documentElement.style.removeProperty('--scrollbar-gap');
    window.scrollTo({ top: savedY, behavior: 'instant' });
    setSmoothScrollPaused(false);
  }, [setSmoothScrollPaused]);

  useEffect(() => () => {
    unlockBodyScroll();
  }, [unlockBodyScroll]);

  const handleOpenGallery = useCallback(
    (project, triggerEl, initialIndex = 0) => {
      const resolvedTrigger =
        triggerEl ||
        document.querySelector(`[data-project-slug="${project.slug}"]`) ||
        null;
      lastTriggerRef.current = resolvedTrigger;
      lockBodyScroll();
      trackAnalytics('gallery opened', { project: project.name });
      setGalleryRequest({
        project,
        triggerEl: resolvedTrigger,
        initialIndex,
        key: Date.now(),
      });
    },
    [lockBodyScroll]
  );

  const handleIntroSelectProject = useCallback(
    (payload) => {
      window.requestAnimationFrame(() => {
        const projectsSection = document.getElementById('projects');
        if (projectsSection) {
          projectsSection.scrollIntoView({ behavior: payload?.project ? 'instant' : 'smooth' });
        }
        window.dispatchEvent(new Event('scroll'));
        if (payload?.project) {
          window.requestAnimationFrame(() => {
            const triggerEl = document.querySelector(`[data-project-slug="${payload.project.slug}"]`);
            handleOpenGallery(payload.project, triggerEl, payload.screenIndex || 0);
          });
        }
      });
    },
    [handleOpenGallery]
  );

  const handleCloseGallery = useCallback(() => {
    setGalleryRequest(null);
  }, []);

  const handleGalleryExitComplete = useCallback(() => {
    unlockBodyScroll();
    lastTriggerRef.current?.focus?.({ preventScroll: true });
    lastTriggerRef.current = null;
  }, [unlockBodyScroll]);

  // Open project gallery on initial deep link (#projects/flowstock or #projects/monve) & hashchange
  useEffect(() => {
    let timerId = 0;

    const openFromHash = (immediate) => {
      const deepProject = getDeepLinkProject(window.location.hash);
      if (!deepProject) return;
      const projectsSection = document.getElementById('projects');
      if (projectsSection) {
        projectsSection.scrollIntoView({ behavior: immediate ? 'instant' : 'smooth' });
      }
      const triggerEl = document.querySelector(`[data-project-slug="${deepProject.slug}"]`);
      if (immediate) {
        timerId = window.setTimeout(() => {
          handleOpenGallery(deepProject, triggerEl);
        }, 60);
      } else {
        handleOpenGallery(deepProject, triggerEl);
      }
    };

    if (getDeepLinkProject(window.location.hash)) {
      openFromHash(true);
    }

    const onHashChange = () => {
      const deepProject = getDeepLinkProject(window.location.hash);
      if (deepProject) {
        openFromHash(false);
      }
    };

    window.addEventListener('hashchange', onHashChange);
    return () => {
      if (timerId) window.clearTimeout(timerId);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [handleOpenGallery]);

  const isGalleryOpen = Boolean(galleryRequest);

  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <div
          className="page-inert-root"
          inert={isGalleryOpen || introStage === 'holding' || undefined}
        >
          <a href="#main" className="skip-link hud-label">Skip to content</a>
          <TopProgress />
          <ScrollRuler />
          <DockChrome />
          <CopyToast toastMessage={toastMessage} />
          <Navigation
            theme={theme}
            onToggleTheme={toggleTheme}
            menuOpen={menuOpen}
            onToggleMenu={(force) => {
              setMenuOpen((prev) => (typeof force === 'boolean' ? force : !prev));
            }}
          />

          <main id="main" tabIndex={-1} inert={menuOpen || undefined}>
            <Hero
              introStage={introStage}
              introActive={introActive}
              paused={isGalleryOpen || menuOpen}
              tunnelItems={INTRO_TUNNEL_ITEMS}
              onReplayIntro={handleReplayIntro}
              onSelectScreen={(payload) => {
                if (!payload?.project) return;
                const triggerEl = document.querySelector(`[data-project-slug="${payload.project.slug}"]`);
                handleOpenGallery(payload.project, triggerEl, payload.screenIndex || 0);
              }}
            />
            <ProjectsSection onOpenGallery={handleOpenGallery} />
            <SkillsMarquee />
            <SkillsSection />
            <AboutSection />
            <ContactSection onCopyEmail={handleCopyEmail} />
          </main>

          <div inert={menuOpen || undefined}>
            <Footer />
          </div>
        </div>

        {introActive ? (
          <Suspense fallback={null}>
            <IntroTunnel
              key={introRunId}
              active={introActive}
              items={INTRO_TUNNEL_ITEMS}
              onReveal={handleIntroReveal}
              onFinish={handleIntroFinish}
              onSelectProject={handleIntroSelectProject}
            />
          </Suspense>
        ) : null}

        <AnimatePresence onExitComplete={handleGalleryExitComplete}>
          {galleryRequest ? (
            <ProjectGalleryDialog
              key="project-gallery-overlay"
              request={galleryRequest}
              onClosed={handleCloseGallery}
            />
          ) : null}
        </AnimatePresence>

        <div id="custom-cursor" className="custom-cursor" aria-hidden="true">
          <span className="custom-cursor-label hud-label">View</span>
        </div>
      </ErrorBoundary>
      <Analytics />
    </MotionConfig>
  );
}
