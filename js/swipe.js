/* =========================================================
 * swipe.js — a lesson as a stack of cards you swipe up, one at a time (#/swipe/<n>)
 *
 * The cards come from the lesson page (js/lessons.js), so nothing is written twice:
 *   cover (title + lead) → one card per heading (its text and its figure) → each animation →
 *   a link to the binary help page (lessons 21-24) → key points → each check question → each term of the lesson → the end
 * On a card:  わからない  marks it to look at again (shown at the end)
 *             a term: 覚えた / まだ  (まだ puts it into today's review, as a wrong answer in the quiz does)
 *             a check question: the same answers as on the lesson page (netw.checks)
 * Where you are is kept per lesson (netw.swipe), by card number, so switching language keeps it.
 * On a wide screen (PC) two columns are added: left the list of the cards (seen ✓ / marked ⚑, click to jump),
 * right the terms on the card you are looking at, with their meaning.
 * ========================================================= */
let X;                       /* what student.js hands over */
const POS = 'netw.swipe';
const swMap = () => X.Store.get(POS, {}) || {};
const swOf = n => swMap()[n] || {};
function swSet(n, patch) { const m = swMap(); m[n] = { ...(m[n] || {}), ...patch }; X.Store.set(POS, m); }

/** the cards of lesson n, in order */
export function swipeDeck(n) {
  const blocks = X.LESSON_PAGES[n] || [], cards = [];
  const words = X.lessonWords(n);
  let cur = null, lead = null;
  const close = () => { if (cur) cards.push(cur); cur = null; };
  for (const b of blocks) {
    if (b.lead) lead = b.lead;
    else if (b.h) { close(); cur = { kind: 'sec', h: b.h, ps: [], fig: null }; }
    else if (b.p) { if (!cur) cur = { kind: 'sec', h: null, ps: [], fig: null }; cur.ps.push(b.p); }
    else if (b.fig) {
      if (cur && !cur.fig) cur.fig = b;
      else { const h = cur ? cur.h : null; close(); cards.push({ kind: 'sec', h, ps: [], fig: b, more: true }); }
    }
    else if (b.demo) { const h = cur ? cur.h : null; close(); cards.push({ kind: 'demo', demo: b.demo, opts: b.opts || {}, h }); }
    else if (b.help) { close(); cards.push({ kind: 'help' }); }   /* lessons 21-24: a way to the binary help page */
    else if (b.points) { close(); cards.push({ kind: 'points', count: b.points }); }
    else if (b.check) { close(); for (let i = 1; i <= b.check; i++) cards.push({ kind: 'check', i }); }
  }
  close();
  cards.unshift({ kind: 'cover', lead });
  words.forEach(w => cards.push({ kind: 'term', id: w.id }));
  cards.push({ kind: 'end' });
  return cards.map((c, i) => ({ ...c, no: i }));
}

const k = (n, key) => `ls.${n}.${key}`;
const own = n => X.lessonWords(n).map(w => w.id);
const txt = (n, key) => X.autoLink(X.linkTerms(X.bi(k(n, key))), own(n));

function flagBtn(n, c) {
  const on = (swOf(n).flags || []).includes(c.no);
  return `<button class="sw-flag ${on ? 'on' : ''}" data-act="swFlag" data-no="${c.no}" aria-pressed="${on}">${X.I.flag}<span>${X.H(on ? 'sw.unsureOn' : 'sw.unsure')}</span></button>`;
}
/* the "not sure" button floats at the bottom; on an animation (taller, with its own buttons) it sits at the top instead */
const railHTML = (n, c) => ['sec', 'points'].includes(c.kind) ? `<div class="sw-rail">${flagBtn(n, c)}</div>` : '';

