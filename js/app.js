/* Үе таних — Монгол бичгийн флаш карт ба интерактив дасгал */
(() => {
  'use strict';

  // ---------- Туслах функцууд ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sample = (a, n) => shuffle(a).slice(0, n);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const main = $('#main');
  const POS_SHORT = { s: 'эхэнд', m: 'дунд', e: 'адагт' };
  const cardLabel = (c) => `${c.sound} · ${c.positions.map((p) => POS_SHORT[p]).join(', ')}`;
  let cleanup = null; // идэвхтэй хуудасны keydown гэх мэтийг цэвэрлэх

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.classList.remove('show'), 1800);
  }
  function onKey(fn) {
    const h = (e) => {
      if (e.target.closest('input, textarea, select')) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      fn(e);
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }
  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [path, q = ''] = raw.split('?');
    const parts = path.split('/').filter(Boolean);
    return { name: parts[0] || '', arg: parts[1], query: new URLSearchParams(q) };
  }
  const go = (h) => { location.hash = h; };
  // Үсгийг Unicode + нээлттэй Noto Sans Mongolian фонтоор зурна
  const glyphImg = (c, cls = '') => `<span class="mong glyph ${cls}" lang="mn-Mong" role="img" aria-label="${esc(cardLabel(c))}">${esc(c.text)}</span>`;
  // Үеийг кирилл үсгээр нэрлэх (жишээ нь ᠲᠣ → «То»)
  const pieceName = (t) => {
    const C = { 'ᠮ': 'М', 'ᠨ': 'Н', 'ᠯ': 'Л', 'ᠷ': 'Р', 'ᠶ': 'Й', 'ᠭ': 'Г', 'ᠬ': 'Х', 'ᠪ': 'Б', 'ᠳ': 'Д', 'ᠲ': 'Т', 'ᠰ': 'С', 'ᠱ': 'Ш', 'ᠴ': 'Ч', 'ᠵ': 'Ж', 'ᠩ': 'Нг' };
    const V = { 'ᠠ': 'а', 'ᠡ': 'э', 'ᠢ': 'и', 'ᠣ': 'о', 'ᠤ': 'у', 'ᠥ': 'ө', 'ᠦ': 'ү' };
    const [c, v] = [...t];
    if (!v) return V[c] ? V[c].toUpperCase() : `${C[c] || c} (гийгүүлэгч)`;
    return (C[c] || c) + V[v];
  };
  const mong = (text, cls = '') => `<span class="mong ${cls}" lang="mn-Mong">${esc(text)}</span>`;

  // ---------- Чиглүүлэгч ----------
  const routes = {
    '': home, cards: flashcards, practice, quiz, match, build, words, word: wordDetail,
    strokes, progress, method,
  };
  function render() {
    if (cleanup) { cleanup(); cleanup = null; }
    const r = parseHash();
    const view = routes[r.name] || home;
    const navKey = { quiz: 'practice', match: 'practice', build: 'practice', word: 'words', strokes: 'cards' }[r.name] || r.name || 'home';
    $$('.nav a').forEach((a) => {
      if (a.dataset.nav === navKey) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
    const res = view(r) || null;
    cleanup = typeof res === 'function' ? res : null;
    main.focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', render);
  $('.skip').addEventListener('click', (e) => { e.preventDefault(); main.focus(); });

  // =========================================================
  // НҮҮР
  // =========================================================
  function home() {
    const mastered = CARDS.filter((c) => Store.mastered(c.id)).length;
    const seen = CARDS.filter((c) => Store.card(c.id).seen > 0).length;
    const quizzes = Store.quizzes;
    const best = quizzes.length ? Math.round(Math.max(...quizzes.map((q) => (q.score / q.total) * 100))) : 0;
    main.innerHTML = `
      <section class="hero">
        <div>
          <h1>Монгол бичгийн үеийг тоглож суралцъя</h1>
          <p class="lead">Монгол бичгийн <b>${CARDS.length}</b> үе үгийн эхэнд, дунд, адагт ямар хэлбэртэй бичигддэгийг карт эргүүлж, дасгал хийж сурцгаая. Тэгээд <b>${WORDS.length}</b> шинэ үгээр үгийн сангаа баяжуулаарай.</p>
          <div class="hero-actions">
            <a class="btn btn-primary btn-lg" href="#/cards">🃏 Картаа эргүүлж эхлэх</a>
            <a class="btn btn-lg" href="#/practice">🎯 Өөрийгөө шалгах</a>
          </div>
        </div>
        <div class="hero-art">
          ${mong('ᠮᠣᠩᠭᠣᠯ ᠪᠢᠴᠢᠭ')}
          <img src="assets/img/kids-reading.webp" alt="Ном уншиж буй хүүхдүүд">
        </div>
      </section>
      <div class="stats">
        <div class="stat"><b>${seen}/${CARDS.length}</b><span>Үзсэн карт</span></div>
        <div class="stat"><b>${mastered}</b><span>Цээжилсэн үе</span></div>
        <div class="stat"><b>${best}%</b><span>Хамгийн сайн дүн</span></div>
        <div class="stat"><b>${Store.streak} 🔥</b><span>Өдөр тасралтгүй</span></div>
      </div>
      <h2 class="section-title">Хэрхэн суралцах вэ?</h2>
      <div class="steps">
        <a class="step" href="#/cards"><h3>Таних</h3><p>Картын урд талд бичсэн зураасны нэрсийг уншаад ямар үе болохыг таагаад үз.</p></a>
        <a class="step" href="#/cards"><h3>Шалгах</h3><p>Картаа эргүүлээд зөв таасан эсэхээ шалга. Үгийн хаана бичигддэгийг нь давхар хараарай.</p></a>
        <a class="step" href="#/practice"><h3>Бататгах</h3><p>Сонголттой асуулт, хос олох, байрлал таах дасгалаар мэдсэнээ бататга.</p></a>
        <a class="step" href="#/words"><h3>Хэрэглэх</h3><p>Үеүдээ нийлүүлж үг бүтээ, монгол бичгээр уншдаг үгээ олшруул.</p></a>
      </div>
      <h2 class="section-title">Бүлгээр нь үзэх</h2>
      <div class="chips" style="flex-wrap:wrap">
        ${GROUPS.map((g) => `<a class="chip" href="#/cards?group=${g.key}">${esc(g.label)} · ${CARDS.filter((c) => c.group === g.key).length}</a>`).join('')}
        <a class="chip" href="#/strokes">✏️ Бичгийн зураасны нэрс</a>
      </div>`;
  }

  // =========================================================
  // ФЛАШ КАРТ
  // =========================================================
  function flashcards({ query }) {
    const st = {
      group: query.get('group') || 'all',
      pos: query.get('pos') || 'all',
      mode: query.get('mode') || 'all', // all | learn
      stroke: query.get('stroke') || '',
      ids: query.get('ids') ? query.get('ids').split(',').map(Number) : null,
      order: 'seq',
      list: [],
      i: 0,
      flipped: false,
    };

    function buildList() {
      let l = CARDS.slice();
      if (st.ids) l = l.filter((c) => st.ids.includes(c.id));
      if (st.group !== 'all') l = l.filter((c) => c.group === st.group);
      if (st.pos !== 'all') l = l.filter((c) => c.positions.includes(st.pos));
      if (st.stroke) l = l.filter((c) => c.strokes.some((s) => strokeNorm(s) === st.stroke));
      if (st.mode === 'learn') l = l.filter((c) => !Store.mastered(c.id)).sort((a, b) => Store.box(a.id) - Store.box(b.id));
      if (st.order === 'shuffle') l = shuffle(l);
      st.list = l;
      st.i = 0;
      st.flipped = false;
    }

    main.innerHTML = `
      <div class="page-head">
        <div><h1>Флаш карт</h1><p class="muted small">Урд талын зураасны нэрсийг уншаад ямар үе болохыг дотроо таагаарай. Тэгээд картаа эргүүлж шалга.</p></div>
      </div>
      <div class="fc-wrap">
        <div class="fc-stage" id="fc-stage"></div>
        <aside class="fc-side">
          <div class="panel">
            <details class="filters" id="fc-filters" ${window.innerWidth > 960 ? 'open' : ''}>
      <summary id="fc-summary">Юуг үзэх вэ?</summary>
      ${st.ids ? `<div class="note" style="margin-bottom:12px">Алдсан ${st.ids.length} картаа дахин үзэж байна. <a href="#/cards">Бүх картыг үзэх</a></div>` : ''}
      ${st.stroke ? `<div class="note" style="margin-bottom:12px">«${esc(st.stroke)}» зураастай үеүдийг үзэж байна. <a href="#/cards">Бүх картыг үзэх</a></div>` : ''}
      <div class="label">Үсгийн бүлэг</div>
      <div class="chips" id="fc-groups" role="group" aria-label="Үсгийн бүлэг">
        <button class="chip" data-group="all">Бүгд</button>
        ${GROUPS.map((g) => `<button class="chip" data-group="${g.key}">${esc(g.label)}</button>`).join('')}
      </div>
      <div class="toolbar" style="margin-top:12px;flex-direction:column;align-items:stretch">
        <div>
          <div class="label">Үгийн хаана бичигдэх</div>
          <div class="seg" id="fc-pos" role="group" aria-label="Байрлал">
            <button data-pos="all">Бүгд</button><button data-pos="s">Эхэнд</button><button data-pos="m">Дунд</button><button data-pos="e">Адагт</button>
          </div>
        </div>
        <div>
          <div class="label">Аль картуудыг</div>
          <div class="seg" id="fc-mode" role="group" aria-label="Горим">
            <button data-mode="all">Бүгдийг</button><button data-mode="learn">Цээжлээгүйг</button>
          </div>
        </div>
        <button class="btn" id="fc-shuffle" aria-pressed="false">🔀 Холих</button>
      </div>
      </details>
          </div>
          <div class="panel hide-mobile">
            <h3>Лейтнерийн хайрцаг</h3>
            <p class="small muted">«Мэдлээ» гэвэл карт дараагийн хайрцаг руу ахина. «Давтах» гэвэл 1-р хайрцагтаа буцна. 3-р хайрцагт хүрсэн картыг цээжилсэнд тооцно.</p>
            <div class="boxes" id="fc-boxes"></div>
          </div>
          <div class="panel small hide-mobile">
            <h3>Гарын товч</h3>
            <div><span class="kbd">Space</span> эргүүлэх</div>
            <div><span class="kbd">←</span> <span class="kbd">→</span> өмнөх / дараах</div>
            <div><span class="kbd">1</span> давтах · <span class="kbd">2</span> мэдлээ</div>
          </div>
        </aside>
      </div>`;

    const stage = $('#fc-stage');

    function syncFilters() {
      $$('#fc-groups .chip').forEach((b) => b.setAttribute('aria-pressed', b.dataset.group === st.group));
      $$('#fc-pos button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.pos === st.pos));
      $$('#fc-mode button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === st.mode));
      $('#fc-shuffle').setAttribute('aria-pressed', st.order === 'shuffle');
      $('#fc-shuffle').classList.toggle('btn-dark', st.order === 'shuffle');
      const parts = [st.group === 'all' ? 'Бүх үсэг' : groupOf(st.group).label, st.pos === 'all' ? 'бүх байрлал' : POS_SHORT[st.pos], st.mode === 'learn' ? 'цээжлээгүй' : '', st.order === 'shuffle' ? 'холисон' : ''];
      $('#fc-summary').textContent = 'Үзэж буй: ' + parts.filter(Boolean).join(' · ');
    }
    function renderBoxes() {
      const pool = st.list.length ? st.list : CARDS;
      const counts = [0, 0, 0, 0, 0, 0];
      pool.forEach((c) => counts[Store.box(c.id)]++);
      $('#fc-boxes').innerHTML = counts.map((n, i) => `<div><b>${n}</b>${i === 0 ? 'шинэ' : i}</div>`).join('');
    }

    function renderCard() {
      renderBoxes();
      if (!st.list.length) {
        stage.innerHTML = `<div class="panel empty">
          ${st.mode === 'learn' ? '🎉 Энэ бүлгийн бүх картыг цээжилчихжээ. Ёстой гоё!' : 'Ийм карт олдсонгүй. Өөр бүлэг, байрлал сонгоод үзээрэй.'}
          <div style="margin-top:12px"><button class="btn" id="fc-reset">Бүх картыг харуулах</button></div></div>`;
        $('#fc-reset').onclick = () => { st.group = 'all'; st.pos = 'all'; st.mode = 'all'; st.stroke = ''; st.ids = null; syncFilters(); buildList(); renderCard(); };
        return;
      }
      const c = st.list[st.i];
      const g = groupOf(c.group);
      stage.innerHTML = `
        <button class="flip ${st.flipped ? 'is-flipped' : ''}" id="fc-flip" aria-label="Картыг эргүүлэх. ${st.flipped ? 'Ар тал' : 'Урд тал'}">
          <div class="flip-inner">
            <div class="face front"><img src="${c.front}" alt="Би ямар үе вэ? ${esc(c.strokes.join(', '))}"><span class="tag">${esc(g.label)} · №${c.id}</span></div>
            <div class="face back"><img src="${c.back}" alt="${esc(cardLabel(c))}"><span class="tag">${esc(g.label)} · №${c.id}</span></div>
          </div>
        </button>
        <div id="fc-ctl" style="display:contents"></div>`;
      // дараагийн зургийг урьдчилан ачаалах
      const n = st.list[st.i + 1];
      if (n) { new Image().src = n.front; new Image().src = n.back; }
      $('#fc-flip').onclick = flip;
      addSwipe($('#fc-flip'));
      renderControls();
    }
    // Картын доорх хэсэг (эргүүлэхэд картыг дахин зурахгүй тул анимаци тасрахгүй)
    function renderControls() {
      const c = st.list[st.i];
      $('#fc-ctl').innerHTML = `
        <div class="fc-progress">
          <div class="bar"><i style="width:${((st.i + 1) / st.list.length) * 100}%"></i></div>
          <div class="fc-meta"><span>${st.i + 1} / ${st.list.length}</span><span>Хайрцаг: ${Store.box(c.id) || 'шинэ'}</span></div>
        </div>
        <div class="fc-controls">
          <button class="btn icon-btn" id="fc-prev" aria-label="Өмнөх карт" ${st.i === 0 ? 'disabled' : ''}>←</button>
          ${st.flipped
            ? `<button class="btn btn-bad" id="fc-again">↺ Давтах</button><button class="btn btn-ok" id="fc-know">✓ Мэдлээ</button>`
            : `<button class="btn btn-primary" id="fc-turn">Эргүүлж шалгах</button>`}
          <button class="btn icon-btn" id="fc-next" aria-label="Дараах карт" ${st.i >= st.list.length - 1 ? 'disabled' : ''}>→</button>
        </div>
        ${st.flipped && c.note ? `<div class="note" style="max-width:420px">ℹ️ ${esc(c.note)}</div>` : ''}`;
      if ($('#fc-turn')) $('#fc-turn').onclick = flip;
      $('#fc-prev').onclick = () => move(-1);
      $('#fc-next').onclick = () => move(1);
      if ($('#fc-know')) $('#fc-know').onclick = () => grade(true);
      if ($('#fc-again')) $('#fc-again').onclick = () => grade(false);
    }
    function flip() {
      st.flipped = !st.flipped;
      if (st.flipped) Store.seen(st.list[st.i].id);
      const el = $('#fc-flip');
      el.classList.toggle('is-flipped', st.flipped);
      el.setAttribute('aria-label', `Картыг эргүүлэх. ${st.flipped ? 'Ар тал' : 'Урд тал'}`);
      renderControls();
    }
    function move(d) {
      const ni = st.i + d;
      if (ni < 0 || ni >= st.list.length) return;
      st.i = ni; st.flipped = false; renderCard();
    }
    function grade(know) {
      const c = st.list[st.i];
      if (know) Store.know(c.id); else Store.again(c.id);
      toast(know ? `✓ Сайн байна! «${c.sound}» ${Store.box(c.id)}-р хайрцагт ахилаа` : `↺ «${c.sound}» удахгүй дахиад гарч ирнэ`);
      if (st.i < st.list.length - 1) move(1);
      else { st.flipped = false; renderCard(); toast('🎉 Бүх картаа үзэж дууслаа!'); }
    }
    function addSwipe(el) {
      let x0 = null;
      el.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
      el.addEventListener('touchend', (e) => {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0;
        x0 = null;
        if (Math.abs(dx) > 60) { e.preventDefault(); move(dx < 0 ? 1 : -1); }
      });
    }

    $('#fc-groups').onclick = (e) => { const b = e.target.closest('[data-group]'); if (!b) return; st.group = b.dataset.group; syncFilters(); buildList(); renderCard(); };
    $('#fc-pos').onclick = (e) => { const b = e.target.closest('[data-pos]'); if (!b) return; st.pos = b.dataset.pos; syncFilters(); buildList(); renderCard(); };
    $('#fc-mode').onclick = (e) => { const b = e.target.closest('[data-mode]'); if (!b) return; st.mode = b.dataset.mode; syncFilters(); buildList(); renderCard(); };
    $('#fc-shuffle').onclick = () => { st.order = st.order === 'shuffle' ? 'seq' : 'shuffle'; syncFilters(); buildList(); renderCard(); };

    syncFilters(); buildList(); renderCard();
    return onKey((e) => {
      if (!st.list.length) return;
      if (e.key === ' ' || e.key === 'Enter') { if (e.target.closest('button, a')) return; e.preventDefault(); flip(); }
      else if (e.key === 'ArrowRight') move(1);
      else if (e.key === 'ArrowLeft') move(-1);
      else if (st.flipped && e.key === '1') grade(false);
      else if (st.flipped && e.key === '2') grade(true);
    });
  }

  // =========================================================
  // ДАСГАЛЫН ЦЭС
  // =========================================================
  const QUIZ_TYPES = {
    glyph: { emoji: '🔍', title: 'Үеийг тань', desc: 'Үсгийн хэлбэрийг хараад аль үе болохыг сонгоорой.', tag: 'Таних' },
    strokes: { emoji: '✏️', title: 'Зураасаар тань', desc: 'Картын урд талынх шиг «Би ямар үе вэ?» гэж асууна. Зураасны нэрсийг уншаад таарах үсгийг ол.', tag: 'Флаш картын урд тал' },
    sound: { emoji: '🔤', title: 'Үсгийг ол', desc: 'Үе, байрлалыг нь уншаад зөв хэлбэрийг нь олоорой.', tag: 'Хэлбэр ялгах' },
    position: { emoji: '📍', title: 'Хаана бичигдэх вэ?', desc: 'Хэлбэрийг нь хараад үгийн эхэнд үү, дунд уу, адагт уу гэдгийг таа.', tag: 'Байрлал' },
    word: { emoji: '📖', title: 'Үг унших', desc: 'Монгол бичгээр бичсэн үгийг уншаад юу гэсэн үг болохыг ол.', tag: 'Үгийн сан' },
    wordpick: { emoji: '🖼️', title: 'Үгийг монгол бичгээр ол', desc: 'Зураг, кирилл үгийг хараад монгол бичгээр нь ол.', tag: 'Үгийн сан' },
  };

  function practice() {
    const groupChips = `<button class="chip" data-group="all" aria-pressed="true">Бүх үсэг</button>${GROUPS.map((g) => `<button class="chip" data-group="${g.key}" aria-pressed="false">${esc(g.label)}</button>`).join('')}`;
    main.innerHTML = `
      <div class="page-head"><div><h1>Дасгал хийцгээе</h1><p class="muted">Дасгал бүр 10 асуулттай. Алдсан үеүдээ дараа нь флаш картаар давтаж болно.</p></div></div>
      <div class="label">Аль бүлгийн үсгээр дасгал хийх вэ?</div>
      <div class="chips" id="pr-groups" style="margin-bottom:20px">${groupChips}</div>
      <h2>Үе таних</h2>
      <div class="modes" style="margin-bottom:28px">
        ${['glyph', 'strokes', 'sound', 'position'].map((k) => modeCard(k, `#/quiz/${k}`)).join('')}
        <a class="mode" data-href="#/match"><span class="emoji">🧩</span><h3>Хос олох</h3><p>Үсэг бүрийг өөрийнх нь үе, байрлалтай хослуул.</p><span class="tagline">Тоглоом</span></a>
      </div>
      <h2>Үгийн сан</h2>
      <div class="modes">
        ${['word', 'wordpick'].map((k) => modeCard(k, `#/quiz/${k}`)).join('')}
        <a class="mode" data-href="#/build"><span class="emoji">🧱</span><h3>Үг бүтээх</h3><p>Үеүдийг дарааллаар нь сонгоод монгол бичгээр үг бүтээ.</p><span class="tagline">Үе → үг</span></a>
      </div>`;
    function modeCard(k, href) {
      const t = QUIZ_TYPES[k];
      return `<a class="mode" data-href="${href}"><span class="emoji">${t.emoji}</span><h3>${t.title}</h3><p>${t.desc}</p><span class="tagline">${t.tag}</span></a>`;
    }
    let group = 'all';
    const setHrefs = () => $$('.mode').forEach((a) => { a.href = a.dataset.href + (group !== 'all' && !a.dataset.href.match(/word|build/) ? `?group=${group}` : ''); });
    setHrefs();
    $('#pr-groups').onclick = (e) => {
      const b = e.target.closest('[data-group]'); if (!b) return;
      group = b.dataset.group;
      $$('#pr-groups .chip').forEach((x) => x.setAttribute('aria-pressed', x === b));
      setHrefs();
    };
  }

  // =========================================================
  // СОНГОХ ДАСГАЛ
  // =========================================================
  function cardPool(query) {
    const g = query.get('group');
    const pool = g ? CARDS.filter((c) => c.group === g) : CARDS;
    return { pool, label: g ? groupOf(g).label : 'Бүх үсэг', group: g };
  }

  // Ялгаатай хариулттай хуурамч сонголтууд (ижил бүлгийнхийг илүүд үзнэ)
  function distractors(correct, n, keyFn, preferFn) {
    const key = keyFn(correct);
    const seen = new Set([key]);
    const out = [];
    const tryAdd = (list) => {
      for (const c of shuffle(list)) {
        if (out.length >= n) break;
        const k = keyFn(c);
        if (seen.has(k)) continue;
        seen.add(k); out.push(c);
      }
    };
    tryAdd(CARDS.filter((c) => c !== correct && preferFn(c)));
    tryAdd(CARDS.filter((c) => c !== correct));
    return out;
  }

  function makeQuestion(type, target) {
    const c = target;
    if (type === 'glyph') {
      const ds = distractors(c, 3, (x) => x.sound, (x) => x.group === c.group || x.positions.some((p) => c.positions.includes(p)));
      const opts = shuffle([c, ...ds]);
      return {
        card: c,
        prompt: `<div class="q">Энэ ямар үе вэ?</div>${glyphImg(c, 'big-glyph')}<div class="pos">Үгийн ${c.positions.map((p) => POS_SHORT[p]).join(', ')}</div>`,
        cols: 2,
        options: opts.map((o) => ({ html: esc(o.sound), ok: o.sound === c.sound })),
        reveal: `${glyphImg(c)}<div class="grow"><b>${esc(c.sound)}</b> — үгийн ${c.positions.map((p) => POS_SHORT[p]).join(', ')}</div>`,
      };
    }
    if (type === 'strokes') {
      const ds = distractors(c, 3, (x) => x.strokes.join(','), (x) => x.group === c.group);
      const opts = shuffle([c, ...ds]);
      return {
        card: c,
        prompt: `<div class="q">Би ямар үе вэ?</div><div class="strokes">${c.strokes.map((s) => `<span>${esc(s)}</span>`).join('')}</div>`,
        cols: 4,
        options: opts.map((o) => ({ html: glyphImg(o), ok: o === c, aria: cardLabel(o) })),
        reveal: `${glyphImg(c)}<div class="grow"><b>${esc(c.sound)}</b> — үгийн ${c.positions.map((p) => POS_SHORT[p]).join(', ')}</div>`,
      };
    }
    if (type === 'sound') {
      // ижил үеийн өөр байрлалын хэлбэрүүдийг хуурамч сонголт болгох нь хамгийн сайн
      const key = (x) => x.sound + x.positions.join('');
      const ds = distractors(c, 3, key, (x) => x.group === c.group && (x.sound === c.sound || x.vclass === c.vclass));
      const opts = shuffle([c, ...ds]);
      return {
        card: c,
        prompt: `<div class="q">Зөв хэлбэрийг нь ол</div><div class="sound">${esc(c.sound)}</div><div class="pos">Үгийн ${c.positions.map((p) => POS_SHORT[p]).join(', ')}</div>`,
        cols: 4,
        options: opts.map((o) => ({ html: glyphImg(o), ok: key(o) === key(c), aria: `Сонголт` })),
        reveal: `${glyphImg(c)}<div class="grow">Зураас: ${esc(c.strokes.join(', '))}</div>`,
      };
    }
    if (type === 'position') {
      return {
        card: c,
        prompt: `<div class="q">«${esc(c.sound)}» үеийн энэ хэлбэр үгийн хаана бичигддэг вэ?</div>${glyphImg(c, 'big-glyph')}`,
        cols: 3,
        options: ['s', 'm', 'e'].map((p) => ({ html: `Үгийн ${POS_SHORT[p]}`, ok: c.positions.includes(p) })),
        reveal: `${glyphImg(c)}<div class="grow"><b>Үгийн ${c.positions.map((p) => POS_SHORT[p]).join(', ')}</b> — ${esc(c.strokes.join(', '))}</div>`,
      };
    }
    return null;
  }

  function makeWordQuestion(type, w) {
    const others = sample(WORDS.filter((x) => x !== w), 3);
    const opts = shuffle([w, ...others]);
    if (type === 'word') {
      return {
        word: w,
        prompt: `<div class="q">Энэ юу гэсэн үг вэ?</div>${mong(w.mong, 'word-mong')}`,
        cols: 2,
        options: opts.map((o) => ({ html: `${o.emoji} ${esc(o.cyr)}`, ok: o === w })),
        reveal: `<span class="mong" style="font-size:34px;height:90px">${esc(w.mong)}</span><div class="grow"><b>${w.emoji} ${esc(w.cyr)}</b> · <i>${esc(w.latin)}</i></div><a class="btn" href="#/word/${w.id}">Үеэр нь задлах</a>`,
      };
    }
    return {
      word: w,
      prompt: `<div class="q">Монгол бичгээр яаж бичдэг вэ?</div><div class="emoji-big">${w.emoji}</div><div class="sound">${esc(w.cyr)}</div>`,
      cols: 4,
      options: opts.map((o) => ({ html: mong(o.mong), ok: o === w, aria: 'Сонголт' })),
      reveal: `<div class="grow"><b>${esc(w.cyr)}</b> — <i>${esc(w.latin)}</i></div><a class="btn" href="#/word/${w.id}">Үеэр нь задлах</a>`,
    };
  }

  function quiz({ arg: type, query }) {
    const T = QUIZ_TYPES[type];
    if (!T) return go('#/practice');
    const isWord = type === 'word' || type === 'wordpick';
    const { pool, label } = isWord ? { pool: WORDS, label: 'Үгийн сан' } : cardPool(query);
    let usable = pool;
    if (type === 'position') usable = pool.filter((c) => c.positions.length === 1);
    // сул мэдэгдсэн картуудыг түрүүлж асуух
    const weight = (x) => (isWord ? Store.word(x.id).bad - Store.word(x.id).ok : Store.card(x.id).bad - Store.card(x.id).ok) + Math.random() * 2;
    const targets = shuffle(usable).sort((a, b) => weight(b) - weight(a)).slice(0, Math.min(10, usable.length));
    const total = targets.length;
    const st = { i: 0, score: 0, answered: false, wrong: [] };

    function show() {
      const t = targets[st.i];
      const q = isWord ? makeWordQuestion(type, t) : makeQuestion(type, t);
      st.q = q; st.answered = false;
      main.innerHTML = `
        <div class="quiz">
          <div class="quiz-top">
            <a class="btn btn-ghost icon-btn" href="#/practice" aria-label="Дасгалаас гарах">✕</a>
            <div class="bar" aria-hidden="true"><i style="width:${(st.i / total) * 100}%"></i></div>
            <div class="quiz-count">${st.i + 1}/${total}</div>
          </div>
          <p class="small muted" style="text-align:center;margin-top:-8px">${T.emoji} ${T.title} · ${esc(label)}</p>
          <div class="prompt">${q.prompt}</div>
          <div class="options cols-${q.cols}" id="opts">
            ${q.options.map((o, i) => `<button class="opt" data-i="${i}" ${o.aria ? `aria-label="${esc(o.aria)} ${i + 1}"` : ''}><span class="num">${i + 1}</span>${o.html}</button>`).join('')}
          </div>
          <div id="fb"></div>
        </div>`;
      $('#opts').onclick = (e) => { const b = e.target.closest('.opt'); if (b) answer(+b.dataset.i); };
    }
    function answer(i) {
      if (st.answered) return;
      st.answered = true;
      const q = st.q;
      const ok = q.options[i].ok;
      $$('#opts .opt').forEach((b, k) => {
        b.disabled = true;
        if (q.options[k].ok) b.classList.add('correct');
        else if (k === i) b.classList.add('wrong');
      });
      if (ok) st.score++;
      else st.wrong.push(targets[st.i]);
      if (isWord) Store.answerWord(q.word.id, ok); else Store.answer(q.card.id, ok);
      $('#fb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}">
        <b>${ok ? pick(['Зөв! 🎉', 'Яг зөв! 🎉', 'Гоё байна! ⭐', 'Ёстой мундаг! 🎉']) : pick(['Энэ удаа таарсангүй. Зөв нь:', 'Бараг л таалаа! Зөв нь:', 'Зүгээр дээ, зөв нь:'])}</b>${q.reveal}
        <button class="btn btn-dark" id="next">${st.i + 1 < total ? 'Дараагийнх →' : 'Дүнгээ харах'}</button></div>`;
      $('#next').onclick = next;
      $('#next').focus();
    }
    function next() {
      st.i++;
      if (st.i < total) show(); else finish();
    }
    function finish() {
      Store.addQuiz(type, `${T.title} · ${label}`, st.score, total);
      const pct = st.score / total;
      const stars = pct >= .9 ? 3 : pct >= .6 ? 2 : pct > 0 ? 1 : 0;
      main.innerHTML = `
        <div class="quiz panel result">
          <div class="stars" aria-label="${stars} од">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
          <div class="score">${st.score}/${total}</div>
          <p class="muted">${pct >= .9 ? 'Гайхалтай! Чи үеүдээ үнэхээр сайн таньдаг болжээ.' : pct >= .6 ? 'Сайн байна! Алдсан хэдээ нэг давтчихвал бүр гоё болно.' : 'Зүгээр дээ, эхэндээ хүн бүр ингэдэг. Картаа нэг давтаад дахиад оролдоод үзье.'}</p>
          ${st.wrong.length ? `<h3>Дахин харах ${isWord ? 'үгс' : 'үеүд'}</h3><div class="mistakes">${st.wrong.map((x) => isWord
            ? `<figure><span class="mong" style="font-size:30px;height:80px;margin:0 auto;display:block">${esc(x.mong)}</span><figcaption>${x.emoji} ${esc(x.cyr)}</figcaption></figure>`
            : `<figure>${glyphImg(x)}<figcaption>${esc(cardLabel(x))}</figcaption></figure>`).join('')}</div>` : ''}
          <div class="hero-actions" style="justify-content:center">
            <button class="btn btn-primary" id="again">↻ Дахин тоглох</button>
            ${st.wrong.length && !isWord ? `<a class="btn" href="#/cards?ids=${st.wrong.map((x) => x.id).join(',')}">🃏 Алдсан картаа давтах</a>` : ''}
            <a class="btn" href="#/practice">Өөр дасгал сонгох</a>
          </div>
        </div>`;
      $('#again').onclick = render;
    }
    show();
    return onKey((e) => {
      if (!st.q) return;
      const n = parseInt(e.key, 10);
      if (!st.answered && n >= 1 && n <= st.q.options.length) answer(n - 1);
      else if (st.answered && e.key === 'Enter' && document.activeElement?.id !== 'next') next();
    });
  }

  // =========================================================
  // ХОС ОЛОХ
  // =========================================================
  function match({ query }) {
    const { pool, label } = cardPool(query);
    const PAIRS = Math.min(6, pool.length);
    const key = (c) => c.sound + '|' + c.positions.join('');
    const chosen = [];
    const seen = new Set();
    for (const c of shuffle(pool)) { if (chosen.length >= PAIRS) break; if (!seen.has(key(c))) { seen.add(key(c)); chosen.push(c); } }
    const tiles = shuffle([
      ...chosen.map((c) => ({ id: c.id, kind: 'g', html: glyphImg(c) })),
      ...chosen.map((c) => ({ id: c.id, kind: 't', html: `<span>${esc(c.sound)}</span><span class="pos">үгийн ${c.positions.map((p) => POS_SHORT[p]).join(', ')}</span>` })),
    ]);
    const st = { sel: null, moves: 0, done: 0, t0: Date.now(), lock: false };
    main.innerHTML = `
      <div class="page-head">
        <div><h1>🧩 Хос олох</h1><p class="muted">Нэг үсгийг дараад, түүнтэй таарах үеийг дар. · ${esc(label)}</p></div>
        <div class="spacer"></div>
        <div class="small muted" id="mt-stat">Оролдлого: 0</div>
        <a class="btn" href="#/practice">← Буцах</a>
      </div>
      <div class="match-grid" id="mt">${tiles.map((t, i) => `<button class="tile" data-i="${i}">${t.html}</button>`).join('')}</div>`;
    $('#mt').onclick = (e) => {
      const b = e.target.closest('.tile');
      if (!b || st.lock || b.classList.contains('done')) return;
      const t = tiles[+b.dataset.i];
      if (st.sel === null) { st.sel = +b.dataset.i; b.classList.add('sel'); return; }
      if (st.sel === +b.dataset.i) { b.classList.remove('sel'); st.sel = null; return; }
      const a = tiles[st.sel];
      const ab = $(`.tile[data-i="${st.sel}"]`);
      st.moves++;
      $('#mt-stat').textContent = `Оролдлого: ${st.moves}`;
      if (a.id === t.id && a.kind !== t.kind) {
        [ab, b].forEach((x) => { x.classList.remove('sel'); x.classList.add('done'); x.disabled = true; });
        st.sel = null; st.done++;
        if (st.done === chosen.length) setTimeout(finish, 400);
      } else {
        st.lock = true;
        [ab, b].forEach((x) => x.classList.add('miss'));
        setTimeout(() => { [ab, b].forEach((x) => x.classList.remove('miss', 'sel')); st.sel = null; st.lock = false; }, 650);
      }
    };
    function finish() {
      const secs = Math.round((Date.now() - st.t0) / 1000);
      const score = Math.max(0, Math.round((chosen.length / st.moves) * chosen.length));
      Store.addQuiz('match', `Хос олох · ${label}`, score, chosen.length);
      main.innerHTML = `<div class="quiz panel result">
        <div class="stars">${'⭐'.repeat(st.moves <= chosen.length + 2 ? 3 : st.moves <= chosen.length * 2 ? 2 : 1)}</div>
        <div class="score">${chosen.length} хос</div>
        <p class="muted">Бүгдийг нь оллоо! ${st.moves} удаа оролдож, ${secs} секундэд дуусгалаа.</p>
        <div class="hero-actions" style="justify-content:center">
          <button class="btn btn-primary" id="again">↻ Дахин тоглох</button><a class="btn" href="#/practice">Өөр дасгал сонгох</a>
        </div></div>`;
      $('#again').onclick = render;
    }
  }

  // =========================================================
  // ҮГ БҮТЭЭХ
  // =========================================================
  function build() {
    const list = sample(WORDS.filter((w) => w.pieces.length >= 2), 8);
    const st = { i: 0, score: 0, step: 0, misses: 0 };
    function show() {
      const w = list[st.i];
      st.step = 0; st.misses = 0;
      const extra = sample(
        WORDS.flatMap((x) => x.pieces).filter((p) => !w.pieces.some((q) => q.text === p.text)),
        Math.min(3, 1 + Math.floor(w.pieces.length / 2)),
      ).map((p, k) => ({ ...p, pos: ['s', 'm', 'e'][k % 3], fake: true }));
      const opts = shuffle([...w.pieces.map((p, k) => ({ ...p, k })), ...extra]);
      main.innerHTML = `
        <div class="quiz">
          <div class="quiz-top">
            <a class="btn btn-ghost icon-btn" href="#/practice" aria-label="Дасгалаас гарах">✕</a>
            <div class="bar"><i style="width:${(st.i / list.length) * 100}%"></i></div>
            <div class="quiz-count">${st.i + 1}/${list.length}</div>
          </div>
          <div class="builder">
            <div class="build-target" aria-live="polite">
              <div class="emoji-big" style="font-size:48px">${w.emoji}</div>
              <b>${esc(w.cyr)}</b>
              <span class="mong" id="bt-word" lang="mn-Mong"></span>
            </div>
            <div>
              <h2>Үеүдийг дарааллаар нь сонго</h2>
              <p class="muted small">Монгол бичгийг дээрээс доош бичдэг шүү дээ. Тиймээс эхний үеэс нь эхлээд дарааллаар нь сонгоорой. Эхний үе нь <b>үгийн эхний</b> хэлбэртэй байх ёстой.</p>
              <div class="pieces" id="bt-opts">
                ${opts.map((p, i) => `<button class="piece" data-i="${i}">${mong(pieceForm(p.text, p.pos))}<small>${POS_SHORT[p.pos]}</small></button>`).join('')}
              </div>
              <div id="fb"></div>
            </div>
          </div>
        </div>`;
      $('#bt-opts').onclick = (e) => {
        const b = e.target.closest('.piece'); if (!b || b.disabled || st.step >= w.pieces.length) return;
        const p = opts[+b.dataset.i];
        const need = w.pieces[st.step];
        if (!p.fake && p.text === need.text && p.pos === need.pos) {
          b.disabled = true;
          st.step++;
          $('#bt-word').textContent = w.pieces.slice(0, st.step).map((x) => x.text).join('') + (st.step < w.pieces.length ? '\u200D' : '');
          if (st.step === w.pieces.length) done(w);
        } else {
          st.misses++;
          b.classList.add('miss', 'shake');
          setTimeout(() => b.classList.remove('miss', 'shake'), 450);
        }
      };
    }
    function done(w) {
      const ok = st.misses === 0;
      if (ok) st.score++;
      Store.answerWord(w.id, ok);
      $('#fb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}"><b>${ok ? 'Нэг ч алдаагүй! 🎉' : 'Болчихлоо!'}</b>
        <div class="grow">${esc(w.cyr)} — <i>${esc(w.latin)}</i>${ok ? '' : ` · ${st.misses} удаа алдсан`}</div>
        <button class="btn btn-dark" id="next">${st.i + 1 < list.length ? 'Дараагийнх →' : 'Дүнгээ харах'}</button></div>`;
      $('#next').onclick = () => { st.i++; st.i < list.length ? show() : finish(); };
      $('#next').focus();
    }
    function finish() {
      Store.addQuiz('build', 'Үг бүтээх', st.score, list.length);
      main.innerHTML = `<div class="quiz panel result">
        <div class="score">${st.score}/${list.length}</div>
        <p class="muted">үгийг нэг ч алдаагүй бүтээлээ</p>
        <div class="hero-actions" style="justify-content:center">
          <button class="btn btn-primary" id="again">↻ Дахин тоглох</button><a class="btn" href="#/words">📚 Үгийн сан</a>
        </div></div>`;
      $('#again').onclick = render;
    }
    show();
  }

  // =========================================================
  // ҮГИЙН САН
  // =========================================================
  function words({ query }) {
    const cat = query.get('cat') || 'all';
    const list = cat === 'all' ? WORDS : WORDS.filter((w) => w.cat === cat);
    main.innerHTML = `
      <div class="page-head">
        <div><h1>Үгийн сан</h1><p class="muted">${WORDS.length} үг байна. Аль нэг дээр нь дараад ямар үеүдээс бүтсэнийг нь хараарай.</p></div>
        <div class="spacer"></div>
        <a class="btn" href="#/quiz/word">📖 Үг унших</a><a class="btn btn-primary" href="#/build">🧱 Үг бүтээх</a>
      </div>
      <div class="chips" style="margin-bottom:16px">
        <a class="chip" href="#/words" aria-pressed="${cat === 'all'}">Бүгд</a>
        ${WORD_CATEGORIES.map((c) => `<a class="chip" href="#/words?cat=${c.key}" aria-pressed="${cat === c.key}">${esc(c.label)}</a>`).join('')}
      </div>
      <div class="words">
        ${list.map((w) => `<a class="word" href="#/word/${w.id}">${mong(w.mong)}<div><div class="e">${w.emoji}</div><b>${esc(w.cyr)}</b><small>${esc(w.latin)}</small></div></a>`).join('')}
      </div>`;
  }

  function wordDetail({ arg }) {
    const w = WORDS.find((x) => x.id === +arg);
    if (!w) return go('#/words');
    const idx = WORDS.indexOf(w);
    const prev = WORDS[idx - 1], next = WORDS[idx + 1];
    main.innerHTML = `
      <div class="page-head">
        <a class="btn btn-ghost" href="#/words">← Үгийн сан</a><div class="spacer"></div>
        ${prev ? `<a class="btn icon-btn" href="#/word/${prev.id}" aria-label="Өмнөх үг">←</a>` : ''}
        ${next ? `<a class="btn icon-btn" href="#/word/${next.id}" aria-label="Дараах үг">→</a>` : ''}
      </div>
      <div class="word-detail">
        <div class="panel" style="display:flex;flex-direction:column;align-items:center;gap:8px">${mong(w.mong, 'huge')}</div>
        <div>
          <div style="font-size:56px;line-height:1">${w.emoji}</div>
          <h1 style="margin-top:8px">${esc(w.cyr)}</h1>
          <p class="muted">Галиг: <i>${esc(w.latin)}</i> · ${esc(WORD_CATEGORIES.find((c) => c.key === w.cat).label)}</p>
          <h2>Ямар үеүдээс бүтсэн бэ?</h2>
          <p class="small muted">Энэ үгийг флаш картын үеүдэд хуваалаа. Картын дугаартай үе дээр дарвал тэр карт нь нээгдэнэ.</p>
          <div class="piece-row">
            ${w.pieces.map((p) => {
              const c = p.card ? cardById(p.card) : null;
              const inner = `${mong(pieceForm(p.text, p.pos))}<div><b>${esc(pieceName(p.text))}</b><small>үгийн ${POS_SHORT[p.pos]}${c ? ` · карт №${c.id}` : ''}</small></div>`;
              return c ? `<a class="piece-card" href="#/cards?ids=${c.id}">${inner}</a>` : `<div class="piece-card">${inner}</div>`;
            }).join('')}
          </div>
        </div>
      </div>`;
  }

  // =========================================================
  // БИЧГИЙН ЗУРААС
  // =========================================================
  function strokes() {
    main.innerHTML = `
      <div class="page-head"><div><h1>Бичгийн зураасны нэрс</h1><p class="muted">Флаш картын урд талд гардаг зураасны нэрс энд байна. Аль нэг дээр нь дарвал тэр зураастай бүх үеийг картаар нь үзүүлнэ.</p></div></div>
      <div class="strokes-list">
        ${STROKES.map((s) => `<a class="stroke-item" href="#/cards?stroke=${encodeURIComponent(s.name)}">
          <b>${esc(s.name)}</b> <span class="muted small">· ${s.cards.length} үе</span>
          <div class="thumbs">${s.cards.slice(0, 5).map((c) => glyphImg(c)).join('')}</div></a>`).join('')}
      </div>`;
  }

  // =========================================================
  // АХИЦ
  // =========================================================
  function progress() {
    const mastered = CARDS.filter((c) => Store.mastered(c.id)).length;
    const rows = GROUPS.map((g) => {
      const cs = CARDS.filter((c) => c.group === g.key);
      const m = cs.filter((c) => Store.mastered(c.id)).length;
      return `<div class="group-row"><a href="#/cards?group=${g.key}&mode=learn"><b>${esc(g.label)}</b></a><div class="bar"><i style="width:${(m / cs.length) * 100}%"></i></div><span class="small muted">${m}/${cs.length}</span></div>`;
    }).join('');
    const weak = CARDS.filter((c) => Store.card(c.id).bad > Store.card(c.id).ok).sort((a, b) => Store.card(b.id).bad - Store.card(a.id).bad).slice(0, 12);
    const qz = Store.quizzes.slice(0, 12);
    main.innerHTML = `
      <div class="page-head"><div><h1>Миний ахиц</h1><p class="muted">Чиний ахиц зөвхөн энэ төхөөрөмж дээр хадгалагдаж байгаа.</p></div></div>
      <div class="stats">
        <div class="stat"><b>${mastered}/${CARDS.length}</b><span>Цээжилсэн үе</span></div>
        <div class="stat"><b>${CARDS.filter((c) => Store.card(c.id).seen).length}</b><span>Үзсэн карт</span></div>
        <div class="stat"><b>${Store.quizzes.length}</b><span>Хийсэн дасгал</span></div>
        <div class="stat"><b>${Store.streak} 🔥</b><span>Өдөр тасралтгүй</span></div>
      </div>
      <div class="grid grid-2">
        <div class="panel"><h2>Бүлэг бүрээр</h2>${rows}</div>
        <div class="panel">
          <h2>Дахиад харах үеүд</h2>
          ${weak.length ? `<div class="mistakes" style="justify-content:flex-start">${weak.map((c) => `<figure>${glyphImg(c)}<figcaption>${esc(cardLabel(c))}</figcaption></figure>`).join('')}</div>
            <a class="btn btn-primary" href="#/cards?ids=${weak.map((c) => c.id).join(',')}">🃏 Эдгээрийг давтъя</a>`
            : '<p class="muted">Дасгал дээр алдсан үеүд чинь энд цуглана. Одоохондоо хоосон байна 👍</p>'}
        </div>
      </div>
      <div class="panel" style="margin-top:16px">
        <h2>Сүүлийн дасгалууд</h2>
        ${qz.length ? `<table class="table"><thead><tr><th>Огноо</th><th>Дасгал</th><th>Оноо</th></tr></thead><tbody>
          ${qz.map((q) => `<tr><td>${new Date(q.date).toLocaleDateString('mn-MN')}</td><td>${esc(q.label)}</td><td><b>${q.score}/${q.total}</b></td></tr>`).join('')}
          </tbody></table>` : '<div class="empty">Одоохондоо дасгал хийгээгүй байна. <a href="#/practice">Эхний дасгалаа хийх</a></div>'}
      </div>
      <div style="margin-top:20px" id="reset-zone"><button class="btn btn-bad" id="reset">Ахицаа тэглэх</button></div>`;
    // Хөтчийн confirm() цонхыг зарим орчин хаадаг тул хуудсан дээрээ баталгаажуулна
    $('#reset').onclick = () => {
      $('#reset-zone').innerHTML = `<div class="note" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">
        <span class="grow">Цээжилсэн карт, дасгалын түүх бүгд устаж, эхнээсээ эхэлнэ. Итгэлтэй байна уу?</span>
        <button class="btn btn-bad" id="reset-yes">Тийм, тэглэх</button><button class="btn" id="reset-no">Болих</button></div>`;
      $('#reset-yes').onclick = () => { Store.reset(); toast('Ахиц тэглэгдлээ. Шинээр эхэлцгээе!'); render(); };
      $('#reset-no').onclick = render;
      $('#reset-no').focus();
    };
  }

  // =========================================================
  // АРГА ЗҮЙ
  // =========================================================
  function method() {
    const counts = GROUPS.map((g) => `<tr><td>${esc(g.label)}</td><td>${CARDS.filter((c) => c.group === g.key).length}</td></tr>`).join('');
    main.innerHTML = `
      <article class="prose">
        <h1>Арга зүй</h1>
        <p class="muted">Цахим флаш карт болон интерактив дасгал ашиглан үндэсний бичгийн үеийг таньж, үгийн санг нэмэгдүүлэх арга зүй</p>

        <h2>Зорилго</h2>
        <p>Сурагч монгол бичгийн үе <b>үгийн эхэнд, дунд, адагт</b> ямар хэлбэртэй бичигддэгийг ялгаж таньдаг, бичгийн зураасны нэрийг мэддэг болно. Тэгээд таньсан үеүдээрээ үг уншиж, бүтээж байж үгийн сангаа аяндаа баяжуулна.</p>

        <h2>Флаш картын бүтэц</h2>
        <ul>
          <li><b>Урд тал — «Би ямар үе вэ?»</b>: тухайн хэлбэрийг бүрдүүлэх бичгийн зураасны нэрс (титэм, шүд, гэдэс, шилбэ, нум, сүүл, цацлага г.м.).</li>
          <li><b>Ар тал — хариу</b>: үгийн аль хэсэгт бичигдэх (эхэнд, дунд, адагт), ямар үе болох, монгол бичгийн дүрс.</li>
          <li>Нийт <b>${CARDS.length}</b> карт <b>${GROUPS.length}</b> бүлэгт хуваагдана. Бүлэг бүр өөрийн өнгө, баатартай болохоор хүүхдүүд бүлгээ амархан санана.</li>
        </ul>

        <h2>Хичээлийн 5 үе шат</h2>
        <ol>
          <li><b>Таних.</b> Картын урд талын зураасны нэрийг чангаар уншаад, дүрсийг нь толгойдоо зурж үзэн ямар үе болохыг таана.</li>
          <li><b>Шалгах.</b> Картаа эргүүлж хариугаа шалгана. Таасан бол «Мэдлээ», таагаагүй бол «Давтах» дарна.</li>
          <li><b>Бататгах.</b> Дасгалаар мэдсэнээ бататгана: «Үеийг тань», «Зураасаар тань», «Үсгийг ол», «Хаана бичигдэх вэ?», «Хос олох».</li>
          <li><b>Хэрэглэх.</b> Таньсан үеүдээ үгтэй холбож, «Үг унших», «Үгийг монгол бичгээр ол», «Үг бүтээх» дасгал хийнэ.</li>
          <li><b>Давтах.</b> Цээжлээгүй картуудаа Лейтнерийн хайрцгийн аргаар дахин давтана. Алдсан үеүд «Ахиц» хэсэгт цуглаж байдаг.</li>
        </ol>

        <h2>Лейтнерийн хайрцгийн арга</h2>
        <p>Карт бүр 1-ээс 5 хүртэлх дугаартай хайрцагт байрлана. Зөв таньсан карт дараагийн хайрцаг руу ахиж, буруу таньсан нь 1-р хайрцагтаа буцна. «Цээжлээгүй» горимд бага дугаартай хайрцгийн картууд түрүүлж гардаг тул сурагч сайн мэдэхгүй байгаа үеүдээ илүү олон давтдаг.</p>

        <h2>Багш нарт: 40 минутын хичээлийн жишээ</h2>
        <table class="table">
          <thead><tr><th>Хугацаа</th><th>Үйл ажиллагаа</th></tr></thead>
          <tbody>
            <tr><td>5 мин</td><td>Өмнөх хичээлийн үеүдийг «Хос олох» тоглоомоор сэргээх</td></tr>
            <tr><td>10 мин</td><td>Шинэ бүлгийн флаш картыг ангиараа (проектороор) уншиж танилцах</td></tr>
            <tr><td>10 мин</td><td>Хосоороо «Зураасаар тань», «Хаана бичигдэх вэ?» дасгал хийх</td></tr>
            <tr><td>10 мин</td><td>Тухайн үеүдтэй үгийг үгийн сангаас олж, «Үг бүтээх» дасгал хийх</td></tr>
            <tr><td>5 мин</td><td>«Ахиц» хэсгээс алдсан үеүдийг харж, гэрийн даалгавар өгөх</td></tr>
          </tbody>
        </table>

        <h2>Бүлэг тус бүрийн картын тоо</h2>
        <table class="table" style="max-width:320px"><thead><tr><th>Бүлэг</th><th>Карт</th></tr></thead><tbody>${counts}</tbody></table>

        <h2>Утсаараа нээх</h2>
        <div class="qr-row">
          <img class="qr" src="assets/img/qr.png" width="180" height="180" alt="flash-card-lilac.vercel.app сайтын QR код">
          <p>Утасныхаа камераар QR кодыг уншуулаад сайтыг шууд нээгээрэй. Хичээл дээр проектороор харуулахад тохиромжтой.<br><a href="https://flash-card-lilac.vercel.app" target="_blank" rel="noopener">flash-card-lilac.vercel.app</a></p>
        </div>

        <h2>Хэрэглэх заавар</h2>
        <ul>
          <li>Компьютер, таблет, утасны хөтчөөр нээгээд л ашиглана. Файлыг нь татаж аваад index.html-ийг нээвэл интернэтгүй ч ажиллана.</li>
          <li>Ахиц тухайн төхөөрөмж дээрээ хадгалагдана. Өөр утас, компьютерт шилжихгүй.</li>
          <li>Товчлуур: <span class="kbd">Space</span> карт эргүүлэх, <span class="kbd">←</span>/<span class="kbd">→</span> шилжих, <span class="kbd">1</span>–<span class="kbd">4</span> хариулт сонгох.</li>
        </ul>
        <p class="hint">Монгол бичгийн бүх үсэг, үгийг Unicode стандартаар бичиж, нээлттэй Noto Sans Mongolian фонтоор (SIL OFL лиценз) зурж байна.</p>
      </article>`;
  }

  render();
})();
