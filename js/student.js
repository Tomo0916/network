/* =========================================================
 * student.js — the student app (index.html)
 *
 * Routes:  #/            home
 *          #/words        word list          #/cards   flashcards
 *          #/quiz         4-choice quiz      #/sort    sorting game
 *          #/review       today's review     #/demos/<id>  animations
 *          #/class        join a class       #/task    the class assignment   #/quick  the quick test   #/battle  the quiz battle
 *          #/text         the textbook contents (lessons)   #/lesson/<n>  the explanation page of a lesson
 *          #/swipe/<n>    the lesson as cards to swipe up, one at a time (js/swipe.js)
 *          #/me           じぶん: progress, strength by chapter, settings
 * The menu has four places: 学習 (#/ the lessons as a path) · 復習 (#/practice) · クラス (#/class) · じぶん (#/me)
 *          #/help         help page: binary and subnets (補習)   #/drill   binary and subnet drill
 * URL options:  ?lang=vi   ?range=lesson-13   ?present=1   ?class=<class code>
 * Progress is stored by word id, so switching language never touches it.
 * ========================================================= */
import { LANGS, loadLang, loadText, textReady, detectLang, htmlLang, t, th, esc } from './i18n.js';
import { WORDS, WORD_BY_ID } from './words.js';
import { GROUP_BY_ID, DEMOS, CHAPTERS, LESSONS } from './groups.js';
import { LESSON_PAGES, hasPage, termRefs, PAGE_LIST, HELP_PAGES, HELP_FOR } from './lessons.js';
import { DRILL_SETS, makeDrill, isRight, PLACES } from './drill.js';
import { FIGURES, termLabels } from './figures.js';
import { STAGES, CMDS, FLOW, LINKS, JOURNEY } from './roadmap.js';
import { RANGES, RANGE_SETS, isRange, wordsIn, groupsIn, makeQuiz, makeSort, poolSize, taskQuiz, taskKey, qidOf, quickQuiz, ckKey, quizLessons } from './quiz.js';
import { FACT_BY_ID } from './facts.js';
import { Store, loadSettings, saveSettings, loadProgress, saveProgress, recordAnswer, dueWords } from './store.js';
import * as BE from './backend.js';
import { I, applySettings, langSelect, langOptions, modal, closeModal, seededRandom, toast, shuffle } from './ui.js';
import { termHTML, enName, rangeLabel as rangeLabelOf, rangeOptions, speakBtn as speakBtnOf, speak, canSpeak, choiceHTML } from './common.js';
import { installMap, mapHTML, miniMapHTML, placesHTML, vsLinksOf, factsHTML } from './map.js';
import { installSwipe, swipeHTML, afterSwipeRender, swipeKey, swipeDeck } from './swipe.js';
import { installBattle, battleHTML, battleBanner, battleChanged, battleBoard, battleKey, battleOf } from './battle-st.js';

const S = {
  settings: loadSettings(null),
  progress: loadProgress(),
  route: { view: 'home' },
  cards: { i: 0, flipped: false, onlyNew: false },
  quiz: null,
  sort: null,
  query: '',
  /* class: cls = what this browser remembers ({id, code, name, nick}); klass = the class row as last read */
  cls: Store.get('netw.class', null),
  klass: null,
  join: { code: '', resume: false, err: '', busy: false },
  skew: 0          // server clock − this device's clock (ms)
};
S.settings.lang = detectLang(S.settings.lang);
const qs = new URLSearchParams(location.search);
if (qs.get('present') === '1') S.settings.presenter = true;
if (isRange(qs.get('range'))) { S.settings.range = qs.get('range'); saveSettings(S.settings); }
if (!isRange(S.settings.range)) S.settings.range = 'all';
if (qs.get('class')) S.join.code = qs.get('class').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);

const app = document.getElementById('app');
const L = () => S.settings.lang;
const T = (k, v) => t(k, L(), v);
const escVars = v => v && Object.fromEntries(Object.entries(v).map(([a, b]) => [a, esc(b)]));
/** label as HTML (furigana kept, variables escaped) */
const H = (k, v) => th(k, L(), escVars(v));
/** text in the main language + the second language underneath (if chosen) */
function bi(k, v, tag = 'span') {
  const one = lang => th(k, lang, escVars(v));
  const sec = S.settings.second;
  if (!sec || sec === L()) return one(L());
  return `${one(L())}<${tag} class="bi" lang="${htmlLang(sec)}">${one(sec)}</${tag}>`;
}
const save = () => { S.progress.at = Date.now(); saveProgress(S.progress); pushSoon(); };

/* ---------- terms ---------- */
const speakBtn = w => speakBtnOf(w, T('btn.listen'));
const groupTag = g => `<span class="gtag" style="--gc:var(--g-${g.id})">${H('g.' + g.id)}</span>`;
/* the range in use: a lesson's own words on its tabs (#/lesson/<n>/words …), otherwise the chosen range */
const curRange = () => S.route.scope || S.settings.range;
const words = () => wordsIn(curRange());

/* ---------- range ---------- */
const rangeLabel = r => rangeLabelOf(r, T);
function rangeSelect() {
  return `<label class="range"><span>${H('range.label')}</span><select data-act="range" aria-label="${esc(T('range.label'))}">
    ${rangeOptions(RANGE_SETS, S.settings.range, r => `${rangeLabel(r)} (${T('range.words', { n: wordsIn(r).length })})`, T)}
  </select></label>`;
}

