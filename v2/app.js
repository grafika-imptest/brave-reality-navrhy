/* BRAVE Reality, verze 2: scroll řízená paralaxa.
   Vše je čistá funkce polohy u (0 až TOTAL jednotek, 1 jednotka = 100vh), takže scroll tam i zpět dává stejný obraz.
   QA háčky: ?p=0..1 (poloha v příběhu), ?screenshot=1 (bez vyhlazení, nastaví body#screenshot-ready), ?reducedMotion=1. */
(function () {
  var qs = new URLSearchParams(location.search);
  var SHOT = qs.has('screenshot');
  var RM = qs.has('reducedMotion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = matchMedia('(pointer: fine)').matches && !RM;

  var REST = 1, TRANS = 0.6;
  var scenes = [].slice.call(document.querySelectorAll('.scene'));
  var N = scenes.length;
  var TOTAL = N * REST + (N - 1) * TRANS;
  document.documentElement.style.setProperty('--story-units', String(TOTAL));

  var track = document.getElementById('track');
  var stage = document.querySelector('.stage');
  var header = document.querySelector('.s-header');
  var body = document.body;

  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var ease = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };

  var data = scenes.map(function (el, i) {
    return {
      el: el, i: i, start: i * (REST + TRANS),
      scene: el.querySelector('.l-scene'), mid: el.querySelector('.l-mid'), near: el.querySelector('.l-near'),
      wins: [].slice.call(el.querySelectorAll('.win')), copy: el.querySelector('.copy'),
      nearAnchor: (el.querySelector('.l-near') || {}).dataset ? el.querySelector('.l-near').dataset.anchor : 'bottom',
      midAnchor: (el.querySelector('.l-mid') || {}).dataset ? el.querySelector('.l-mid').dataset.anchor : 'bottom',
      on: false
    };
  });

  var target = 0, cur = 0, mx = 0, my = 0, pmx = 0, pmy = 0;

  function readScroll() {
    var u = window.scrollY / window.innerHeight;
    target = clamp(u, 0, TOTAL);
  }

  /* Posun vrstvy ukotvené k okraji: dovnitř jen v mezích přesahu, ven bez omezení */
  function anchorShift(anchor, y) {
    if (anchor === 'top') return Math.min(y, 5);      /* horní okraj nesmí sjet dolů pod přesah */
    if (anchor === 'bottom') return Math.max(y, -5) ; /* spodní okraj nesmí vyjet nahoru za přesah během klidu */
    return clamp(y, -5, 5);
  }

  function setLayer(img, x, y, s) {
    if (!img) return;
    img.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(3) + '%,0) scale(' + s.toFixed(4) + ')';
  }

  function render(u) {
    var active = 0;
    data.forEach(function (d) {
      var tin = d.i === 0 ? 1 : clamp((u - (d.start - TRANS)) / TRANS, 0, 1);
      var tout = d.i === N - 1 ? 0 : clamp((u - (d.start + REST)) / TRANS, 0, 1);
      var r = clamp((u - d.start) / REST, 0, 1);
      var on = tin > 0 && tout < 1;
      if (on !== d.on) {
        d.on = on; d.el.classList.toggle('is-on', on);
        [d.scene, d.mid, d.near].forEach(function (l) { if (l) l.style.willChange = on ? 'transform' : 'auto'; });
      }
      if (!on) return;
      if (tin > 0.5 && tout < 0.5) active = d.i;
      var ei = ease(tin), eo = ease(tout);

      if (RM) {
        d.el.style.transform = 'none';
        d.el.style.opacity = String(Math.min(ei, 1 - eo));
      } else {
        /* příchozí scéna vyjede zdola a překryje odcházející, ta se zvedá pomaleji */
        d.el.style.transform = 'translate3d(0,' + ((1 - ei) * 100 - eo * 30).toFixed(3) + '%,0)';
        var midY = -r * 4 + (d.midAnchor === 'top' ? 0 : (1 - ei) * 12) - eo * 20;
        var nearY = -r * 7 + (d.nearAnchor === 'top' ? 0 : (1 - ei) * 24) - eo * 60;
        if (eo === 0 && ei === 1) { midY = anchorShift(d.midAnchor, midY); nearY = anchorShift(d.nearAnchor, nearY); }
        setLayer(d.scene, -pmx * 6, -r * 1.6, 1);
        setLayer(d.mid, pmx * 12, midY, 1 + eo * 0.12);
        setLayer(d.near, pmx * 24, nearY, 1 + eo * 0.25);
        if (d.near) {
          var blur = eo * 6;
          d.near.style.filter = blur > 0.2 ? 'blur(' + blur.toFixed(1) + 'px)' : 'none';
        }
        d.wins.forEach(function (w, k) {
          w.style.transform = 'translate3d(' + (pmx * 8).toFixed(2) + 'px,' + ((-r * 24) - eo * 80 + (1 - ei) * 60 + k * r * 8).toFixed(1) + 'px,0)';
        });
      }
      /* text: náběh v první čtvrtině klidu, odchod těsně před přechodem */
      var cin = d.i === 0 ? 1 : ease(clamp((u - d.start + 0.2) / 0.4, 0, 1));
      var cout = ease(clamp((u - (d.start + REST) + 0.1) / 0.35, 0, 1));
      var op = Math.min(cin, 1 - cout);
      if (d.copy) {
        d.copy.style.opacity = op.toFixed(3);
        d.copy.style.translate = RM ? '0 0' : '0 ' + ((1 - cin) * 24 - cout * 24).toFixed(1) + 'px';
        d.copy.style.visibility = op < 0.02 ? 'hidden' : 'visible';
      }
    });

    /* hlavička a tón loga */
    var trackEnd = track.offsetTop + track.offsetHeight - window.innerHeight;
    var after = window.scrollY >= trackEnd - 2;
    body.dataset.mode = after ? 'after' : (u < 0.04 ? 'cover' : 'story');
    body.dataset.tone = after || active === N - 1 ? 'dark' : 'light';
    var hide = !after && u < 0.04;
    header.dataset.hidden = String(hide);
    header.inert = hide;
    stage.hidden = window.scrollY > trackEnd + window.innerHeight;
  }

  function loop() {
    var k = SHOT || RM ? 1 : 0.14;
    cur += (target - cur) * k;
    if (Math.abs(target - cur) < 0.0005) cur = target;
    pmx += (mx - pmx) * 0.08; pmy += (my - pmy) * 0.08;
    render(cur);
    requestAnimationFrame(loop);
  }

  if (FINE) {
    window.addEventListener('pointermove', function (e) {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }
  window.addEventListener('scroll', readScroll, { passive: true });
  window.addEventListener('resize', readScroll);

  /* QA: ?p= skočí na polohu v příběhu */
  if (qs.has('p')) {
    var p = clamp(parseFloat(qs.get('p')) || 0, 0, 1);
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, p * TOTAL * window.innerHeight);
  }
  readScroll(); cur = target; render(cur);
  requestAnimationFrame(loop);

  /* Načítání: čeká jen na vrstvy první scény (load/error/timeout), ostatní dekóduje na pozadí */
  if (SHOT) [].slice.call(document.querySelectorAll('img[loading="lazy"]')).forEach(function (im) { im.loading = 'eager'; });
  var loader = document.getElementById('stage-loader');
  var first = [].slice.call(document.querySelectorAll('.s1 img'));
  var pending = first.length;
  function done() {
    if (SHOT) { loader.style.display = 'none'; } else { loader.classList.add('is-done'); }
    [].slice.call(document.querySelectorAll('.scene:not(.s1) img')).forEach(function (im) { if (im.decode) im.decode().catch(function () {}); });
    if (SHOT) {
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          window.__QA_TEXT_BOXES__ = [].slice.call(document.querySelectorAll('.scene.is-on .copy h1, .scene.is-on .copy h2, .scene.is-on .copy p, .scene.is-on .copy .btn')).filter(function (e) {
            var c = e.closest('.copy'); return c && parseFloat(c.style.opacity || '1') > 0.5;
          }).map(function (e) {
            var b = e.getBoundingClientRect(), cs = getComputedStyle(e);
            return { label: e.textContent.trim().slice(0, 40), color: cs.color, fontSize: parseFloat(cs.fontSize), fontWeight: cs.fontWeight, x0: b.left, y0: b.top, x1: b.right, y1: b.bottom };
          });
          document.body.id = 'screenshot-ready';
        }); });
      });
    }
  }
  function tick() { if (--pending <= 0) done(); }
  if (!pending) done();
  first.forEach(function (im) {
    if (im.complete && im.naturalWidth > 0) tick();
    else { im.addEventListener('load', tick, { once: true }); im.addEventListener('error', tick, { once: true }); }
  });
  setTimeout(function () { if (pending > 0) { pending = 0; done(); } }, 8000);
})();

