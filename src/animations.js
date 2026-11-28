import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initPortfolioAnimations() {
  const cleanups = [];

  const addManagedListener = (target, type, handler, options) => {
    if (!target) return;
    target.addEventListener(type, handler, options);
    cleanups.push(() => target.removeEventListener(type, handler, options));
  };

  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 920;

  /* ---------------------------------------------------------------- */
  /* Smooth scroll                                                     */
  /* ---------------------------------------------------------------- */

  let lenis = null;

  if (!isReducedMotion) {
    try {
      lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.2,
      });

      lenis.on('scroll', ScrollTrigger.update);

      const tickerCallback = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);

      cleanups.push(() => {
        gsap.ticker.remove(tickerCallback);
        lenis.destroy();
      });
    } catch (error) {
      console.warn('Lenis init bypassed:', error);
    }
  }

  /* ---------------------------------------------------------------- */
  /* Anchor navigation                                                 */
  /* ---------------------------------------------------------------- */

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    addManagedListener(anchor, 'click', function handleAnchorClick(event) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();

      if (lenis && !isReducedMotion) {
        lenis.scrollTo(target, { offset: -56, duration: 1.1 });
      } else {
        target.scrollIntoView({ behavior: isReducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  /* Respect deep links on first load */
  const initialHash = window.location.hash;
  if (initialHash && initialHash.length > 1) {
    const initialTarget = document.querySelector(initialHash);
    if (initialTarget) {
      const hashTimer = window.setTimeout(() => {
        if (lenis && !isReducedMotion) {
          lenis.scrollTo(initialTarget, { offset: -56, immediate: true });
        } else {
          initialTarget.scrollIntoView({ behavior: 'auto' });
        }
        ScrollTrigger.refresh();
      }, 250);
      cleanups.push(() => window.clearTimeout(hashTimer));
    }
  }

  /* ---------------------------------------------------------------- */
  /* Scroll-linked chrome                                              */
  /* ---------------------------------------------------------------- */

  const progressBar = document.getElementById('top-progress-bar');
  const ctx = gsap.context(() => {
    ScrollTrigger.config({ limitCallbacks: true, ignoreMobileResize: true });

    if (progressBar) {
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          progressBar.style.width = `${self.progress * 100}%`;
        },
      });
    }

    /* Active section highlighting */
    const navLinks = document.querySelectorAll('[data-nav-link]');
    const sections = document.querySelectorAll('main section[id]');

    const setActiveNav = (id) => {
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
      });
    };

    sections.forEach((section) => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top 45%',
        end: 'bottom 45%',
        onEnter: () => setActiveNav(section.id),
        onEnterBack: () => setActiveNav(section.id),
      });
    });

    if (sections.length) setActiveNav(sections[0].id);

    /* -------------------------------------------------------------- */
    /* Scroll reveals (subtle only)                                   */
    /* -------------------------------------------------------------- */

    if (!isReducedMotion) {
      const revealItems = gsap.utils.toArray('[data-reveal]');

      revealItems.forEach((item) => {
        gsap.from(item, {
          scrollTrigger: {
            trigger: item,
            start: 'top 92%',
            once: true,
          },
          y: isTouch ? 8 : 14,
          opacity: 0,
          duration: 0.45,
          ease: 'power2.out',
        });
      });
    }

    /* Fonts can shift layout — refresh once ready */
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    ScrollTrigger.refresh();
  });

  /* ---------------------------------------------------------------- */
  /* Resize handling                                                   */
  /* ---------------------------------------------------------------- */

  let resizeTimer;
  addManagedListener(
    window,
    'resize',
    () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
    },
    { passive: true }
  );
  cleanups.push(() => window.clearTimeout(resizeTimer));

  return () => {
    ctx.revert();
    cleanups.splice(0).forEach((cleanup) => cleanup());
  };
}