/* ---------- routing ---------- */
function parseRoute() {
  const h = location.hash.replace(/^#\/?/, '').split('/');
  if (['words', 'cards', 'quiz', 'sort', 'review', 'class', 'task', 'quick', 'practice', 'battle', 'me', 'map'].includes(h[0])) return { view: h[0] };
  if (h[0] === 'demos') return { view: 'demos', id: DEMOS.includes(h[1]) ? h[1] : DEMOS[0] };
  if (h[0] === 'text') return { view: 'text' };
  if (h[0] === 'help') return { view: 'help', id: HELP_PAGES[h[1]] ? h[1] : 'bin' };
  if (h[0] === 'drill') return { view: 'drill' };
  if (h[0] === 'roadmap') { const i = STAGES.findIndex(st => st.id === h[1]); return { view: 'roadmap', stage: i < 0 ? null : i }; }
  /* a lesson: its explanation (if written) and its own words, cards and quiz */
  const n = Number(h[1]);
  if (h[0] === 'swipe' && hasPage(n)) return { view: 'swipe', n };
  if (h[0] === 'lesson' && LESSON_NAV.includes(n)) {
    const tab = ['words', 'cards', 'quiz'].includes(h[2]) ? h[2] : hasPage(n) ? 'read' : 'words';
    return { view: 'lesson', n, tab, scope: tab === 'read' ? null : 'lesson-' + n };
  }
  return { view: 'home' };
}
window.addEventListener('hashchange', () => {
  const before = S.route.scope || null;
  S.route = parseRoute();
  clearAuto();
  if ((S.route.scope || null) !== before) { S.cards.i = 0; S.cards.flipped = false; S.sort = null; S.query = ''; }
  if (S.route.view === 'review') S.quiz = null;
  render(); window.scrollTo(0, 0);
});

/* ---------- page ---------- */
function render() {
  applySettings(S.settings, htmlLang(L()));
  const v = S.route.view;
  const body = { home: homeHTML, words: wordsHTML, cards: cardsHTML, quiz: quizHTML, review: quizHTML, task: quizHTML, sort: sortHTML, demos: demosHTML, class: classHTML, quick: quickHTML, battle: battleHTML, text: textHTML, lesson: lessonView, swipe: swipeHTML, me: meHTML, map: mapHTML, practice: practiceHTML, roadmap: roadmapView, help: helpView, drill: drillHTML }[v]();
  document.title = (v === 'home' ? '' : (v === 'lesson' || v === 'swipe' ? T('lesson.' + S.route.n) : T(v === 'task' ? 'cls.task' : v === 'class' ? 'cls.title' : v === 'quick' ? 'cls.quick' : v === 'battle' ? 'bt.title' : v === 'roadmap' ? 'rd.title' : v === 'practice' ? 'nav.drill' : v === 'map' ? 'map.title' : v === 'help' ? 'help.title' : v === 'drill' ? 'dr.title' : 'nav.' + v)) + ' · ') + T('app.name');
  /* an animation keeps running (and keeps its state, e.g. a switch's MAC table) when the page is drawn again
     for the same page and language, e.g. after a class update */
  const keep = new Map();
  app.querySelectorAll('[data-demo-key]').forEach(el => keep.set(el.dataset.demoKey, el));
  /* the swipe lesson fills the screen: no menu, no footer (the class banners stay) */
  app.innerHTML = v === 'swipe' ? liveBanner() + battleBanner() + body : headerHTML() + liveBanner() + battleBanner() + body + footerHTML() + tabbarHTML();
  document.body.classList.toggle('sw-on', v === 'swipe');
  const slots = v === 'demos' ? [...app.querySelectorAll('#demo-root')] : v === 'lesson' || v === 'swipe' || v === 'help' ? [...app.querySelectorAll('[data-demo]')] : [];
  slots.forEach((el, i) => {
    const id = v === 'demos' ? S.route.id : el.dataset.demo, key = `${location.hash}|${i}|${id}|${L()}`;
    const old = keep.get(key);
    if (old) { old.removeAttribute('id'); el.replaceWith(old); if (v === 'demos') old.id = 'demo-root'; return; }
    el.dataset.demoKey = key;
    if (v === 'demos') mountDemo(id); else mountDemoIn(el, id, JSON.parse(el.dataset.opts || '{}'));
  });
  if (v === 'quiz' || v === 'review' || v === 'task' || (v === 'lesson' && S.route.tab === 'quiz')) afterQuizRender();
  if (v === 'quick') afterQuickRender();
  if (v === 'swipe') afterSwipeRender();
  if (v === 'words') { const tb = document.querySelector('.topbar'); if (tb) document.documentElement.style.setProperty('--wl-top', tb.offsetHeight + 'px'); }
  if (v === 'drill') afterDrillRender();
  if (v === 'words') { const s = document.getElementById('search'); if (s && S.query) { s.focus(); s.setSelectionRange(S.query.length, S.query.length); } }
}
/* ---------- learning roadmap: 7 stages along the packet's journey, with commands to try ---------- */
const roadChecks = () => Store.get('netw.road', {}) || {};
function roadReady() {
  const langs = [...new Set([L(), 'en', S.settings.second].filter(Boolean))];
  if (langs.every(l => textReady(l, 'road'))) return true;
  Promise.all(langs.map(l => loadText(l, 'road'))).then(() => { if (S.route.view === 'roadmap' || S.route.view === 'text' || S.route.view === 'home') render(); });
  return false;
}
function stageStat(st) {
  const ls = st.ext ? [] : LESSONS.filter(n => n >= st.from && n <= st.to);
  const pages = ls.filter(hasPage), read = readMap(), ws = WORDS.filter(w => ls.includes(w.lesson));
  const ch = roadChecks()[st.id] || {};
  const done = Object.values(ch).filter(Boolean).length;
  const parts = [pages.length ? pages.filter(n => read[n]).length / pages.length : null, ws.length ? ws.filter(w => S.progress.known[w.id]).length / ws.length : null, done / st.checks].filter(x => x !== null);
  return { ls, pages, nRead: pages.filter(n => read[n]).length, ws, nKnown: ws.filter(w => S.progress.known[w.id]).length, done, pct: Math.round(parts.reduce((a, b) => a + b, 0) / parts.length * 100) };
}
/* the journey: PC → LAN → router → Internet → server; the parts of a stage are lit */
const journeyHTML = (on = JOURNEY) => `<div class="journey">${JOURNEY.map((j, i) => `${i ? '<i class="jr-line"></i>' : ''}<span class="jr ${on.includes(j) ? 'on' : ''}"><b>${H('rd.j.' + j)}</b></span>`).join('')}</div>`;
function roadCardHTML() {
  if (!roadReady()) return '';
  const st = STAGES.map(stageStat), cur = Math.max(0, st.findIndex(x => x.pct < 100));
  return `<a class="card road-card" href="#/roadmap"><span class="mode-icon">${I.flag}</span><span class="rc-body"><b>${H('rd.title')}</b><span class="muted small">${bi('rd.homeSub')}</span>
    <span class="rc-dots">${STAGES.map((x, i) => `<i class="${st[i].pct >= 100 ? 'done' : i === cur ? 'cur' : ''}" title="${esc(T('rd.' + x.id + '.t'))}">${i}</i>`).join('')}</span></span>${I.next}</a>`;
}
function roadmapView() {
  if (!roadReady()) return `<main class="wrap narrow"><p class="muted">…</p></main>`;
  return S.route.stage === null ? roadmapHTML() : stageHTML(S.route.stage);
}
function roadmapHTML() {
  return `<main class="wrap narrow road">
    <div class="page-head"><div><h1 class="page-title">${H('rd.title')}</h1><p class="muted">${bi('rd.sub')}</p></div></div>
    <section class="card road-j"><h2 class="sec-mini">${H('rd.journey')}</h2>${journeyHTML()}</section>
    <ol class="road-list">${STAGES.map((st, i) => { const x = stageStat(st);
      return `<li class="${x.pct >= 100 ? 'done' : ''}"><a class="card road-st" href="#/roadmap/${st.id}">
        <span class="rs-no">${x.pct >= 100 ? I.check : i}</span>
        <span class="rs-body"><span class="muted small">${H('rd.stage', { n: i })}${st.ext ? '' : ` · ${st.from === st.to ? H('range.lesson', { n: st.from }) : `${H('range.lesson', { n: st.from })}–${H('range.lesson', { n: st.to })}`}`}</span>
          <b class="rs-t">${H('rd.' + st.id + '.t')}</b><span class="rs-goal">${bi('rd.' + st.id + '.goal')}</span>
          <span class="rs-meta">${st.parts.length && st.parts.length < JOURNEY.length ? st.parts.map(p => `<span class="tag">${H('rd.j.' + p)}</span>`).join('') : ''}${(st.cmds || []).map(c => `<code class="rs-cmd">${esc(CMDS[c].cmd)}</code>`).join('')}</span>
          <span class="rs-bar"><span class="bar"><i style="width:${x.pct}%"></i></span><span class="mono small">${x.pct}%</span></span></span>${I.next}</a></li>`; }).join('')}</ol>
    ${howOpenHTML()}
  </main>`;
}
const howOpenHTML = () => `<section class="card road-how"><h2 class="sec-mini">${I.screen || ''}${H('rd.howOpen')}</h2><ol>${[1, 2, 3].map(i => `<li>${bi('rd.howOpen' + i)}</li>`).join('')}</ol><p class="muted small">${bi('rd.howNote')}</p></section>`;
function cmdHTML(id) {
  const c = CMDS[id], k = 'rd.c.' + id;
  const out = c.out.map(l => { const m = /^(\d)\|/.exec(l); return m ? `<span class="ol mk"><b class="om">${m[1]}</b>${esc(l.slice(2))}</span>` : `<span class="ol">${esc(l) || ' '}</span>`; }).join('');
  const reads = [];
  const nr = Math.max(...c.out.map(l => +((/^(\d)\|/.exec(l) || [])[1] || 0)));
  for (let i = 1; i <= nr; i++) reads.push(`<li><b class="om">${i}</b><span>${autoLink(linkLessons(bi(`${k}.r${i}`)))}</span></li>`);
  return `<section class="card cmd-card">
    <div class="cmd-line"><code class="cmd">${esc(c.cmd)}</code><button class="btn btn-ghost btn-sm" data-act="copyCmd" data-cmd="${esc(c.cmd)}">${I.cards}${H('rd.copy')}</button></div>
    <p class="cmd-p">${autoLink(linkLessons(bi(k + '.p')))}</p>
    <div class="cmd-out-h muted small">${H('rd.output')}</div><pre class="cmd-out">${out}</pre>
    <h4 class="sec-mini">${H('rd.reading')}</h4><ol class="cmd-reads">${reads.join('')}</ol>
    <p class="cmd-task"><b>${I.flag}${H('rd.task')}</b> ${autoLink(linkLessons(bi(k + '.task')))}</p>
  </section>`;
}
/* "[L23]" in a roadmap text becomes a link to that lesson ("第23回", "Lesson 23" …) */
const linkLessons = html => html.replace(/\[L(\d{1,2})\]/g, (m, n) => `<a class="lref" href="#/lesson/${n}">${H('range.lesson', { n: +n })}</a>`);
function stageHTML(i) {
  const st = STAGES[i], x = stageStat(st), ch = roadChecks()[st.id] || {}, read = readMap();
  const lessons = x.ls.length ? `<section class="card road-ls"><h2 class="sec-mini">${H('rd.lessons')}</h2><ol class="toc-list">${x.ls.map(n => `<li>${LESSON_NAV.includes(n) ? `<a href="#/lesson/${n}"><span class="toc-n">${H('range.lesson', { n })}</span><span class="toc-t">${H('lesson.' + n)}</span><span class="toc-tags">${hasPage(n) ? (read[n] ? `<span class="tag ok">${I.check}</span>` : `<span class="tag accent">${I.book}</span>`) : ''}</span></a>` : `<div><span class="toc-n">${H('range.lesson', { n })}</span><span class="toc-t">${H('lesson.' + n)}</span><span></span></div>`}</li>`).join('')}</ol></section>` : '';
  const flow = st.flow ? `<section class="road-sec"><h2 class="sec-title">${H('rd.u.t')}</h2><ol class="card url-steps">${[1, 2, 3, 4, 5, 6].map(j => `<li><span class="fl-no">${j}</span><span>${autoLink(linkLessons(bi('rd.u' + j)))}</span></li>`).join('')}</ol></section>
    <section class="road-sec"><h2 class="sec-title">${H('rd.flowTitle')}</h2><p class="muted">${bi('rd.flowSub')}</p>
    <ol class="flow">${FLOW.map((f, j) => `<li class="card"><span class="fl-no">${j + 1}</span><div class="fl-b"><div class="fl-top"><b>${bi('rd.f' + (j + 1) + '.t')}</b><span class="tag">${f.layer}</span></div><code class="cmd">${esc(f.cmd)}</code><p class="muted small"><b>${H('rd.flowNg')}:</b> ${bi('rd.f' + (j + 1) + '.ng')}</p></div></li>`).join('')}</ol></section>` : '';
  const links = st.ext ? ['free', 'cert'].map(kd => `<section class="road-sec"><h2 class="sec-title">${H('rd.' + kd)}</h2><div class="road-links">${LINKS.filter(l => l.kind === kd).map(l => `<a class="card road-link" href="${l.url}" target="_blank" rel="noopener"><b>${H('rd.l.' + l.id + '.n')}</b><span class="muted small">${bi('rd.l.' + l.id + '.d')}</span><span class="rl-url mono small">${esc(l.url.replace(/^https:\/\//, '').split('/')[0])} ↗</span></a>`).join('')}</div>${kd === 'cert' ? `<p class="muted small">${bi('rd.asOf')}</p>` : ''}</section>`).join('') : '';
  const cmds = (st.cmds || []).length ? `<section class="road-sec"><h2 class="sec-title">${I.play}${H('rd.try')}</h2>${i === 0 ? howOpenHTML() : ''}${st.cmds.map(cmdHTML).join('')}</section>` : '';
  return `<main class="wrap narrow road">
    <div class="lsn-top"><nav class="crumb"><a href="#/roadmap">${H('rd.all')}</a></nav>
      <div class="lsn-arrows">${i > 0 ? `<a class="icon-btn" href="#/roadmap/${STAGES[i - 1].id}" aria-label="${esc(T('rd.prev'))}">${I.prev}</a>` : ''}<span class="mono small">${i} / ${STAGES.length - 1}</span>${i < STAGES.length - 1 ? `<a class="icon-btn" href="#/roadmap/${STAGES[i + 1].id}" aria-label="${esc(T('rd.next'))}">${I.next}</a>` : ''}</div></div>
    <span class="tag accent">${H('rd.stage', { n: i })}</span>
    <h1 class="page-title">${H('rd.' + st.id + '.t')}</h1>
    <p class="lead">${bi('rd.' + st.id + '.goal')}</p>
    ${st.parts.length ? journeyHTML(st.parts) : ''}
    ${x.ls.length ? `<p class="muted small">${H('rd.progress', { a: x.nRead, b: x.pages.length, c: x.nKnown, d: x.ws.length, e: x.done, f: st.checks })}</p>` : ''}
    ${lessons}${cmds}${flow}${links}
    <section class="card road-checks"><h2 class="sec-mini">${H('rd.checks')}</h2>
      ${Array.from({ length: st.checks }, (_, j) => `<label class="chk"><input type="checkbox" data-act="roadCheck" data-st="${st.id}" data-j="${j + 1}" ${ch[j + 1] ? 'checked' : ''}><span>${bi('rd.' + st.id + '.c' + (j + 1))}</span></label>`).join('')}</section>
    <nav class="lsn-pn">${i > 0 ? `<a class="btn btn-ghost" href="#/roadmap/${STAGES[i - 1].id}">${I.prev}${H('rd.' + STAGES[i - 1].id + '.t')}</a>` : '<span></span>'}${i < STAGES.length - 1 ? `<a class="btn btn-primary" href="#/roadmap/${STAGES[i + 1].id}">${H('rd.' + STAGES[i + 1].id + '.t')}${I.next}</a>` : `<a class="btn btn-ghost" href="#/roadmap">${H('rd.all')}</a>`}</nav>
  </main>`;
}

/* the menu: on wide screens at the top (full names, or short names when the screen is narrower),
   on phones as a tab bar at the bottom (icon + short name) */
function navItems() {
  const due = dueWords(S.progress).length;
  const clsDot = S.cls && S.klass && ((S.klass.task && !taskDone()) || battleOf() || (quickOn() && !quickDone(S.klass.quick.id)));
  const items = [['', I.book, 'learn'], ['practice', I.repeat, 'drill', due ? `<b class="badge">${due}</b>` : ''], ['words', I.search, 'words'],
    ['class', I.users, 'class', clsDot ? '<b class="badge dot"></b>' : ''], ['me', I.eye, 'me']];
  const rv = S.route.view;
  const tab = ['home', 'text', 'lesson', 'swipe', 'demos', 'roadmap'].includes(rv) ? '' : ['practice', 'cards', 'quiz', 'sort', 'review', 'map'].includes(rv) ? 'practice' : rv === 'words' ? 'words'
    : ['class', 'task', 'quick', 'battle'].includes(rv) ? 'class' : 'me';
  return items.map(([r, icon, k, extra = '']) => ({ r, icon, extra, only: '', on: tab === r, full: 'nav.' + k, short: 'nav.s.' + k }));
}
function headerHTML() {
  return `<header class="topbar"><div class="topbar-in">
    <a class="brand" href="#/"><span class="brand-mark">${I.net}</span><span class="brand-name">${H('app.name')}</span></a>
    <nav class="topnav" aria-label="${esc(T('app.name'))}">${navItems().map(n => `<a href="#/${n.r}" class="${n.on ? 'on' : ''} ${n.only ? 'only-' + n.only : ''}" ${n.on ? 'aria-current="page"' : ''} title="${esc(T(n.full))}">${n.icon}<span class="nl">${H(n.full)}</span><span class="ns">${H(n.short)}</span>${n.extra}</a>`).join('')}</nav>
    <div class="topbar-right">
      ${langSelect(L(), T('nav.language'))}
      <button class="icon-btn" data-act="settings" aria-label="${esc(T('set.title'))}" title="${esc(T('set.title'))}">${I.gear}</button>
    </div>
  </div></header>`;
}
function tabbarHTML() {
  return `<nav class="tabbar" aria-label="${esc(T('app.name'))}">${navItems().filter(n => !n.only).map(n => `<a href="#/${n.r}" class="${n.on ? 'on' : ''}" ${n.on ? 'aria-current="page"' : ''} aria-label="${esc(T(n.full))}"><span class="ti">${n.icon}${n.extra}</span><span class="tl">${H(n.short)}</span></a>`).join('')}</nav>`;
}
function footerHTML() {
  return `<footer class="foot"><span>${H(S.cls && BE.enabled ? 'cls.synced' : 'foot.saved')}</span><span><a href="teacher.html">${H('foot.teacher')}</a> · <a href="https://github.com/Tomo0916/network">GitHub</a></span></footer>`;
}
const pageHead = (key, sub) => S.route.scope ? '' : `<div class="page-head"><div><h1 class="page-title">${H(key)}</h1>${sub ? `<p class="muted">${sub}</p>` : ''}</div>${rangeSelect()}</div>`;

/* ---------- home ---------- */
/* ---------- 学習 (home): continue + today's review + the class, then the 44 lessons as one path by chapter ---------- */
const swState = () => Store.get('netw.swipe', {}) || {};
/* a lesson is done when it was swiped to the end, or read and all its check questions answered */
function lessonDone(n) {
  if ((swState()[n] || {}).done) return true;
  const ck = (LESSON_PAGES[n] || []).find(b => b.check), m = checkMap();
  return !!readMap()[n] && !!ck && Array.from({ length: ck.check }, (_, i) => m[`${n}.${i + 1}`]).every(Boolean);
}
/* where to continue: the last lesson opened if it is not done, else the first lesson after it that is not done */
function contLesson() {
  const last = Store.get('netw.lastLesson', null);
  if (hasPage(last) && !lessonDone(last)) return last;
  return PAGE_LIST.find(n => n > (last || 0) && !lessonDone(n)) || PAGE_LIST.find(n => !lessonDone(n)) || PAGE_LIST[0];
}
/* how well the words of a set are known, 0…1: "I know it" counts 1, otherwise the share of right answers */
function strength(ws) {
  if (!ws.length) return 0;
  return ws.reduce((a, w) => { const st = S.progress.stats[w.id]; return a + (S.progress.known[w.id] ? 1 : st && st.ok + st.ng ? st.ok / (st.ok + st.ng) : 0); }, 0) / ws.length;
}
const dots = v => `<span class="str-dots" title="${Math.round(v * 100)}%">${[0, 1, 2, 3, 4].map(i => `<i class="${v * 5 >= i + 0.5 ? 'on' : ''}"></i>`).join('')}</span>`;
function homeHTML() {
  const cont = contLesson(), sw = swState()[cont] || {}, due = dueWords(S.progress).length;
  const len = PAGE_LIST.includes(cont) ? swipeDeck(cont).length : 0, pos = sw.pos && !sw.done ? sw.pos : 0;
  const zig = [0, 1, 2, 1, 0, -1, -2, -1];
  let k = 0;
  const path = CHAPTERS.map(c => {
    const ls = LESSON_NAV.filter(n => n >= c.from && n <= c.to); if (!ls.length) return '';
    const done = ls.filter(lessonDone).length, cws = wordsIn('ch-' + c.n);
    return `<section class="lp-ch"><header class="lp-ch-h card"><span class="ch-no">${c.n}</span><div><b>${H('ch.' + c.n)}</b>
        <span class="muted small">${H('learn.chDone', { a: done, b: ls.length })} · ${H('drill.strength')} ${dots(strength(cws))}</span></div></header>
      <ol class="lp-path">${ls.map(n => { const d = lessonDone(n), cur = n === cont, x = zig[k++ % zig.length];
        return `<li style="--x:${x}"><a class="lp-node ${d ? 'done' : ''} ${cur ? 'cur' : ''}" href="#/${hasPage(n) ? 'swipe' : 'lesson'}/${n}" ${cur ? 'aria-current="step"' : ''}>
          <span class="lp-dot">${d ? I.check : n}</span><span class="lp-t"><span class="muted small">${H('range.lesson', { n })}</span><b>${H('lesson.' + n)}</b>${cur ? `<span class="lp-here">${H(pos ? 'learn.cont' : 'learn.next')}</span>` : ''}</span></a></li>`; }).join('')}</ol></section>`;
  }).join('');
  return `<main class="wrap narrow learn">
    <section class="lp-top">
      <div class="lp-cont card"><span class="muted small">${H(pos ? 'learn.cont' : 'learn.next')}</span>
        <h1><span class="lsn-no">${H('range.lesson', { n: cont })}</span> ${bi('lesson.' + cont)}</h1>
        ${len ? `<div class="bar"><i style="width:${Math.round(pos / Math.max(1, len - 1) * 100)}%"></i></div><span class="muted small">${H('learn.progress', { a: pos + 1, b: len })}</span>` : ''}
        <div class="lp-cont-btns"><a class="btn btn-primary" href="#/swipe/${cont}">${I.cards}${H(pos ? 'learn.swipeGo' : 'learn.swipeStart')}${I.next}</a><a class="btn btn-ghost" href="#/lesson/${cont}">${I.book}${H('sw.readPage')}</a></div></div>
      <a class="lp-rev card ${due ? '' : 'none'}" href="#/review"><span class="mode-icon">${I.repeat}</span><span><b>${H(due ? 'learn.reviewN' : 'learn.reviewNone', { n: due })}</b><span class="muted small">${due ? H('learn.reviewMin', { m: Math.max(1, Math.ceil(due / 5)) }) : bi('review.sub')}</span></span>${I.next}</a>
      ${classCardHTML()}
      <a class="card lp-map" href="#/map"><div class="lp-map-t"><b>${H('map.collect')}</b><span class="muted small">${bi('map.collectSub')}</span></div>${miniMapHTML()}</a>
    </section>
    ${path}
    <nav class="lp-more"><a href="#/text">${I.list}${H('learn.toc')}</a><a href="#/map">${I.list}${H('map.title')}</a><a href="#/demos/${DEMOS[0]}">${I.play}${H('nav.demos')}</a><a href="#/roadmap">${I.flag}${H('nav.roadmap')}</a></nav>
  </main>`;
}
/* 「グループ別の進み具合」: open on wide screens, folded on phones, until the student opens or closes it */
const gprogOpen = () => { const v = Store.get('netw.ui.gprog', null); return v === null ? matchMedia('(min-width: 900px)').matches : v; };
document.addEventListener('toggle', e => { if (e.target.id === 'gprog') Store.set('netw.ui.gprog', e.target.open); }, true);

/* ---------- class (joined with a class code from the teacher) ----------
 * The class row says what the assignment is ({range, mode, n, seed}) and whether the
 * class is live (the teacher pressed "start"). While live, the assignment opens by itself. */
const now = () => Date.now() + S.skew;
const isLive = () => !!(S.klass && S.klass.live_until && Date.parse(S.klass.live_until) > now());
const curTask = () => (S.cls && S.klass && S.klass.task && isRange(S.klass.task.range) ? S.klass.task : null);
const taskDone = () => { const t = curTask(); return !!(t && Store.get('netw.tasks', {})[taskKey(t)]); };
function forgetClass() {
  S.cls = null; S.klass = null; Store.del('netw.class'); Store.del('netw.taskrun');
  if (stopWatch) { stopWatch(); stopWatch = null; }
}
let stopWatch = null, pulse = null, wasLive = false;

/* ---------- learning records follow the class account (supabase/network-progress.sql) ----------
 * In a class, this browser's records are also kept on the server, so a student can go on
 * on another PC or phone (log in again with nickname + PIN). Without a class nothing is sent. */
const SYNC_KEYS = ['netw.read', 'netw.lastLesson', 'netw.quicks', 'netw.tasks', 'netw.road', 'netw.checks'];
const localBundle = () => ({ v: 1, at: S.progress.at || 0, progress: S.progress, extra: Object.fromEntries(SYNC_KEYS.map(k => [k, Store.get(k, null)])) });
function applyBundle(b) {
  S.progress = Object.assign({ known: {}, review: {}, stats: {} }, b.progress || {}, { at: b.at || 0 });
  saveProgress(S.progress);
  SYNC_KEYS.forEach(k => { const v = b.extra && b.extra[k]; if (v == null) Store.del(k); else Store.set(k, v); });
}
/* two copies (server, this browser): the newer one wins; known words, answer counts and finished things are joined */
function mergeBundles(a, b) {
  const [win, lose] = (a.at || 0) >= (b.at || 0) ? [a, b] : [b, a];
  const wp = JSON.parse(JSON.stringify(win.progress || {})), lp = lose.progress || {};
  wp.known = Object.assign({}, lp.known, wp.known);
  wp.stats = Object.assign({}, wp.stats);
  Object.entries(lp.stats || {}).forEach(([id, st]) => { const w = wp.stats[id]; if (!w || st.ok + st.ng > w.ok + w.ng) wp.stats[id] = st; });
  const we = Object.assign({}, win.extra), le = lose.extra || {};
  ['netw.read', 'netw.quicks', 'netw.tasks', 'netw.road', 'netw.checks'].forEach(k => { we[k] = Object.assign({}, le[k], we[k]); });
  if (we['netw.lastLesson'] == null) we['netw.lastLesson'] = le['netw.lastLesson'];
  return { v: 1, at: Math.max(a.at || 0, b.at || 0), progress: wp, extra: we };
}
let pushTimer = null;
function pushSoon(ms = 4000) { if (!S.cls || !BE.enabled) return; clearTimeout(pushTimer); pushTimer = setTimeout(pushNow, ms); }
async function pushNow() { clearTimeout(pushTimer); if (!S.cls || !BE.enabled) return; try { await BE.saveProgress(S.cls.id, localBundle()); } catch (e) { /* offline, or network-progress.sql not run yet */ } }
/* mode: 'merge' (a normal start), 'replace' (logged in again on this device: take the server's copy), 'upload' (just joined) */
async function pullProgress(mode = 'merge') {
  if (!S.cls || !BE.enabled) return;
  try {
    if (mode !== 'upload') {
      const row = await BE.loadProgress(S.cls.id);
      if (row && row.data && row.data.progress) { applyBundle(mode === 'replace' ? row.data : mergeBundles(row.data, localBundle())); render(); }
    }
    await pushNow();
  } catch (e) { /* no table yet: records stay in this browser */ }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && S.cls) pushNow(); });
async function refreshClass() {
  if (!S.cls) return;
  try {
    const row = await BE.getClass(S.cls.id);
    if (!row) { forgetClass(); toast(T('cls.removed')); render(); return; }
    const before = JSON.stringify(S.klass), prevBt = battleOf();
    S.klass = row;
    battleChanged(prevBt);
    if (S.route.view === 'battle') { if (JSON.stringify(S.klass) !== before) render(); return; }
    if (row.name !== S.cls.name) { S.cls.name = row.name; Store.set('netw.class', S.cls); }
    const live = isLive();
    /* the teacher has just started the class: open the assignment (once) */
    if (live && !wasLive && curTask() && !taskDone() && S.route.view !== 'task') location.hash = '#/task';
    wasLive = live;
    /* a quick test has started: everyone goes to it */
    if (quickOn() && !quickDone(row.quick.id) && S.route.view !== 'quick') { location.hash = '#/quick'; return; }
    if (S.route.view === 'quick') { render(); return; }
    if (JSON.stringify(S.klass) !== before && !(S.route.view === 'task' && S.quiz && S.quiz.task && S.quiz.state === 'q' && S.quiz.task.key === taskKey(curTask()))) render();
    else if (JSON.stringify(S.klass) !== before) { const b = document.getElementById('live-banner'); if (b) b.outerHTML = liveBanner(); }
  } catch (e) { /* offline: try again later */ }
}
async function bootClass() {
  if (!BE.enabled || !S.cls) return;
  BE.serverNow().then(d => { if (d) S.skew = d.getTime() - Date.now(); }).catch(() => {});
  await refreshClass();
  if (!S.cls) return;
  pullProgress(S.syncMode || 'merge'); S.syncMode = null;
  BE.flushAttempts(); touchSoon(true);
  if (stopWatch) stopWatch();
  BE.watchClass(S.cls.id, () => refreshClass(), battleBoard).then(f => { stopWatch = f; }).catch(() => {});
  clearInterval(pulse);
  pulse = setInterval(() => { if (document.visibilityState === 'visible') { refreshClass(); touchSoon(); } }, 30000);
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.cls) { refreshClass(); BE.flushAttempts(); touchSoon(); } });
/* access history for the teacher: when the app is opened or comes back, at most every 5 minutes */
let lastTouch = 0;
function touchSoon(force) { if (!S.cls || !BE.enabled || (!force && Date.now() - lastTouch < 300000)) return; lastTouch = Date.now(); BE.touch(S.cls.id); }
setInterval(() => { if (S.cls && wasLive && !isLive()) { wasLive = false; render(); } }, 15000);   // the live time ran out

function liveBanner() {
  if (quickOn() && !quickDone(S.klass.quick.id) && S.route.view !== 'quick')
    return `<div id="live-banner" class="live-banner"><div class="wrap">${I.flag}<span>${H('cls.quickNow')}</span><a class="btn btn-light btn-sm" href="#/quick">${H('cls.quickGo')}${I.next}</a></div></div>`;
  if (!isLive() || S.route.view === 'task' || !curTask()) return '<div id="live-banner" hidden></div>';
  return `<div id="live-banner" class="live-banner"><div class="wrap">${I.live}<span>${H('cls.liveNow')}</span><a class="btn btn-light btn-sm" href="#/task">${H('cls.backToTask')}${I.next}</a></div></div>`;
}
function taskInfo(t) {
  return H('cls.taskInfo', { range: rangeLabel(t.range), mode: T('quiz.m.' + t.mode), n: t.n });
}
function classCardHTML() {
  if (!BE.enabled) return '';
  if (!S.cls) return `<a class="card cls-card join" href="#/class">${I.users}<span><b>${H('cls.join')}</b><span class="muted">${bi('cls.joinSub')}</span></span>${I.next}</a>`;
  const t = curTask(), done = Store.get('netw.tasks', {})[taskKey(t)];
  const qk = quickOn() && !quickDone(S.klass.quick.id);
  return `<section class="card cls-card">
    ${qk ? `<a class="btn btn-primary quick-go" href="#/quick">${I.flag}${H('cls.quickGo')}</a>` : ''}
    <div class="cls-head">${I.users}<div><b>${esc(S.cls.name)}</b><span class="muted small">${H('cls.you', { nick: S.cls.nick })}</span></div>
      ${isLive() ? `<span class="live-tag">${I.live}${H('cls.live')}</span>` : ''}<a class="linkbtn" href="#/class">${H('cls.details')}</a></div>
    ${t ? `<div class="cls-task"><div><b>${H('cls.task')}</b><span class="muted">${taskInfo(t)}</span></div>
      ${done ? `<span class="tag ok">${I.check}${H('cls.done', { a: done.score, b: done.n })}</span>` : ''}
      <a class="btn ${done ? 'btn-ghost' : 'btn-primary'}" href="#/task">${I.flag}${H(done ? 'cls.taskAgain' : 'cls.taskStart')}</a></div>`
      : `<p class="muted">${H('cls.noTask')}</p>`}
    ${!qk && Object.values(Store.get('netw.quicks', {})).some(r => r.def) ? `<a class="linkbtn" href="#/quick">${I.flag}${H('cls.qtPast')}</a>` : ''}
    ${battleOf() ? `<a class="btn btn-primary quick-go" href="#/battle">${I.flag}${H('bt.title')}</a>` : ''}
  </section>`;
}
const pinInput = () => `<input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required>`;
function classHTML() {
  if (!BE.enabled) return `<main class="wrap narrow"><section class="card empty"><h1>${H('cls.title')}</h1><p class="muted">${H('cls.off')}</p></section></main>`;
  if (S.cls) {
    const t = curTask();
    return `<main class="wrap narrow"><div class="page-head"><div><h1 class="page-title">${H('cls.title')}</h1></div></div>
      ${classCardHTML()}
      <section class="card panel"><p class="muted small">${bi('cls.recordTip')}</p>
        <p class="muted small">${bi('cls.syncTip')}</p>
        <div class="row-btns left"><button class="btn btn-primary" data-act="logoutDevice">${I.x}${H('cls.logout')}</button></div>
        <p class="muted small">${bi('cls.logoutTip')}</p>
        <div class="row-btns left"><button class="btn btn-ghost btn-sm" data-act="leaveClass">${H('cls.leave')}</button></div>
        <p class="muted small">${H('cls.leaveTip')}</p></section></main>`;
  }
  const J = S.join;
  return `<main class="wrap narrow"><div class="page-head"><div><h1 class="page-title">${H(J.resume ? 'cls.resumeTitle' : 'cls.join')}</h1><p class="muted">${bi(J.resume ? 'cls.resumeSub' : 'cls.joinSub')}</p></div></div>
    <form class="card panel form" id="join-form" autocomplete="off">
      <label class="fld"><span>${H('cls.code')}</span><input name="code" value="${esc(J.code)}" maxlength="12" autocapitalize="characters" class="mono up" required></label>
      <label class="fld"><span>${H('cls.nick')}</span><input name="nick" maxlength="30" value="${esc(J.nick || '')}" required><small class="muted">${H(J.resume ? 'cls.nickSame' : 'cls.nickTip')}</small></label>
      <label class="fld"><span>${H('cls.pin')}</span>${pinInput()}<small class="muted">${H(J.resume ? 'cls.pinSame' : 'cls.pinTip')}</small></label>
      ${J.err ? `<p class="err" role="alert">${J.err}</p>` : ''}
      <div class="row-btns left"><button class="btn btn-primary" type="submit" ${J.busy ? 'disabled' : ''}>${H(J.resume ? 'cls.resumeBtn' : 'cls.joinBtn')}${I.next}</button>
        <button class="linkbtn" type="button" data-act="joinMode">${H(J.resume ? 'cls.toJoin' : 'cls.toResume')}</button></div>
    </form></main>`;
}
function joinError(e) {
  const m = e && e.message;
  if (m === 'pin_wrong') return H('err.pin_wrong', { n: e.left ?? '?' });
  if (m === 'pin_locked') return H('err.pin_locked', { n: e.minutes ?? 10 });
  if (['class_not_found', 'class_closed', 'nickname_taken', 'bad_pin', 'anon_disabled', 'not_found', 'no_pin', 'not_ready'].includes(m)) return H('err.' + m);
  return H('err.net');
}
document.addEventListener('submit', async e => {
  if (e.target.id !== 'join-form') return;
  e.preventDefault();
  const f = new FormData(e.target), J = S.join;
  const code = String(f.get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), nick = String(f.get('nick') || '').trim(), pin = String(f.get('pin') || '');
  J.code = code; J.nick = nick;
  if (!/^\d{4}$/.test(pin)) { J.err = H('err.bad_pin'); render(); return; }
  J.busy = true; J.err = ''; render();
  try {
    const row = J.resume ? await BE.resumeMember(code, nick, pin) : await BE.joinClass(code, nick, pin);
    S.cls = { id: row.id, code: row.code, name: row.name, nick };
    Store.set('netw.class', S.cls); Store.del('netw.taskrun');
    S.syncMode = J.resume ? 'replace' : 'upload';
    J.busy = false; J.code = '';
    if (location.search) history.replaceState(null, '', location.pathname + '#/');
    location.hash = '#/';
    await bootClass();
    toast(T('cls.welcome', { name: row.name }));
    render();
  } catch (err) { J.busy = false; J.err = joinError(err); render(); }
});

/* ---------- quick test: everyone at once, a countdown, a time limit, no hints until the end ---------- */
const quickOn = () => { const q = S.klass && S.klass.quick; return !!(q && q.id && (!q.end || Date.parse(q.end) + 5000 > now())); };
const quickDone = id => !!Store.get('netw.quicks', {})[id];
const mmss = ms => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
function quickState() {
  const qt = S.qt;
  if (!qt) return 'none';
  if (qt.ans.length >= qt.list.length || quickDone(qt.id)) return 'done';
  const q = S.klass && S.klass.quick;
  if (!q || q.id !== qt.id) return 'done';                       // the teacher ended it
  if (q.end && now() > Date.parse(q.end)) return 'done';            // time is up
  return now() < Date.parse(q.at) ? 'wait' : 'q';
}
function finishQuick() {
  const qt = S.qt;
  if (!qt || quickDone(qt.id)) return;
  const all = Store.get('netw.quicks', {});
  all[qt.id] = { score: qt.ans.filter(a => a.ok).length, n: qt.list.length, at: Date.now(), def: qt.def, ans: qt.ans };
  const keys = Object.keys(all); if (keys.length > 40) delete all[keys[0]];
  Store.set('netw.quicks', all); Store.del('netw.qrun'); pushSoon(1000);
}
function quickHTML() {
  if (!S.cls) return taskHTMLorStart();
  const q = S.klass && S.klass.quick;
  if (q && quickOn() && (!S.qt || S.qt.id !== q.id)) {
    const run = Store.get('netw.qrun', null), past = Store.get('netw.quicks', {})[q.id];
    const def = { range: q.range, mode: q.mode, n: q.n, at: q.at, ...(q.items ? { items: q.items, title: q.title || '' } : {}) };
    S.qt = { id: q.id, def, list: quickList(q.id, def), ans: past && past.ans ? past.ans : run && run.id === q.id ? run.ans : [] };
  }
  const st = quickState(), qt = S.qt;
  if (qt && !quizTextsReady(qt.list)) return `<main class="wrap narrow"><div class="loading"><div class="spinner"></div></div></main>`;
  if (st === 'none') return `<main class="wrap narrow"><section class="card empty"><div class="empty-icon">${I.flag}</div><h1>${H('cls.quick')}</h1><p class="muted">${H('cls.noQuick')}</p><div class="row-btns"><a class="btn btn-ghost" href="#/">${H('nav.home')}</a></div></section>${pastQuicksHTML()}</main>`;
  if (st === 'wait') return `<main class="wrap narrow"><section class="card empty quick-wait"><h1>${H('cls.quick')}</h1>
    <p class="muted">${q.items ? `<b>${esc(q.title || T('ex.defTitle'))}</b> · ${H('cls.examInfo', { n: q.n })}` : H('cls.taskInfo', { range: rangeLabel(q.range), mode: T('quiz.m.' + q.mode), n: q.n })}${q.end ? ' · ' + H('cls.quickLimit', { t: mmss(Date.parse(q.end) - Date.parse(q.at)) }) : ''}</p>
    <div class="countdown" id="qt-count">${Math.max(0, Math.ceil((Date.parse(q.at) - now()) / 1000))}</div><p>${H('cls.quickSoon')}</p></section></main>`;
  if (st === 'done') {
    finishQuick();
    const score = qt.ans.filter(a => a.ok).length;
    return `<main class="wrap narrow"><section class="card empty"><div class="empty-icon">${I.flag}</div><h1>${H('cls.quickEnd')}</h1>
      <p class="big-score">${score} / ${qt.list.length}</p>
      ${quickActions(qt.id, qt.list, qt.ans)}
      ${qtReviewList(qt.list, qt.ans)}
      <div class="row-btns"><a class="btn btn-ghost" href="#/">${H('nav.home')}</a></div></section>${pastQuicksHTML(qt.id)}</main>`;
  }
  const x = qt.list[qt.ans.length], w = WORD_BY_ID[x.id];
  return `<main class="wrap narrow">${q.items && q.title ? `<p class="muted small qt-title">${esc(q.title)}</p>` : ''}
    <div class="qhead"><h1 class="page-title">${H('cls.quick')}</h1><div class="qhead-r">${q.end ? `<span class="qt-timer" id="qt-timer">${I.repeat}${mmss(Date.parse(q.end) - now())}</span>` : ''}<span class="count">${qt.ans.length + 1} / ${qt.list.length}</span></div></div>
    <div class="bar"><i style="width:${qt.ans.length / qt.list.length * 100}%"></i></div>
    <p class="prompt">${H('quiz.' + x.type)} ${x.type === 's2t' || x.type === 'fact' || !w ? '' : groupTag(GROUP_BY_ID[w.group])}</p>
    ${qBox(x)}
    <div class="opts">${x.opts.map((v, i) => `<button class="opt" data-act="qtAnswer" data-id="${v}"><span class="k">${i + 1}</span>${qOpt(x, v, false)}</button>`).join('')}</div>
  </main>`;
}
/* the questions of a quick test: the same for everyone, and the same again later (seeded by its id) */
const quickList = (id, def) => quickQuiz({ ...def, id }, seededRandom);
/* a test sent from the written test builder may ask the textbook's questions: their texts are loaded first */
const unlinkT = s => String(s).replace(/\[\[[a-z0-9-]+:([^\]]*)\]\]/g, '$1');
function quizTextsReady(list) {
  const ls = quizLessons(list || []); if (!ls.length) return true;
  const langs = [...new Set([L(), 'en', S.settings.second].filter(Boolean))];
  if (langs.every(l => ls.every(n => textReady(l, String(n))))) return true;
  Promise.all(langs.flatMap(l => ls.map(n => loadText(l, String(n))))).then(() => render());
  return false;
}
const optText = (x, v) => x.type === 'ck' ? unlinkT(bi(ckKey(x.ck) + v)) : x.type === 'fact' ? choiceHTML(FACT_BY_ID[x.fact].opts[+v], T) : x.type === 't2d' ? bi(`w.${v}.desc`) : termHTML(WORD_BY_ID[v]) + enName(WORD_BY_ID[v]);
/* every question with ○ × –, the right answer and (when wrong) what the student chose */
function qtReviewList(list, ans) {
  return `<ol class="qt-review">${list.map((x, i) => {
    const a = ans[i], right = optText(x, x.answer);
    return `<li class="${a ? (a.ok ? 'ok' : 'ng') : 'skip'}"><span class="mk">${a ? (a.ok ? '○' : '×') : '–'}</span><div><span class="muted small">${H('quiz.' + x.type)}</span>
      <div>${a && a.ok ? right : th('quiz.answerIs', L(), { t: right })}</div>
      ${a && !a.ok ? `<div class="qt-your">${H('cls.qtYour', { t: '' })}${optText(x, a.v)}</div>` : ''}</div></li>`; }).join('')}</ol>`;
}
/* "review the mistakes" and "try the same test again" (practice: not sent to the teacher) */
function quickActions(id, list, ans) {
  const wrong = list.filter((x, i) => !(ans[i] && ans[i].ok)).length;
  return `<div class="qt-actions">
    ${wrong ? `<button class="btn btn-primary" data-act="qtPractice" data-id="${esc(id)}" data-which="wrong">${I.repeat}${H('cls.qtReview', { n: wrong })}</button>`
      : `<span class="tag ok">${I.check}${H('cls.qtAllOk')}</span>`}
    <button class="btn btn-ghost" data-act="qtPractice" data-id="${esc(id)}" data-which="all">${I.reset}${H('cls.qtRetry')}</button>
    <p class="muted small">${H('cls.qtPracticeNote')}</p></div>`;
}
function pastQuicksHTML(skip) {
  const all = Store.get('netw.quicks', {});
  const rows = Object.entries(all).filter(([id, r]) => id !== skip && r.def).sort((a, b) => b[1].at - a[1].at).slice(0, 10);
  if (!rows.length) return '';
  return `<section class="card panel qt-past"><h2>${H('cls.qtPast')}</h2><ul>${rows.map(([id, r]) => {
    const wrong = r.n - r.score;
    return `<li><div><b>${r.score} / ${r.n}</b><span class="muted small">${esc(new Date(r.at).toLocaleDateString())} · ${esc(r.def.items ? r.def.title || T('ex.defTitle') : rangeLabel(r.def.range))}</span></div>
      <div class="row-btns left">${wrong ? `<button class="btn btn-ghost btn-sm" data-act="qtPractice" data-id="${esc(id)}" data-which="wrong">${I.repeat}${H('cls.qtReview', { n: wrong })}</button>` : ''}
      <button class="btn btn-ghost btn-sm" data-act="qtPractice" data-id="${esc(id)}" data-which="all">${I.reset}${H('cls.qtRetry')}</button></div></li>`; }).join('')}</ul></section>`;
}
function startQuickPractice(id, which) {
  const r = Store.get('netw.quicks', {})[id];
  const list = S.qt && S.qt.id === id ? S.qt.list : r && r.def ? quickList(id, r.def) : [];
  const ans = S.qt && S.qt.id === id ? S.qt.ans : r ? r.ans || [] : [];
  /* practice uses the quiz screen, which asks about terms: the textbook's questions are left out of it */
  const pick = (which === 'wrong' ? list.filter((x, i) => !(ans[i] && ans[i].ok)) : list).filter(x => x.type !== 'ck');
  if (!pick.length) return;
  clearAuto();
  S.quiz = { practice: { id, which }, review: false, mode: 'mix', list: pick.map(x => ({ ...x, opts: shuffle([...x.opts]) })), i: 0, score: 0, ans: null, missed: [], state: 'q', spoken: -1 };
  if (location.hash === '#/quiz') render(); else location.hash = '#/quiz';
  window.scrollTo(0, 0);
}
let qtSpoken = null;
function afterQuickRender() {
  const qt = S.qt;
  if (!qt || quickState() !== 'q') return;
  const x = qt.list[qt.ans.length];
  if (x && x.type === 'listen' && qtSpoken !== qt.id + ':' + qt.ans.length) { qtSpoken = qt.id + ':' + qt.ans.length; setTimeout(() => speak(WORD_BY_ID[x.id]), 250); }
}
function qtAnswer(v) {
  const qt = S.qt;
  if (!qt || quickState() !== 'q') return;
  const i = qt.ans.length, x = qt.list[i], ok = v === x.answer;
  qt.ans.push({ v, ok });
  if (WORD_BY_ID[x.id]) { recordAnswer(S.progress, x.id, ok, false); save(); }
  BE.logAttempt({ class_id: S.cls.id, word: x.id, qid: qidOf(x), kind: 'quick', seed: qt.id, pos: i, choice: String(v).slice(0, 40), ok });
  Store.set('netw.qrun', { id: qt.id, ans: qt.ans });
  render(); window.scrollTo(0, 0);
}
/* the countdown and the time limit tick here */
let lastQS = null;
setInterval(() => {
  if (S.route.view !== 'quick' || !S.qt) return;
  const st = quickState();
  if (st !== lastQS) { lastQS = st; render(); return; }
  const q = S.klass && S.klass.quick;
  const c = document.getElementById('qt-count'); if (c && q) c.textContent = Math.max(0, Math.ceil((Date.parse(q.at) - now()) / 1000));
  const t = document.getElementById('qt-timer'); if (t && q && q.end) t.lastChild.textContent = mmss(Date.parse(q.end) - now());
}, 250);

