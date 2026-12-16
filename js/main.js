/* =========================================================
   Banca del Giocattolo — animazioni
   GSAP + ScrollTrigger + MotionPath + SplitText + DrawSVG + Lenis
   ========================================================= */
(() => {
  /* ---------- Blocco zoom su mobile (pinch + doppio tap, anche iOS Safari) ---------- */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((ev) =>
    document.addEventListener(ev, (e) => e.preventDefault(), { passive: false })
  );
  document.addEventListener('touchmove', (e) => {
    if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault();
  }, { passive: false });
  let lastTouchEnd = 0;
  document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) e.preventDefault();
    lastTouchEnd = now;
  }, { passive: false });

  const root = document.documentElement;
  root.classList.remove('no-js');
  document.getElementById('year').textContent = new Date().getFullYear();

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  /* ---------- Menu mobile (funziona sempre) ---------- */
  const header = document.querySelector('.site-header');
  const burger = document.querySelector('.burger');
  const menu = document.getElementById('mobile-menu');
  let menuOpen = false;
  let lenis = null;
  let menuTl = null;

  function setMenu(open) {
    menuOpen = open;
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    menu.setAttribute('aria-hidden', String(!open));
    if (open) header.classList.remove('is-hidden');
    if (lenis) open ? lenis.stop() : lenis.start();
    if (menuTl) {
      open ? menuTl.timeScale(1).play() : menuTl.timeScale(1.6).reverse();
    } else {
      menu.style.visibility = open ? 'visible' : 'hidden';
      menu.style.clipPath = open ? 'none' : '';
    }
  }
  burger.addEventListener('click', () => setMenu(!menuOpen));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) setMenu(false); });

  /* ---------- Link interni ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2 && id !== '#') return;
      const target = id === '#' ? null : document.querySelector(id);
      if (id === '#') { e.preventDefault(); return; }
      if (!target) return;
      e.preventDefault();
      if (menuOpen) setMenu(false);
      if (lenis) lenis.scrollTo(target, { duration: 1.6, offset: id === '#top' ? 0 : -10 });
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ---------- Senza animazioni ---------- */
  if (reduce || !hasGsap) {
    root.classList.add('reduced');
    document.querySelector('.loader')?.remove();
    return;
  }

  root.classList.add('motion');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) window.scrollTo(0, 0);
  gsap.registerPlugin(ScrollTrigger, MotionPathPlugin, SplitText, DrawSVGPlugin);

  /* ---------- Smooth scrolling (Lenis) ---------- */
  if (typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    window.lenis = lenis; // utile per debug dalla console
  }

  /* ---------- Timeline menu mobile ---------- */
  menuTl = gsap.timeline({ paused: true })
    .set(menu, { visibility: 'visible' })
    .fromTo(menu, { clipPath: 'circle(0% at calc(100% - 52px) 46px)' },
      { clipPath: 'circle(150% at calc(100% - 52px) 46px)', duration: 0.8, ease: 'power3.inOut' })
    .from('.mobile-menu li a', { yPercent: 110, duration: 0.6, stagger: 0.06, ease: 'power3.out' }, '-=0.35')
    .from('.mobile-menu .btn', { autoAlpha: 0, y: 20, duration: 0.4 }, '-=0.3');

  const ready = Promise.all([
    Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1500))]),
    new Promise((res) => {
      if (document.readyState !== 'loading') setTimeout(res, 300);
      else document.addEventListener('DOMContentLoaded', () => setTimeout(res, 300), { once: true });
      setTimeout(res, 1500); // non aspettare troppo font e video
    }),
  ]);

  ready.then(init);

  function init() {
    /* ===== HERO: intro ===== */
    const titleSplit = SplitText.create('.hero-title', { type: 'words,chars', charsClass: 'char' });
    const heroToys = gsap.utils.toArray('.hero-toys .toy');

    const intro = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
    intro
      .from('.hero-video', { scale: 1.3, duration: 2.4 }, 0)
      .from('.header-pill', { y: -120, autoAlpha: 0, duration: 1.1 }, 0.35)
      .from('.hero-eyebrow', { y: 24, autoAlpha: 0, duration: 0.7 }, 0.4)
      .from(titleSplit.chars, {
        y: 90, rotation: () => gsap.utils.random(-25, 25), autoAlpha: 0,
        duration: 0.9, stagger: 0.022, ease: 'back.out(2)'
      }, 0.5)
      .from('.hero-lead', { y: 30, autoAlpha: 0, duration: 0.8 }, 1.1)
      .from('.hero-ctas .btn', { y: 30, autoAlpha: 0, duration: 0.7, stagger: 0.1 }, 1.25)
      .from(heroToys, { scale: 0, rotation: -40, duration: 1.2, stagger: 0.12, ease: 'elastic.out(1, 0.55)' }, 1.0)
      .from('.scroll-hint', { autoAlpha: 0, y: 20, duration: 0.8 }, 1.6);

    // Uscita del loader, poi intro
    gsap.timeline()
      .to('.loader-blocks', { scale: 0.6, autoAlpha: 0, duration: 0.35, ease: 'power2.in' })
      .to('.loader', { yPercent: -100, duration: 0.9, ease: 'power4.inOut' })
      .add(() => { intro.play(); lenis && lenis.start(); }, '-=0.5')
      .add(() => document.querySelector('.loader')?.remove());

    // Giocattoli che fluttuano + seguono il mouse
    heroToys.forEach((toy, i) => {
      gsap.to(toy, {
        y: gsap.utils.random(-22, -12), rotation: gsap.utils.random(-10, 10),
        duration: gsap.utils.random(2.2, 3.4), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.2
      });
    });
    if (window.matchMedia('(pointer: fine)').matches) {
      const movers = heroToys.map((toy) => ({
        depth: parseFloat(toy.dataset.depth) || 1,
        x: gsap.quickTo(toy, 'xPercent', { duration: 1, ease: 'power3.out' }),
        y: gsap.quickTo(toy, 'yPercent', { duration: 1, ease: 'power3.out' })
      }));
      document.querySelector('.hero').addEventListener('pointermove', (e) => {
        const rx = e.clientX / window.innerWidth - 0.5;
        const ry = e.clientY / window.innerHeight - 0.5;
        movers.forEach((m) => { m.x(rx * 40 * m.depth); m.y(ry * 40 * m.depth); });
      });
    }

    /* ===== HERO: scroll ===== */
    const heroST = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.hero-media', { scale: 1.12, yPercent: 14, ease: 'none', scrollTrigger: heroST });
    gsap.to('.hero-content', { yPercent: -28, autoAlpha: 0, ease: 'none', scrollTrigger: { ...heroST, end: '80% top' } });
    gsap.to('.hero-toys', { yPercent: -45, ease: 'none', scrollTrigger: heroST });
    gsap.to('.scroll-hint', { autoAlpha: 0, ease: 'none', scrollTrigger: { ...heroST, end: '15% top' } });

    const video = document.querySelector('.hero-video');
    ScrollTrigger.create({
      trigger: '.hero', start: 'top top', end: 'bottom top',
      onLeave: () => video.pause(),
      onEnterBack: () => video.play().catch(() => {})
    });

    /* ===== Floating header ===== */
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: (self) => {
        const y = self.scroll();
        header.classList.toggle('is-scrolled', y > 80);
        if (menuOpen) return;
        if (y > 500 && self.direction === 1) header.classList.add('is-hidden');
        else if (self.direction === -1) header.classList.remove('is-hidden');
      }
    });

    /* ===== Manifesto: parole che si accendono ===== */
    const manifesto = SplitText.create('.manifesto-text', { type: 'words' });
    gsap.fromTo(manifesto.words, { opacity: 0.12 }, {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: '.manifesto-text', start: 'top 80%', end: 'bottom 45%', scrub: true }
    });

    /* ===== Marquee guidato dalla velocità di scroll ===== */
    const marquee = gsap.to('.marquee-track', { xPercent: -50, duration: 24, ease: 'none', repeat: -1 });
    ScrollTrigger.create({
      trigger: '.marquee', start: 'top bottom', end: 'bottom top',
      onUpdate: (self) => {
        const v = self.getVelocity() / 250;
        const dir = self.direction;
        gsap.to(marquee, { timeScale: dir * Math.max(1, Math.min(6, Math.abs(v))), duration: 0.2, overwrite: true });
        gsap.to(marquee, { timeScale: dir, duration: 1.2, delay: 0.2, overwrite: false });
      }
    });

    /* ===== Titoli e testi ===== */
    function revealIn(scope) {
      scope.querySelectorAll('.reveal-title').forEach((title) => {
        const split = SplitText.create(title, { type: 'words', mask: 'words' });
        gsap.from(split.words, {
          yPercent: 110, duration: 0.9, stagger: 0.06, ease: 'power4.out',
          scrollTrigger: { trigger: title, start: 'top 85%' }
        });
      });
      const ups = scope.querySelectorAll('.reveal-up');
      if (ups.length) {
        gsap.set(ups, { y: 40, autoAlpha: 0 });
        ScrollTrigger.batch(ups, {
          start: 'top 88%',
          onEnter: (batch) => gsap.to(batch, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.12, ease: 'power3.out', overwrite: true })
        });
      }
    }

    /* ===== Chi siamo: parallax a strati ===== */
    const about = document.querySelector('.about');
    gsap.utils.toArray('.about .layer').forEach((el) => {
      const speed = parseFloat(el.dataset.speed) || 0.3;
      gsap.fromTo(el, { y: -speed * 260, rotation: -speed * 30 }, {
        y: speed * 260, rotation: speed * 30, ease: 'none',
        scrollTrigger: { trigger: about, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
    gsap.fromTo('.about-media', { clipPath: 'inset(18% 22% 18% 22% round 120px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 44px)', ease: 'none',
      scrollTrigger: { trigger: '.about-media', start: 'top 90%', end: 'top 30%', scrub: true }
    });
    gsap.fromTo('.about-media img', { scale: 1.35 }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: '.about-media', start: 'top bottom', end: 'bottom top', scrub: true }
    });
    gsap.from('.about-badge', {
      scale: 0, rotation: -20, duration: 0.9, ease: 'back.out(2)',
      scrollTrigger: { trigger: '.about-media', start: 'top 45%' }
    });
    revealIn(about);

    /* ===== Estratto conto ===== */
    const ledger = document.querySelector('.ledger');
    revealIn(ledger);
    const ledgerTl = gsap.timeline({ scrollTrigger: { trigger: '.ledger-card', start: 'top 75%' } });
    ledgerTl
      .from('.ledger-card', { y: 80, rotation: -6, autoAlpha: 0, duration: 1, ease: 'power3.out' })
      .from('.ledger-row dt', { x: -20, autoAlpha: 0, duration: 0.4, stagger: 0.12 }, '-=0.4')
      .fromTo('.ledger-row dd', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, stagger: 0.12, ease: 'power2.inOut' }, '<0.1')
      .from('.ledger-foot', { autoAlpha: 0, y: 10, duration: 0.4 })
      .from('.ledger-stamp', { scale: 2.6, autoAlpha: 0, rotation: -40, duration: 0.5, ease: 'back.out(2.5)' });

    /* ===== Storytelling: il viaggio di un giocattolo ===== */
    const story = document.querySelector('.story');
    const chapters = gsap.utils.toArray('.chapter');
    const imgs = gsap.utils.toArray('.story-img');
    const dots = gsap.utils.toArray('.story-progress span');
    const bearSvg = document.querySelector('.story-bear svg');
    const bgs = ['#FFE9D6', '#E2F1FD', '#DFF6EC', '#FFF1C9'];
    const n = chapters.length;
    const fullClip = 'inset(0% 0% 0% 0% round 44px)';

    gsap.set(chapters.slice(1), { autoAlpha: 0, y: 50 });
    gsap.set(imgs, { clipPath: 'inset(100% 0% 0% 0% round 44px)' });
    gsap.set(imgs[0], { clipPath: fullClip });

    let current = 0;
    const storyTl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: story, start: 'top top', end: () => '+=' + window.innerHeight * n,
        pin: true, scrub: 1, anticipatePin: 1, refreshPriority: 2, invalidateOnRefresh: true,
        onUpdate: (self) => {
          // l'orsetto "cammina" solo quando scorri
          gsap.set(bearSvg, { rotation: Math.sin(self.progress * 70) * 9, y: -Math.abs(Math.sin(self.progress * 70)) * 6 });
          const idx = gsap.utils.clamp(0, n - 1, Math.floor(self.progress * n + 0.05));
          if (idx !== current) {
            current = idx;
            dots.forEach((d, i) => d.classList.toggle('active', i === idx));
          }
        }
      }
    });

    storyTl
      .fromTo('#story-path', { drawSVG: '0%' }, { drawSVG: '100%', duration: n }, 0)
      .to('.story-bear', {
        duration: n,
        motionPath: { path: '#story-path', align: '#story-path', alignOrigin: [0.5, 0.9], start: 0.03, end: 0.97 }
      }, 0);

    for (let i = 1; i < n; i++) {
      const t = i - 0.35;
      storyTl
        .to(chapters[i - 1], { autoAlpha: 0, y: -50, duration: 0.3, ease: 'power2.in' }, t)
        .to(chapters[i], { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out' }, t + 0.3)
        .to(imgs[i], { clipPath: fullClip, duration: 0.6, ease: 'power2.inOut' }, t)
        .fromTo(imgs[i], { scale: 1.2 }, { scale: 1, duration: 0.8, ease: 'power2.out' }, t)
        .to(story, { backgroundColor: bgs[i % bgs.length], duration: 0.6 }, t);
    }

    /* ===== Numeri ===== */
    gsap.from('.stat', {
      y: 70, autoAlpha: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out',
      scrollTrigger: { trigger: '.stats-grid', start: 'top 85%' }
    });
    let fmt;
    try { fmt = new Intl.NumberFormat('it-IT', { useGrouping: 'always' }); } catch (e) { fmt = new Intl.NumberFormat('it-IT'); }
    gsap.utils.toArray('.stat-num').forEach((el) => {
      const target = el.dataset.since ? new Date().getFullYear() - parseInt(el.dataset.since, 10) : (parseFloat(el.dataset.count) || 0);
      const suffix = el.dataset.suffix || '';
      const obj = { v: 0 };
      gsap.to(obj, {
        v: target, duration: 2.2, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: () => { el.textContent = fmt.format(Math.round(obj.v)) + suffix; }
      });
    });
    gsap.utils.toArray('.stat svg').forEach((svg) => {
      gsap.from(svg, {
        rotation: -30, scale: 0.4, duration: 1, ease: 'elastic.out(1, 0.5)',
        scrollTrigger: { trigger: svg, start: 'top 90%' }
      });
    });

    /* ===== Luoghi ===== */
    const places = document.querySelector('.places');
    revealIn(places);
    gsap.from('.places-list li', {
      scale: 0, rotation: () => gsap.utils.random(-14, 14), autoAlpha: 0, duration: 0.7, ease: 'back.out(2.2)',
      stagger: { each: 0.05, from: 'random' },
      scrollTrigger: { trigger: '.places-list', start: 'top 85%' }
    });

    /* ===== La storia: scroll orizzontale (desktop) ===== */
    const mm = gsap.matchMedia();
    const projects = document.querySelector('.projects');
    const track = document.querySelector('.proj-track');
    mm.add('(min-width: 861px)', () => {
      projects.classList.add('is-hscroll');
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const tween = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: projects, start: 'top top', end: () => '+=' + dist(),
          pin: true, scrub: 1, invalidateOnRefresh: true, refreshPriority: 1
        }
      });
      gsap.to('.proj-progress span', {
        scaleX: 1, ease: 'none',
        scrollTrigger: { trigger: projects, start: 'top top', end: () => '+=' + dist(), scrub: true, refreshPriority: 1 }
      });
      gsap.utils.toArray('.proj-card').forEach((card, i) => {
        gsap.from(card, {
          rotation: i % 2 ? 6 : -6, y: 80, ease: 'none',
          scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'left 60%', scrub: true }
        });
      });
      return () => { projects.classList.remove('is-hscroll'); gsap.set(track, { clearProps: 'x' }); };
    });
    mm.add('(max-width: 860px)', () => {
      // Su mobile si anima la track intera: spostare le card dentro il
      // contenitore scrollabile creava overflow verticale (card trascinabili in su/giù).
      const tl = gsap.timeline({ scrollTrigger: { trigger: track, start: 'top 85%' } });
      tl.from(track, { y: 60, duration: 0.8, ease: 'power3.out' })
        .from('.proj-card', { autoAlpha: 0, duration: 0.6, stagger: 0.08, ease: 'power2.out' }, 0);
    });
    gsap.from('.projects-head > *', {
      y: 40, autoAlpha: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out',
      scrollTrigger: { trigger: projects, start: 'top 75%' }
    });

    /* ===== Come aiutare ===== */
    const help = document.querySelector('.help');
    revealIn(help);
    gsap.from('.help-card', {
      y: 110, rotation: (i) => (i - 1) * 7, autoAlpha: 0, duration: 1, stagger: 0.14, ease: 'back.out(1.4)',
      scrollTrigger: { trigger: '.help-grid', start: 'top 82%' }
    });
    if (window.matchMedia('(pointer: fine)').matches) {
      gsap.utils.toArray('.help-card').forEach((card) => {
        const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3.out' });
        const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3.out' });
        card.addEventListener('pointermove', (e) => {
          const r = card.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 14);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 14);
        });
        card.addEventListener('pointerleave', () => { rx(0); ry(0); });
      });
    }

    /* ===== Galleria: parallax interno ===== */
    const gallery = document.querySelector('.gallery');
    revealIn(gallery);
    gsap.utils.toArray('.g-item').forEach((item, i) => {
      const img = item.querySelector('img');
      gsap.fromTo(img, { yPercent: -8 }, {
        yPercent: 8, ease: 'none',
        scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', scrub: true }
      });
      gsap.from(item, {
        clipPath: 'inset(100% 0% 0% 0% round 28px)', duration: 1.1, ease: 'power3.inOut', delay: (i % 3) * 0.08,
        scrollTrigger: { trigger: item, start: 'top 88%' }
      });
    });

    /* ===== Contatti ===== */
    const contact = document.querySelector('.contact');
    revealIn(contact);
    gsap.fromTo('.contact-toy', { y: 60, rotation: -10 }, {
      y: -40, rotation: 24, ease: 'none',
      scrollTrigger: { trigger: contact, start: 'top bottom', end: 'bottom top', scrub: true }
    });

    /* ===== Footer: scritta finale ===== */
    const big = SplitText.create('.footer-big', { type: 'words,chars', charsClass: 'char', wordsClass: 'word' });
    gsap.from(big.chars, {
      yPercent: 120, rotation: (i) => (i % 2 ? 14 : -14), autoAlpha: 0, stagger: 0.04, ease: 'back.out(1.6)',
      scrollTrigger: { trigger: '.site-footer', start: 'top 85%', end: 'bottom bottom', scrub: 1 }
    });

    /* ===== Voce di menu attiva ===== */
    const navLinks = gsap.utils.toArray('.main-nav a');
    ['chi-siamo', 'viaggio', 'storia', 'aiutaci', 'contatti'].forEach((id) => {
      const sec = document.getElementById(id);
      if (!sec) return;
      ScrollTrigger.create({
        trigger: sec, start: 'top 50%', end: 'bottom 50%',
        onToggle: (self) => {
          const link = navLinks.find((a) => a.getAttribute('href') === '#' + id);
          if (link) link.classList.toggle('is-active', self.isActive);
        }
      });
    });

    ScrollTrigger.sort();
    ScrollTrigger.refresh();

    // ricalcola le posizioni quando arrivano font o immagini che cambiano l'altezza della pagina
    const refresh = gsap.delayedCall(0.2, () => ScrollTrigger.refresh()).pause();
    const queueRefresh = () => refresh.restart(true);
    if (document.fonts) {
      document.fonts.addEventListener('loadingdone', queueRefresh);
      document.fonts.load('600 1em Caveat').then(queueRefresh).catch(() => {});
    }
    window.addEventListener('load', queueRefresh, { once: true });
  }
})();