function checkCard(n, i) {
  const m = X.checkMap(), id = `${n}.${i}`, pick = m[id], rot = (n * 7 + i * 5) % 3;
  const order = ['a', 'b', 'c'].map((_, j, arr) => arr[(j + rot) % 3]);
  if ((n + i) % 2) order.reverse();
  const opts = order.map(o => `<button class="ck-opt ${pick ? (o === 'a' ? 'ok' : o === pick ? 'ng' : 'dim') : ''}" data-act="swCheck" data-id="${id}" data-o="${o}" ${pick ? 'disabled' : ''}>${pick ? (o === 'a' ? X.I.check : o === pick ? X.I.x : '') : ''}<span>${X.bi(k(n, `c${i}${o}`))}</span></button>`).join('');
  return `<p class="sw-kicker">${X.I.quiz}${X.H('lsn.check')} · Q${i}</p>
    <p class="sw-q">${X.autoLink(X.bi(k(n, `c${i}q`)))}</p><div class="ck-opts">${opts}</div>
    ${pick ? `<p class="ck-x ${pick === 'a' ? 'ok' : 'ng'}"><b>${X.H(pick === 'a' ? 'quiz.ok' : 'quiz.ng')}</b> ${X.autoLink(X.bi(k(n, `c${i}x`)))}</p>` : ''}`;
}

function termCard(n, id) {
  const w = X.WORD_BY_ID[id], got = (swOf(n).got || {})[id];
  return `<p class="sw-kicker">${X.I.list}${X.H('sw.term')}</p>
    <div class="sw-term" style="--gc:var(--g-${w.group})"><div class="sw-term-w">${X.termHTML(w)}</div><div>${X.enNameB(w)}${X.localName(w)}</div>
      ${w.full && w.full !== w.en ? `<p class="fn-mini" lang="en">${X.boldInitials(w.full)}</p>` : ''}
      <p class="sw-term-d">${X.bi(`w.${id}.desc`)}</p>${X.speakBtn(w)}</div>
    <div class="sw-got"><button class="btn ${got === false ? 'btn-primary' : 'btn-ghost'}" data-act="swGot" data-id="${id}" data-ok="0">${X.I.repeat}${X.H('sw.notYet')}</button>
      <button class="btn ${got === true ? 'btn-primary' : 'btn-ghost'}" data-act="swGot" data-id="${id}" data-ok="1">${X.I.check}${X.H('sw.got')}</button></div>`;
}

function endCard(n, deck) {
  const st = swOf(n), m = X.checkMap(), checks = deck.filter(c => c.kind === 'check'), terms = deck.filter(c => c.kind === 'term');
  const right = checks.filter(c => m[`${n}.${c.i}`] === 'a').length, got = terms.filter(c => (st.got || {})[c.id] === true).length;
  const flags = (st.flags || []).filter(no => deck[no]).sort((a, b) => a - b);
  const label = c => c.kind === 'points' ? X.H('lsn.points') : c.kind === 'demo' ? X.H('demo.' + c.demo) : c.h ? X.H(k(n, c.h)) : X.H('lesson.' + n);
  const nx = X.navNext(n), hasNext = nx && X.hasPage(nx);
  return `<div class="sw-end"><div class="sw-end-mark">${X.I.check}</div><h2>${X.H('sw.done')}</h2><p class="muted">${X.H('sw.doneSub', { n })}</p>
    <ul class="sw-stats">${checks.length ? `<li>${X.I.quiz}${X.H('sw.checkScore', { n: right, m: checks.length })}</li>` : ''}${terms.length ? `<li>${X.I.list}${X.H('sw.wordsGot', { n: got, m: terms.length })}</li>` : ''}</ul>
    ${terms.length ? `<div class="sw-map"><b>${X.I.list}${X.H('map.newCells')}</b>${X.miniMapHTML({ lit: terms.map(c => c.id), showCount: false })}${X.placesHTML(terms.map(c => c.id))}</div>` : ''}
    <div class="sw-flags"><b>${X.I.flag}${X.H('sw.flagged')}</b>${flags.length ? `<div class="sw-flag-list">${flags.map(no => `<button class="chip" data-act="swGo" data-no="${no}">${label(deck[no])}</button>`).join('')}</div>` : `<p class="muted small">${X.H('sw.noFlag')}</p>`}</div>
    <div class="sw-end-btns">${hasNext ? `<a class="btn btn-primary" href="#/swipe/${nx}">${X.H('sw.nextLesson')}${X.I.next}</a>` : ''}
      <a class="btn btn-ghost" href="#/lesson/${n}/quiz">${X.I.quiz}${X.H('lsn.quizGo')}</a>
      <button class="btn btn-ghost" data-act="swGo" data-no="0">${X.I.reset}${X.H('sw.again')}</button>
      <a class="btn btn-ghost" href="#/lesson/${n}">${X.I.book}${X.H('sw.readPage')}</a></div></div>`;
}