/* Formulář (stejná logika jako ve verzi 1; v CMS napojit na contact-form-block, zde se odeslání jen simuluje) */
(function () {
  var form = document.getElementById('rForm'); if (!form) return;
  var ok = document.getElementById('f-ok'), err = document.getElementById('f-err');
  function check(input, errEl, valid) { input.setAttribute('aria-invalid', String(!valid)); errEl.hidden = valid; return valid; }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); ok.hidden = true; err.hidden = true;
    var n = document.getElementById('f-jmeno'), m = document.getElementById('f-email');
    var v1 = check(n, document.getElementById('e-jmeno'), n.value.trim().length > 1);
    var v2 = check(m, document.getElementById('e-email'), /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m.value.trim()));
    if (!v1) { n.focus(); return; } if (!v2) { m.focus(); return; }
    if (form.web && form.web.value) return;
    var btn = form.querySelector('button[type=submit]');
    btn.setAttribute('aria-busy', 'true'); btn.disabled = true; btn.firstChild.textContent = 'Odesílám… ';
    setTimeout(function () {
      btn.removeAttribute('aria-busy'); btn.disabled = false; btn.firstChild.textContent = 'Odeslat dotaz ';
      if (location.hash === '#chyba') { err.hidden = false; } else { ok.hidden = false; form.reset(); }
    }, 800);
  });
})();
