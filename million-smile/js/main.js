(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const isMobile = () => window.matchMedia('(max-width:760px)').matches;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce) {
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const scrollTo = (target) => {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: el.id === 'top' ? 0 : -70, duration: 1.6 });
    else el.scrollIntoView({ behavior: 'smooth' });
  };

  /* ---------- text splitting (keeps <em>) ---------- */
  function splitWords(el, cls) {
    const out = [];
    const walk = (node, parent) => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { parent.appendChild(document.createTextNode(' ')); return; }
            const outer = document.createElement('span'); outer.className = cls;
            const inner = document.createElement('span'); inner.textContent = part;
            outer.appendChild(inner); parent.appendChild(outer); out.push(inner);
          });
        } else if (n.nodeType === 1) {
          const clone = n.cloneNode(false); parent.appendChild(clone); walk(n, clone);
        }
      });
    };
    const frag = document.createElement('div'); walk(el, frag);
    el.innerHTML = ''; [...frag.childNodes].forEach(c => el.appendChild(c));
    return out;
  }
  const style = document.createElement('style');
  style.textContent = '.wm{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em;margin-bottom:-.08em}.wm>span{display:inline-block;will-change:transform}.w{display:inline}';
  document.head.appendChild(style);

  $$('.split-lines').forEach(el => {
    const words = splitWords(el, 'wm');
    gsap.set(words, { yPercent: 110 });
    ScrollTrigger.create({ trigger: el, start: 'top 86%', once: true,
      onEnter: () => gsap.to(words, { yPercent: 0, duration: 1.25, ease: 'expo.out', stagger: 0.045 }) });
  });

  $$('.scrub-words').forEach(el => {
    const words = splitWords(el, 'w');
    words.forEach(w => w.parentElement.classList.add('w'));
    gsap.fromTo(words, { opacity: .16 }, { opacity: 1, stagger: .05, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  });

  ScrollTrigger.batch('.reveal-up:not(.hero .reveal-up)', {
    start: 'top 90%', once: true,
    onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: .08 })
  });

  /* ---------- intro ---------- */
  const heroLines = $$('.hero__title .line > span');
  gsap.set(heroLines, { yPercent: 105 });
  gsap.set('.hero__frame', { clipPath: 'inset(100% 0 0 0 round 22px)' });
  gsap.set(['.seal', '.hero__card'], { opacity: 0, y: 30 });
  gsap.set('.curtain__word span', { yPercent: 110 });
  const intro = gsap.timeline({ defaults: { ease: 'expo.inOut' } });
  intro
    .to('.curtain__mark .draw', { strokeDashoffset: 0, duration: 1.3, stagger: .12, ease: 'power2.inOut' })
    .to('.curtain__word span', { yPercent: 0, duration: .9, ease: 'expo.out' }, '-=.7')
    .to('.curtain', { clipPath: 'inset(0 0 100% 0)', duration: 1.1 }, '+=.15')
    .add(() => { document.body.classList.remove('is-loading'); lenis && lenis.start(); }, '-=.5')
    .to(heroLines, { yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: .1 }, '-=.55')
    .to('.hero__frame', { clipPath: 'inset(0% 0 0 0 round 22px)', duration: 1.5, ease: 'expo.inOut' }, '<-.1')
    .to('.hero .reveal-up', { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: .08 }, '<.35')
    .to(['.seal', '.hero__card'], { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: .12 }, '<.3')
    .set('.curtain', { display: 'none' });

  /* hero parallax */
  gsap.to('.hero__img', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__card', { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- header ---------- */
  const hdr = $('.hdr'); let lastY = 0;
  const onScroll = (y) => {
    hdr.classList.toggle('is-solid', y > 40);
    if (!document.body.classList.contains('menu-open')) hdr.classList.toggle('is-hidden', y > lastY && y > 400);
    lastY = y;
    $('.wa').classList.toggle('is-on', y > window.innerHeight * .55);
  };
  if (lenis) lenis.on('scroll', e => onScroll(e.scroll)); else window.addEventListener('scroll', () => onScroll(scrollY), { passive: true });

  /* menu */
  const burger = $('.burger');
  const toggleMenu = (force) => {
    const open = force ?? !document.body.classList.contains('menu-open');
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open); $('.menu').setAttribute('aria-hidden', !open);
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  burger.addEventListener('click', () => toggleMenu());

  /* anchors */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    e.preventDefault();
    if (document.body.classList.contains('menu-open')) { toggleMenu(false); setTimeout(() => scrollTo(id), 350); }
    else scrollTo(id);
  }));

  /* ---------- services hover image ---------- */
  const float = $('.svc-float'), floatImg = float.querySelector('img');
  if (finePointer) {
    const fx = gsap.quickTo(float, 'x', { duration: .6, ease: 'power3' });
    const fy = gsap.quickTo(float, 'y', { duration: .6, ease: 'power3' });
    $$('.svc__row').forEach(row => {
      row.addEventListener('mouseenter', () => { floatImg.src = row.dataset.img; float.classList.add('is-on'); });
      row.addEventListener('mouseleave', () => float.classList.remove('is-on'));
      row.addEventListener('mousemove', e => { fx(e.clientX + 30); fy(e.clientY - 150); });
    });
  }
  gsap.utils.toArray('.svc__row').forEach(r => gsap.from(r, { opacity: 0, y: 30, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 92%', once: true } }));

  /* ---------- doctors ---------- */
  const docs = window.MS_DOCS || [];
  const stack = $('.doc__stack'), list = $('.doc__list');
  docs.forEach((d, i) => {
    const s = document.createElement('div'); s.className = 'doc__slide' + (i === 0 ? ' is-active' : '');
    if (d.img) s.innerHTML = `<img src="${d.img}" alt="${d.surname} ${d.given}" loading="${i ? 'lazy' : 'eager'}">`;
    else {
      const ini = d.surname[0] + d.given[0];
      s.innerHTML = `<div class="doc__mono"><b>${ini}</b><span>${d.role}</span></div>`;
    }
    stack.appendChild(s);
    const li = document.createElement('li');
    li.innerHTML = `<button role="tab" aria-selected="${i === 0}"><small>${String(i + 1).padStart(2, '0')}</small><strong>${d.surname}<br>${d.given.split(' ')[0]}</strong></button>`;
    li.querySelector('button').addEventListener('click', () => go(i));
    list.appendChild(li);
  });
  let cur = 0, busy = false;
  const total = docs.length;
  $('.doc__count span').textContent = String(total).padStart(2, '0');
  const textEls = ['.doc__surname', '.doc__given', '.doc__role', '.doc__exp'];
  function render(i) {
    const d = docs[i];
    $('.doc__surname').textContent = d.surname;
    $('.doc__given').textContent = d.given;
    $('.doc__role').textContent = d.role;
    const exp = $('.doc__exp');
    exp.style.visibility = d.exp ? 'visible' : 'hidden';
    exp.querySelector('span').textContent = d.expLabel || 'Стаж работы';
    exp.querySelector('b').textContent = d.exp || '—';
    $('.doc__count b').textContent = String(i + 1).padStart(2, '0');
    $('.doc__count s').style.width = ((i + 1) / total * 100) + '%';
    $$('.doc__list button').forEach((b, k) => b.setAttribute('aria-selected', k === i));
  }
  function go(i) {
    i = (i + total) % total; if (i === cur || busy) return; busy = true;
    const slides = $$('.doc__slide'), next = slides[i], prev = slides[cur];
    const dir = i > cur ? 1 : -1;
    gsap.to(textEls, { y: -18 * dir, opacity: 0, duration: .35, ease: 'power2.in', stagger: .03, onComplete: () => {
      render(i);
      gsap.fromTo(textEls, { y: 22 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'expo.out', stagger: .05 });
    } });
    next.style.zIndex = 2; prev.style.zIndex = 1;
    gsap.fromTo(next, { clipPath: dir > 0 ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)' }, { clipPath: 'inset(0% 0 0% 0)', duration: 1.1, ease: 'expo.inOut' });
    const img = next.querySelector('img'); if (img) gsap.fromTo(img, { scale: 1.25 }, { scale: 1.08, duration: 1.6, ease: 'expo.out' });
    gsap.to(prev.querySelector('img') || prev, { scale: 1.02, duration: 1.1, ease: 'expo.inOut', onComplete: () => {
      prev.classList.remove('is-active'); next.classList.add('is-active'); gsap.set(prev, { clipPath: 'inset(100% 0 0 0)' }); busy = false; } });
    cur = i;
  }
  $$('.doc__btn').forEach(b => b.addEventListener('click', () => go(cur + Number(b.dataset.dir))));
  if (docs.length) render(0);

  /* ---------- gallery ---------- */
  const track = $('.gallery__track');
  const mm = gsap.matchMedia();
  mm.add('(min-width:761px)', () => {
    const dist = () => track.scrollWidth - window.innerWidth;
    const tw = gsap.to(track, { x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.gallery__pin', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
    $$('.gi img').forEach(img => gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none',
      scrollTrigger: { trigger: img.parentElement, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } }));
    gsap.to('.gallery__head', { opacity: .15, ease: 'none', scrollTrigger: { trigger: '.gallery__pin', start: 'top top', end: () => '+=' + window.innerWidth * .5, scrub: true } });
  });
  mm.add('(max-width:760px)', () => {
    $$('.gi').forEach(g => gsap.from(g, { opacity: 0, y: 40, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: g, start: 'top 94%', once: true } }));
  });

  /* lightbox */
  const lb = $('.lb'), lbImg = $('.lb__img'), gis = $$('.gi img'); let li = 0;
  const showLb = i => { li = (i + gis.length) % gis.length; lbImg.src = gis[li].src; lbImg.alt = gis[li].alt; $('.lb__count').textContent = `${String(li + 1).padStart(2, '0')} / ${gis.length}`; };
  gis.forEach((im, i) => { im.parentElement.dataset.cursor = 'Открыть'; im.parentElement.addEventListener('click', () => { showLb(i); lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); lenis && lenis.stop(); }); });
  const closeLb = () => { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); lenis && lenis.start(); };
  $('.lb__close').addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  $('.lb__prev').addEventListener('click', () => showLb(li - 1));
  $('.lb__next').addEventListener('click', () => showLb(li + 1));
  document.addEventListener('keydown', e => { if (!lb.classList.contains('is-open')) return; if (e.key === 'Escape') closeLb(); if (e.key === 'ArrowLeft') showLb(li - 1); if (e.key === 'ArrowRight') showLb(li + 1); });

  /* ---------- reviews ---------- */
  const grid = $('.rv-grid');
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  (window.MS_REVIEWS || []).forEach(r => {
    const el = document.createElement('article'); el.className = 'rv';
    el.innerHTML = `<div class="rv__stars" aria-label="5 из 5">★★★★★</div><p class="rv__text">${esc(r.text)}</p>
      <div class="rv__foot"><div><div class="rv__name">${esc(r.name)}</div>${r.tr ? `<span class="rv__tr">${r.tr}</span>` : ''}</div><span class="rv__src">2ГИС</span></div>`;
    grid.appendChild(el);
  });
  ScrollTrigger.batch('.rv', { start: 'top 92%', once: true, onEnter: b => gsap.fromTo(b, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: .08 }) });
  gsap.from('.score__num', { yPercent: 40, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.reviews', start: 'top 75%', once: true } });

  /* contacts photo parallax */
  gsap.fromTo('.contacts__photo', { y: 50 }, { y: -30, ease: 'none', scrollTrigger: { trigger: '.contacts', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- map (exact 2GIS coordinates) ---------- */
  const LAT = 53.243783, LON = 63.688655;
  try {
    const map = L.map('map', { center: [LAT, LON], zoom: 16, scrollWheelZoom: false, zoomControl: true, attributionControl: true });
    L.tileLayer('https://tile{s}.maps.2gis.com/tiles?x={x}&y={y}&z={z}&v=1', { subdomains: '0123', maxZoom: 18, attribution: '© <a href="https://2gis.kz" target="_blank" rel="noopener">2ГИС</a>' }).addTo(map);
    const icon = L.divIcon({ className: '', html: '<div class="pin"><img src="img/favicon.svg" alt=""></div>', iconSize: [56, 56], iconAnchor: [28, 63] });
    L.marker([LAT, LON], { icon, title: 'Million Smile, Каирбекова 358а' }).addTo(map)
      .on('click', () => window.open('https://2gis.kz/kostanay/firm/70000001115144166', '_blank', 'noopener'));
    map.panBy([0, 0]);
    window.addEventListener('load', () => map.invalidateSize());
  } catch (e) { /* map optional */ }

  /* ---------- cursor ---------- */
  if (finePointer && !reduce) {
    document.documentElement.classList.add('has-cursor');
    const c = $('.cursor'), ring = $('.cursor__ring'), dot = $('.cursor__dot'), label = $('.cursor__label');
    const rx = gsap.quickTo(ring, 'x', { duration: .55, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: .55, ease: 'power3' });
    const dx = gsap.quickTo(dot, 'x', { duration: .12 }), dy = gsap.quickTo(dot, 'y', { duration: .12 });
    window.addEventListener('mousemove', e => { rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY); }, { passive: true });
    document.addEventListener('mouseover', e => {
      const t = e.target.closest('[data-cursor], a, button, .svc__row');
      c.classList.remove('is-link', 'is-label');
      if (!t) return;
      if (t.dataset.cursor) { label.textContent = t.dataset.cursor; c.classList.add('is-label'); }
      else c.classList.add('is-link');
    });
    document.addEventListener('mouseleave', () => gsap.to(c, { opacity: 0, duration: .3 }));
    document.addEventListener('mouseenter', () => gsap.to(c, { opacity: 1, duration: .3 }));
  }

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