function cardInner(n, c, deck) {
  if (c.kind === 'cover') {
    const ch = X.CHAPTERS.find(x => n >= x.from && n <= x.to);
    return `<div class="sw-cover"><p class="sw-kicker">${X.H('ch.' + ch.n)}</p><p class="lsn-no">${X.H('range.lesson', { n })}</p><h1>${X.bi('lesson.' + n)}</h1>
      ${c.lead ? `<p class="sw-lead">${txt(n, c.lead)}</p>` : ''}
      <p class="sw-start">${X.I.next}<span>${X.H('sw.start')}</span></p><p class="muted small">${X.H('sw.cards', { n: deck.length })} · ${X.H('sw.keys')}</p></div>`;
  }
  if (c.kind === 'sec') {
    const f = c.fig;
    return `${c.h ? `<h2 class="sw-h">${X.bi(k(n, c.h))}</h2>` : ''}
      ${f ? `<figure class="sw-fig" data-act="figZoom">${X.figLabels(X.FIGURES[f.fig](X.T))}<figcaption>${X.bi(k(n, f.cap))}</figcaption></figure>` : ''}
      ${c.ps.map(p => `<p class="sw-p">${txt(n, p)}</p>`).join('')}`;
  }
  if (c.kind === 'demo') return `<div class="sw-kick-row"><p class="sw-kicker">${X.I.play}${X.H('lsn.try')}</p>${flagBtn(n, c)}</div><h2 class="sw-h">${X.H('demo.' + c.demo)}</h2>
    <div class="sw-demo" data-demo="${c.demo}" data-opts='${X.esc(JSON.stringify(c.opts))}'><div class="loading"><div class="spinner"></div></div></div>`;
  if (c.kind === 'points') return `<p class="sw-kicker">${X.I.bulb}${X.H('lsn.points')}</p><ol class="sw-points">${Array.from({ length: c.count }, (_, i) => `<li>${txt(n, 'pt' + (i + 1))}</li>`).join('')}</ol>`;
  if (c.kind === 'help') return `<p class="sw-kicker">${X.I.bulb}${X.H('help.badge')}</p><h2 class="sw-h">${X.H('help.cardTitle')}</h2><p>${X.bi('help.cardSub')}</p>
    <a class="sw-entry card" href="#/help"><span class="sw-entry-i">${X.I.book}</span><span><b>${X.H('help.open')}</b></span>${X.I.next}</a>
    <a class="sw-entry card" href="#/drill"><span class="sw-entry-i mono">01</span><span><b>${X.H('dr.open')}</b></span>${X.I.next}</a>`;
  if (c.kind === 'check') return checkCard(n, c.i);
  if (c.kind === 'term') return termCard(n, c.id);
  return endCard(n, deck);
}
const cardHTML = (n, c, deck) => `<section class="sw-card sw-k-${c.kind}" data-no="${c.no}"><div class="sw-in">${cardInner(n, c, deck)}</div>${railHTML(n, c)}</section>`;

export function swipeHTML() {
  const n = X.S.route.n;
  if (!X.lessonTextReady(n, 'swipe')) return `<main class="sw-wrap"><div class="loading"><div class="spinner"></div></div></main>`;
  const deck = swipeDeck(n);
  X.markRead(n);
  return `<main class="sw-wrap">
    <div class="sw-top"><a class="icon-btn" href="#/lesson/${n}" aria-label="${X.esc(X.T('sw.close'))}" title="${X.esc(X.T('sw.close'))}">${X.I.x}</a>
      <b class="sw-title">${X.H('range.lesson', { n })} <span>${X.H('lesson.' + n)}</span></b><span class="mono small" id="sw-count">1 / ${deck.length}</span>
      <div class="sw-bar"><i id="sw-bar" style="width:0"></i></div></div>
    <div class="sw-body"><aside class="sw-toc" id="sw-toc" aria-label="${X.esc(X.T('sw.toc'))}"></aside>
    <div class="sw-deck" id="sw-deck" tabindex="-1">${deck.map(c => cardHTML(n, c, deck)).join('')}</div>
    <aside class="sw-side" id="sw-side"></aside></div>
  </main>`;
}