/* the assignment: the same questions for everyone (seeded), resumed after a reload */
function saveTaskRun() {
  const Q = S.quiz;
  if (!Q || !Q.task) return;
  if (Q.state === 'done') {
    const done = Store.get('netw.tasks', {});
    done[Q.task.key] = { score: Q.score, n: Q.list.length, at: Date.now() };
    Store.set('netw.tasks', done); Store.del('netw.taskrun'); pushSoon(1000);
    return;
  }
  Store.set('netw.taskrun', { key: Q.task.key, i: Q.ans ? Q.i + 1 : Q.i, score: Q.score, missed: Q.missed });
}
function taskHTMLorStart() {
  const t = curTask();
  if (!S.cls || !t) {
    return `<main class="wrap narrow"><section class="card empty"><div class="empty-icon">${I.flag}</div><h1>${H('cls.task')}</h1>
      <p class="muted">${H(S.cls ? (S.klass ? 'cls.noTask' : 'cls.loading') : 'cls.joinFirst')}</p><div class="row-btns"><a class="btn btn-ghost" href="#/${S.cls ? '' : 'class'}">${H(S.cls ? 'nav.home' : 'cls.join')}</a></div></section></main>`;
  }
  const key = taskKey(t);
  if (!S.quiz || !S.quiz.task || S.quiz.task.key !== key) {
    const list = taskQuiz(t, seededRandom);
    S.quiz = { task: { key, seed: t.seed }, mode: t.mode, list, i: 0, score: 0, ans: null, missed: [], state: 'q', spoken: -1 };
    const run = Store.get('netw.taskrun', null);
    if (run && run.key === key && run.i > 0) {
      Object.assign(S.quiz, { i: Math.min(run.i, list.length - 1), score: run.score || 0, missed: run.missed || [] });
      if (run.i >= list.length) S.quiz.state = 'done';
    }
    if (!list.length) return `<main class="wrap narrow"><section class="card empty"><h1>${H('cls.task')}</h1><p class="muted">${H('cls.noTask')}</p></section></main>`;
  }
  return '';
}

