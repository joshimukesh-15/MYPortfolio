import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { initPortfolioAnimations } from './animations.js';
import ArtCraftGalaxy from './components/ArtCraftGalaxy.jsx';
import SectionHeader from './components/SectionHeader.jsx';
import './styles.css';
import './artcraft.css';

const EMAIL = 'joshimukesh2005@gmail.com';
const GITHUB_URL = 'https://github.com/joshimukesh-15';
const LINKEDIN_URL = 'https://www.linkedin.com/in/mukesh-joshi-433290379/';
const RESUME_URL = '/Mukesh_Joshi_Resume.pdf';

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
        menuBtnRef.current?.focus();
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
      window.requestAnimationFrame(() => firstPanelLink.focus());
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
          <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="nav-cell nav-cta hud-label">
            <span>Résumé</span>
            <IconArrowUpRight />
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

      <div
        ref={mobileNavRef}
        className={`mobile-nav${menuOpen ? ' is-open' : ''}`}
        id="mobile-nav"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        {NAV_LINKS.map((link, index) => (
          <a key={link.href} href={link.href} className="mobile-nav-link" onClick={() => onToggleMenu(false)}>
            <span className="hud-label mobile-nav-num">0{index + 1}</span>
            <span>{link.label}</span>
            <IconArrowUpRight />
          </a>
        ))}
        <div className="mobile-nav-foot">
          <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="btn btn--solid">
            <IconDownload /> Download résumé
          </a>
          <a href={`mailto:${EMAIL}`} className="btn btn--outline">
            <IconMail /> Send email
          </a>
        </div>
      </div>
    </header>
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

      <nav className="side-nav" aria-label="Sections">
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

function Hero() {
  return (
    <section id="top" className="hero">
      <div className="hero-galaxy" aria-hidden="true">
        <ArtCraftGalaxy />
      </div>
      <div className="hero-scrim" aria-hidden="true" />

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
            <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="btn btn--outline">
              <IconDownload />
              Résumé
            </a>
          </div>
        </div>

        <a href="#projects" className="hero-scroll hud-label">
          Scroll
          <span aria-hidden="true">↓</span>
        </a>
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
    category: 'Resume Screening Web App',
    name: 'SmartATS',
    status: 'Completed',
    // TODO: Add screenshot path (16:10), e.g. '/screenshots/smartats.png'
    screenshot: '',
    // TODO: Add deployed live demo URL when hosted
    liveUrl: '',
    codeUrl: 'https://github.com/joshimukesh-15/SmartATS',
    problem:
      'Manual resume review against job descriptions is slow and inconsistent, and simple keyword searches miss skill overlap context.',
    built:
      'A FastAPI and React web app that extracts PDF resume text, compares candidate profiles against job descriptions using keyword matching and TF-IDF similarity, and displays matched vs. missing skills side by side.',
    role:
      'Solo developer — designed the backend endpoints, text extraction and matching pipeline, and the React comparison interface.',
    tech: ['Python', 'FastAPI', 'React.js', 'Tailwind CSS'],
  },
  {
    index: '02',
    category: 'Inventory & Order Management',
    name: 'FlowStock',
    status: 'In progress',
    // TODO: Add screenshot path (16:10), e.g. '/screenshots/flowstock.png'
    screenshot: '',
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
];

function ProjectCard({ project, index }) {
  const isReversed = index % 2 === 1;

  return (
    <article
      className={`project-card${isReversed ? ' project-card--reverse' : ''}`}
      data-reveal
    >
      <div className="project-media">
        {project.screenshot ? (
          <img
            src={project.screenshot}
            alt={`${project.name} application interface`}
            className="project-screenshot"
            loading="lazy"
          />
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

function ProjectsSection() {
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
            <ProjectCard key={project.name} project={project} index={index} />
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
              My recent projects include <b>SmartATS</b>, a resume screening and skill matching
              app, and <b>FlowStock</b>, a multi-tenant inventory and order management
              application.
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
            <div className="contact-actions">
              <a href={`mailto:${EMAIL}`} className="btn btn--solid">
                <IconMail />
                Send email
              </a>
              <button type="button" className="btn btn--outline" onClick={() => onCopyEmail(EMAIL)}>
                <IconCopy />
                Copy address
              </button>
            </div>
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
          <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="footer-link">Résumé</a>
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

export default function App() {
  const [toastMessage, setToastMessage] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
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
      metaTheme.setAttribute('content', theme === 'dark' ? '#121316' : '#f2f1ee');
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
            duration: 520,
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

  useEffect(() => {
    let cleanup;
    const rafId = requestAnimationFrame(() => {
      cleanup = initPortfolioAnimations();
    });
    return () => {
      cancelAnimationFrame(rafId);
      if (cleanup) cleanup();
    };
  }, []);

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

  return (
    <>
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

      <main id="main" tabIndex={-1}>
        <Hero />
        <ProjectsSection />
        <SkillsSection />
        <AboutSection />
        <ContactSection onCopyEmail={handleCopyEmail} />
      </main>

      <Footer />
    </>
  );
}
