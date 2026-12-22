(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width:820px)');
  const WA = 'https://wa.me/77077370433?text=';

  /* WhatsApp links */
  $$('[data-wa]').forEach(a => a.href = WA + encodeURIComponent('Здравствуйте! Хочу записаться на бесплатную консультацию.'));
  const form = $('.book__f'), msg = $('.book__msg'), send = $('#send');
  const compose = () => {
    const d = new FormData(form), n = (d.get('n') || '').trim();
    const t = `Здравствуйте!${n ? ` Меня зовут ${n}.` : ''} Хочу записаться: ${d.get('s')}. Удобно ${d.get('t')}.`;
    msg.textContent = '«' + t + '»';
    send.href = WA + encodeURIComponent(t);
  };
  form.addEventListener('input', compose);
  form.addEventListener('submit', e => { e.preventDefault(); send.click(); });
  compose();

  /* smooth scroll */
  let lenis;
  if (!calm && window.Lenis && matchMedia('(pointer:fine)').matches) {
    lenis = new Lenis({ lerp: .12 });
    lenis.on('scroll', () => window.ScrollTrigger && ScrollTrigger.update());
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* header */
  const top = $('.top'), menu = $('.top__menu'), dock = $('.dock');
  let last = 0;
  const onScroll = () => {
    const y = scrollY;
    top.classList.toggle('is-solid', y > 60);
    if (!top.classList.contains('is-open')) top.classList.toggle('is-up', y > last && y > innerHeight * .7);
    const b = $('.book').getBoundingClientRect();
    dock.classList.toggle('is-in', y > innerHeight * .8 && !(b.top < innerHeight && b.bottom > 0));
    last = y;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const setMenu = o => {
    top.classList.toggle('is-open', o); menu.setAttribute('aria-expanded', o);
    document.documentElement.style.overflow = o ? 'hidden' : '';
    lenis && (o ? lenis.stop() : lenis.start());
  };
  menu.addEventListener('click', () => setMenu(!top.classList.contains('is-open')));
  addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault(); setMenu(false);
    const y = t.id === 'main' ? 0 : t.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(t).paddingTop) > 90 ? 0 : 90);
    lenis ? lenis.scrollTo(y, { duration: 1.1 }) : scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });
  }));
  const links = new Map($$('.top__nav>a').map(a => [a.hash.slice(1), a]));
  const spy = new IntersectionObserver(es => es.forEach(e => links.get(e.target.id)?.classList.toggle('is-here', e.isIntersecting)), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((_, id) => { const s = document.getElementById(id); s && spy.observe(s); });

  /* services */
  const row = $('.srv__row'), pns = $$('.pn');
  pns.forEach(p => $('.pn__txt', p).dataset.t = $('h3 span', p).textContent);
  const open = p => {
    const was = p.classList.contains('is-on');
    pns.forEach(q => { const on = q === p && !(phone.matches && was); q.classList.toggle('is-on', on); $('button', q).setAttribute('aria-expanded', on); });
    setTimeout(() => window.ScrollTrigger && ScrollTrigger.refresh(), 850);
  };
  pns.forEach(p => $('button', p).addEventListener('click', () => { if (phone.matches || !p.classList.contains('is-on')) open(p); }));
  const fit = () => {
    if (phone.matches) return row.style.removeProperty('--pw');
    if (!pns.some(p => p.classList.contains('is-on'))) open(pns[0]);
    const cs = getComputedStyle(row), w = row.clientWidth - 2 * parseFloat(cs.paddingLeft) - 32;
    const g = innerWidth <= 1100 ? 8.6 : 7.4;
    row.style.setProperty('--pw', w * g / (g + 4) + 'px');
  };
  addEventListener('resize', fit); fit();

  /* before / after */
  const W = window.WORKS || [
    ['Скол переднего зуба', 'w2'], ['Восстановление ряда', 'w1'], ['Чистка', 'w3'], ['Лечение кариеса', 'w4']
  ];
  const cmp = $('.cmp'), A = $('.cmp__a'), B = $('.cmp__b'), R = $('input', cmp), tabs = $('.works__tabs');
  const pos = v => cmp.style.setProperty('--p', v + '%');
  R.addEventListener('input', () => { sweep && sweep.kill(); pos(R.value); });
  let sweep;
  const demo = () => {
    if (calm || !window.gsap) { R.value = 50; return pos(50); }
    const o = { v: 88 }; sweep && sweep.kill();
    sweep = gsap.to(o, { v: 50, duration: 1.3, ease: 'power3.inOut', onUpdate: () => { pos(o.v); R.value = o.v; } });
  };
  const pick = i => {
    const [n, f] = W[i];
    A.src = `img/${f}-do.jpg`; B.src = `img/${f}-posle.jpg`;
    A.alt = n + ', до'; B.alt = n + ', после';
    $$('button', tabs).forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
  };
  W.forEach(([n], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.role = 'tab'; b.textContent = n;
    b.onclick = () => { pick(i); demo(); };
    b.onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const k = (i + d + W.length) % W.length; tabs.children[k].click(); tabs.children[k].focus(); } };
    tabs.append(b);
  });
  pick(0);

  /* map, loaded only when near */
  new IntersectionObserver((e, o) => {
    if (!e[0].isIntersecting) return; o.disconnect();
    const s = document.createElement('script'); s.src = 'js/leaflet.js';
    s.onload = () => {
      const p = [50.388966, 80.228257];
      const m = L.map('map', { scrollWheelZoom: false, dragging: matchMedia('(pointer:fine)').matches }).setView(p, 16);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m);
      L.marker(p, { alt: 'Asyldent', icon: L.divIcon({ className: 'pin', iconSize: [64, 64], iconAnchor: [32, 60], html: '<svg viewBox="0 0 64 64"><path d="M6 4h52v30c0 14-14 18-26 28C20 52 6 48 6 34z" fill="#fff"/></svg><img src="img/mark.svg" alt="" style="position:absolute;left:16px;top:9px;width:32px">' }) }).addTo(m);
    };
    document.body.append(s);
  }, { rootMargin: '600px' }).observe($('#map'));

  /* motion */
  if (calm || !window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.hero .ln i', { yPercent: 108, duration: 1.15, ease: 'power4.out', stagger: .09, delay: .1 });
  gsap.from('.hero__pic img', { scale: 1.07, transformOrigin: '20% 70%', duration: 2, ease: 'power3.out' });
  gsap.to('.hero__pic', { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  /* photos open like a smile */
  $$('.wipe').forEach(f => {
    const o = { h: 0 };
    gsap.set(f, { clipPath: 'ellipse(90% 0% at 50% 0%)' });
    gsap.to(o, { h: 150, duration: 1.5, ease: 'power3.inOut', onUpdate: () => f.style.clipPath = `ellipse(${90 + o.h / 3}% ${o.h}% at 50% 0%)`, onComplete: () => f.style.clipPath = '',
      scrollTrigger: { trigger: f, start: 'top 82%', once: true } });
    gsap.fromTo($('img', f), { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.fromTo('.docs__team img', { scale: 1.1 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.docs__team', start: 'top bottom', end: 'bottom 60%', scrub: true } });
  gsap.fromTo('.rev__arc', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', scrollTrigger: { trigger: '.rev__score', start: 'top 70%', once: true } });
  gsap.from('.care__txt li', { scaleX: 0, transformOrigin: '0 0', duration: .9, ease: 'power3.out', stagger: .18, clearProps: 'all', scrollTrigger: { trigger: '.care__txt ol', start: 'top 85%', once: true } });
  ScrollTrigger.create({ trigger: '.cmp', start: 'top 60%', once: true, onEnter: demo });
  addEventListener('load', () => ScrollTrigger.refresh());
})();