/* ---------- word list ---------- */
function wordCard(w) {
  return `<article class="card wcard" style="--gc:var(--g-${w.group})">
    <div class="wcard-head"><div class="term-row"><div>${termHTML(w)}${enName(w)}</div>${speakBtn(w)}</div>${S.progress.known[w.id] ? `<span class="tag ok">${I.check}${H('cards.known')}</span>` : ''}</div>
    <p class="desc">${bi(`w.${w.id}.desc`)}</p>
    <p class="tip"><b>${H('words.tip')}</b>${bi(`w.${w.id}.tip`)}</p>
    ${w.demo ? `<a class="linkbtn" href="#/demos/${w.demo}">${I.play} ${H('words.seeDemo')}</a>` : ''}
  </article>`;
}
/* search: full/half width, upper/lower case, katakana/hiragana and spaces do not matter;
   it looks at the term, its reading, English and full names, the name in your language,
   and the explanation and hint (your language and Japanese) */
const norm = t => String(t || '').normalize('NFKC').toLowerCase().replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/[\s・･\-‐－_/／.。、,]/g, '');
const plainT = k => T(k).replace(/\{([^|}]*)\|[^}]*\}/g, '$1').replace(/<[^>]+>/g, '');
const hayOf = w => norm([w.term, w.yomi, w.en, w.full, T('nm.' + w.id) === 'nm.' + w.id ? '' : T('nm.' + w.id),
  plainT(`w.${w.id}.desc`), plainT(`w.${w.id}.tip`), th(`w.${w.id}.desc`, 'ja'), th(`w.${w.id}.tip`, 'ja')].join(' '));
