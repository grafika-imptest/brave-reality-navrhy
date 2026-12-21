/* BRAVE Reality · web verze 3 · pohybový systém
   - Braver: krátké klipy s průhledností (webm VP9), Safari dostane animované webp
   - hero: vrstvy s myším parallaxem a scrollem
   - průvodce: připnuté okno se skutečnými obrazovkami aplikace, kamera a kurzor řízené scrollem
   Vše, co se mění podle scrollu, je čistá funkce polohy: funguje i pozpátku. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(pointer: fine)').matches;
  const UA = navigator.userAgent;
  const SAFARI = /^((?!chrome|chromium|crios|fxios|android|edg).)*safari/i.test(UA);
  const ALPHA = !SAFARI && !!document.createElement('video').canPlayType('video/webm; codecs="vp9"');
  const ANIM = 'maskot/anim/';
  const hasG = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  if (hasG) gsap.registerPlugin(ScrollTrigger);

  /* ---------- drobnosti bez knihoven ---------- */
  const hdr = $('#hdr');
  const burger = $('.burger'), mnav = $('#mnav');
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', open); mnav.classList.toggle('is-open', open);
    hdr.classList.add('is-solid');
  });
  mnav.addEventListener('click', e => { if (e.target.closest('a')) { burger.setAttribute('aria-expanded', 'false'); mnav.classList.remove('is-open'); } });

  // karta návrhu v heru
  const prop = $('#prop');
  prop.addEventListener('click', e => {
    const b = e.target.closest('[data-p]'); if (!b) return;
    const st = b.dataset.p; prop.dataset.stav = st;
    const res = $('[data-res]', prop);
    if (st === 'prijato') res.textContent = b.textContent.trim() === 'Upravit' ? 'Otevřeno k úpravě. Nic se neodeslalo.' : 'Text je v konceptu e-mailu. Odeslání je na vás.';
    if (st === 'zamitnuto') res.textContent = 'Zamítnuto. Braver to příště nenavrhne.';
    const dog = $('[data-hero-dog]');
    if (st === 'prijato' && dog && dog._clip) dog._clip('radost', 'klid');
    if (st === 'ceka') $('[data-p="prijato"]', prop).focus(); else $('[data-p="ceka"]', prop).focus();
  });

  // formulář: validace a stavy (#chyba ukáže chybu odeslání)
  const form = $('#form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    [['jmeno', v => v.trim().length > 1], ['email', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)]].forEach(([id, fn]) => {
      const i = $('#' + id), good = fn(i.value); i.closest('.fld').classList.toggle('is-err', !good); i.setAttribute('aria-invalid', !good);
      if (!good && ok) { i.focus(); ok = false; }
    });
    if (!ok) return;
    form.dataset.stav = 'odesilam';
    setTimeout(() => { form.dataset.stav = location.hash === '#chyba' ? 'chyba' : 'ok'; }, 900);
  });

  /* ---------- Braver: klipy ---------- */
  // data-clip="pozdrav>klid": první klip jednou, poslední ve smyčce
  function initDog(el) {
    const names = el.dataset.clip.split('>');
    const img = $('img', el);
    if (RM) { img.src = ANIM + names[names.length - 1] + '.webp'; return; }
    if (!ALPHA) { // Safari: animované webp s průhledností
      const load = () => { img.src = ANIM + names[names.length - 1] + '.anim.webp'; };
      onVisible(el, load, true);
      el._clip = (a) => { img.src = ANIM + a + '.anim.webp'; };
      return;
    }
    const pool = {};
    const vid = n => {
      if (pool[n]) return pool[n];
      const v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
      v.setAttribute('aria-hidden', 'true'); v.src = ANIM + n + '.webm';
      el.appendChild(v); pool[n] = v; return v;
    };
    let seq = names, idx = 0, active = null, visible = false;
    function show(n, loop) {
      const v = vid(n); v.loop = loop; v.currentTime = 0;
      const go = () => {
        Object.values(pool).forEach(o => { if (o !== v) { o.classList.remove('on'); o.pause(); } });
        v.classList.add('on'); el.classList.add('is-live'); active = v;
      };
      v.addEventListener('playing', go, { once: true });
      if (visible) v.play().catch(() => {});
      active = v;
    }
    function next() { idx++; if (idx < seq.length) show(seq[idx], idx === seq.length - 1); }
    el._clip = (...s) => { seq = s; idx = 0; show(seq[0], seq.length === 1); };
    el.addEventListener('ended', e => { if (e.target === active) next(); }, true);
    let started = false;
    onVisible(el, on => {
      visible = on;
      if (on && !started) { started = true; show(seq[0], seq.length === 1); return; }
      if (active) on ? active.play().catch(() => {}) : active.pause();
    });
  }
  function onVisible(el, cb, once) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (once) { if (en.isIntersecting) { cb(true); io.disconnect(); } } else cb(en.isIntersecting);
    }), { rootMargin: '200px' });
    io.observe(el);
  }
  $$('.bv[data-clip]').forEach(initDog);

  if (!hasG) { $$('[data-rv]').forEach(e => { e.style.opacity = 1; e.style.transform = 'none'; }); return; }

  /* ---------- hlavička ---------- */
  ScrollTrigger.create({ trigger: '.hero', start: 'bottom 72px', onEnter: () => hdr.classList.add('is-solid'), onLeaveBack: () => { if (!mnav.classList.contains('is-open')) hdr.classList.remove('is-solid'); } });
  // tmavé sekce pod hlavičkou: vrátit světlou hlavičku nad tmavým pásem by blikalo, necháme plnou

  /* ---------- titulky po slovech ---------- */
  $$('[data-split]').forEach(h => {
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = words.map(w => `<span class="wd" aria-hidden="true"><span>${w}</span></span>`).join(' ');
  });

  if (RM) { // bez pohybu: všechno hned vidět, průvodce jako stránka se snímky
    $('#pruvodce').classList.add('is-static');
    return;
  }

  /* ---------- hero ---------- */
  const scene = $('#scene');
  const layers = $$('.layer', scene);
  const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
  intro.from('.hero .ln > span', { yPercent: 110, duration: 1.1, stagger: .12 })
       .from('[data-hero-in]', { y: 24, opacity: 0, duration: .9, stagger: .1 }, '-=.7')
       .from('.plan', { opacity: 0, scale: 1.06, duration: 1.6, ease: 'power2.out' }, 0.1)
       .from('[data-fc]', { y: 48, opacity: 0, duration: 1, stagger: .14 }, .35)
       .from('[data-hero-dog]', { y: 40, opacity: 0, duration: 1 }, .5)
       .from('#prop', { y: 64, opacity: 0, rotate: 2, duration: 1.1 }, .75);

  // jemné vznášení karet, každá jinak rychle
  $$('[data-fc]').forEach((c, i) => gsap.to(c, { y: '+=10', duration: 2.6 + i * .5, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.5 + i * .3 }));

  // myš: každá vrstva se posune podle své hloubky
  const mm = gsap.matchMedia();
  mm.add('(pointer: fine) and (min-width: 900px)', () => {
    const qs = layers.map(l => ({ d: +l.dataset.depth, x: gsap.quickTo(l, 'x', { duration: .9, ease: 'power3' }), y: gsap.quickTo(l, 'y', { duration: .9, ease: 'power3' }) }));
    const rx = gsap.quickTo(scene, 'rotationY', { duration: 1.2, ease: 'power3' }), ry = gsap.quickTo(scene, 'rotationX', { duration: 1.2, ease: 'power3' });
    const move = e => {
      const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
      qs.forEach(q => { q.x(nx * 48 * q.d); q.y(ny * 32 * q.d); });
      rx(nx * 4); ry(-ny * 3);
    };
    addEventListener('pointermove', move);
    return () => removeEventListener('pointermove', move);
  });
  // scroll z hera: vrstvy odjíždějí různou rychlostí
  layers.forEach(l => gsap.to(l, { yPercent: -18 * +l.dataset.depth, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } }));
  gsap.to('.hero__txt', { y: -80, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'center top', end: 'bottom top', scrub: true } });

  /* ---------- obecná odhalení ---------- */
  $$('[data-split]').forEach(h => gsap.from($$('.wd > span', h), { yPercent: 110, duration: 1, ease: 'power3.out', stagger: .05, scrollTrigger: { trigger: h, start: 'top 85%', once: true } }));
  ScrollTrigger.batch('[data-rv]', { start: 'top 88%', once: true, onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .08, overwrite: true }) });

  // Braver jde po časové ose dne
  mm.add('(min-width: 640px)', () => {
    const walker = $('[data-walker]'), walk = $('#walk');
    gsap.fromTo(walker, { x: 0 }, { x: () => walk.clientWidth - walker.clientWidth, ease: 'none', scrollTrigger: { trigger: walk, start: 'top 95%', end: 'bottom 35%', scrub: .6, invalidateOnRefresh: true } });
  });

  // čára dne se kreslí scrollem
  mm.add({ wide: '(min-width: 641px)', narrow: '(max-width: 640px)' }, ctx => {
    const p = ctx.conditions.wide ? { scaleX: 1 } : { scaleY: 1 };
    gsap.to('.day__line i', { ...p, ease: 'none', scrollTrigger: { trigger: '#dayRail', start: 'top 80%', end: 'bottom 60%', scrub: true } });
  });

  /* ---------- průvodce aplikací ---------- */
  const wt = $('#pruvodce');
  mm.add('(min-width: 1024px) and (min-height: 620px)', () => { wt.classList.remove('is-static'); return buildWalkthrough(); });
  mm.add('(max-width: 1023.98px), (max-height: 619.98px)', () => { wt.classList.add('is-static'); });

  function buildWalkthrough() {
    const view = $('#wtView'), scrs = $$('.scr', view), cams = scrs.map(s => $('.scr__cam', s)), frames = scrs.map(s => $('iframe', s));
    const curEl = $('#cur'), note = $('#wtNote'), url = $('#wtUrl');
    const steps = $$('.step', wt), bars = steps.map(s => $('.step__bar i', s));
    const dogs = { ukazuje: $('[data-wt-dog="ukazuje"]'), premysli: $('[data-wt-dog="premysli"]') };
    const URLS = ['prehled', 'poptavky', 'zakazky', 'agent'];
    const IW = 1440, IH = 1100, LEN = 40;
    const cams3 = scrs.map(() => ({ x: 720, y: 450, z: 1 })), cur = { x: 1240, y: 860, o: 0 };
    let curScr = 0;
    let VW = 0, VH = 0, S = 1;
    const measure = () => { VW = view.clientWidth; VH = view.clientHeight; S = VW / IW; };
    const tfOf = c => {
      const s = S * Math.min(c.z, 1.4);
      return { s, tx: Math.min(0, Math.max(VW - IW * s, VW / 2 - c.x * s)), ty: Math.min(0, Math.max(VH - IH * s, VH / 2 - c.y * s)) };
    };
    function render() {
      cams.forEach((el, i) => { const { s, tx, ty } = tfOf(cams3[i]); el.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${s})`; });
      const { s, tx, ty } = tfOf(cams3[curScr]);
      curEl.style.transform = `translate3d(${cur.x * s + tx}px,${cur.y * s + ty}px,0)`;
      curEl.style.opacity = cur.o;
    }
    measure(); render();
    const onResize = () => { measure(); render(); };
    addEventListener('resize', onResize);

    // načíst obrazovky až když jsou blízko
    let loaded = 0, built = false;
    const IFRAME_CSS = `.demo,.ask,.toast,[data-guide]{display:none!important}
      html,body{overflow:hidden!important;scrollbar-width:none}
      *,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent}
      .wt-hl{box-shadow:inset 0 0 0 2px #5C6EE2,0 0 0 4px rgba(92,110,226,.22)!important;background-color:#F5F6FE!important;border-radius:8px}
      .wt-hover{background:#EEF0FC!important}
      .wt-done{display:flex;align-items:center;gap:8px;font-weight:700;color:#1F7A4D}
      .wt-strike b{text-decoration:line-through;opacity:.5}`;
    function ensureCss(f) {
      const d = f.contentDocument; if (!d || !d.head || d.getElementById('wt-css')) return;
      const st = d.createElement('style'); st.id = 'wt-css'; st.textContent = IFRAME_CSS; d.head.appendChild(st);
    }
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return; io.disconnect();
      frames.forEach(f => {
        const onLoad = () => {
          const d = f.contentDocument;
          if (!d || !/\/app\//.test(d.location.href)) return;
          f.removeEventListener('load', onLoad);
          ensureCss(f);
          Promise.race([d.fonts ? d.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 1500))]).then(() => setTimeout(() => { f.classList.add('is-ready'); if (++loaded === frames.length) build(); }, 150));
        };
        f.addEventListener('load', onLoad);
        f.src = f.dataset.src;
      });
    }, { rootMargin: '150% 0px' });
    io.observe(wt);

    // osa: 4 scény po 10 jednotkách, stránka je připnutá po dobu 4 obrazovek
    const flags = [];
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' }, onUpdate: sync });
    tl.set({}, {}, LEN);
    // připnutí řeší CSS sticky: pin ScrollTriggeru by iframy přesouval v DOM a ty by se znovu načetly
    const st = ScrollTrigger.create({ trigger: '.wt__track', start: 'top top', end: 'bottom bottom', scrub: .7, animation: tl, invalidateOnRefresh: true });

    function sync() {
      const t = tl.time();
      if (built) frames.forEach(ensureCss);
      const sc = Math.min(3, Math.floor(t / 10));
      curScr = sc;
      steps.forEach((s, i) => { s.classList.toggle('is-on', i === sc); bars[i].style.transform = `scaleX(${gsap.utils.clamp(0, 1, (t - i * 10) / 10)})`; });
      url.textContent = 'agent.bravereality.cz/' + URLS[sc];
      for (const f of flags) { const want = t >= f.t; if (want !== f.s) { f.s = want; want ? f.on() : f.off(); } }
      const dog = t >= 30.6 ? 'premysli' : 'ukazuje';
      for (const k in dogs) dogs[k].classList.toggle('is-off', k !== dog);
      render();
    }
    // klik na krok skočí na jeho scénu
    steps.forEach((s, i) => s.addEventListener('click', () => {
      const y = st.start + (st.end - st.start) * ((i * 10 + 1) / LEN);
      window.scrollTo({ top: y, behavior: 'smooth' });
    }));

    function build() {
      if (built) return; built = true;
      frames.forEach(ensureCss);
      const D = i => frames[i].contentDocument;
      const q = (i, s) => D(i).querySelector(s);
      const P = (i, s, dx = .5, dy = .5) => { const e = q(i, s); if (!e) return { x: IW / 2, y: IH / 2 }; const r = e.getBoundingClientRect(); return { x: r.left + r.width * dx, y: r.top + r.height * dy }; };
      const flag = (t, on, off) => flags.push({ t, on, off, s: false });
      const press = t => flag(t, () => { curEl.classList.remove('is-down'); void curEl.offsetWidth; curEl.classList.add('is-down'); setTimeout(() => curEl.classList.remove('is-down'), 320); }, () => {});
      const cls = (t, i, s, c) => flag(t, () => { const e = q(i, s); e && e.classList.add(c); }, () => { const e = q(i, s); e && e.classList.remove(c); });
      const say = (t, t2, txt) => {
        flag(t, () => { $('span', note).textContent = txt; note.classList.add('is-on'); }, () => note.classList.remove('is-on'));
        flag(t2, () => note.classList.remove('is-on'), () => { $('span', note).textContent = txt; note.classList.add('is-on'); });
      };
      const camTo = (i, t, d, p, z) => tl.to(cams3[i], { x: p.x, y: p.y, z, duration: d }, t);
      const curTo = (t, d, p) => tl.to(cur, { x: p.x, y: p.y, duration: d }, t);
      // GSAP neumí animovat prvky z jiného okna (iframe), proto přes proxy objekt
      const fadeIn = (els, t, d, dx, dy, stagger) => {
        [].slice.call(els && els.length !== undefined && !els.style ? els : [els]).filter(Boolean).forEach((el, k) => {
          const o = { v: 0 };
          const apply = () => { el.style.opacity = o.v; el.style.transform = (dx || dy) ? `translate(${(1 - o.v) * (dx || 0)}px,${(1 - o.v) * (dy || 0)}px)` : ''; };
          apply();
          tl.to(o, { v: 1, duration: d, ease: 'power2.out', onUpdate: apply }, t + k * (stagger || 0));
        });
      };
      const reveal = (t, i) => tl.fromTo(scrs[i], { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power3.inOut' }, t);

      /* Scéna 1: Přehled dne */
      const H = '.proposal:nth-of-type(2)';
      fadeIn(D(0).querySelectorAll('.proposal'), .2, .8, 0, 24, .3);
      tl.to(cur, { o: 1, duration: .4 }, .6);
      camTo(0, 1, 2, P(0, '#props-t'), 1.5);
      tl.to(cams3[0], { y: P(0, H).y, duration: 1.2 }, 2.6);
      curTo(2, 1.8, P(0, H + ' [data-prop="prijmout"]', .4, .55));
      cls(2.4, 0, H, 'wt-hl');
      press(4);
      flag(4.3, () => { const a = q(0, H); a.classList.add('is-done'); $('.proposal__res', a).innerHTML = '<svg class="ic ic-16"><use href="ikony.svg#i-check-circle"/></svg> Přijato. Text je v konceptu e-mailu, odeslání je na tobě.'; const c = q(0, '[data-prop-count]'); if (c) c.textContent = '2'; },
                    () => { const a = q(0, H); a.classList.remove('is-done'); $('.proposal__res', a).innerHTML = ''; const c = q(0, '[data-prop-count]'); if (c) c.textContent = '3'; });
      say(4.4, 7.4, 'Návrh přijat. Nic se neodeslalo, e-mail čeká v konceptech.');
      camTo(0, 5.4, 2, P(0, '#np-t', .5, 2.4), 1.35);
      curTo(5.6, 1.8, P(0, '#np-t', 1.6, 3.6));
      flag(7.4, () => { const r = q(0, '.card:has(#np-t) .row:nth-child(2)'); r && r.classList.add('wt-hover'); }, () => { const r = q(0, '.card:has(#np-t) .row:nth-child(2)'); r && r.classList.remove('wt-hover'); });
      tl.to(cur, { o: 0, duration: .3 }, 8.3);
      reveal(8.6, 1);

      /* Scéna 2: Poptávky */
      camTo(1, 9.6, 2, P(1, '.agentbar'), 1.4);
      tl.to(cur, { o: 1, duration: .3 }, 10);
      tl.set(cur, { x: 1240, y: 860 }, 9.9);
      curTo(10.4, 2, P(1, '.agentbar [data-prop="prijmout"]', .4, .55));
      cls(11, 1, '.agentbar', 'wt-hl');
      press(12.8);
      let actsHTML = '';
      flag(13.1, () => { const a = q(1, '.agentbar .agent__acts'); actsHTML = actsHTML || a.innerHTML; a.innerHTML = '<span class="wt-done"><svg class="ic ic-16"><use href="ikony.svg#i-check-circle"/></svg>Přiděleno: Brno Petr Husnaj, Vysočina Martin Horák</span>'; },
                     () => { const a = q(1, '.agentbar .agent__acts'); if (actsHTML) a.innerHTML = actsHTML; });
      say(13.2, 15.6, 'Poptávky přidělené podle oblasti. Změnu jde vrátit.');
      camTo(1, 14.2, 2, P(1, '#seznam .lr', .5, 1.2), 1.35);
      curTo(14.6, 1.6, P(1, '#seznam .lr .who', .3, .5));
      cls(16.2, 1, '#seznam .lr', 'wt-hover');
      curTo(16.4, 1.4, P(1, '#seznam .lr .match', .5, .6));
      cls(17.8, 1, '#seznam .lr .match', 'wt-hl');
      say(17.9, 19.2, 'K poptávce Zuzany Pospíšilové sedí 42 nabídek.');
      tl.to(cur, { o: 0, duration: .3 }, 18.3);
      reveal(18.6, 2);

      /* Scéna 3: Zakázky */
      camTo(2, 19.6, 2, P(2, '.job', .5, .45), 1.55);
      tl.set(cur, { x: 1240, y: 860 }, 19.9);
      tl.to(cur, { o: 1, duration: .3 }, 20);
      curTo(20.3, 1.8, P(2, '.job .job__t', .3, .5));
      press(22.2);
      cls(22.4, 2, '.job', 'wt-hl');
      say(22.5, 24.4, 'Braver ukáže, co u zakázky chybí a jaký krok je na řadě.');
      cls(23.2, 2, '.job .next', 'wt-hover');
      camTo(2, 24, 1.6, P(2, '.job .next', .5, .5), 1.7);
      curTo(24.2, 1.6, P(2, '.job .job__acts .btn--p', .4, .55));
      press(26);
      const ph = () => q(2, '.job .phase'), meta = () => ph() && ph().nextElementSibling;
      let metaTxt = '';
      flag(26.3, () => { q(2, '.job .next').classList.add('wt-strike'); },
                 () => { q(2, '.job .next').classList.remove('wt-strike'); });
      flag(26.9, () => { const is = ph().querySelectorAll('i'); is[2].classList.add('on'); const m = meta(); metaTxt = metaTxt || m.textContent; m.textContent = 'Fáze 3 / 6'; },
                 () => { const is = ph().querySelectorAll('i'); is[2].classList.remove('on'); if (metaTxt) meta().textContent = metaTxt; });
      say(27, 28.4, 'Krok splněn. Zakázka postoupila do další fáze.');
      tl.to(cur, { o: 0, duration: .3 }, 28.3);
      reveal(28.6, 3);

      /* Scéna 4: Zeptat se */
      const A = D(3);
      const parts = A.querySelectorAll('.thread[data-s="data"] .msg-a__c > *:not(.trace)');
      fadeIn(A.querySelector('.thread[data-s="data"] .msg-u'), 32.3, .5, 0, 16);
      fadeIn(A.querySelector('.thread[data-s="data"] .msg-a'), 32.9, .3);
      fadeIn(A.querySelector('.thread[data-s="data"] .trace'), 33.1, .5, -12, 0);
      fadeIn(parts, 33.8, .5, 0, 12, .55);
      camTo(3, 29.6, 2, P(3, '.composer', .5, .2), 1.3);
      tl.set(cur, { x: 1240, y: 860 }, 29.9);
      tl.to(cur, { o: 1, duration: .3 }, 30);
      curTo(30.4, 1.6, P(3, '.composer textarea', .3, .5));
      press(32.1);
      say(32.2, 33.6, 'Otázka: Co mám dnes na práci?');
      camTo(3, 33.4, 3.6, P(3, '.thread[data-s="data"] .msg-a', .45, .55), 1.3);
      curTo(36.4, 1.4, P(3, '.thread[data-s="data"] .src a', .5, .5));
      cls(37.9, 3, '.thread[data-s="data"] .src', 'wt-hl');
      say(38, 40.1, 'Každá odpověď má odkazy na zdroje.');
      tl.to(cur, { o: 0, duration: .5 }, 39.4);

      ScrollTrigger.refresh();
      sync();
    }

    return () => { removeEventListener('resize', onResize); st.kill(); tl.kill(); io.disconnect(); };
  }

  addEventListener('load', () => ScrollTrigger.refresh());
})();
