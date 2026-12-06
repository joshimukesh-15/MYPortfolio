import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let activeLenis = null;

export function setPortfolioSmoothScrollPaused(paused) {
  document.documentElement.classList.toggle('lenis-stopped', paused);
  if (!activeLenis) return;
  if (paused) {
    activeLenis.stop();
  } else {
    activeLenis.start();
  }
}

export function initPortfolioAnimations(options = {}) {
  const { skipHeroIntro = false } = options;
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
      activeLenis = lenis;
      if (document.documentElement.classList.contains('lenis-stopped')) {
        lenis.stop();
      }

      lenis.on('scroll', ScrollTrigger.update);

      const tickerCallback = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);

      cleanups.push(() => {
        gsap.ticker.remove(tickerCallback);
        if (activeLenis === lenis) activeLenis = null;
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
    const resolvedId = /^#\/?projects\/[a-z0-9-]+$/i.test(initialHash)
      ? 'projects'
      : initialHash.slice(1);
    const initialTarget = resolvedId ? document.getElementById(resolvedId) : null;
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

      const projectFrames = gsap.utils.toArray('.project-screenshot-frame');
      projectFrames.forEach((frame) => {
        const img = frame.querySelector('.project-screenshot');
        gsap.fromTo(
          frame,
          { clipPath: 'inset(14% 0 0 0 round var(--radius-md))' },
          {
            clipPath: 'inset(0% 0 0 0 round var(--radius-md))',
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'clipPath',
            scrollTrigger: {
              trigger: frame,
              start: 'top 88%',
              once: true,
            },
          }
        );
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.15 },
            {
              scale: 1,
              duration: 1.05,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: frame,
                start: 'top 88%',
                once: true,
              },
            }
          );
        }
      });
    }

    /* -------------------------------------------------------------- */
    /* Hero wordmark: blade intro + per-letter flight dock            */
    /* -------------------------------------------------------------- */

    const wordmark = document.querySelector('.hero-wordmark');
    const wmLetters = wordmark
      ? gsap.utils.toArray('.hero-wordmark .wm-letter')
      : [];

    /* ------------------------------------------------------------ */
    /* Letter flight: every letter of the big wordmark leaves on    */
    /* its own (last letter first) and lands in the corner mark.    */
    /* ------------------------------------------------------------ */
    const startDock = () => {
      const dockMark = document.querySelector('.dock-mark');
      const canDock = window.matchMedia('(min-width: 1081px)').matches;
      if (!wordmark || !dockMark || !canDock) return;

      const heroLetters = gsap.utils.toArray(
        '.hero-wordmark .wm-letter:not(.wm-letter--space)'
      );
      const dockLetters = gsap.utils.toArray('.dock-mark .dm-letter');
      if (!heroLetters.length || heroLetters.length !== dockLetters.length) return;

      const n = heroLetters.length;
      const LENGTH = 0.55; /* share of the scroll distance one letter travels */
      const stagger = n > 1 ? (1 - LENGTH) / (n - 1) : 0;
      let dist = Math.min(window.innerHeight * 0.62, 560);
      const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      let geo = [];
      let lastDone = null;

      const measure = () => {
        dist = Math.min(window.innerHeight * 0.62, 560);
        gsap.set(heroLetters, { clearProps: 'transform' });
        const sy = window.scrollY;
        const heroSize = parseFloat(getComputedStyle(heroLetters[0]).fontSize) || 1;
        const dockSize = parseFloat(getComputedStyle(dockLetters[0]).fontSize) || 1;
        geo = heroLetters.map((el, i) => {
          const a = el.getBoundingClientRect();
          const d = dockLetters[i].getBoundingClientRect();
          return {
            dx: d.left + d.width / 2 - (a.left + a.width / 2),
            ny: a.top + a.height / 2 + sy /* natural centre, document space */,
            ty: d.top + d.height / 2 /* target centre, viewport space */,
            s: dockSize / heroSize,
          };
        });
      };

      const update = () => {
        if (!geo.length) return;
        const sy = window.scrollY;
        let done = true;
        for (let i = 0; i < n; i += 1) {
          const order = n - 1 - i; /* last letter departs first */
          const t = Math.min(1, Math.max(0, (sy / dist - order * stagger) / LENGTH));
          if (t < 1) done = false;
          const e = ease(t);
          const g = geo[i];
          gsap.set(heroLetters[i], {
            x: e * g.dx,
            y: e * (g.ty - (g.ny - sy)),
            scale: 1 + e * (g.s - 1),
            force3D: true,
          });
        }
        if (done !== lastDone) {
          lastDone = done;
          wordmark.classList.toggle('is-docked', done);
          dockMark.classList.toggle('is-on', done);
        }
      };

      measure();
      update();
      addManagedListener(window, 'scroll', update, { passive: true });
      const onRefresh = () => {
        measure();
        update();
      };
      ScrollTrigger.addEventListener('refresh', onRefresh);
      cleanups.push(() => ScrollTrigger.removeEventListener('refresh', onRefresh));
    };

    if (wordmark && !isReducedMotion) {
      const stageBits = gsap.utils.toArray(
        '.hero-badge, .hero-title, .hero-lede, .hero-actions'
      );

      if (wmLetters.length) {
        if (!isTouch && !skipHeroIntro) {
          wordmark.classList.add('hero-wordmark--masked');
          gsap.set(wmLetters, { yPercent: 110, opacity: 0 });

          const runIntro = () => {
            const intro = gsap.timeline({ delay: 0.08 });

            intro
              .to(wmLetters, {
                yPercent: 0,
                opacity: 1,
                duration: 0.85,
                ease: 'power3.out',
                stagger: 0.045,
                onComplete: () => {
                  wordmark.classList.remove('hero-wordmark--masked');
                  gsap.set(wmLetters, { clearProps: 'transform,opacity' });
                  startDock();
                },
              })
              .fromTo(
                stageBits,
                { y: 18, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.75, stagger: 0.06, ease: 'power3.out' },
                0.32
              )
              .fromTo(
                '.hero-scroll',
                { opacity: 0 },
                { opacity: 1, duration: 0.65, ease: 'power2.out' },
                0.75
              );
          };

          const fontTimeout = new Promise((resolve) => window.setTimeout(resolve, 60));
          const fontsReady = document.fonts?.ready
            ? Promise.race([document.fonts.ready, fontTimeout])
            : Promise.resolve();

          fontsReady.then(() => window.requestAnimationFrame(runIntro));
        } else {
          // Mobile/touch or post-intro: paint immediately for fast LCP
          gsap.set(wmLetters, { opacity: 1 });
          startDock();
        }
      }
    }

    /* -------------------------------------------------------------- */
    /* Section titles: masked line-by-line reveal                     */
    /* -------------------------------------------------------------- */
    if (!isReducedMotion) {
      const titles = gsap.utils.toArray('.section-title, .contact-title');

      const wrapLineNodes = (title) => {
        const frag = document.createDocumentFragment();
        Array.from(title.childNodes).forEach((child) => {
          const mask = document.createElement('span');
          mask.className = 'line-mask';
          const inner = document.createElement('span');
          inner.className = 'line-inner';
          inner.appendChild(child.cloneNode(true));
          mask.appendChild(inner);
          frag.appendChild(mask);
        });
        title.replaceChildren(frag);
      };

      titles.forEach((title) => {
        if (!title.dataset.lineSplit) {
          title.setAttribute('aria-label', title.textContent.replace(/\s+/g, ' ').trim());
          wrapLineNodes(title);
          title.dataset.lineSplit = 'true';
        }

        const lines = title.querySelectorAll('.line-inner');
        if (!lines.length) return;

        gsap.fromTo(
          lines,
          { yPercent: 112, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.78,
            ease: 'power3.out',
            stagger: 0.065,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: title,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });
    }

    /* Fonts can shift layout — refresh once ready */
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    ScrollTrigger.refresh();
  });

  /* ---------------------------------------------------------------- */
  /* Phase 1: Magnetic CTAs & Card spotlight (fine pointer only)      */
  /* ---------------------------------------------------------------- */

  const hasFinePointer =
    window.matchMedia('(hover: hover) and (pointer: fine)').matches && !isReducedMotion;

  if (hasFinePointer) {
    let activeMagEl = null;
    let magRect = null;
    let magRaf = 0;
    let magClientX = 0;
    let magClientY = 0;

    let activeSpotEl = null;
    let spotRect = null;
    let spotRaf = 0;
    let spotClientX = 0;
    let spotClientY = 0;

    const resetMagnetic = (el) => {
      if (!el) return;
      el.classList.remove('is-magnetic-active');
      el.style.transform = '';
    };

    const flushMagnetic = () => {
      magRaf = 0;
      if (!activeMagEl || !magRect || !magRect.width || !magRect.height) return;
      const dx = (magClientX - (magRect.left + magRect.width / 2)) / (magRect.width / 2);
      const dy = (magClientY - (magRect.top + magRect.height / 2)) / (magRect.height / 2);
      const pullX = Math.max(-6, Math.min(6, dx * 6));
      const pullY = Math.max(-5, Math.min(5, dy * 5));
      activeMagEl.style.transform = `translate3d(${pullX.toFixed(2)}px, ${pullY.toFixed(2)}px, 0)`;
    };

    const flushSpotlight = () => {
      spotRaf = 0;
      if (!activeSpotEl || !spotRect || !spotRect.width || !spotRect.height) return;
      const px = Math.max(0, Math.min(100, ((spotClientX - spotRect.left) / spotRect.width) * 100));
      const py = Math.max(0, Math.min(100, ((spotClientY - spotRect.top) / spotRect.height) * 100));
      activeSpotEl.style.setProperty('--spot-x', `${px.toFixed(1)}%`);
      activeSpotEl.style.setProperty('--spot-y', `${py.toFixed(1)}%`);
    };

    addManagedListener(
      document,
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse') return;

        const magTarget = event.target?.closest?.('.btn, .nav-cta');
        if (magTarget !== activeMagEl) {
          resetMagnetic(activeMagEl);
          activeMagEl = magTarget || null;
          magRect = activeMagEl ? activeMagEl.getBoundingClientRect() : null;
          if (activeMagEl) {
            activeMagEl.classList.add('is-magnetic-active');
          }
        }
        if (activeMagEl) {
          magClientX = event.clientX;
          magClientY = event.clientY;
          if (!magRaf) {
            magRaf = window.requestAnimationFrame(flushMagnetic);
          }
        }

        const spotTarget = event.target?.closest?.('.project-card, .skill-card');
        if (spotTarget !== activeSpotEl) {
          activeSpotEl = spotTarget || null;
          spotRect = activeSpotEl ? activeSpotEl.getBoundingClientRect() : null;
        }
        if (activeSpotEl) {
          spotClientX = event.clientX;
          spotClientY = event.clientY;
          if (!spotRaf) {
            spotRaf = window.requestAnimationFrame(flushSpotlight);
          }
        }
      },
      { passive: true }
    );

    addManagedListener(
      document,
      'pointerleave',
      () => {
        resetMagnetic(activeMagEl);
        activeMagEl = null;
        magRect = null;
        activeSpotEl = null;
        spotRect = null;
      },
      { passive: true }
    );

    cleanups.push(() => {
      if (magRaf) window.cancelAnimationFrame(magRaf);
      if (spotRaf) window.cancelAnimationFrame(spotRaf);
      resetMagnetic(activeMagEl);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Phase 2: Scroll-velocity skills marquee (single ticker)          */
  /* ---------------------------------------------------------------- */

  const marquee = document.querySelector('.skills-marquee');
  const marqueeTrack = marquee?.querySelector('.skills-marquee-track');
  const marqueeFirstGroup = marquee?.querySelector('.skills-marquee-group');

  if (marquee && marqueeTrack && marqueeFirstGroup && !isReducedMotion) {
    let marqueeVisible = false;
    let marqueeWidth = marqueeFirstGroup.offsetWidth || 1;
    let marqueeOffset = 0;
    let marqueeVelBoost = 0;
    let lastScrollY = window.scrollY;

    const marqueeIo =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              marqueeVisible = Boolean(entries[0]?.isIntersecting);
              if (marqueeVisible) {
                marqueeWidth = marqueeFirstGroup.offsetWidth || 1;
              }
            },
            { threshold: 0.01 }
          )
        : null;

    if (marqueeIo) {
      marqueeIo.observe(marquee);
      cleanups.push(() => marqueeIo.disconnect());
    } else {
      marqueeVisible = true;
    }

    const onMarqueeTick = (_time, deltaMs) => {
      if (!marqueeVisible || document.hidden || marqueeWidth <= 0) return;
      const sy = window.scrollY;
      const scrollDelta = sy - lastScrollY;
      lastScrollY = sy;

      // Velocity boost with strict cap (4.5x base)
      const instantBoost = Math.max(-4.5, Math.min(4.5, scrollDelta * 0.09));
      marqueeVelBoost += (instantBoost - marqueeVelBoost) * 0.14;

      const dt = Math.min(0.05, Math.max(0.004, (deltaMs || 16.67) / 1000));
      const speed = 36 + Math.abs(marqueeVelBoost) * 38;
      const dir = marqueeVelBoost < -0.25 ? -1 : 1;

      marqueeOffset = (marqueeOffset + dir * speed * dt) % marqueeWidth;
      if (marqueeOffset < 0) marqueeOffset += marqueeWidth;

      marqueeTrack.style.transform = `translate3d(${-marqueeOffset.toFixed(2)}px, 0, 0)`;
    };

    gsap.ticker.add(onMarqueeTick);
    cleanups.push(() => gsap.ticker.remove(onMarqueeTick));
  }

  /* ---------------------------------------------------------------- */
  /* Phase 2: Custom desktop cursor (transform & opacity only)        */
  /* ---------------------------------------------------------------- */

  const cursorEl = document.getElementById('custom-cursor');
  if (cursorEl && hasFinePointer) {
    let curX = -100;
    let curY = -100;
    let targetX = -100;
    let targetY = -100;
    let curScale = 0.22;
    let targetScale = 0.22;
    let cursorVisible = false;
    let cursorViewMode = false;

    const updateCursorState = (target) => {
      if (!target || document.getSelection()?.type === 'Range') {
        cursorVisible = false;
        cursorViewMode = false;
        return;
      }

      if (target.closest('input, textarea, select, [contenteditable="true"]')) {
        cursorVisible = false;
        cursorViewMode = false;
        return;
      }

      cursorVisible = true;

      const isProjectMedia = Boolean(target.closest('.project-media-trigger'));
      const isActionLink = Boolean(target.closest('a, button, [role="tab"]')) && !isProjectMedia;

      if (isProjectMedia) {
        targetScale = 1;
        cursorViewMode = true;
      } else if (isActionLink) {
        targetScale = 0.14;
        cursorViewMode = false;
      } else {
        targetScale = 0.22;
        cursorViewMode = false;
      }
    };

    addManagedListener(
      document,
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse') return;
        targetX = event.clientX;
        targetY = event.clientY;
        updateCursorState(event.target);
      },
      { passive: true }
    );

    addManagedListener(
      document,
      'pointerleave',
      () => {
        cursorVisible = false;
        cursorViewMode = false;
      },
      { passive: true }
    );

    addManagedListener(
      document,
      'selectionchange',
      () => {
        if (document.getSelection()?.type === 'Range') {
          cursorVisible = false;
          cursorViewMode = false;
        }
      },
      { passive: true }
    );

    addManagedListener(
      window,
      'scroll',
      () => {
        if (cursorVisible && targetX >= 0 && targetY >= 0) {
          updateCursorState(document.elementFromPoint(targetX, targetY));
        }
      },
      { passive: true }
    );

    const onCursorTick = () => {
      if (document.hidden) return;
      curX += (targetX - curX) * 0.22;
      curY += (targetY - curY) * 0.22;
      curScale += (targetScale - curScale) * 0.2;

      cursorEl.style.opacity = cursorVisible ? '1' : '0';
      cursorEl.classList.toggle('is-view', cursorViewMode);
      cursorEl.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0) scale(${curScale.toFixed(3)})`;
    };

    gsap.ticker.add(onCursorTick);
    cleanups.push(() => {
      gsap.ticker.remove(onCursorTick);
      cursorEl.style.opacity = '0';
      cursorEl.classList.remove('is-view');
    });
  }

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