function matches(w, q) {
  const n = norm(q);
  return !n || hayOf(w).includes(n);
}
/* order while searching: the name is the word → starts with it → contains it → only the explanation */
function hitRank(w, q) {
  const n = norm(q), names = [w.term, w.yomi, w.en, w.full, T('nm.' + w.id)].filter(Boolean).map(x => norm(String(x).replace(/[（(].*$/, '')));
  return names.some(x => x === n) ? 0 : names.some(x => x.startsWith(n)) ? 1 : names.some(x => x.includes(n)) ? 2 : 3;
}
/** the words shown, split into sections in the chosen order: lesson (by chapter) · group · kana */
function wordSections(ws, rng) {
  const order = S.settings.wordOrder || 'lesson';
  if (order === 'kana') {
    const key = w => (w.yomi || w.term).replace(/[（(].*$/, '');
    return [{ title: '', words: [...ws].sort((a, b) => key(a).localeCompare(key(b), 'ja')) }];
  }
  if (order === 'group') return groupsIn(rng).map(g => ({ g, title: `${H('g.' + g.id)} <span class="layer">${H('layer.' + g.layer)}</span>`, words: ws.filter(w => w.group === g.id) }));
  return CHAPTERS.map(c => ({ ch: c.n, title: `<span class="ch-no">${c.n}</span>${H('ch.' + c.n)}`,
    words: ws.filter(w => w.lesson >= c.from && w.lesson <= c.to).sort((a, b) => a.lesson - b.lesson) }));
}
function wordRow(w, i) {
  const k = !!S.progress.known[w.id];
  return `<tr style="--gc:var(--g-${w.group})">
    <td class="wt-no">${i}</td>
    <td class="wt-term"><div class="term-row">${termHTML(w)}${speakBtn(w)}</div>${enNameB(w)}${localName(w)}${w.full && w.full !== w.en ? `<span class="fn-mini" lang="en">${boldInitials(w.full)}</span>` : ''}</td>
    <td class="wt-desc"><button class="wt-open" data-act="termPop" data-id="${w.id}">${bi(`w.${w.id}.desc`)}</button></td>
    <td class="wt-lsn">${hasPage(w.lesson) ? `<a href="#/lesson/${w.lesson}">${H('range.lesson', { n: w.lesson })}</a>` : `<span>${H('range.lesson', { n: w.lesson })}</span>`}</td>
    <td class="wt-known"><button class="wt-chk ${k ? 'on' : ''}" data-act="toggleKnown" data-id="${w.id}" aria-pressed="${k}" title="${esc(T('cards.known'))}">${I.check}</button></td>
  </tr>`;
}
/* searching looks in every term, whatever the range (but not outside a lesson's own list) */
const listRange = () => S.query.trim() && !S.route.scope ? 'all' : curRange();
function wordListHTML() {
  const f = S.settings.wordKnown || 'all', q = S.query.trim();
  const ws = wordsIn(listRange()).filter(w => matches(w, q) && (f === 'all' || !!S.progress.known[w.id] === (f === 'known')));
  const head = `<p class="wl-found" aria-live="polite">${H('words.found', { n: ws.length })}${q && !S.route.scope && curRange() !== 'all' ? ` <span class="muted">· ${H('words.searchAll')}</span>` : ''}</p>`;
  if (!ws.length) return head + `<p class="muted empty-line">${H('words.none')}</p>`;
  if (q) {   /* while searching: one list, name matches first */
    const rk = new Map(ws.map(w => [w.id, hitRank(w, q)]));
    const one = [{ title: '', words: ws.map((w, k) => [w, k]).sort((a, b) => rk.get(a[0].id) - rk.get(b[0].id) || a[1] - b[1]).map(x => x[0]) }];
    return head + (S.settings.wordView === 'cards' ? `<div class="wgrid">${one[0].words.map(wordCard).join('')}</div>` : tableHTML(one));
  }
  const secs = wordSections(ws, listRange()).filter(x => x.words.length);
  if (S.settings.wordView === 'cards') return head + secs.map(x => `<section class="grp" style="--gc:${x.g ? `var(--g-${x.g.id})` : 'var(--accent)'}">${x.title ? `<h2>${x.title}</h2>` : ''}
      <div class="wgrid">${x.words.map(wordCard).join('')}</div></section>`).join('');
  return head + tableHTML(secs);
}
function tableHTML(secs) {
  if (S.settings.wordView === 'cards') return secs.map(x => `<section class="grp" style="--gc:${x.g ? `var(--g-${x.g.id})` : 'var(--accent)'}">${x.title ? `<h2>${x.title}</h2>` : ''}
      <div class="wgrid">${x.words.map(wordCard).join('')}</div></section>`).join('');
  let n = 0;
  return `<table class="wtable">
    <thead><tr><th class="wt-no">#</th><th>${H('words.colTerm')}</th><th>${H('words.colMeaning')}</th><th class="wt-lsn">${H('words.colLesson')}</th><th class="wt-known">${I.check}</th></tr></thead>
    ${secs.map(x => `<tbody>${x.title ? `<tr class="wt-sec" style="--gc:${x.g ? `var(--g-${x.g.id})` : 'var(--accent)'}"><th colspan="5">${x.title} <span class="muted">(${x.words.length})</span></th></tr>` : ''}
      ${x.words.map(w => wordRow(w, ++n)).join('')}</tbody>`).join('')}
  </table>`;
}
function wordsHTML() {
  const seg = (k, v, key, def) => `<label class="seg-i"><input type="radio" name="${k}" data-wset="${k}" value="${v}" ${(S.settings[k] || def) === v ? 'checked' : ''}><span>${H(key)}</span></label>`;
  return `<main class="wrap">${pageHead('nav.words')}
    <div class="wl-sbar"><label class="search wl-search">${I.search}<input id="search" type="search" value="${esc(S.query)}" placeholder="${esc(T('words.searchPh'))}" aria-label="${esc(T('words.search'))}" enterkeyhint="search" autocomplete="off"></label></div>
    <div class="wl-ctl">
      <div class="seg small-seg" role="group" aria-label="${esc(T('words.fLabel'))}">${seg('wordKnown', 'all', 'cards.all', 'all')}${seg('wordKnown', 'new', 'words.fNew', 'all')}${seg('wordKnown', 'known', 'words.fKnown', 'all')}</div>
      <div class="seg small-seg" role="group" aria-label="${esc(T('words.view'))}">${seg('wordView', 'table', 'words.viewTable', 'table')}${seg('wordView', 'cards', 'words.viewCards', 'table')}</div>
      ${S.route.scope ? '' : `<div class="seg small-seg" role="group" aria-label="${esc(T('words.order'))}">${seg('wordOrder', 'lesson', 'words.byLesson', 'lesson')}${seg('wordOrder', 'group', 'words.byGroup', 'lesson')}${seg('wordOrder', 'kana', 'words.byKana', 'lesson')}</div>`}
      <button class="btn btn-ghost btn-sm" data-act="printWords">${I.print}${H('words.print')}</button>
    </div>
    <p class="wl-print-head">${H('app.name')} — ${esc(rangeLabel(curRange()))}</p>
    <div id="wlist">${wordListHTML()}</div></main>`;
}

/* ---------- flashcards ---------- */
function deck() { return words().filter(w => !S.cards.onlyNew || !S.progress.known[w.id]); }
function cardsHTML() {
  const C = S.cards, d = deck();
  if (C.i >= d.length) C.i = Math.max(0, d.length - 1);
  const filt = `<div class="seg small-seg">
    <label class="seg-i"><input type="radio" name="cfilter" data-act="cfilter" value="all" ${!C.onlyNew ? 'checked' : ''}><span>${H('cards.all')}</span></label>
    <label class="seg-i"><input type="radio" name="cfilter" data-act="cfilter" value="new" ${C.onlyNew ? 'checked' : ''}><span>${H('cards.onlyNew')}</span></label></div>`;
  const ws = words(), nk = ws.filter(w => S.progress.known[w.id]).length;
  if (!d.length) {
    return `<main class="wrap narrow">${pageHead('nav.cards')}<section class="card empty">
      <div class="empty-icon">${I.check}</div><h1>${H('cards.allKnown')}</h1>
      <div class="row-btns">${filt}<button class="btn btn-ghost" data-act="cardsReset">${I.reset}${H('cards.reset')}</button></div></section></main>`;
  }
  const w = d[C.i], k = !!S.progress.known[w.id];
  return `<main class="wrap narrow">${pageHead('nav.cards')}
    <div class="cardstage">
      <div class="cardbar">${filt}<span class="count">${C.i + 1} / ${d.length}</span></div>
      <div class="flip ${C.flipped ? 'is-back' : ''}" id="flip" role="button" tabindex="0" data-act="flip" aria-label="${esc(T('cards.flip'))}" style="--gc:var(--g-${w.group})">
        <div class="inner">
          <div class="face front">${groupTag(GROUP_BY_ID[w.group])}<div class="big-term">${termHTML(w)}</div>${enName(w)}${speakBtn(w)}${k ? `<span class="tag ok">${I.check}${H('cards.known')}</span>` : ''}<span class="hint">${H('cards.flip')}</span></div>
          <div class="face back">${groupTag(GROUP_BY_ID[w.group])}<div class="term-row"><div><div class="mid-term">${termHTML(w)}</div>${enName(w)}</div>${speakBtn(w)}</div>${fullHTML(w, 'small')}<p class="desc">${bi(`w.${w.id}.desc`)}</p><p class="tip"><b>${H('words.tip')}</b>${bi(`w.${w.id}.tip`)}</p></div>
        </div>
      </div>
      <div class="cardbar">
        <button class="btn btn-ghost" data-act="cardPrev" ${C.i === 0 ? 'disabled' : ''}>${I.prev}${H('btn.prev')}</button>
        <button class="btn ${k ? 'btn-ok' : 'btn-ghost'}" data-act="cardKnow" aria-pressed="${k}">${I.check}${H('cards.know')}</button>
        <button class="btn btn-primary" data-act="cardNext" ${C.i >= d.length - 1 ? 'disabled' : ''}>${H('btn.next')}${I.next}</button>
      </div>
      <p class="muted center small">${H('cards.knownCount', { a: nk, b: ws.length })}</p>
    </div></main>`;
}

/* ---------- quiz and review ----------
 * modes: mix · scene · fact (see js/quiz.js; listening questions are switched off). Words the student often gets wrong come first. */
const QUIZ_MODES = [['mix', 'shuffle'], ['scene', 'scene'], ['fact', 'hash']];
function wordWeight(id) {
  const st = S.progress.stats[id], r = S.progress.review[id];
  return (r ? 0.5 : 0) + (st && st.ok + st.ng ? st.ng / (st.ok + st.ng) * 0.5 : 0);
}
const quizOpts = () => ({ listen: false, weight: wordWeight });
function startQuiz(review, mode = 'mix') {
  const ids = review ? dueWords(S.progress) : words().map(w => w.id);
  const n = review ? 10 : Number(S.settings.quizN || 10);
  S.quiz = { review, mode, scope: review ? null : S.route.scope || null, list: makeQuiz(ids, n, review ? 'mix' : mode, quizOpts()), i: 0, score: 0, ans: null, missed: [], state: 'q' };
  S.quiz.spoken = -1;
}
function quizStartHTML() {
  const ids = words().map(w => w.id);
  const N = Number(S.settings.quizN || 10);
  const card = ([mode, icon]) => {
    const size = poolSize(ids, mode, quizOpts());
    return `<button class="card qmode" data-act="quizStart" data-mode="${mode}" ${size ? '' : 'disabled'}>
      <b>${I[icon]}${H('quiz.m.' + mode)}<span class="qcount">${size}</span></b><span class="muted">${bi('quiz.m.' + mode + 'Sub')}</span></button>`;
  };
  const radio = v => `<label class="seg-i"><input type="radio" name="quizN" data-act="quizN" value="${v}" ${N === v ? 'checked' : ''}><span>${v}</span></label>`;
  return `<main class="wrap narrow">${pageHead('quiz.title')}
    <div class="qcount-row"><span>${H('quiz.count')}</span><div class="seg small-seg">${[10, 20, 40].map(radio).join('')}</div>${autoNextBtn()}</div>
    <div class="qmodes">${QUIZ_MODES.map(card).join('')}</div>
    <p class="muted small kbd-hint">${H('quiz.keys')}</p></main>`;
}
/* auto-next: after an answer the next question comes by itself (longer wait after a wrong answer, to read the explanation) */
const AUTO_MS = { ok: 1800, ng: 5000 };
let autoTimer = null;
const clearAuto = () => { clearTimeout(autoTimer); autoTimer = null; };
function autoNextBtn() {
  const on = !!S.settings.autoNext;
  return `<button class="autonext ${on ? 'on' : ''}" data-act="autoNext" aria-pressed="${on}"><span class="sw" aria-hidden="true"><i></i></span>${H('quiz.autoNext')}</button>`;
}
function scheduleAuto() {
  clearAuto();
  const Q = S.quiz;
  if (!S.settings.autoNext || !Q || Q.state !== 'q' || !Q.ans) return;
  const ms = AUTO_MS[Q.ans === Q.list[Q.i].answer ? 'ok' : 'ng'], i = Q.i;
  const nb = document.getElementById('next-btn');
  if (nb) { nb.style.setProperty('--auto', ms + 'ms'); nb.classList.add('auto-go'); }
  autoTimer = setTimeout(() => {
    autoTimer = null;
    if (S.quiz === Q && Q.i === i && Q.ans && ['quiz', 'review', 'task'].includes(S.route.view)) actions.quizNext();
  }, ms);
}
/* one question: the box above the options, and the text of one option (shown = the answer is known) */
function qBox(q) {
  const w = WORD_BY_ID[q.id];
  /* the teacher's own wording (a test from the written test builder), and the textbook's questions */
  if (q.qt) return `<div class="qbox"><p class="desc">${esc(q.qt)}</p></div>`;
  if (q.type === 'ck') return `<div class="qbox"><p class="desc">${unlinkT(bi(ckKey(q.ck) + 'q'))}</p></div>`;
  return {
    s2t: () => `<div class="qbox scene">${I.scene}<p class="desc">${bi('s.' + q.scene)}</p></div>`,
    fact: () => `<div class="qbox scene">${I.hash}<p class="desc">${bi('f.' + q.fact)}</p></div>`,
    d2t: () => `<div class="qbox"><p class="desc">${bi(`w.${w.id}.desc`)}</p></div>`,
    tip2t: () => `<div class="qbox scene">${I.bulb}<p class="desc">${bi(`w.${w.id}.tip`)}</p></div>`,
    e2t: () => `<div class="qbox center"><div class="big-en" lang="en">${esc(w.en)}</div></div>`,
    listen: () => canSpeak ? `<div class="qbox center"><button class="listen-big" data-act="speak" data-id="${w.id}" aria-label="${esc(T('btn.listen'))}">${I.sound}</button><p class="muted small">${H('quiz.tapListen')}</p></div>`
      : `<div class="qbox center"><div class="big-en alt" lang="en">${esc(w.en)}</div></div>`,   /* a class assignment on a device that cannot speak */
    t2d: () => `<div class="qbox center"><div class="big-term">${termHTML(w)}</div>${enName(w)}</div>`
  }[q.type]();
}
function qOpt(q, v, shown) {
  if (q.type === 'ck') return `<span>${unlinkT(bi(ckKey(q.ck) + v))}</span>`;
  const f = q.fact && FACT_BY_ID[q.fact];
  if (q.type === 'fact') return `<span class="fact-opt">${choiceHTML(f.opts[+v], T)}</span>`;
    const o = WORD_BY_ID[v];
    if (q.type === 't2d') return `<span>${bi(`w.${v}.desc`)}</span>`;
    /* listening: no reading (it would give the sound away); the English name only when the question is spoken */
    if (q.type === 'listen' && !shown) return `<span>${plainTerm(o)}${canSpeak ? enName(o) : ''}</span>`;
    if (q.type === 'e2t') return `<span>${termHTML(o)}</span>`;
  return `<span>${termHTML(o)}${enName(o)}</span>`;
}
const plainTerm = w => `<span class="term" lang="ja">${esc(w.term)}</span>`;
function quizHTML() {
  const review = S.route.view === 'review', task = S.route.view === 'task';
  if (task) { const t = taskHTMLorStart(); if (t) return t; }
  else if (S.quiz && S.quiz.task) S.quiz = null;
  /* a quiz belongs to its range: a lesson's quiz is not shown on the general quiz page and the other way round */
  if (!task && !review && S.quiz && !S.quiz.practice && (S.quiz.scope || null) !== (S.route.scope || null)) S.quiz = null;
  if (review && !S.quiz) startQuiz(true);
  const Q = S.quiz;
  if (review && !Q.list.length) {
    const waiting = Object.keys(S.progress.review).length;
    return `<main class="wrap narrow"><section class="card empty">
      <div class="empty-icon">${I.check}</div><h1>${H('review.none')}</h1><p class="muted">${H('review.noneSub')}</p>
      ${waiting ? `<p class="muted">${H('review.waiting', { n: waiting })}</p>` : ''}
      <div class="row-btns"><a class="btn btn-primary" href="#/quiz">${I.quiz}${H('home.startQuiz')}</a><a class="btn btn-ghost" href="#/">${H('nav.home')}</a></div></section></main>`;
  }
  if (!task && (!Q || Q.review !== review || Q.state === 'start')) return quizStartHTML();
  if (Q.state === 'done') {
    const n = Q.list.length, pct = Q.score / n, missed = [...new Set(Q.missed)];
    return `<main class="wrap narrow"><section class="card empty">
      <div class="empty-icon ${pct < .7 && !task && !review ? 'retry' : ''}">${pct === 1 ? I.fire : pct >= .7 || task || review ? I.check : I.repeat}</div>
      <h1>${H(task ? 'cls.taskFinished' : review ? 'review.finished' : pct === 1 ? 'quiz.perfect' : pct >= .7 ? 'quiz.good' : 'quiz.tryAgain')}</h1>
      <p class="big-score">${Q.score} / ${n}</p>
      ${missed.length ? `<div class="missed"><h2>${H('quiz.missed')}</h2><p class="muted small">${H('quiz.toReview')}</p>
        <ul>${missed.map(id => { const w = WORD_BY_ID[id]; return `<li><div class="term-row"><div>${termHTML(w)}${enName(w)}</div>${speakBtn(w)}</div><div>${bi(`w.${id}.desc`)}</div></li>`; }).join('')}</ul></div>` : ''}
      <div class="row-btns">${Q.practice ? `<button class="btn btn-primary" data-act="qtPracticeAgain">${I.reset}${H('btn.again')}</button><a class="btn btn-ghost" href="#/quick">${H('cls.qtBack')}</a>`
        : task ? `<button class="btn btn-primary" data-act="taskRestart">${I.reset}${H('btn.again')}</button><a class="btn btn-ghost" href="#/">${H('nav.home')}</a>`
        : `<button class="btn btn-primary" data-act="quizStart" data-mode="${Q.mode || 'mix'}">${I.reset}${H('btn.again')}</button><button class="btn btn-ghost" data-act="quizMenu">${H('quiz.other')}</button>`}</div></section></main>`;
  }
  const q = Q.list[Q.i], w = WORD_BY_ID[q.id], a = Q.ans, f = q.fact && FACT_BY_ID[q.fact];
  const box = qBox(q), optBody = v => qOpt(q, v, !!a);
  const opt = (v, i) => {
    const cls = a ? (v === q.answer ? 'ok' : v === a ? 'ng' : '') : '';
    return `<button class="opt ${cls}" data-act="answer" data-id="${v}" ${a ? 'disabled' : ''}><span class="k">${i + 1}</span>${optBody(v)}</button>`;
  };
  const ok = a === q.answer;
  const right = q.type === 'fact' ? choiceHTML(f.opts[0], T) : esc(w.term);
  return `<main class="wrap narrow">
    <div class="qhead"><h1 class="page-title">${H(task ? 'cls.task' : review ? 'review.title' : Q.practice ? 'cls.qtPractice' : 'quiz.title')}</h1><div class="qhead-r">${autoNextBtn()}<span class="count">${Q.i + 1} / ${Q.list.length}</span></div></div>
    <div class="bar"><i style="width:${(Q.i + (a ? 1 : 0)) / Q.list.length * 100}%"></i></div>
    <p class="prompt">${H('quiz.' + q.type)} ${q.type === 's2t' || q.type === 'fact' ? '' : groupTag(GROUP_BY_ID[w.group])}</p>
    ${box}
    <div class="opts">${q.opts.map(opt).join('')}</div>
    ${a ? `<div class="fb ${ok ? 'ok' : 'ng'}" role="status">
      <p class="verdict">${ok ? I.check + H('quiz.ok') : I.x + H('quiz.ng') + ' ' + th('quiz.answerIs', L(), { t: right })}</p>
      <div class="fb-term">${termHTML(w)}${enName(w)}${speakBtn(w)}</div>
      ${q.type === 't2d' || q.type === 'd2t' && ok ? '' : `<p>${bi(`w.${w.id}.desc`)}</p>`}
      ${q.type === 'tip2t' ? '' : `<p class="tip"><b>${H('words.tip')}</b>${bi(`w.${w.id}.tip`)}</p>`}
      ${w.demo ? `<a class="linkbtn" href="#/demos/${w.demo}">${I.play} ${H('words.seeDemo')}</a>` : ''}
      ${!ok && vsLinksOf(w.id).length ? `<p class="fb-vs"><b>${H('map.compare')}</b>${vsLinksOf(w.id).map(id => `<button class="mp-chip" style="--gc:var(--g-${WORD_BY_ID[id].group})" data-act="termPop" data-id="${id}"><span lang="ja">${esc(WORD_BY_ID[id].term)}</span></button>`).join('')}<button class="linkbtn" data-act="mapGo" data-id="${w.id}">${I.list}${H('map.seeLinks')}</button></p>` : ''}
      <button class="btn btn-primary" data-act="quizNext" id="next-btn">${H(Q.i < Q.list.length - 1 ? 'btn.next' : 'btn.results')}${I.next}</button></div>` : ''}
  </main>`;
}
/* a listening question speaks once when it appears */
/* after answering on a phone: bring the feedback (and the next button) into view */
const showFeedback = () => { const fb = document.querySelector('main .fb'); if (fb && innerHeight < 900) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
function afterQuizRender() {
  const Q = S.quiz;
  if (!Q || Q.state !== 'q' || !Q.list.length) return;
  const q = Q.list[Q.i];
  if (q.type === 'listen' && !Q.ans && Q.spoken !== Q.i) { Q.spoken = Q.i; setTimeout(() => speak(WORD_BY_ID[q.id]), 250); }
}
function answer(id) {
  const Q = S.quiz;
  if (!Q || Q.ans) return;
  const q = Q.list[Q.i], ok = id === q.answer;
  Q.ans = id;
  if (ok) Q.score++; else Q.missed.push(q.id);
  recordAnswer(S.progress, q.id, ok, Q.review); save();
  if (S.cls && !Q.practice) {
    BE.logAttempt({ class_id: S.cls.id, word: q.id, qid: qidOf(q), kind: Q.task ? 'task' : Q.review ? 'review' : 'quiz', seed: Q.task ? String(Q.task.seed).slice(0, 40) : null, pos: Q.task ? Q.i : null, choice: String(id).slice(0, 40), ok });
    if (Q.task) saveTaskRun();
  }
  render();
  const nb = document.getElementById('next-btn'); if (nb) nb.focus({ preventScroll: true });
  showFeedback();
  scheduleAuto();
}

/* ---------- sorting game ---------- */
function sortHTML() {
  const R = S.sort, gs = groupsIn(curRange());
  if (!R || R.state === 'start') {
    return `<main class="wrap narrow">${pageHead('sort.title')}<section class="card panel">
      <p>${bi('sort.sub')}</p><div class="glist">${gs.map(groupTag).join('')}</div>
      <div class="row-btns left"><button class="btn btn-primary" data-act="sortStart">${H('btn.start')}${I.next}</button></div></section></main>`;
  }
  if (R.state === 'done') {
    return `<main class="wrap narrow"><section class="card empty"><div class="empty-icon">${I.check}</div>
      <h1>${H(R.score === R.list.length ? 'quiz.perfect' : 'quiz.good')}</h1><p class="big-score">${R.score} / ${R.list.length}</p>
      <div class="row-btns"><button class="btn btn-primary" data-act="sortStart">${I.reset}${H('btn.again')}</button><a class="btn btn-ghost" href="#/">${H('nav.home')}</a></div></section></main>`;
  }
  const w = WORD_BY_ID[R.list[R.i]], a = R.ans;
  return `<main class="wrap narrow">
    <div class="qhead"><h1 class="page-title">${H('sort.title')}</h1><span class="count">${R.i + 1} / ${R.list.length}</span></div>
    <div class="bar"><i style="width:${(R.i + (a ? 1 : 0)) / R.list.length * 100}%"></i></div>
    <p class="prompt">${H('sort.q')}</p>
    <div class="qbox center"><div class="big-term">${termHTML(w)}</div>${enName(w)}</div>
    <div class="gbtns">${gs.map(g => {
      const c = a ? (g.id === w.group ? 'ok' : g.id === a ? 'ng' : '') : '';
      return `<button class="gbtn ${c}" style="--gc:var(--g-${g.id})" data-act="sortAnswer" data-g="${g.id}" ${a ? 'disabled' : ''}>${bi('g.' + g.id)}<small>${H('layer.' + g.layer)}</small></button>`;
    }).join('')}</div>
    ${a ? `<div class="fb ${a === w.group ? 'ok' : 'ng'}" role="status"><p class="verdict">${a === w.group ? I.check + H('quiz.ok') : I.x + H('quiz.ng')} — ${H('g.' + w.group)}</p>
      <p>${bi(`w.${w.id}.desc`)}</p>
      <button class="btn btn-primary" data-act="sortNext" id="next-btn">${H(R.i < R.list.length - 1 ? 'btn.next' : 'btn.results')}${I.next}</button></div>` : ''}
  </main>`;
}

/* ---------- animations ---------- */
function demosHTML() {
  const id = S.route.id;
  return `<main class="wrap"><div class="page-head"><div><h1 class="page-title">${H('demos.title')}</h1><p class="muted">${bi('demos.sub')}</p></div></div>
    <div class="demo-bar"><nav class="demo-tabs">${DEMOS.map(d => `<a href="#/demos/${d}" class="${d === id ? 'on' : ''}">${H('demo.' + d)}</a>`).join('')}</nav>
      <div class="speedbar"><span>${H('dm.speed')}</span><div class="seg small-seg">${['0.5', '1', '2'].map(v => `<label class="seg-i"><input type="radio" name="dspeed" data-act="demoSpeed" value="${v}" ${String(S.settings.demoSpeed || 1) === v ? 'checked' : ''}><span>×${v}</span></label>`).join('')}</div></div></div>
    <div id="demo-root"><div class="loading"><div class="spinner"></div></div></div></main>`;
}
async function mountDemo(id) {
  const el = document.getElementById('demo-root');
  if (el) mountDemoIn(el, id, {}, () => S.route.id === id);
}
/** start animation `id` inside el (also used on the lesson pages) */
async function mountDemoIn(el, id, opts, still = () => true) {
  const [mod, kit] = await Promise.all([import(`./demos/${id}.js`).then(m => m.default), import('./demos/kit.js')]);
  kit.setSpeed(S.settings.demoSpeed || 1);
  if (!el.isConnected || !still()) return;
  mod.mount(el, {
    T, H: (k, v) => bi(k, v),
    term: wid => WORD_BY_ID[wid].term,
    termHTML: wid => termHTML(WORD_BY_ID[wid])
  }, opts);
}

/* ---------- textbook: contents and lesson pages ---------- */
/** [[id:text]] in a lesson text → a button that opens the term */
const linkTerms = html => html.replace(/\[\[([a-z0-9]+):(.*?)\]\]/g, (m, id, txt) => WORD_BY_ID[id]
  ? `<button class="tterm" data-act="termPop" data-id="${id}" style="--gc:var(--g-${WORD_BY_ID[id].group})">${txt}</button>` : txt);
const lessonWords = n => WORDS.filter(w => w.lesson === n);
/* ---------- terms inside running text: automatic links ----------
 * Any term (Japanese, its abbreviation, or its name in the reader's language) found in a text block becomes a link
 * that opens the term (hover shows a small card on a computer). Only the first time in each block, and very general
 * words (network, bit …) are left alone so the text stays readable. */
const AUTO_SKIP = new Set(['network', 'bit', 'packet', 'protocol', 'header', 'connection', 'interface', 'media', 'noise', 'segment', 'buffering']);
const isLatin = c => /[A-Za-z0-9]/.test(c || '');
const ACRO = /^[A-Za-z0-9/.-]+$/;
let autoDict = null;
function autoDictFor(lang) {
  if (autoDict && autoDict.lang === lang && autoDict.n === Object.keys(WORD_BY_ID).length && autoDict.ready === textReady(lang, 'names')) return autoDict;
  const forms = new Map();   // form (lower case) → { id, exact }
  const put = (f, id, exact) => { f = String(f || '').trim(); if (f.length < 2 || /^nm\./.test(f)) return; const k = f.toLowerCase(); if (!forms.has(k)) forms.set(k, { id, exact: exact ? f : null }); };
  for (const w of WORDS) {
    if (AUTO_SKIP.has(w.id)) continue;
    const base = w.term.split(/[（(]/)[0].trim();
    put(w.term, w.id, ACRO.test(w.term)); if (base !== w.term) put(base, w.id, ACRO.test(base));
    if (!['ja', 'easy'].includes(lang)) {
      const n = lang === 'en' ? w.en : T('nm.' + w.id);
      if (w.id !== 'as' && n) { put(n, w.id, ACRO.test(n) && n === n.toUpperCase()); const nb = n.split(/\s*[（(]/)[0].trim(); if (nb !== n) put(nb, w.id, ACRO.test(nb) && nb === nb.toUpperCase()); }
    }
  }
  const keys = [...forms.keys()].sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'));
  autoDict = { lang, n: WORDS.length, ready: textReady(lang, 'names'), forms, re: keys.length ? new RegExp(keys.join('|'), 'gi') : null };
  return autoDict;
}
function autoLink(html, skipIds = []) {
  const d = autoDictFor(L());
  if (!d.re || !html) return html;
  const done = new Set(skipIds);
  for (const m of html.matchAll(/data-id="([a-z0-9]+)"/g)) done.add(m[1]);
  let depth = 0;
  return html.split(/(<[^>]+>)/).map(part => {
    if (part.startsWith('<')) {
      const t = part.match(/^<\/?([a-zA-Z]+)/); const tag = t && t[1].toLowerCase();
      if (['button', 'a', 'ruby', 'code', 'pre'].includes(tag) && !part.endsWith('/>')) depth += part[1] === '/' ? -1 : 1;
      return part;
    }
    if (depth > 0 || !part.trim()) return part;
    return part.replace(d.re, (m, off, str) => {
      const f = d.forms.get(m.toLowerCase());
      if (!f || done.has(f.id) || (f.exact && m !== f.exact)) return m;
      if ((isLatin(m[0]) && isLatin(str[off - 1])) || (isLatin(m[m.length - 1]) && isLatin(str[off + m.length]))) return m;
      done.add(f.id);
      return `<button class="tterm auto" data-act="termPop" data-id="${f.id}" style="--gc:var(--g-${WORD_BY_ID[f.id].group})">${m}</button>`;
    });
  }).join('');
}

function textHTML() {
  return `<main class="wrap narrow"><div class="page-head"><div><h1 class="page-title">${H('lsn.title')}</h1><p class="muted">${bi('lsn.sub')}</p></div></div>
    ${roadCardHTML()}
    ${helpCardHTML(true)}
    ${textEntryHTML(true)}
    ${CHAPTERS.map(c => { const all = Array.from({ length: c.to - c.from + 1 }, (_, i) => c.from + i).filter(hasPage), done = all.filter(n => readMap()[n]).length;
      return `<section class="card toc"><h2 class="toc-ch"><span class="ch-no">${c.n}</span>${H('ch.' + c.n)}<span class="toc-prog ${done === all.length && done ? 'full' : ''}" title="${esc(T('lsn.done'))}"><i><s style="width:${all.length ? Math.round(done / all.length * 100) : 0}%"></s></i><b class="mono">${done} / ${all.length}</b></span></h2><ol class="toc-list">
      ${Array.from({ length: c.to - c.from + 1 }, (_, i) => c.from + i).map(n => {
        const ws = lessonWords(n), page = hasPage(n);
        const inner = `<span class="toc-n">${H('range.lesson', { n })}</span><span class="toc-t">${H('lesson.' + n)}</span>`;
        const tag = page && readMap()[n] ? `<span class="tag ok" title="${esc(T('lsn.done'))}">${I.check}<span class="tg-l">${H('lsn.done')}</span></span>` : '';
        const cnt = ws.length ? `<span class="tag cnt" title="${esc(T('lsn.tabWords'))}: ${ws.length}">${I.list}${ws.length}</span>` : '<span class="tag cnt none"></span>';
        return `<li class="${page ? 'has-page' : ''}">${LESSON_NAV.includes(n) ? `<a href="#/lesson/${n}">${inner}<span class="toc-tags">${tag}${cnt}</span></a>` : `<div>${inner}</div>`}</li>`;
      }).join('')}</ol></section>`; }).join('')}
  </main>`;
}
/* the lesson's texts are loaded on first use (reading language, English as the fallback, and the second language) */
function lessonTextReady(n) {
  const langs = [...new Set([L(), 'en', S.settings.second].filter(Boolean))], parts = [String(n), 'fig'];
  if (langs.every(l => parts.every(p => textReady(l, p)))) return true;
  Promise.all(langs.flatMap(l => parts.map(p => loadText(l, p)))).then(() => { if (((S.route.view === 'lesson' || S.route.view === 'swipe') && S.route.n === n) || (S.route.view === 'help' && S.route.id === n)) render(); });
  return false;
}
/* lessons that can be opened: an explanation is written, or the lesson has words */
/* a check question answered in class is sent, so the teacher sees how often it is answered right (written test builder) */
/* only the lessons' own check questions are recorded (the help page's, like bin.1, are not) */
function logCheck(id, o) { if (S.cls && BE.enabled && /^\d+\./.test(id)) BE.logAttempt({ class_id: S.cls.id, word: 'ls' + id.split('.')[0], qid: 'c:' + id, kind: 'check', choice: o, ok: o === 'a' }); }
const LESSON_NAV = LESSONS.filter(n => hasPage(n) || wordsIn('lesson-' + n).length);
const navPrev = n => LESSON_NAV.filter(x => x < n).pop(), navNext = n => LESSON_NAV.find(x => x > n);
/* the top of every lesson tab: where we are, the lesson's title, the tabs, the way to the lesson before / after */
function lessonHeader(n, tab) {
  const ch = CHAPTERS.find(c => n >= c.from && n <= c.to), pv = navPrev(n), nx = navNext(n), ws = lessonWords(n);
  const sub = tab === 'read' ? '' : '/' + tab;
  const go = m => `#/lesson/${m}${hasPage(m) || tab !== 'read' ? sub : ''}`;
  const tabA = (id, icon, key, extra = '') => `<a class="lsn-tab ${tab === id ? 'on' : ''}" href="#/lesson/${n}${id === 'read' ? '' : '/' + id}">${icon}<span>${H(key)}</span>${extra}</a>`;
  return `<div class="wrap lsn lsn-shell ${tab === 'words' ? 'wide' : tab === 'read' ? '' : 'narrow'}">
    <div class="lsn-top"><nav class="crumb"><a href="#/text">${H('lsn.title')}</a> › <span>${H('ch.' + ch.n)}</span></nav>
      <span class="lsn-arrows">${pv ? `<a class="icon-btn" href="${go(pv)}" title="${esc(T('lsn.prev'))}" aria-label="${esc(T('lsn.prev'))}">${I.prev}</a>` : ''}<span class="mono small">${LESSON_NAV.indexOf(n) + 1} / ${LESSON_NAV.length}</span>${nx ? `<a class="icon-btn" href="${go(nx)}" title="${esc(T('lsn.next'))}" aria-label="${esc(T('lsn.next'))}">${I.next}</a>` : ''}</span></div>
    <header class="lsn-head"><span class="lsn-no">${H('range.lesson', { n })}</span><h1>${bi('lesson.' + n)}</h1></header>
    <nav class="lsn-tabs" aria-label="${esc(T('lesson.' + n))}">
      ${hasPage(n) ? tabA('read', I.book, 'lsn.tabRead') : `<span class="lsn-tab off" title="${esc(T('lsn.soon'))}">${I.book}<span>${H('lsn.tabRead')}</span></span>`}
      ${ws.length ? tabA('words', I.list, 'lsn.tabWords', `<b class="badge soft">${ws.length}</b>`) + tabA('cards', I.cards, 'lsn.tabCards') + tabA('quiz', I.quiz, 'lsn.tabQuiz') : ''}
    </nav>
    ${hasPage(n) ? `<a class="sw-entry card" href="#/swipe/${n}"><span class="sw-entry-i">${I.cards}</span><span><b>${H('sw.open')}</b><span class="muted small">${bi('sw.openSub')}</span></span>${I.next}</a>` : ''}
    ${tab !== 'read' && !hasPage(n) ? `<p class="muted small lsn-soon">${I.bulb}${H('lsn.soon')}</p>` : ''}
  </div>`;
}
function lessonView() {
  const { n, tab } = S.route;
  if (tab === 'read') return lessonHeader(n, tab) + lessonHTML();
  return lessonHeader(n, tab) + { words: wordsHTML, cards: cardsHTML, quiz: quizHTML }[tab]() + lessonPN(n, tab);
}
/* bottom: the lesson before / after (same tab) */
function lessonPN(n, tab) {
  const pv = navPrev(n), nx = navNext(n), sub = tab === 'read' ? '' : '/' + tab;
  const go = m => `#/lesson/${m}${hasPage(m) || tab !== 'read' ? sub : ''}`;
  return `<div class="wrap lsn"><nav class="lsn-pn">
      ${pv ? `<a class="card lsn-pn-a prev" href="${go(pv)}"><span class="muted small">${I.prev}${H('lsn.prev')}</span><b>${H('range.lesson', { n: pv })} ${H('lesson.' + pv)}</b></a>` : '<span></span>'}
      ${nx ? `<a class="card lsn-pn-a next" href="${go(nx)}"><span class="muted small">${H('lsn.next')}${I.next}</span><b>${H('range.lesson', { n: nx })} ${H('lesson.' + nx)}</b></a>` : '<span></span>'}
    </nav>
    <nav class="lsn-nav"><a class="btn btn-ghost" href="#/text">${I.list}${H('lsn.toc')}</a><span class="muted small kbd-hint">${H('lsn.keys')}</span></nav></div>`;
}
/* 復習: today's review first, then the words by chapter, each set with the ways to practise it */
function practiceHTML() {
  const due = dueWords(S.progress).length;
  const set = (r, name, ws) => `<section class="card dr-set"><div class="dr-head"><div><b>${name}</b><span class="muted small">${H('drill.nWords', { n: ws.length })} · ${H('drill.strength')} ${dots(strength(ws))}</span></div></div>
    <div class="dr-modes">${[['cards', I.cards, 'nav.cards'], ['quiz', I.quiz, 'nav.quiz'], ['sort', I.sort, 'nav.sort'], ['words', I.list, 'drill.list']].map(([to, icon, key]) => `<button class="btn btn-ghost btn-sm" data-act="setGo" data-r="${r}" data-to="${to}">${icon}${H(key)}</button>`).join('')}</div></section>`;
  return `<main class="wrap narrow drill"><div class="page-head"><div><h1 class="page-title">${H('nav.drill')}</h1><p class="muted">${bi('drill.sub')}</p></div></div>
    <a class="lp-rev big card ${due ? '' : 'none'}" href="#/review"><span class="mode-icon">${I.repeat}</span><span><b>${H(due ? 'learn.reviewN' : 'learn.reviewNone', { n: due })}</b><span class="muted small">${due ? H('learn.reviewMin', { m: Math.max(1, Math.ceil(due / 5)) }) + ' · ' : ''}${bi('review.sub')}</span></span>${I.next}</a>
    <a class="card mode mp-entry" href="#/map"><span class="mode-icon">${I.list}</span><span><b>${H('map.title')}</b><span class="muted">${bi('map.openSub')}</span></span>${I.next}</a>
    <section class="modes modes-2">
      <a class="card mode" href="#/drill"><span class="mode-icon mono txt-ic">01</span><span><b>${H('dr.title')}</b><span class="muted">${bi('dr.modeSub')}</span></span>${I.next}</a>
      <a class="card mode" href="#/help"><span class="mode-icon">${I.bulb}</span><span><b>${H('help.title')}</b><span class="muted">${bi('help.cardSub')}</span></span>${I.next}</a>
    </section>
    <h2 class="sec-title">${H('drill.sets')}</h2>
    ${CHAPTERS.map(c => { const ws = wordsIn('ch-' + c.n); return ws.length ? set('ch-' + c.n, `<span class="ch-no">${c.n}</span>${H('ch.' + c.n)}`, ws) : ''; }).join('')}
    ${set('all', H('drill.all'), wordsIn('all'))}
  </main>`;
}
/* じぶん: how far I am, how strong my words are by chapter, settings and the other pages */
function meHTML() {
  const all = wordsIn('all'), known = all.filter(w => S.progress.known[w.id]).length, done = PAGE_LIST.filter(lessonDone).length;
  let ok = 0, n = 0; Object.values(S.progress.stats).forEach(st => { ok += st.ok; n += st.ok + st.ng; });
  return `<main class="wrap narrow me"><div class="page-head"><div><h1 class="page-title">${H('nav.me')}</h1>${S.cls ? `<p class="muted">${H('cls.you', { nick: S.cls.nick })} · ${esc(S.cls.name)}</p>` : ''}</div></div>
    <section class="card stats"><div class="stat-row">
      <div class="stat"><b>${done}<small> / ${PAGE_LIST.length}</small></b><span>${H('me.lessons')}</span></div>
      <div class="stat"><b>${known}<small> / ${all.length}</small></b><span>${H('home.known')}</span></div>
      <div class="stat"><b>${n ? Math.round(ok / n * 100) + '%' : '—'}</b><span>${H('home.accuracy')}</span></div></div></section>
    <h2 class="sec-title">${H('me.strength')}</h2>
    <section class="card me-str">${CHAPTERS.map(c => { const ws = wordsIn('ch-' + c.n); if (!ws.length) return ''; const v = strength(ws);
      return `<div class="me-str-row"><span class="ch-no">${c.n}</span><span class="me-str-n">${H('ch.' + c.n)}</span><div class="bar"><i style="width:${Math.round(v * 100)}%"></i></div><span class="mono small">${Math.round(v * 100)}%</span></div>`; }).join('')}</section>
    <h2 class="sec-title">${H('me.more')}</h2>
    <section class="modes modes-2">
      <button class="card mode" data-act="settings"><span class="mode-icon">${I.gear}</span><span><b>${H('set.title')}</b><span class="muted">${H('me.setSub')}</span></span>${I.next}</button>
      <a class="card mode" href="#/map"><span class="mode-icon">${I.list}</span><span><b>${H('map.title')}</b><span class="muted">${bi('map.openSub')}</span></span>${I.next}</a>
      <a class="card mode" href="#/words"><span class="mode-icon">${I.list}</span><span><b>${H('nav.words')}</b><span class="muted">${bi('mode.words')}</span></span>${I.next}</a>
      <a class="card mode" href="#/demos/${DEMOS[0]}"><span class="mode-icon">${I.play}</span><span><b>${H('nav.demos')}</b><span class="muted">${bi('mode.demos')}</span></span>${I.next}</a>
      <a class="card mode" href="#/roadmap"><span class="mode-icon">${I.flag}</span><span><b>${H('nav.roadmap')}</b><span class="muted">${bi('rd.homeSub')}</span></span>${I.next}</a>
    </section>
  </main>`;
}
/* check questions at the end of a lesson: 3 choices, the order mixed the same way every time; the answer is kept */
const checkMap = () => Store.get('netw.checks', {}) || {};
function checkHTML(n, count) {
  const done = checkMap(), k = key => `ls.${n}.${key}`;
  const qs = Array.from({ length: count }, (_, j) => {
    const nn = Number(n) || 97;   /* help pages have a name, not a number */
    const i = j + 1, id = `${n}.${i}`, pick = done[id], rot = (nn * 7 + i * 5) % 3;
    const order = ['a', 'b', 'c'].map((_, m, arr) => arr[(m + rot) % 3]);
    if ((nn + i) % 2) order.reverse();
    const opts = order.map(o => `<button class="ck-opt ${pick ? (o === 'a' ? 'ok' : o === pick ? 'ng' : 'dim') : ''}" data-act="checkPick" data-id="${id}" data-o="${o}" ${pick ? 'disabled' : ''}>${pick ? (o === 'a' ? I.check : o === pick ? I.x : '') : ''}<span>${bi(k(`c${i}${o}`))}</span></button>`).join('');
    return `<li class="ck-q"><p class="ck-stem"><b class="ck-no">Q${i}</b>${autoLink(bi(k(`c${i}q`)))}</p><div class="ck-opts">${opts}</div>
      ${pick ? `<p class="ck-x ${pick === 'a' ? 'ok' : 'ng'}"><b>${H(pick === 'a' ? 'quiz.ok' : 'quiz.ng')}</b> ${autoLink(bi(k(`c${i}x`)))}</p>` : ''}</li>`;
  }).join('');
  const all = Array.from({ length: count }, (_, j) => done[`${n}.${j + 1}`]);
  return `<section class="lsn-check card" id="lsn-check"><h2>${I.quiz}${H('lsn.check')}</h2><p class="muted small">${H('lsn.checkSub')}</p><ol>${qs}</ol>
    ${all.every(Boolean) ? `<div class="ck-foot"><span>${H('lsn.ckScore', { n: all.filter(x => x === 'a').length, m: count })}</span><button class="linkbtn" data-act="checkReset" data-n="${n}">${H('lsn.ckAgain')}</button></div>` : ''}</section>`;
}
/** the blocks of a page (a lesson, or a help page): n is the lesson number or the help page's name */
function blocksHTML(n, blocks, own) {
  const k = key => `ls.${n}.${key}`;
  let fig = 0;
  return blocks.map(b => {
    if (b.lead) return `<p class="lsn-lead">${autoLink(linkTerms(bi(k(b.lead))), own)}</p>`;
    if (b.h) return `<h2 class="lsn-h">${bi(k(b.h))}</h2>`;
    if (b.p) return `<p class="lsn-p">${autoLink(linkTerms(bi(k(b.p))), own)}</p>`;
    if (b.fig) { fig++; return `<figure class="lsn-fig card" data-act="figZoom">${figLabels(FIGURES[b.fig](T))}<button class="fig-zoom" data-act="figZoom" aria-label="${esc(T('lsn.zoom'))}" title="${esc(T('lsn.zoom'))}">${I.expand}</button><figcaption><b>${H('lsn.fig', { n: fig })}</b> ${bi(k(b.cap))}</figcaption></figure>`; }
    if (b.demo) return `<section class="lsn-demo"><h3 class="lsn-demo-h">${I.play}${H('lsn.try')} — ${H('demo.' + b.demo)}</h3><div data-demo="${b.demo}" data-opts='${esc(JSON.stringify(b.opts || {}))}'><div class="loading"><div class="spinner"></div></div></div></section>`;
    if (b.check) return checkHTML(n, b.check);
    if (b.points) return `<section class="lsn-points"><h2>${I.bulb}${H('lsn.points')}</h2><ol>${Array.from({ length: b.points }, (_, i) => `<li>${autoLink(linkTerms(bi(k('pt' + (i + 1)))), own)}</li>`).join('')}</ol></section>`;
    if (b.help) return helpCardHTML();
    return '';
  }).join('');
}
function lessonHTML() {
  if (!lessonTextReady(S.route.n)) return `<main class="wrap lsn"><div class="loading"><div class="spinner"></div></div></main>`;
  const n = S.route.n, blocks = LESSON_PAGES[n], k = key => `ls.${n}.${key}`;
  markRead(n);
  const ws = lessonWords(n), own = ws.map(w => w.id);
  const refs = [...new Set(blocks.flatMap(b => ['lead', 'p'].filter(f => b[f]).flatMap(f => termRefs(t(k(b[f]), L())))))].filter(id => WORD_BY_ID[id] && !ws.some(w => w.id === id));
  const body = blocksHTML(n, blocks, own);
  const tcard = w => `<button class="lsn-term card" data-act="termPop" data-id="${w.id}" style="--gc:var(--g-${w.group})"><span class="term-row"><span>${termHTML(w)}${enNameB(w)}${localName(w)}</span></span>${w.full && w.full !== w.en ? `<span class="fn-mini" lang="en">${boldInitials(w.full)}</span>` : ''}<span class="lsn-term-d">${bi(`w.${w.id}.desc`)}</span></button>`;
  return `<main class="wrap lsn">
    <p class="lsn-tip muted">${I.bulb}${H('lsn.tapTip')}</p>
    ${body}
    <section class="lsn-terms"><h2>${H('lsn.terms')}</h2><div class="lsn-tgrid">${ws.map(tcard).join('')}</div>
      ${refs.length ? `<h3>${H('lsn.related')}</h3><div class="lsn-tgrid">${refs.map(id => tcard(WORD_BY_ID[id])).join('')}</div>` : ''}</section>
    <div class="lsn-cta card"><div><b>${H('lsn.quizTitle')}</b><p class="muted">${bi('lsn.quizSub', { n: ws.length })}</p></div>
      <a class="btn btn-primary" href="#/lesson/${n}/quiz">${I.quiz}${H('lsn.quizGo')}${I.next}</a></div>
  </main>${lessonPN(n, 'read')}`;
}
/* ---------- help page (補習) and drill: binary and subnets, for chapter 3 ---------- */
/** the way from a lesson (or the contents) to the help page and the drill */
function helpCardHTML(onToc) {
  return `<section class="card help-card ${onToc ? 'toc-help' : ''}"><span class="mode-icon">${I.bulb}</span>
    <div class="help-body"><b>${H(onToc ? 'help.title' : 'help.cardTitle')}</b><span class="muted small">${bi('help.cardSub')}</span></div>
    <div class="help-btns"><a class="btn btn-primary btn-sm" href="#/help">${I.book}${H('help.open')}</a><a class="btn btn-ghost btn-sm" href="#/drill">${I.quiz}${H('dr.open')}</a></div></section>`;
}
function helpView() {
  const id = S.route.id, blocks = HELP_PAGES[id];
  if (!lessonTextReady(id)) return `<main class="wrap lsn"><div class="loading"><div class="spinner"></div></div></main>`;
  const refs = [...new Set(blocks.flatMap(b => ['lead', 'p'].filter(f => b[f]).flatMap(f => termRefs(t(`ls.${id}.${b[f]}`, L())))))].filter(w => WORD_BY_ID[w]);
  const tcard = w => `<button class="lsn-term card" data-act="termPop" data-id="${w.id}" style="--gc:var(--g-${w.group})"><span class="term-row"><span>${termHTML(w)}${enNameB(w)}${localName(w)}</span></span><span class="lsn-term-d">${bi(`w.${w.id}.desc`)}</span></button>`;
  return `<div class="wrap lsn lsn-shell">
    <div class="lsn-top"><nav class="crumb"><a href="#/text">${H('lsn.title')}</a> › <span>${H('ch.3')}</span></nav></div>
    <header class="lsn-head"><span class="lsn-no">${H('help.badge')}</span><h1>${bi('help.title')}</h1></header>
    <p class="help-for muted small">${H('help.for')} ${HELP_FOR[id].map(n => `<a class="tx-chip page" href="#/lesson/${n}" title="${esc(T('lesson.' + n))}">${n}</a>`).join('')}</p>
  </div>
  <main class="wrap lsn">
    ${blocksHTML(id, blocks, [])}
    ${refs.length ? `<section class="lsn-terms"><h2>${H('lsn.terms')}</h2><div class="lsn-tgrid">${refs.map(w => tcard(WORD_BY_ID[w])).join('')}</div></section>` : ''}
    <div class="lsn-cta card"><div><b>${H('dr.ctaTitle')}</b><p class="muted">${bi('dr.ctaSub')}</p></div>
      <a class="btn btn-primary" href="#/drill">${I.quiz}${H('dr.open')}${I.next}</a></div>
    <nav class="lsn-nav"><a class="btn btn-ghost" href="#/text">${I.list}${H('lsn.toc')}</a></nav>
  </main>`;
}
/* the drill: S.drill = { set, list, i, score, given, bits, ans, state, missed } — the questions come from js/drill.js */
const drillBest = () => Store.get('netw.drill', {}) || {};
/** a drill text with its numbers in bold monospace (and the second language underneath, if chosen) */
function biM(k, v) {
  const vars = v && Object.fromEntries(Object.entries(v).map(([a, b]) => [a, `<b class="mono nb">${esc(b)}</b>`]));
  const one = lang => th(k, lang, vars), sec = S.settings.second;
  if (!sec || sec === L()) return one(L());
  return `${one(L())}<span class="bi" lang="${htmlLang(sec)}">${one(sec)}</span>`;
}
const drillOpt = o => o.startsWith('dr.') ? H(o) : `<span class="mono">${esc(o)}</span>`;
function drillHTML() {
  const D = S.drill;
  if (!D) {
    const best = drillBest();
    return `<main class="wrap narrow"><div class="page-head"><div><h1 class="page-title">${H('dr.title')}</h1><p class="muted">${bi('dr.sub')}</p></div></div>
      <section class="modes modes-2">${DRILL_SETS.map(set => `<button class="card mode" data-act="drillStart" data-set="${set}"><span class="mode-icon ${set === 'bin' || set === 'mask' ? 'mono txt-ic' : ''}">${set === 'bin' ? '01' : set === 'mask' ? '/n' : set === 'addr' ? I.net : I.quiz}</span>
        <span><b>${H('dr.set.' + set)}</b><span class="muted">${bi('dr.set.' + set + 'Sub')}</span>${best[set] !== undefined ? `<span class="tag ok dr-best">${H('dr.best', { n: best[set], m: 10 })}</span>` : ''}</span>${I.next}</button>`).join('')}</section>
      ${helpCardHTML()}</main>`;
  }
  if (D.state === 'done') {
    const n = D.list.length, pct = D.score / n;
    return `<main class="wrap narrow"><section class="card empty">
      <div class="empty-icon ${pct < .7 ? 'retry' : ''}">${pct === 1 ? I.fire : pct >= .7 ? I.check : I.repeat}</div>
      <h1>${H(pct === 1 ? 'quiz.perfect' : pct >= .7 ? 'quiz.good' : 'quiz.tryAgain')}</h1>
      <p class="big-score">${D.score} / ${n}</p>
      ${pct < .7 ? `<p class="muted">${bi('dr.doneLow')}</p>` : ''}
      <div class="row-btns"><button class="btn btn-primary" data-act="drillStart" data-set="${D.set}">${I.reset}${H('dr.again')}</button><button class="btn btn-ghost" data-act="drillMenu">${H('dr.other')}</button><a class="btn btn-ghost" href="#/help">${I.book}${H('help.open')}</a></div></section></main>`;
  }
  const q = D.list[D.i], a = D.ans, ok = a !== null && isRight(q, a);
  let input = '';
  if (q.kind === 'num') input = `<div class="dr-num"><input id="dr-num" class="mono" type="text" inputmode="numeric" autocomplete="off" maxlength="3" value="${esc(D.given)}" ${a !== null ? 'disabled' : ''} aria-label="${esc(T('dr.input'))}" placeholder="${esc(T('dr.input'))}">
      ${a === null ? `<button class="btn btn-primary" data-act="drillCheck">${H('dr.check')}</button>` : ''}</div>`;
  if (q.kind === 'bits') input = `<div class="dr-bits ${a !== null ? (ok ? 'ok' : 'ng') : ''}"><div class="bits-row bits-w">${PLACES.map(w => `<span class="mono">${w}</span>`).join('')}</div>
      <div class="bits-row bits-lamps">${[...D.bits].map((b, i) => `<button class="bits-lamp mono ${b === '1' ? 'on' : ''}" data-act="drillBit" data-i="${i}" aria-pressed="${b === '1'}" aria-label="${PLACES[i]}" ${a !== null ? 'disabled' : ''}>${b}</button>`).join('')}</div>
      ${a === null ? `<p class="muted small">${H('dr.tapBits')}</p><div class="row-btns left"><button class="btn btn-primary" data-act="drillCheck">${H('dr.check')}</button></div>` : ''}</div>`;
  if (q.kind === 'choice') input = `<div class="opts">${q.opts.map((o, i) => `<button class="opt ${a !== null ? (o === q.answer ? 'ok' : o === a ? 'ng' : '') : ''}" data-act="drillPick" data-o="${esc(o)}" ${a !== null ? 'disabled' : ''}><span class="k">${i + 1}</span><span>${drillOpt(o)}</span></button>`).join('')}</div>`;
  const right = q.kind === 'choice' ? drillOpt(q.answer) : `<span class="mono">${esc(q.answer)}</span>`;
  return `<main class="wrap narrow">
    <div class="qhead"><h1 class="page-title">${H('dr.set.' + D.set)}</h1><div class="qhead-r"><button class="linkbtn" data-act="drillMenu">${H('dr.other')}</button><span class="count">${D.i + 1} / ${D.list.length}</span></div></div>
    <div class="bar"><i style="width:${(D.i + (a !== null ? 1 : 0)) / D.list.length * 100}%"></i></div>
    <section class="card qbox dr-q"><p class="dr-prompt">${biM(q.prompt.k, q.prompt.v)}</p></section>
    ${input}
    ${a !== null ? `<div class="fb ${ok ? 'ok' : 'ng'}" role="status">
      <p class="verdict">${ok ? I.check + H('quiz.ok') : I.x + H('quiz.ng') + ' ' + th('quiz.answerIs', L(), { t: right })}</p>
      <h3 class="dr-how">${H('dr.how')}</h3><ol class="dr-x">${q.x.map(l => `<li>${biM(l.k, l.v)}</li>`).join('')}</ol>
      <button class="btn btn-primary" data-act="drillNext" id="next-btn">${H(D.i < D.list.length - 1 ? 'btn.next' : 'btn.results')}${I.next}</button></div>` : ''}
  </main>`;
}
function afterDrillRender() {
  const D = S.drill, inp = document.getElementById('dr-num');
  if (D && D.ans === null && inp && innerWidth > 700) inp.focus({ preventScroll: true });
}
function drillSubmit(given) {
  const D = S.drill;
  if (!D || D.ans !== null || D.state !== 'q') return;
  const q = D.list[D.i];
  if (q.kind === 'num' && !String(given).trim()) return;
  D.ans = String(given);
  if (isRight(q, D.ans)) D.score++; else D.missed.push(q.type);
  render();
  const nb = document.getElementById('next-btn'); if (nb) nb.focus({ preventScroll: true });
  showFeedback();
}

/* which lessons were read, and the last one (for "continue reading") */
const readMap = () => Store.get('netw.read', {});
function markRead(n) { const m = readMap(); if (!m[n]) { m[n] = Date.now(); Store.set('netw.read', m); pushSoon(); } if (Store.get('netw.lastLesson') !== n) { Store.set('netw.lastLesson', n); pushSoon(); } }
/* the entry to the textbook on the home page and at the top of the contents */
function textEntryHTML(onToc) {
  if (!PAGE_LIST.length) return '';
  const last = Store.get('netw.lastLesson', null), read = readMap();
  const cont = hasPage(last) ? last : PAGE_LIST[0];
  const nRead = PAGE_LIST.filter(n => read[n]).length;
  const contA = `<div class="tx-cont-row"><a class="tx-cont" href="#/lesson/${cont}"><span class="muted small">${H(hasPage(last) ? 'lsn.continue' : 'lsn.start')}</span><b>${H('range.lesson', { n: cont })} ${H('lesson.' + cont)}</b>${I.next}</a><a class="btn btn-ghost tx-swipe" href="#/swipe/${cont}">${I.cards}${H('sw.open')}</a></div>`;
  if (onToc) return `<section class="card tx-entry toc-entry">${contA}
    <div class="tx-prog"><div class="bar"><i style="width:${Math.round(nRead / PAGE_LIST.length * 100)}%"></i></div><span class="muted small">${H('lsn.readN', { n: `${nRead} / ${PAGE_LIST.length}` })}</span></div></section>`;
  const chips = CHAPTERS.map(c => { const ps = LESSON_NAV.filter(n => n >= c.from && n <= c.to); return ps.length ? `<div class="tx-ch"><span class="ch-no">${c.n}</span>
    <span class="tx-chips">${ps.map(n => `<a class="tx-chip ${hasPage(n) ? 'page' : ''} ${read[n] ? 'read' : ''} ${n === last ? 'last' : ''}" href="#/lesson/${n}" title="${esc(T('lesson.' + n))}">${n}</a>`).join('')}</span></div>` : ''; }).join('');
  return `<section class="card tx-entry">
    <div class="tx-head">${I.book}<div><b>${H(onToc ? 'lsn.title' : 'lsn.homeTitle')}</b><span class="muted small">${bi('lsn.homeSub')} · ${H('lsn.readN', { n: `${nRead} / ${PAGE_LIST.length}` })}</span></div></div>
    ${contA}
    <div class="tx-chs">${chips}</div>
  </section>`;
}
/* a figure, big, over the page: as big as the screen allows (on the projector too);
   on a phone bigger than the screen — move it with a finger */
function figZoom(fig) {
  const src = fig.querySelector('svg[role=img], .hframe'); if (!src) return;
  const r = src.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
  let z = Math.min((vw - 48) / r.width, (vh - 170) / r.height);
  if (vw < 700) z = Math.max(z, 1.7);
  z = Math.max(1.15, Math.min(z, 3));
  const cap = fig.querySelector('figcaption');
  const d = document.createElement('div');
  d.className = 'fz'; d.id = 'fz'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
  d.innerHTML = `<div class="fz-bar"><p class="fz-cap">${cap ? cap.innerHTML : ''}</p><button class="icon-btn" data-act="fzClose" aria-label="${esc(T('btn.close'))}">${I.x}</button></div>
    <div class="fz-body"><div class="fz-fig"></div></div>`;
  const box = d.querySelector('.fz-fig'), c = src.cloneNode(true);
  if (c.tagName.toLowerCase() === 'svg') { c.style.width = Math.round(r.width * z) + 'px'; c.removeAttribute('aria-hidden'); }
  else { box.style.width = Math.round(r.width) + 'px'; box.style.zoom = z; }
  box.appendChild(c);
  d.addEventListener('click', e => { if (e.target === d || e.target.classList.contains('fz-body')) d.remove(); });
  document.body.appendChild(d);
  d.querySelector('[data-act=fzClose]').focus({ preventScroll: true });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const z = document.getElementById('fz'); if (z) z.remove(); } });
/* key terms in the figures: Japanese, plus English or the reader's language on a second line (setting figTerm) */
function figLabels(svg) {
  const mode = S.settings.figTerm || 'en', loc = mode === 'local' && !['ja', 'easy', 'en'].includes(L());
  return termLabels(svg, mode === 'local' && !loc ? 'en' : mode, id => loc ? T('nm.' + id) : WORD_BY_ID[id].en);
}
/* the term's name in the reader's language (not shown for Japanese and English, which the card already shows) */
function localName(w) {
  if (['ja', 'easy', 'en'].includes(L())) return '';
  const n = T('nm.' + w.id);
  return n && n !== w.en && n !== w.term && n !== 'nm.' + w.id ? `<span class="loc-name">${esc(n)}</span>` : '';
}
/* the formal name of an abbreviation, with the letters that make the short name in bold, and what it means */
/* English name; for an abbreviation the letters of the short name are in bold */
const enNameB = w => w.full === w.en ? `<span class="en-name" lang="en">${boldInitials(w.full)}</span>` : enName(w);
const boldInitials = f => esc(f).split(/(\s+|\/)/).map(p => /^[A-Za-z]/.test(p) && p !== 'with' ? `<b>${p[0]}</b>${p.slice(1)}` : p).join('');
function fullHTML(w, cls = '') {
  if (!w.full) return '';
  return `<div class="full-name ${cls}"><span class="fn-l">${H('words.full')}</span><span class="fn-n" lang="en">${boldInitials(w.full)}</span><span class="fn-d">${bi(`nm.${w.id}.full`)}</span></div>`;
}
function termPop(id) {
  const w = WORD_BY_ID[id];
  modal(`<div class="modal-head"><h2 class="term-row">${termHTML(w)}${speakBtn(w)}</h2><button class="icon-btn" data-act="closeModal" aria-label="${esc(T('btn.close'))}">${I.x}</button></div>
    <div class="modal-body">${w.full === w.en ? '' : enName(w)}${localName(w)} ${groupTag(GROUP_BY_ID[w.group])}
      ${fullHTML(w)}
      <p class="desc">${autoLink(bi(`w.${w.id}.desc`), [w.id])}</p>${factsHTML(w.id)}<p class="tip"><b>${H('words.tip')}</b>${autoLink(bi(`w.${w.id}.tip`), [w.id])}</p>
      ${w.lesson && hasPage(w.lesson) && !(S.route.view === 'lesson' && S.route.n === w.lesson) ? `<p><a href="#/lesson/${w.lesson}" data-act="goLesson" data-n="${w.lesson}">${I.book}${H('range.lesson', { n: w.lesson })} ${H('lesson.' + w.lesson)}</a></p>` : ''}
      <p><button class="btn btn-ghost btn-sm" data-act="mapGo" data-id="${w.id}">${I.list}${H('map.seeLinks')}</button></p>
    </div>`);
}


/* ---------- hover card: on a computer, resting the mouse on a term shows a short explanation ---------- */
let hcTimer = null, hcEl = null;
function hoverCard(btn) {
  const w = WORD_BY_ID[btn.dataset.id]; if (!w) return;
  hideHoverCard();
  hcEl = document.createElement('div');
  hcEl.className = 'hcard'; hcEl.setAttribute('role', 'tooltip');
  hcEl.style.setProperty('--gc', `var(--g-${w.group})`);
  hcEl.innerHTML = `<div class="hc-term">${termHTML(w)}</div>${w.full ? `<span class="fn-mini" lang="en">${boldInitials(w.full)}</span>` : enName(w)}${localName(w)}<p>${bi(`w.${w.id}.desc`)}</p><span class="hc-more">${H('words.more')}</span>`;
  document.body.appendChild(hcEl);
  const r = btn.getBoundingClientRect(), cw = hcEl.offsetWidth, ch = hcEl.offsetHeight;
  let x = Math.min(Math.max(8, r.left + r.width / 2 - cw / 2), window.innerWidth - cw - 8);
  let y = r.bottom + 8; if (y + ch > window.innerHeight - 8) y = Math.max(8, r.top - ch - 8);
  hcEl.style.left = x + 'px'; hcEl.style.top = y + 'px';
}
function hideHoverCard() { clearTimeout(hcTimer); if (hcEl) { hcEl.remove(); hcEl = null; } }
if (window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.addEventListener('mouseover', e => {
    const b = e.target.closest && e.target.closest('.tterm[data-id]');
    if (!b) return;
    clearTimeout(hcTimer); hcTimer = setTimeout(() => hoverCard(b), 280);
  });
  document.addEventListener('mouseout', e => { const b = e.target.closest && e.target.closest('.tterm[data-id]'); if (b && !b.contains(e.relatedTarget)) hideHoverCard(); });
  document.addEventListener('click', hideHoverCard, true);
  window.addEventListener('scroll', hideHoverCard, { passive: true });
}

/* =========================================================
 * EVENTS
 * ========================================================= */
const actions = {
  settings() { openSettings(); },
  /* 復習: practise one chapter's words in one way */
  setGo(el) { S.settings.range = el.dataset.r; saveSettings(S.settings); S.quiz = null; S.sort = null; S.cards.i = 0; S.cards.flipped = false; location.hash = '#/' + el.dataset.to; },
  closeModal,
  speak(el) { speak(WORD_BY_ID[el.dataset.id]); },
  flip() { S.cards.flipped = !S.cards.flipped; const f = document.getElementById('flip'); if (f) f.classList.toggle('is-back', S.cards.flipped); },
  cardPrev() { S.cards.i--; S.cards.flipped = false; render(); },
  cardNext() { S.cards.i++; S.cards.flipped = false; render(); },
  cardKnow() {
    const w = deck()[S.cards.i];
    if (S.progress.known[w.id]) delete S.progress.known[w.id]; else S.progress.known[w.id] = Date.now();
    save(); S.cards.flipped = false; render();
  },
  cardsReset() { words().forEach(w => delete S.progress.known[w.id]); save(); S.cards.i = 0; render(); },
  termPop(el) { termPop(el.dataset.id); },
  checkPick(el) { const m = checkMap(); m[el.dataset.id] = el.dataset.o; Store.set('netw.checks', m); pushSoon(); logCheck(el.dataset.id, el.dataset.o); const y = window.scrollY; render(); window.scrollTo(0, y); },
  checkReset(el) { const m = checkMap(), n = el.dataset.n; Object.keys(m).forEach(k => { if (k.split('.')[0] === n) delete m[k]; }); Store.set('netw.checks', m); const y = window.scrollY; render(); window.scrollTo(0, y); },
  figZoom(el) { figZoom(el.closest('figure')); },
  copyCmd(el) { const c = el.dataset.cmd; const ok = () => toast(T('rd.copied')); if (navigator.clipboard) navigator.clipboard.writeText(c).then(ok, () => {}); },
  fzClose() { const z = document.getElementById('fz'); if (z) z.remove(); },
  toggleKnown(el) { const id = el.dataset.id; if (S.progress.known[id]) delete S.progress.known[id]; else S.progress.known[id] = Date.now(); save(); const on = !!S.progress.known[id]; el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); },
  printWords() { window.print(); },
  goLesson(el) { closeModal(); location.hash = '#/lesson/' + el.dataset.n; },
  lessonQuiz(el) { S.quiz = null; location.hash = '#/lesson/' + el.dataset.n + '/quiz'; },
  qtPractice(el) { startQuickPractice(el.dataset.id, el.dataset.which); },
  qtPracticeAgain() { const Q = S.quiz; if (Q && Q.practice) { Q.list = shuffle(Q.list.map(x => ({ ...x, opts: shuffle([...x.opts]) }))); Object.assign(Q, { i: 0, score: 0, ans: null, missed: [], state: 'q', spoken: -1 }); render(); window.scrollTo(0, 0); } },
  quizStart(el) { startQuiz(S.route.view === 'review', el.dataset.mode || 'mix'); render(); },
  quizMenu() { clearAuto(); S.quiz = null; render(); },
  answer(el) { answer(el.dataset.id); },
  qtAnswer(el) { qtAnswer(el.dataset.id); },
  autoNext() { S.settings.autoNext = !S.settings.autoNext; saveSettings(S.settings); render(); scheduleAuto(); },
  quizNext() { clearAuto(); const Q = S.quiz; if (Q.i < Q.list.length - 1) { Q.i++; Q.ans = null; } else Q.state = 'done'; if (Q.task) saveTaskRun(); render(); window.scrollTo(0, 0); },
  taskRestart() { clearAuto(); Store.del('netw.taskrun'); S.quiz = null; render(); window.scrollTo(0, 0); },
  joinMode() { S.join.resume = !S.join.resume; S.join.err = ''; render(); },
  async logoutDevice() {
    if (!confirm(T('cls.logoutConfirm'))) return;
    await pushNow();
    ['netw.progress', 'netw.qrun', 'netw.taskrun', ...SYNC_KEYS].forEach(k => Store.del(k));
    S.progress = { known: {}, review: {}, stats: {} }; S.quiz = null; S.qt = null;
    forgetClass(); await BE.signOutDevice();
    location.hash = '#/'; render(); toast(T('cls.loggedOut'));
  },
  leaveClass() {
    if (!confirm(T('cls.leaveConfirm'))) return;
    const id = S.cls.id;
    BE.leaveClass(id).catch(() => {});
    forgetClass(); render();
  },
  drillStart(el) { S.drill = { set: el.dataset.set, list: makeDrill(el.dataset.set, 10), i: 0, score: 0, given: '', bits: '00000000', ans: null, state: 'q', missed: [] }; render(); window.scrollTo(0, 0); },
  drillMenu() { S.drill = null; render(); window.scrollTo(0, 0); },
  drillBit(el) { const D = S.drill, i = +el.dataset.i; if (!D || D.ans !== null) return; D.bits = D.bits.slice(0, i) + (D.bits[i] === '1' ? '0' : '1') + D.bits.slice(i + 1); render(); },
  drillPick(el) { drillSubmit(el.dataset.o); },
  drillCheck() { const D = S.drill; if (!D) return; const q = D.list[D.i]; drillSubmit(q.kind === 'bits' ? D.bits : (document.getElementById('dr-num') || {}).value || ''); },
  drillNext() {
    const D = S.drill; if (!D) return;
    if (D.i < D.list.length - 1) Object.assign(D, { i: D.i + 1, ans: null, given: '', bits: '00000000' });
    else { D.state = 'done'; const best = drillBest(); if (!(best[D.set] >= D.score)) { best[D.set] = D.score; Store.set('netw.drill', best); } }
    render(); window.scrollTo(0, 0);
  },
  sortStart() { S.sort = { list: makeSort(words().map(w => w.id), 10), i: 0, score: 0, ans: null, state: 'q' }; render(); },
  sortAnswer(el) {
    const R = S.sort; if (R.ans) return;
    const w = R.list[R.i]; R.ans = el.dataset.g;
    const ok = R.ans === WORD_BY_ID[w].group;
    if (ok) R.score++;
    recordAnswer(S.progress, w, ok, false); save(); render();
    const nb = document.getElementById('next-btn'); if (nb) nb.focus({ preventScroll: true });
    showFeedback();
  },
  sortNext() { const R = S.sort; if (R.i < R.list.length - 1) { R.i++; R.ans = null; } else R.state = 'done'; render(); window.scrollTo(0, 0); },
  resetProgress() {
    if (!confirm(T('prog.confirm'))) return;
    S.progress = { known: {}, review: {}, stats: {} }; save(); closeModal(); render();
  }
};
installMap({ S, H, T, L, th, bi, esc, I, Store, WORD_BY_ID, CHAPTERS, termHTML, enNameB, localName, shuffle, render, actions, closeModal });
installSwipe({ miniMapHTML, placesHTML, logCheck, S, H, T, bi, esc, I, Store, LESSON_PAGES, FIGURES, CHAPTERS, WORD_BY_ID, figLabels, autoLink, linkTerms, lessonWords, termHTML, enNameB, localName, boldInitials, speakBtn, recordAnswer, save, pushSoon: () => pushSoon(), markRead, navNext, hasPage, lessonTextReady, checkMap, actions });
installBattle({ S, H, T, bi, esc, I, qBox, qOpt, now, BE, Store, render, toast, actions, rangeLabel, record: (id, ok) => { recordAnswer(S.progress, id, ok, false); save(); } });
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'SELECT' || el.tagName === 'INPUT') return;
  const fn = actions[el.dataset.act];
  if (fn) { e.preventDefault(); fn(el); }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.matches('[data-act="lang"]')) { setLang(el.value); return; }
  if (el.matches('[data-act="roadCheck"]')) { const r = roadChecks(), st = el.dataset.st; r[st] = Object.assign({}, r[st], { [el.dataset.j]: el.checked }); Store.set('netw.road', r); S.progress.at = Date.now(); pushSoon(); render(); return; }
  if (el.matches('[data-act="range"]')) {
    S.settings.range = el.value; saveSettings(S.settings);
    S.cards.i = 0; S.quiz = null; S.sort = null;
    if (location.search) history.replaceState(null, '', location.pathname + location.hash);
    render(); return;
  }
  if (el.dataset.wset) { S.settings[el.dataset.wset] = el.value; saveSettings(S.settings); document.getElementById('wlist').innerHTML = wordListHTML(); return; }
  if (el.matches('[data-act="demoSpeed"]')) { S.settings.demoSpeed = Number(el.value); saveSettings(S.settings); import('./demos/kit.js').then(k => k.setSpeed(S.settings.demoSpeed)); return; }
  if (el.matches('[data-act="quizN"]')) { S.settings.quizN = Number(el.value); saveSettings(S.settings); render(); return; }
  if (el.matches('[data-act="cfilter"]')) { S.cards.onlyNew = el.value === 'new'; S.cards.i = 0; S.cards.flipped = false; render(); return; }
  if (el.dataset.setting) {
    const k = el.dataset.setting;
    S.settings[k] = el.type === 'checkbox' ? el.checked : el.value === '' ? null : el.value;
    saveSettings(S.settings);
    if (k === 'second' && S.settings.second) loadText(S.settings.second, 'names').then(() => { render(); openSettings(); });
    else { render(); openSettings(); }
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'search') { S.query = e.target.value; document.getElementById('wlist').innerHTML = wordListHTML(); }
  if (e.target.id === 'dr-num' && S.drill) S.drill.given = e.target.value;
});
document.addEventListener('keydown', e => {
  if (e.target.id === 'dr-num' && e.key === 'Enter') { e.preventDefault(); actions.drillCheck(); return; }
  if (document.getElementById('modal') || e.target.closest('input, select, textarea')) return;
  if (swipeKey(e)) return;
  const v = S.route.view;
  if (v === 'drill' && S.drill && S.drill.state === 'q' && S.drill.ans === null) {
    const q = S.drill.list[S.drill.i];
    if (q.kind === 'choice' && /^[1-4]$/.test(e.key) && q.opts[+e.key - 1]) drillSubmit(q.opts[+e.key - 1]);
    if (q.kind === 'bits' && /^[1-8]$/.test(e.key)) actions.drillBit({ dataset: { i: +e.key - 1 } });
    if (q.kind === 'bits' && e.key === 'Enter') actions.drillCheck();
  }
  if ((v === 'quiz' || v === 'review' || v === 'task' || (v === 'lesson' && S.route.tab === 'quiz')) && S.quiz && S.quiz.state === 'q' && !S.quiz.ans && /^[1-4]$/.test(e.key)) {
    const id = S.quiz.list[S.quiz.i].opts[+e.key - 1]; if (id) answer(id);
  }
  if (battleKey(e)) return;
  if (v === 'quick' && S.qt && quickState() === 'q' && /^[1-4]$/.test(e.key)) {
    const id = S.qt.list[S.qt.ans.length].opts[+e.key - 1]; if (id) qtAnswer(id);
  }
  if (v === 'lesson' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !e.altKey && !e.metaKey && !e.ctrlKey) {
    if (S.route.tab === 'cards' || S.route.tab === 'quiz') return;   /* the arrows belong to the cards / quiz there */
    const to = e.key === 'ArrowRight' ? navNext(S.route.n) : navPrev(S.route.n);
    if (to) location.hash = '#/lesson/' + to + (S.route.tab === 'read' ? '' : '/' + S.route.tab);
  }
  if (v === 'cards' || (v === 'lesson' && S.route.tab === 'cards')) {
    if (e.key === 'ArrowRight') { const b = document.querySelector('[data-act="cardNext"]'); if (b && !b.disabled) b.click(); }
    if (e.key === 'ArrowLeft') { const b = document.querySelector('[data-act="cardPrev"]'); if (b && !b.disabled) b.click(); }
    if ((e.key === ' ' || e.key === 'Enter') && e.target.id === 'flip') { e.preventDefault(); actions.flip(); }
  }
});

