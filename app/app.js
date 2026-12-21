/* BRAVE Reality agent – návrh UI. Společná kostra, maskot, stavy, interakce. */
(function () {
  const Q = new URLSearchParams(location.search);
  const AGENT = 'Braver';
  const NAMES = { pes: 'Dobrman', rytir: 'Rytíř', kresba: 'Kresba', boss: 'Boss', snek: 'Šnek' };

  // --- maskot: ?maskot=pes|rytir|kresba|boss|snek, pamatuje se
  let m = Q.get('maskot') || localStorage.getItem('br-maskot') || 'pes';
  if (!NAMES[m]) m = 'pes';
  localStorage.setItem('br-maskot', m);
  document.body.dataset.maskot = m;

  // --- stav dat: ?stav=data|nacitani|prazdno|chyba
  let stav = Q.get('stav') || 'data';
  document.body.dataset.stav = stav;

  const ico = (n, c = 'ic') => `<svg class="${c}" aria-hidden="true"><use href="ikony.svg#i-${n}"/></svg>`;
  window.ico = ico;
  const page = document.body.dataset.page;
  const q = (k, v) => { const p = new URLSearchParams(location.search); p.set(k, v); return '?' + p.toString(); };

  // --- kostra
  const nav = [
    ['g', 'Moje práce'],
    ['prehled', 'index.html', 'home', 'Přehled dne'],
    ['ukoly', '#', 'check-circle', 'Úkoly'],
    ['kalendar', '#', 'calendar', 'Kalendář'],
    ['prohlidka', '#', 'location', 'Jsem na prohlídce'],
    ['g', 'Obchod'],
    ['poptavky', 'poptavky.html', 'inbox', 'Poptávky', '180'],
    ['zakazky', 'zakazky.html', 'briefcase', 'Zakázky', '200'],
    ['kontakty', '#', 'users', 'Kontakty'],
    ['prehledy', '#', 'chart-bar', 'Přehledy'],
    ['g', 'Agent'],
    ['ai', 'ai.html', null, AGENT, '3'],
  ];
  const navHtml = nav.map(n => n[0] === 'g'
    ? `<div class="nav__group">${n[1]}</div>`
    : `<a href="${n[1] === '#' ? '#' : n[1] + location.search}" ${n[0] === page ? 'aria-current="page"' : ''} ${n[1] === '#' ? 'data-todo' : ''}>${n[2] ? ico(n[2]) : `<img class="ic" data-pose="ikona" alt="">`}<span>${n[3]}</span>${n[4] ? `<span class="cnt">${n[4]}</span>` : ''}</a>`).join('');

  document.body.insertAdjacentHTML('afterbegin', `
  <a class="sr" href="#obsah">Přeskočit na obsah</a>
  <aside class="side" aria-label="Hlavní navigace">
    <a class="side__logo" href="index.html${location.search}"><img src="img/brave-reality-horizontal-dark.svg" alt="BRAVE Reality"></a>
    <div class="side__office">Ukázková realitní kancelář</div>
    <nav class="nav">${navHtml}</nav>
    <div class="side__foot">
      <a class="nav-like me" href="#" data-todo>${ico('settings')}<b>Nastavení</b></a>
      <a class="me" href="#" data-todo><span class="av">LH</span><span><b>Lukáš Hutter</b><small>Manažer</small></span></a>
    </div>
  </aside>
  <header class="top">
    <button class="iconbtn menu-btn" aria-label="Otevřít menu" data-menu>${ico('menu')}</button>
    <label class="search">${ico('search')}<span class="sr">Hledat</span><input type="search" placeholder="Hledat zakázku, kontakt, adresu" data-global-search><kbd>Ctrl K</kbd></label>
    <div class="top__sp"></div>
    <button class="btn btn--s btn--sm" data-todo>${ico('plus', 'ic ic-16')}Nový</button>
    <a class="credits" href="ai.html${location.search}" title="Kredity AI">${ico('lightning', 'ic ic-16')}<b class="num">19 622,9</b><span>kreditů</span></a>
    <button class="iconbtn" aria-label="Tmavý režim" data-todo>${ico('moon')}</button>
    <button class="iconbtn" aria-label="Notifikace, 1 nová" data-todo>${ico('notification')}<span class="dot">1</span></button>
  </header>`);

  // --- Zeptat se (kromě stránky agenta)
  if (page !== 'ai') {
    document.body.insertAdjacentHTML('beforeend', `
    <button class="ask" data-ask aria-haspopup="dialog"><img data-pose="ikona" alt=""><span>Zeptat se ${AGENT}a</span><kbd>Ctrl J</kbd></button>
    <dialog class="drawer" id="drawer" aria-label="${AGENT}, AI agent">
      <div class="drawer__in">
        <div class="drawer__h"><img data-pose="ikona" alt=""><div><b>${AGENT}</b><div class="small mute">AI agent · nic neudělá bez tvého potvrzení</div></div>
          <a class="btn btn--g btn--sm" href="ai.html${location.search}">Otevřít celé</a>
          <button class="iconbtn" aria-label="Zavřít" data-close>${ico('close')}</button></div>
        <div class="drawer__b">
          <div class="mascot-empty"><img data-pose="ceka" alt=""><div class="h2">S čím pomůžu?</div><p>Vidím to, co ty. Akci provedu až po tvém potvrzení.</p></div>
          <div class="chips">
            <button class="chip" data-chip>Co mám dnes na práci?</button>
            <button class="chip" data-chip>Kdo má dnes narozeniny?</button>
            <button class="chip" data-chip>Co mám po termínu?</button>
            <button class="chip" data-chip>Které zakázky stojí?</button>
            <button class="chip" data-chip>Pošli mi seznam úkolů e-mailem</button>
          </div>
        </div>
        <form class="composer" action="ai.html" data-composer>
          <input type="hidden" name="maskot" value="${m}">
          <div class="composer__box">
            <button type="button" class="iconbtn" aria-label="Přiložit soubor" data-todo>${ico('attachment')}</button>
            <label class="sr" for="dq">Zpráva</label>
            <textarea id="dq" name="q" rows="1" placeholder="Zeptej se na cokoli z tvých dat…"></textarea>
            <button type="button" class="iconbtn" aria-label="Diktovat" data-todo>${ico('microphone')}</button>
            <button class="send" aria-label="Odeslat" disabled>${ico('send')}</button>
          </div>
          <div class="hint">Enter odešle · Shift+Enter nový řádek · @ označí záznam</div>
        </form>
      </div>
    </dialog>`);
  }

  // --- demo lišta
  const st = [['data', 'Data'], ['nacitani', 'Načítání'], ['prazdno', 'Prázdno'], ['chyba', 'Chyba']];
  document.body.insertAdjacentHTML('beforeend', `
  <div class="demo" role="region" aria-label="Přepínač ukázky">
    <div class="demo__lbl">Maskot AI agenta</div>
    <div class="demo__row">${Object.keys(NAMES).map(k => `<a href="${q('maskot', k)}" aria-current="${k === m}">${NAMES[k]}</a>`).join('')}</div>
    <div class="demo__lbl">Stav dat</div>
    <div class="demo__row">${st.map(s => `<a href="${q('stav', s[0])}" aria-current="${s[0] === stav}">${s[1]}</a>`).join('')}</div>
  </div>
  <div class="toast" role="status" aria-live="polite"><span data-toast-t></span><button data-undo>Vrátit</button></div>`);

  // --- obrázky maskota
  document.querySelectorAll('img[data-pose]').forEach(i => { i.src = `img/${m}/${i.dataset.pose}.webp`; if (!i.alt && i.dataset.pose !== 'ikona') i.alt = ''; });
  document.querySelectorAll('[data-agent-name]').forEach(e => e.textContent = AGENT);

  // --- toast + undo
  const toast = document.querySelector('.toast'); let tt, undoFn;
  window.say = (t, undo) => {
    toast.querySelector('[data-toast-t]').textContent = t;
    toast.querySelector('[data-undo]').hidden = !undo; undoFn = undo;
    toast.classList.add('is-on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('is-on'), 4000);
  };
  toast.querySelector('[data-undo]').addEventListener('click', () => { undoFn && undoFn(); toast.classList.remove('is-on'); });

  // --- delegované akce
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-todo]');
    if (t) { e.preventDefault(); say('V návrhu UI tahle obrazovka není – v aplikaci funguje beze změny.'); return; }
    if (e.target.closest('[data-menu]')) { document.body.classList.toggle('nav-open'); return; }
    if (document.body.classList.contains('nav-open') && !e.target.closest('.side')) document.body.classList.remove('nav-open');

    const ask = e.target.closest('[data-ask]');
    if (ask) { document.getElementById('drawer').showModal(); setTimeout(() => document.getElementById('dq').focus(), 50); return; }
    if (e.target.closest('[data-close]')) { e.target.closest('dialog').close(); return; }
    const chip = e.target.closest('[data-chip]');
    if (chip) { const ta = document.querySelector('[data-composer] textarea'); ta.value = chip.textContent; ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus(); return; }

    // návrh agenta: přijmout / zamítnout
    const pa = e.target.closest('[data-prop]');
    if (pa) {
      const box = pa.closest('.proposal,.agent'); const act = pa.dataset.prop;
      if (act === 'upravit') { say('Otevřel bych návrh k úpravě – v ukázce jen naznačeno.'); return; }
      box.classList.add('is-done');
      const res = box.querySelector('.proposal__res');
      if (res) res.innerHTML = act === 'prijmout' ? `${ico('check-circle', 'ic ic-16')} Přijato – úkol založen` : `${ico('close', 'ic ic-16')} Zamítnuto – agent to příště nenavrhne`;
      if (box.classList.contains('agent')) box.hidden = true;
      updatePropCount();
      say(act === 'prijmout' ? 'Návrh přijat. Úkol je v zakázce.' : 'Návrh zamítnut.', () => { box.classList.remove('is-done'); box.hidden = false; updatePropCount(); });
      return;
    }
    // segment / taby
    const sb = e.target.closest('.seg button,.tabs button');
    if (sb) {
      const g = sb.parentElement; const attr = g.classList.contains('tabs') ? 'aria-selected' : 'aria-pressed';
      g.querySelectorAll('button').forEach(b => b.setAttribute(attr, b === sb));
      if (sb.dataset.filter !== undefined) applyFilter(g.dataset.for, sb.dataset.filter);
      if (sb.dataset.view) { say(`Pohled „${sb.textContent.trim()}“ – v ukázce je navržený jen první pohled.`); }
      return;
    }
  });
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'j' && document.getElementById('drawer')) { e.preventDefault(); document.getElementById('drawer').showModal(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); document.querySelector('[data-global-search]').focus(); }
    if (e.key === 'Escape') document.body.classList.remove('nav-open');
  });
  // composer
  document.querySelectorAll('[data-composer]').forEach(f => {
    const ta = f.querySelector('textarea'), sb = f.querySelector('.send');
    ta.addEventListener('input', () => { sb.disabled = !ta.value.trim(); ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 160) + 'px'; });
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (ta.value.trim()) f.requestSubmit(); } });
  });

  function updatePropCount() {
    const n = document.querySelectorAll('.proposal:not(.is-done)').length;
    document.querySelectorAll('[data-prop-count]').forEach(e => e.textContent = n);
    document.querySelectorAll('[data-props-empty]').forEach(e => e.hidden = n > 0);
  }
  window.updatePropCount = updatePropCount;

  // filtrování řádků podle data-f a vyhledávání
  window.applyFilter = (forSel, f) => {
    const list = document.querySelector(forSel); if (!list) return;
    let shown = 0;
    list.querySelectorAll('[data-f]').forEach(r => { const ok = !f || r.dataset.f.split(' ').includes(f); r.hidden = !ok; if (ok) shown++; });
    const em = document.querySelector(forSel + '-empty'); if (em) em.hidden = shown > 0;
  };
  document.querySelectorAll('[data-search-for]').forEach(inp => inp.addEventListener('input', () => {
    const list = document.querySelector(inp.dataset.searchFor); const v = inp.value.trim().toLowerCase(); let shown = 0;
    list.querySelectorAll('[data-f]').forEach(r => { const ok = !v || r.textContent.toLowerCase().includes(v); r.hidden = !ok; if (ok) shown++; });
    const em = document.querySelector(inp.dataset.searchFor + '-empty'); if (em) em.hidden = shown > 0;
  }));
  document.querySelectorAll('[data-retry]').forEach(b => b.addEventListener('click', () => { location.search = q('stav', 'nacitani'); }));
  updatePropCount();
})();