/* ---------- PC: the list of cards (left) and the terms of the card (right) ---------- */
const wide = () => matchMedia('(min-width: 1024px)').matches;
function cardLabel(n, c) {
  if (c.kind === 'cover') return X.H('sw.cover');
  if (c.kind === 'sec') return c.h ? X.H(k(n, c.h)) : X.H('lesson.' + n);
  if (c.kind === 'demo') return X.H('demo.' + c.demo);
  if (c.kind === 'points') return X.H('lsn.points');
  if (c.kind === 'help') return X.H('help.title');
  if (c.kind === 'check') return `Q${c.i} ${X.H('lsn.check')}`;
  if (c.kind === 'term') return X.termHTML(X.WORD_BY_ID[c.id]);
  return X.H('sw.end');
}
const KIND_ICON = { cover: 'book', sec: 'book', demo: 'play', help: 'bulb', points: 'bulb', check: 'quiz', term: 'list', end: 'check' };
function drawToc(no) {
  const el = document.getElementById('sw-toc'); if (!el || !wide()) return;
  const n = X.S.route.n, deck = swipeDeck(n), st = swOf(n), flags = st.flags || [], seen = st.max || 0, m = X.checkMap();
  el.innerHTML = `<p class="sw-side-h">${X.H('sw.toc')}</p><ol>${deck.map(c => {
    const done = c.kind === 'check' ? !!m[`${n}.${c.i}`] : c.kind === 'term' ? (st.got || {})[c.id] !== undefined : c.no <= seen;
    return `<li><button class="sw-toc-i ${c.no === no ? 'on' : ''} ${c.kind === 'term' ? 'is-term' : ''}" data-act="swGo" data-no="${c.no}" ${c.no === no ? 'aria-current="step"' : ''}>
      <span class="sw-toc-k">${X.I[KIND_ICON[c.kind]]}</span><span class="sw-toc-t">${cardLabel(n, c)}</span>
      <span class="sw-toc-s">${flags.includes(c.no) ? `<i class="fl">${X.I.flag}</i>` : ''}${done ? `<i class="ok">${X.I.check}</i>` : ''}</span></button></li>`;
  }).join('')}</ol>`;
  const on = el.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' });
}
function drawSide(no) {
  const el = document.getElementById('sw-side'); if (!el || !wide()) return;
  const n = X.S.route.n, card = document.querySelector(`.sw-card[data-no="${no}"]`);
  let ids = card ? [...new Set([...card.querySelectorAll('[data-act="termPop"]')].map(b => b.dataset.id))].filter(id => X.WORD_BY_ID[id]) : [];
  const onCard = ids.length > 0;
  if (!onCard) ids = X.lessonWords(n).map(w => w.id);
  el.innerHTML = `<p class="sw-side-h">${X.H(onCard ? 'sw.cardTerms' : 'lsn.terms')}</p>${ids.map(id => { const w = X.WORD_BY_ID[id];
    return `<button class="sw-st" data-act="termPop" data-id="${id}" style="--gc:var(--g-${w.group})"><span class="sw-st-w">${X.termHTML(w)}</span><span class="sw-st-e">${X.enNameB(w)}${X.localName(w)}</span><span class="sw-st-d">${X.bi(`w.${id}.desc`)}</span></button>`; }).join('')}`;
}

/* where we are: the card at the top of the deck */
let lastNo = -1;
function onScroll() {
  const d = document.getElementById('sw-deck'); if (!d) return;
  const deck = swipeDeck(X.S.route.n), no = Math.max(0, Math.min(deck.length - 1, Math.round(d.scrollTop / d.clientHeight)));
  if (no === lastNo) return;
  lastNo = no;
  const cnt = document.getElementById('sw-count'), bar = document.getElementById('sw-bar');
  if (cnt) cnt.textContent = `${no + 1} / ${deck.length}`;
  if (bar) bar.style.width = `${Math.round(no / (deck.length - 1) * 100)}%`;
  swSet(X.S.route.n, { pos: no, max: Math.max(no, swOf(X.S.route.n).max || 0), ...(no === deck.length - 1 ? { done: Date.now() } : {}) });
  drawToc(no); drawSide(no);
  if (no === deck.length - 1) redraw(no);   /* the end card counts what was done */
  X.pushSoon();
}
function goTo(no, smooth = true) {
  const d = document.getElementById('sw-deck'); if (!d) return;
  d.scrollTo({ top: no * d.clientHeight, behavior: smooth ? 'smooth' : 'auto' });
}
/* draw one card again (an answer was picked) without touching the others, so animations keep running */
function redraw(no) {
  const n = X.S.route.n, deck = swipeDeck(n), el = document.querySelector(`.sw-card[data-no="${no}"]`);
  if (el && deck[no] && deck[no].kind !== 'demo') el.outerHTML = cardHTML(n, deck[no], deck);
  drawToc(lastNo);
}