async function setLang(code) {
  await loadText(code, 'names');
  S.settings.lang = code; saveSettings(S.settings);
  render();
}

/* ---------- settings ---------- */
function openSettings() {
  const s = S.settings;
  const radio = (k, v, label) => `<label class="seg-i"><input type="radio" name="${k}" data-setting="${k}" value="${v}" ${String(s[k]) === v ? 'checked' : ''}><span>${esc(label)}</span></label>`;
  modal(`<div class="modal-head"><h2>${I.gear} ${H('set.title')}</h2><button class="icon-btn" data-act="closeModal" aria-label="${esc(T('btn.close'))}">${I.x}</button></div>
    <div class="modal-body form">
      <label class="fld"><span>${H('nav.language')}</span><select data-act="lang">${langOptions(L())}</select></label>
      <label class="fld"><span>${H('set.second')}</span><select data-setting="second"><option value="">${esc(T('set.secondNone'))}</option>${LANGS.filter(l => l.code !== L()).map(l => `<option value="${l.code}" ${s.second === l.code ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}</select><small class="muted">${H('set.secondTip')}</small></label>
      <label class="fld"><span>${H('set.figTerm')}</span><select data-setting="figTerm">${[['en', 'set.figJaEn'], ['local', 'set.figJaLocal'], ['ja', 'set.figJa']].map(([v, k]) => `<option value="${v}" ${(s.figTerm || 'en') === v ? 'selected' : ''}>${esc(T(k))}</option>`).join('')}</select><small class="muted">${H('set.figTermTip')}</small></label>
      <div class="fld"><span>${H('set.theme')}</span><div class="seg">${radio('theme', 'auto', T('set.themeAuto'))}${radio('theme', 'light', T('set.themeLight'))}${radio('theme', 'dark', T('set.themeDark'))}</div></div>
      <div class="fld"><span>${H('set.size')}</span><div class="seg">${radio('size', 's', 'A')}${radio('size', 'm', 'A+')}${radio('size', 'l', 'A++')}</div></div>
      <label class="chk"><input type="checkbox" data-setting="furi" ${s.furi !== false ? 'checked' : ''}><span>${H('set.furi')}</span></label>
      <label class="chk"><input type="checkbox" data-setting="presenter" ${s.presenter ? 'checked' : ''}><span>${H('pres.on')}<small class="muted"> — ${H('pres.onTip')}</small></span></label>
      <hr><button class="linkbtn danger" data-act="resetProgress">${H('prog.reset')}</button>
    </div>`);
}

/* ---------- start ---------- */
(async function start() {
  S.route = parseRoute();
  await Promise.all([loadText('en', 'names'), loadText(L(), 'names'), S.settings.second ? loadText(S.settings.second, 'names') : null]);
  if (S.join.code && !S.cls) { S.route = { view: 'class' }; history.replaceState(null, '', location.pathname + '#/class'); }
  render();
  if (S.cls) bootClass();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