/** after the page is drawn: back to the card we were at, follow the scrolling */
export function afterSwipeRender() {
  const d = document.getElementById('sw-deck'); if (!d) return;
  lastNo = -1;
  const pos = X.S.swNo != null && X.S.swN === X.S.route.n ? X.S.swNo : swOf(X.S.route.n).pos || 0;
  const deck = swipeDeck(X.S.route.n);
  /* coming back to a lesson that was finished starts from the beginning */
  goTo(pos >= deck.length - 1 ? 0 : pos, false);
  X.S.swN = X.S.route.n;
  d.addEventListener('scroll', () => { X.S.swNo = Math.round(d.scrollTop / d.clientHeight); clearTimeout(d._t); d._t = setTimeout(onScroll, 80); }, { passive: true });
  /* a mouse wheel: one notch = one card (a card whose own text is longer than the screen scrolls first) */
  let lock = 0;
  d.addEventListener('wheel', e => {
    if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX) || Math.abs(e.deltaY) < 4) return;
    const inn = e.target.closest('.sw-in');
    if (inn && (e.deltaY > 0 ? inn.scrollTop + inn.clientHeight < inn.scrollHeight - 2 : inn.scrollTop > 0)) return;
    e.preventDefault();
    if (Date.now() - lock < 650) return;
    lock = Date.now();
    goTo(Math.round(d.scrollTop / d.clientHeight) + (e.deltaY > 0 ? 1 : -1));
  }, { passive: false });
  onScroll();
  d.focus({ preventScroll: true });
}

export function swipeKey(e) {
  if (X.S.route.view !== 'swipe') return false;
  const d = document.getElementById('sw-deck'); if (!d) return false;
  const no = Math.round(d.scrollTop / d.clientHeight);
  if (['ArrowDown', 'PageDown', 'j'].includes(e.key) || (e.key === ' ' && !e.target.closest('button'))) { e.preventDefault(); goTo(no + 1); return true; }
  if (['ArrowUp', 'PageUp', 'k'].includes(e.key)) { e.preventDefault(); goTo(no - 1); return true; }
  if (e.key === 'Escape' && !document.getElementById('fz')) { location.hash = '#/lesson/' + X.S.route.n; return true; }
  return false;
}

export function installSwipe(ctx) {
  X = ctx;
  matchMedia('(min-width: 1024px)').addEventListener('change', () => { if (X.S.route.view === 'swipe') { drawToc(lastNo); drawSide(lastNo); } });
  Object.assign(X.actions, {
    swFlag(el) {
      const n = X.S.route.n, no = +el.dataset.no, f = new Set(swOf(n).flags || []);
      f.has(no) ? f.delete(no) : f.add(no);
      swSet(n, { flags: [...f] }); X.pushSoon();
      const on = f.has(no); el.classList.toggle('on', on); el.setAttribute('aria-pressed', on);
      el.querySelector('span').innerHTML = X.H(on ? 'sw.unsureOn' : 'sw.unsure');
      drawToc(lastNo);
    },
    swGot(el) {
      const n = X.S.route.n, id = el.dataset.id, ok = el.dataset.ok === '1', got = { ...(swOf(n).got || {}) };
      if (got[id] !== ok) { X.recordAnswer(X.S.progress, id, ok, false); X.save(); }
      got[id] = ok; swSet(n, { got });
      const no = +el.closest('.sw-card').dataset.no;
      redraw(no); setTimeout(() => goTo(no + 1), 250);
    },
    swCheck(el) {
      const m = X.checkMap(); m[el.dataset.id] = el.dataset.o; X.Store.set('netw.checks', m); X.pushSoon(); X.logCheck(el.dataset.id, el.dataset.o);
      redraw(+el.closest('.sw-card').dataset.no);
    },
    swGo(el) { goTo(+el.dataset.no); },
  });
}
