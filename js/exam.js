/* =========================================================
 * exam.js — the teacher builds a written (paper) test question by question (teacher.html #/test)
 *
 * Layout (PC, from 1280px): three columns — left the question bank, middle the A4 sheets (scaled to fit),
 *   right the selected question, おまかせ, the settings and the saved tests. Above them a band with the balance
 *   of the test (questions, points, levels, chapters, kinds, ⚠) and print / send. Narrower: tabs 問題 / 紙 / 設定,
 *   and the selected question opens as a sheet at the bottom.
 * おまかせ: how many questions of each level, the total points and the kinds → a draft spread over the chosen
 *   chapters and kinds (a term is not asked twice), ordered by kind, the points shared out by level (2 : 3 : 4).
 *   Any question can then be swapped (入れ替え: another one of the same kind, level and chapter if there is one).
 * On the sheet: click a question to select it (edit it on the right), or drag it to move it.
 * The bank (left): the test's settings (title, time, language, version, name fields) were here; now only:
 *   pick chapters (one or several) and, if you like, one lesson, then a kind; the questions are listed by chapter.
 *   Add them one by one (＋), or let it add some at random — spread over the chosen chapters, or from one chapter.
 *   Kinds: the textbook's questions — the lesson's check questions (ls.<n>.c<i>*) and extra ones made for tests
 *          (ls.<n>.e<i>*, in text/<lang>/<n>.js) · write the term · choose the term (4 choices) · choose the meaning of a term
 *          · situations (js/scenes.js) · numbers and order (js/facts.js) · a question the teacher writes
 * Right: the A4 sheets as they will print — the test, then the answers. On the test each question can be
 *   moved up/down, given its points, edited (its wording; the teacher's own wording is kept as typed), or removed.
 *   Questions of the same kind next to each other form one part (第1問 …) with its instruction and points.
 * Every question has a level by what it asks the student to do (Bloom): 1 覚える (recall a name or a number) ·
 *   2 わかる (explain why, compare, follow a process) · 3 使う (calculate, apply to a situation, find a cause).
 *   The textbook questions are rated one by one (LV_TEXT); the others by kind (terms: 覚える, situations: 使う,
 *   numbers: 覚える, orders: わかる). The teacher can change it on the sheet (kept with the question).
 *   Next to it, the real rate of right answers in the teacher's classes (net_qstats, network-qstats.sql), shown from
 *   5 answers on; when it does not fit the level (70 %+ → 覚える-like, under 40 % → 使う-like) the question is marked,
 *   and the bank can show only those. The level is printed only on the answers.
 * The version (A–D) changes the order of the choices, so neighbours get different letters.
 * Sending a test to a class: the same questions become a quick test (quick.items, network-exam-quick.sql) —
 *   the test being made, a saved test, or a printed one (every print is kept: netw.examPrints, newest 30).
 *   On the phone, "write the term" is asked as "choose the term"; the teacher's own written questions stay on paper.
 * A second language (e.g. English) can be printed under the questions, the translated choices and the instructions.
 * The test being made is kept in this browser (netw.exam). Tests can be saved under their title and opened
 * again later (netw.exams, in this browser too).
 * ========================================================= */
import { t, th, esc, loadLang, loadText, textReady, htmlLang, LANGS } from './i18n.js';
import { WORD_BY_ID } from './words.js';
import { CHAPTERS } from './groups.js';
import { FACT_BY_ID } from './facts.js';
import { SCENE_BY_ID } from './scenes.js';
import { LESSON_PAGES, PAGE_LIST } from './lessons.js';
import { wordsIn, scenesIn, factsIn, sceneQuestion, factQuestion, distractors } from './quiz.js';
import { termHTML, choiceHTML } from './common.js';
import { I, shuffle, seededRandom, toast } from './ui.js';
import { Store } from './store.js';

const KEY = 'netw.exam';
const KINDS = ['check', 'write', 'choice', 'desc', 'scene', 'fact'];
const DEF_PTS = { check: 4, write: 2, choice: 2, desc: 2, scene: 3, fact: 3, free: 10 };
const LETTERS = ['A', 'B', 'C', 'D'];
let X;  /* H, T, L, render from teacher.js */
const E = Object.assign({ title: '', sub: '', minutes: 50, lang: 'ja', version: 'A', lang2: '', fid: true, fname: true, items: [], chs: [], lesson: 0, kind: 'check', autoN: 5, bq: '', om: null },
  Store.get(KEY, {}));
let sel = -1;              /* the question selected on the sheet (edited on the right) */
let pane = null;           /* narrow screens: 'bank' · 'paper' · 'set' */
let dragI = -1;
const save = () => Store.set(KEY, E);
/* the second language printed under the first one (none when it is the same) */
const L2 = () => E.lang2 && E.lang2 !== E.lang ? E.lang2 : '';
const bi2 = (html2, inline) => html2 ? `<span class="ex-bi${inline ? ' in' : ''}" lang="${htmlLang(L2())}">${html2}</span>` : '';

/* ---------- printed tests (kept at each print) and sending a test to a class ---------- */
const PRINTS = 'netw.examPrints';
const printList = () => Store.get(PRINTS, []) || [];
function keepPrint() {
  if (!E.items.length) return;
  const list = printList(), rec = { id: 'p' + Date.now().toString(36), savedAt: Date.now(), ...JSON.parse(JSON.stringify(Object.fromEntries(CONTENT.map(k => [k, E[k]])))) };
  /* the same test printed again (e.g. a second copy) is kept once */
  if (list[0] && contentOf(list[0]) === contentOf(rec)) list[0].savedAt = rec.savedAt; else list.unshift(rec);
  Store.set(PRINTS, list.slice(0, 30));
}
const SEND = { open: false, src: 'cur', cls: '', min: 15, classes: null, state: '', busy: false, done: null };
const sendItems = o => o.items.filter(x => x.t !== 'free').map(x => ({ t: x.t, r: x.r, ...(x.q != null && x.t !== 'free' ? { q: String(x.q).slice(0, 300) } : {}) }));
const srcOf = v => v === 'cur' ? E : v.startsWith('s:') ? savedOf(v.slice(2)) : printList().find(x => x.id === v.slice(2));
async function sendClasses() {
  if (SEND.classes || SEND.state) return;
  SEND.state = 'load';
  try {
    if (!(await X.BE.teacherSession())) { SEND.state = 'login'; X.render(); return; }
    SEND.classes = await X.BE.myClasses(); SEND.state = 'ok';
    if (!SEND.cls && SEND.classes[0]) SEND.cls = SEND.classes[0].id;
  } catch (e) { SEND.state = 'err'; }
  X.render();
}
function sendHTML() {
  if (!SEND.open) return '';
  sendClasses();
  const src = srcOf(SEND.src) || E, its = sendItems(src), skipped = src.items.filter(x => x.t === 'free').length, writes = src.items.filter(x => x.t === 'write').length;
  const opt = (v, label) => `<option value="${esc(v)}" ${SEND.src === v ? 'selected' : ''}>${esc(label)}</option>`;
  const stamp2 = ms => { const d = new Date(ms); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  return `<section class="card ex-send no-print">
    <div class="ex-send-h"><h2 class="ex-h">${I.users}${X.H('ex.send')}</h2><button class="icon-btn sm" data-act="exSendClose" aria-label="${esc(X.T('sw.close'))}">${I.x}</button></div>
    ${SEND.done ? `<p class="ex-send-ok">${I.check}${X.H('ex.sendDone', { name: SEND.done.name, cls: SEND.done.cls })} <a href="#/class/${SEND.done.id}">${X.H('ex.sendOpen')}</a></p>` : ''}
    <div class="ex-send-row">
      <label class="fld"><span>${X.H('ex.sendSrc')}</span><select data-ex-send="src">${opt('cur', X.T('ex.srcCur') + '：' + nameOf(E))}
        ${savedList().length ? `<optgroup label="${esc(X.T('ex.saved'))}">${savedList().map(x => opt('s:' + x.id, nameOf(x) + (x.sub ? ' · ' + x.sub : ''))).join('')}</optgroup>` : ''}
        ${printList().length ? `<optgroup label="${esc(X.T('ex.printed'))}">${printList().map(x => opt('p:' + x.id, stamp2(x.savedAt) + ' ' + nameOf(x))).join('')}</optgroup>` : ''}</select></label>
      ${SEND.state === 'ok' ? (SEND.classes.length ? `<label class="fld"><span>${X.H('ex.sendCls')}</span><select data-ex-send="cls">${SEND.classes.map(c => `<option value="${c.id}" ${SEND.cls === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>` : `<p class="muted small">${X.H('ex.noClass')}</p>`) : ''}
      <label class="fld"><span>${X.H('ex.sendMin')}</span><select data-ex-send="min">${[0, 5, 10, 15, 20, 30, 45, 60].map(m => `<option value="${m}" ${+SEND.min === m ? 'selected' : ''}>${m ? m + X.T('tc.min') : X.T('ex.noLimit')}</option>`).join('')}</select></label>
    </div>
    <p class="muted small">${X.H('ex.sendCount', { n: its.length })}${writes ? ' · ' + X.H('ex.sendWrite', { n: writes }) : ''}${skipped ? ' · ' + X.H('ex.sendFree', { n: skipped }) : ''}</p>
    ${SEND.state === 'login' ? `<p class="muted small">${X.H('ex.statLogin')} <a href="#/class">${X.H('t.class')}</a></p>` : SEND.state === 'err' ? `<p class="err">${X.H('ex.statErr')}</p>` : SEND.state === 'load' ? '<div class="spinner"></div>' : ''}
    <div class="row-btns left"><button class="btn btn-primary" data-act="exSendGo" ${SEND.state === 'ok' && SEND.cls && its.length && !SEND.busy ? '' : 'disabled'}>${I.live}${X.H('ex.sendGo')}</button></div>
  </section>`;
}

/* ---------- saved tests ---------- */
const SAVED = 'netw.exams';
const CONTENT = ['title', 'sub', 'minutes', 'lang', 'lang2', 'version', 'fid', 'fname', 'items'];
const contentOf = o => JSON.stringify(CONTENT.map(k => o[k]));
const savedList = () => Store.get(SAVED, []) || [];
const savedOf = id => savedList().find(x => x.id === id);
const nameOf = o => o.title || t('ex.defTitle', o.lang || 'ja');
/** the test on screen differs from its saved copy (or was never saved and has questions) */
const dirty = () => { const s0 = E.id && savedOf(E.id); return s0 ? contentOf(s0) !== contentOf(E) : E.items.length > 0; };
const stamp = ms => { const d = new Date(ms), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
function storeTest(asNew) {
  const list = savedList(), id = !asNew && E.id && list.some(x => x.id === E.id) ? E.id : 'x' + Date.now().toString(36);
  const rec = { id, savedAt: Date.now(), ...JSON.parse(JSON.stringify(Object.fromEntries(CONTENT.map(k => [k, E[k]])))) };
  const i = list.findIndex(x => x.id === id);
  if (i >= 0) list[i] = rec; else list.unshift(rec);
  Store.set(SAVED, list); E.id = id; save();
}
function savedHTML() {
  const list = savedList(), cur = E.id && savedOf(E.id), d = dirty();
  return `<section class="ex-saved">
    <h2 class="ex-h">${I.book}${X.H('ex.saved')}</h2>
    <div class="ex-now"><span class="muted small">${X.H('ex.editing')}</span><b>${esc(nameOf(E))}</b>
      <span class="ex-state ${d ? 'warn' : 'ok'}">${X.H(cur ? (d ? 'ex.changed' : 'ex.isSaved') : 'ex.notSaved')}</span></div>
    <div class="ex-save-btns"><button class="btn btn-primary btn-sm" data-act="exSave" ${E.items.length && d ? '' : 'disabled'}>${I.check}${X.H(cur ? 'ex.saveOver' : 'ex.save')}</button>
      ${cur ? `<button class="btn btn-ghost btn-sm" data-act="exSaveNew" ${E.items.length ? '' : 'disabled'}>${X.H('ex.saveCopy')}</button>` : ''}
      <button class="btn btn-ghost btn-sm" data-act="exNew">${I.plus}${X.H('ex.new')}</button></div>
    ${list.length ? `<ul class="ex-slist">${list.map(x => `<li class="${x.id === E.id ? 'on' : ''}"><button class="ex-s" data-act="exOpen" data-id="${x.id}">
        <b>${esc(nameOf(x))}</b><span class="muted small">${x.sub ? esc(x.sub) + ' · ' : ''}${X.H('ex.count', { n: x.items.length, p: x.items.reduce((a, y) => a + (+y.p || 0), 0) })} · ${stamp(x.savedAt)}</span></button>
        <button class="icon-btn sm" data-act="exSendFrom" data-src="s:${x.id}" title="${esc(X.T('ex.send'))}" aria-label="${esc(X.T('ex.send'))}">${I.users}</button>
        <button class="icon-btn sm" data-act="exSDel" data-id="${x.id}" title="${esc(X.T('ex.sDel'))}" aria-label="${esc(X.T('ex.sDel'))}">${I.trash}</button></li>`).join('')}</ul>`
      : `<p class="muted small">${X.H('ex.noSaved')}</p>`}
    ${printList().length ? `<details class="ex-prints"><summary>${X.H('ex.printed')} (${printList().length})</summary><p class="muted small">${X.H('ex.printedNote')}</p>
      <ul class="ex-slist">${printList().map(x => `<li><button class="ex-s" data-act="exOpenP" data-id="${x.id}"><b>${esc(nameOf(x))}</b><span class="muted small">${X.H('ex.count', { n: x.items.length, p: x.items.reduce((a, y) => a + (+y.p || 0), 0) })} · ${stamp(x.savedAt)}</span></button>
        <button class="icon-btn sm" data-act="exSendFrom" data-src="p:${x.id}" title="${esc(X.T('ex.send'))}" aria-label="${esc(X.T('ex.send'))}">${I.users}</button></li>`).join('')}</ul></details>` : ''}
  </section>`;
}

/* ---------- the bank ---------- */
function lessonsIn(r) {
  if (r === 'all') return PAGE_LIST;
  if (r.startsWith('ch-')) { const c = CHAPTERS.find(x => x.n === +r.slice(3)); return PAGE_LIST.filter(n => n >= c.from && n <= c.to); }
  if (r.startsWith('lesson-')) return PAGE_LIST.filter(n => n === +r.slice(7));
  return [...new Set(wordsIn(r).map(w => w.lesson))].filter(n => PAGE_LIST.includes(n)).sort((a, b) => a - b);
}
/* a textbook question's ref: '13.1' (the lesson's check question 1, keys ls.13.c1*) or '13.e1' (extra question 1, ls.13.e1*) */
const EXTRA = 2;
const checksOf = n => { const b = (LESSON_PAGES[n] || []).find(x => x.check), c = b ? b.check : 0;
  return [...Array.from({ length: c }, (_, i) => `${n}.${i + 1}`), ...Array.from({ length: EXTRA }, (_, i) => `${n}.e${i + 1}`)]; };
const ckKey = r => { const [n, i] = r.split('.'); return `ls.${n}.${i[0] === 'e' ? i : 'c' + i}`; };
/* the number shown in the bank: the check questions first, then the extra ones (Q3, Q4 …) */
const ckNo = r => { const [n, i] = r.split('.'); if (i[0] !== 'e') return +i; const b = (LESSON_PAGES[n] || []).find(x => x.check); return (b ? b.check : 0) + +i.slice(1); };
/* ---------- difficulty ---------- */
/* the textbook questions of lessons 1–44, in the order check 1, check 2, extra 1, extra 2 */
const LV_TEXT = ['1112', '2221', '1311', '1222', '1211', '2222', '1211', '1212', '1211', '1211', '2112', '2122', '2321', '1112', '1111',
  '2211', '2312', '2112', '1211', '1212', '1211', '1111', '3123', '1232', '1121', '1113', '1312', '2322', '2112', '2322', '1112',
  '1111', '1112', '1121', '2213', '1221', '1211', '2121', '1211', '1122', '3212', '1112', '1112', '1312'];
/* a third check question (lessons 23 and 24 have one; LV_TEXT holds Q1, Q2, e1, e2): both ask for a calculation, so 使う */
const LV_MORE = { '23.3': 3, '24.3': 3 };
const chOfWord = id => { const w = WORD_BY_ID[id]; const c = w && CHAPTERS.find(x => w.lesson >= x.from && w.lesson <= x.to); return c ? c.n : 1; };
/** 1 easy · 2 normal · 3 hard */
function levelOf(kind, ref) {
  if (kind === 'check') { if (LV_MORE[ref]) return LV_MORE[ref]; const [n, i] = ref.split('.'), k = i[0] === 'e' ? 1 + +i.slice(1) : +i - 1; return +((LV_TEXT[n - 1] || '')[k] || 2); }
  if (kind === 'choice' || kind === 'desc' || kind === 'write') return 1;
  if (kind === 'scene') return 3;
  if (kind === 'fact') return (FACT_BY_ID[ref] || { opts: [] }).opts.some(o => o && o.seq) ? 2 : 1;
  return 2;
}
const lvOfItem = x => +x.lv || levelOf(x.t, x.r);

/* ---------- the real rate of right answers (teacher's classes) ---------- */
let STATS = null, statsState = '';          /* '' not asked yet · 'load' · 'ok' · 'login' (not signed in) · 'err' */
function loadStats() {
  if (statsState || !X.BE || !X.BE.enabled) { if (!X.BE || !X.BE.enabled) statsState = 'off'; return; }
  statsState = 'load';
  (async () => {
    try {
      if (!(await X.BE.teacherSession())) { statsState = 'login'; X.render(); return; }
      STATS = Object.fromEntries((await X.BE.qStats()).map(r => [r.qid, { n: +r.n, ok: +r.ok }]));
      statsState = 'ok';
    } catch (e) { statsState = 'err'; }
    X.render();
  })();
}
/* which answers in the app are the same question: the check questions on the lesson pages; for a term, the quiz's
   "explanation → term" (and its tip / English forms) or "term → explanation"; situations; numbers and orders */
function qidsOf(kind, ref) {
  if (kind === 'check') return ['c:' + ref];
  if (kind === 'choice') return ['d2t:', 'tip2t:', 'e2t:'].map(p => p + ref);
  if (kind === 'desc') return ['t2d:' + ref];
  if (kind === 'scene') return ['s:' + ref];
  if (kind === 'fact') return ['f:' + ref];
  return [];
}
const MIN_N = 5;
function rateOf(kind, ref) {
  if (!STATS) return null;
  const r = qidsOf(kind, ref).reduce((a, q) => { const v = STATS[q]; return v ? { n: a.n + v.n, ok: a.ok + v.ok } : a; }, { n: 0, ok: 0 });
  return r.n >= MIN_N ? { n: r.n, pct: Math.round(r.ok / r.n * 100) } : null;
}
/** -1: easier than its level says · 1: harder · 0: fits (or no data) */
function gapOf(kind, ref, lv) {
  const r = rateOf(kind, ref); if (!r) return 0;
  if (r.pct < 40 && lv === 1) return 1;
  if (r.pct >= 70 && lv === 3) return -1;
  if (r.pct < 40 && lv === 2) return 1;
  return 0;
}
function rateHTML(kind, ref, lv, short) {
  const r = rateOf(kind, ref); if (!r) return '';
  const g = gapOf(kind, ref, lv);
  return `<span class="ex-rate ${g > 0 ? 'hard' : g < 0 ? 'easy' : ''}" title="${esc(X.T('ex.rateTip', { n: r.n }))}">${short ? '' : esc(X.T('ex.rate')) + ' '}${r.pct}%${g ? ` ${g > 0 ? '⚠' + (short ? '' : X.T('ex.gapHard')) : '⚠' + (short ? '' : X.T('ex.gapEasy'))}` : ''}</span>`;
}
const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
const lvBadge = (n, extra = '') => `<span class="ex-lv lv${n} ${extra}" title="${esc(X.T('ex.level'))}: ${esc(X.T('ex.lv.' + n))}">${stars(n)}</span>`;
function bank(kind, r) {
  const ids = wordsIn(r).map(w => w.id);
  if (kind === 'check') return lessonsIn(r).flatMap(checksOf);
  if (kind === 'scene') return scenesIn(ids).map(s => s.id);
  if (kind === 'fact') return factsIn(ids).map(f => f.id);
  return ids;
}
const has = (kind, ref) => E.items.some(x => x.t === kind && x.r === ref);
/* the chapters chosen (none = all), and the lists of questions by chapter */
const chosenChs = () => (E.chs && E.chs.length ? CHAPTERS.filter(c => E.chs.includes(c.n)) : CHAPTERS);
const chOfLesson = n => CHAPTERS.find(c => n >= c.from && n <= c.to);
function bankByCh(kind) {
  const ls = +E.lesson, lc = ls && chOfLesson(ls);
  return chosenChs().filter(c => !lc || c.n === lc.n).map(c => ({ c, list: bank(kind, ls ? 'lesson-' + ls : 'ch-' + c.n).filter(r => !+E.lvf || (+E.lvf === 4 ? gapOf(kind, r, levelOf(kind, r)) !== 0 : levelOf(kind, r) === +E.lvf)) }));
}
const leftOf = list => list.filter(r => !has(E.kind, r));
/* n questions at random, spread over the chapters in turn; check questions keep the textbook order */
function pickSpread(groups, n) {
  const pools = groups.map(g => shuffle(leftOf(g.list))), out = [];
  for (let k = 0; out.length < n && pools.some(p => p.length); k++) { const p = pools[k % pools.length]; if (p.length) out.push(p.pop()); }
  const order = groups.flatMap(g => g.list);
  return E.kind === 'check' ? out.sort((a, b) => order.indexOf(a) - order.indexOf(b)) : out;
}

/* the lesson texts are loaded per language; the check questions need them */
function textsReady() {
  const ls = [...new Set([...E.items.filter(x => x.t === 'check').map(x => +x.r.split('.')[0]), ...(E.kind === 'check' ? bankByCh('check').flatMap(g => g.list.map(r => +r.split('.')[0])) : [])])];
  const langs = [...new Set([E.lang, X.L(), 'en', E.lang2].filter(Boolean))];
  if (langs.every(l => ls.every(n => textReady(l, String(n))))) return true;
  Promise.all(langs.flatMap(l => [loadLang(l), ...ls.map(n => loadText(l, String(n)))])).then(() => X.render());
  return false;
}

/* ---------- one question: its wording, its choices, its answer ---------- */
const unlink = s => s.replace(/\[\[[a-z0-9-]+:([^\]]*)\]\]/g, '$1');
const rawTxt = (key, lang) => unlink(t(key, lang));
function promptKey(x) {
  if (x.t === 'check') return ckKey(x.r) + 'q';
  if (x.t === 'desc') return 'ex.descQ';
  if (x.t === 'scene') return 's.' + x.r;
  if (x.t === 'fact') return 'f.' + x.r;
  return `w.${x.r}.desc`;
}
/** the wording as plain text (the bank, the edit box) */
const plain = (x, lang) => x.q != null ? x.q : x.t === 'free' ? '' : x.t === 'desc' ? t('ex.descQ', lang, { term: WORD_BY_ID[x.r].term }) : rawTxt(promptKey(x), lang);
/** the wording on the sheet */
const promptHTML = (x, lang) => x.q != null ? esc(x.q).replace(/\n/g, '<br>') : x.t === 'free' ? '' : x.t === 'desc' ? th('ex.descQ', lang, { term: `<b lang="ja">${esc(WORD_BY_ID[x.r].term)}</b>` }) : unlink(th(promptKey(x), lang));
function choicesOf(x, lang) {
  const rnd = seededRandom(`${E.version}|${x.t}|${x.r}`), tr = (k, v) => t(k, lang, v);
  if (x.t === 'check') {
    const k = ckKey(x.r), order = shuffle(['a', 'b', 'c'], rnd);
    return { opts: order.map(o => unlink(th(k + o, lang))), answer: order.indexOf('a'), why: unlink(th(k + 'x', lang)), long: true };
  }
  if (x.t === 'desc') { const opts = shuffle([x.r, ...distractors(WORD_BY_ID[x.r], 3, rnd)], rnd); return { opts: opts.map(id => th(`w.${id}.desc`, lang)), answer: opts.indexOf(x.r), long: true }; }
  if (x.t === 'choice') { const opts = shuffle([x.r, ...distractors(WORD_BY_ID[x.r], 3, rnd)], rnd); return { opts: opts.map(id => esc(WORD_BY_ID[id].term)), answer: opts.indexOf(x.r) }; }
  if (x.t === 'scene') { const q = sceneQuestion(x.r, rnd); return { opts: q.opts.map(id => esc(WORD_BY_ID[id].term)), answer: q.opts.indexOf(q.answer) }; }
  if (x.t === 'fact') { const q = factQuestion(x.r, rnd); return { opts: q.opts.map(v => choiceHTML(FACT_BY_ID[x.r].opts[+v], tr)), answer: q.opts.indexOf(q.answer), long: true }; }
  return null;
}
function answerHTML(x, lang) {
  if (x.t === 'free') return x.a ? esc(x.a).replace(/\n/g, '<br>') : '<span class="muted">—</span>';
  if (x.t === 'write') { const w = WORD_BY_ID[x.r]; return `${termHTML(w)} <span class="muted">${esc(w.en)}</span>`; }
  const c = choicesOf(x, lang);
  return `<b>${LETTERS[c.answer]}</b> ${c.opts[c.answer]}${c.why ? `<div class="ex-why">${c.why}</div>` : ''}`;
}

/* ---------- the sheets ---------- */
const parts = () => E.items.reduce((a, x, i) => { const last = a[a.length - 1]; if (last && last.t === x.t) last.idx.push(i); else a.push({ t: x.t, idx: [i] }); return a; }, []);
const total = () => E.items.reduce((a, x) => a + (+x.p || 0), 0);
const INST = { check: 'ex.qCheck', write: 't.qWrite', choice: 't.qChoice', desc: 'ex.qDesc', scene: 't.qScene', fact: 't.qFact', free: 'ex.qFree' };

function itemHTML(x, i, lang) {
  const TL = (k, v) => th(k, lang, v);
  const c = choicesOf(x, lang), l2 = L2(), c2 = c && c.long && l2 ? choicesOf(x, l2) : null;
  const body = c ? `<div class="ex-opts ${c.long ? 'long' : ''}">${c.opts.map((o, j) => `<span><b>${LETTERS[j]}</b> <span>${o}${c2 ? bi2(c2.opts[j]) : ''}</span></span>`).join('')}</div>`
    : x.t === 'write' ? '<div class="ex-line"></div>'
    : `<div class="ex-lines">${'<i></i>'.repeat(+x.lines || 3)}</div>`;
  const lv = lvOfItem(x), gap = x.t !== 'free' && gapOf(x.t, x.r, lv);
  return `<li class="ex-q ${sel === i ? 'sel' : ''}" data-i="${i}" data-act="exSel" draggable="true" tabindex="0">
    <span class="ex-qtag no-print">${lvBadge(lv)}${gap ? '<b class="ex-qgap">⚠</b>' : ''}</span>
    <div class="ex-q-main"><div class="ex-prompt">${promptHTML(x, lang) || `<span class="muted no-print">${X.H('ex.freeEmpty')}</span>`}<span class="ex-pts">（${TL('ex.ptsN', { n: +x.p || 0 })}）</span>${x.q != null && x.t !== 'free' ? `<span class="ex-mark no-print">${X.H('ex.edited')}</span>` : ''}${x.q == null && L2() ? bi2(promptHTML(x, L2())) : ''}</div>
      ${body}${c ? '<div class="ex-ans">(&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)</div>' : ''}</div></li>`;
}

/* ---------- the chapter of a question; the band with the test's balance ---------- */
function itemCh(x) {
  if (x.t === 'free') return 0;
  if (x.t === 'check') { const c = chOfLesson(+x.r.split('.')[0]); return c ? c.n : 0; }
  if (x.t === 'scene') return chOfWord(SCENE_BY_ID[x.r].word);
  if (x.t === 'fact') return chOfWord(FACT_BY_ID[x.r].word);
  return chOfWord(x.r);
}
function bandHTML() {
  const n = E.items.length, lvc = [0, 0, 0], chc = {}, kc = {}; let gaps = 0;
  E.items.forEach(x => { const lv = lvOfItem(x); lvc[lv - 1]++; const c = itemCh(x); if (c) chc[c] = (chc[c] || 0) + 1; kc[x.t] = (kc[x.t] || 0) + 1; if (x.t !== 'free' && gapOf(x.t, x.r, lv)) gaps++; });
  const cur = E.id && savedOf(E.id), d = dirty();
  return `<div class="ex-band card no-print">
    <div class="ex-band-name"><b>${esc(nameOf(E))}</b><span class="ex-state ${d ? 'warn' : 'ok'}">${X.H(cur ? (d ? 'ex.changed' : 'ex.isSaved') : 'ex.notSaved')}</span></div>
    <div class="ex-band-main"><b class="ex-band-n">${X.H('ex.count', { n, p: total() })}</b>
      <div class="ex-lvbar" aria-label="${esc(X.T('ex.level'))}">${n ? lvc.map((v, i) => v ? `<span class="lv${i + 1}" style="flex:${v}" title="${esc(X.T('ex.lv.' + (i + 1)))}">${X.H('ex.lv.' + (i + 1))} ${v}</span>` : '').join('') : '<span class="none"></span>'}</div></div>
    <div class="ex-band-tags">${Object.keys(chc).sort((a, b) => a - b).map(c => `<span class="ex-tag">${X.H('range.chapter', { n: c })} ${chc[c]}</span>`).join('')}
      ${[...KINDS, 'free'].filter(k => kc[k]).map(k => `<span class="ex-tag k">${X.H('ex.k.' + k)} ${kc[k]}</span>`).join('')}
      ${gaps ? `<span class="ex-tag warn" title="${esc(X.T('ex.gapTip'))}">⚠ ${X.H('ex.gapN', { n: gaps })}</span>` : ''}</div>
    <div class="ex-band-btns">
      <button class="btn btn-ghost btn-sm" data-act="exSave" ${E.items.length && d ? '' : 'disabled'}>${I.check}${X.H(cur ? 'ex.saveOver' : 'ex.save')}</button>
      <button class="btn btn-ghost btn-sm" data-act="exSendFrom" data-src="cur" ${n ? '' : 'disabled'}>${I.users}${X.H('ex.send')}</button>
      <button class="btn btn-primary btn-sm" data-act="exPrint" ${n ? '' : 'disabled'}>${I.print}${X.H('t.print')}</button>
      <button class="icon-btn sm danger" data-act="exClear" ${n ? '' : 'disabled'} title="${esc(X.T('ex.clear'))}" aria-label="${esc(X.T('ex.clear'))}">${I.trash}</button></div>
  </div>`;
}

/* ---------- the selected question (right column; a sheet at the bottom on narrow screens) ---------- */
function selHTML() {
  const x = E.items[sel];
  if (!x) return `<section class="card ex-selp empty no-print"><p class="muted small">${X.H(E.items.length ? 'ex.selHint' : 'ex.selHint0')}</p></section>`;
  const lv = lvOfItem(x), free = x.t === 'free';
  return `<section class="card ex-selp no-print" aria-label="${esc(X.T('ex.selH', { n: sel + 1 }))}">
    <div class="ex-selp-h"><b>${X.H('ex.selH', { n: sel + 1 })}</b><span class="ex-tag k">${X.H('ex.k.' + x.t)}</span>
      <button class="icon-btn sm" data-act="exSel" data-i="-1" aria-label="${esc(X.T('btn.close'))}">${I.x}</button></div>
    <div class="ex-selp-row">
      <span class="ex-mv"><button class="icon-btn sm" data-act="exMove" data-i="${sel}" data-d="-1" ${sel ? '' : 'disabled'} aria-label="↑">${I.up}</button><button class="icon-btn sm" data-act="exMove" data-i="${sel}" data-d="1" ${sel < E.items.length - 1 ? '' : 'disabled'} aria-label="↓">${I.down}</button></span>
      <label class="ex-pts-l"><span>${X.H('ex.pts')}</span><input type="number" min="0" max="100" value="${+x.p || 0}" data-ex-pts="${sel}"></label>
      ${free ? '' : rateHTML(x.t, x.r, lv)}</div>
    <div class="ex-lvpick" role="radiogroup" aria-label="${esc(X.T('ex.level'))}">${[1, 2, 3].map(n => `<button role="radio" aria-checked="${lv === n}" class="${lv === n ? 'on' : ''}" data-act="exLvSet" data-i="${sel}" data-n="${n}">${lvBadge(n)}<span>${X.H('ex.lv.' + n)}</span></button>`).join('')}</div>
    <label class="fld"><span>${X.H('ex.wording')}</span><textarea id="ex-q-text" rows="3">${esc(plain(x, E.lang))}</textarea></label>
    ${free ? `<label class="fld"><span>${X.H('ex.answerEx')}</span><textarea id="ex-a-text" rows="2">${esc(x.a || '')}</textarea></label>
      <label class="fld inline"><span>${X.H('ex.lines')}</span><select id="ex-lines">${[1, 2, 3, 4, 6, 8].map(n => `<option ${+x.lines === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : `<p class="muted small">${X.H('ex.editTip')}</p>`}
    <div class="row-btns left"><button class="btn btn-primary btn-sm" data-act="exSaveEdit" data-i="${sel}">${X.H('ex.done')}</button>
      ${x.q != null && !free ? `<button class="linkbtn" data-act="exRestore" data-i="${sel}">${X.H('ex.restore')}</button>` : ''}</div>
    <div class="row-btns left ex-selp-foot">${free ? '' : `<button class="btn btn-ghost btn-sm" data-act="exSwap" data-i="${sel}">${I.shuffle}${X.H('ex.swap')}</button>`}
      <button class="btn btn-ghost btn-sm danger" data-act="exDel" data-i="${sel}">${I.trash}${X.H('ex.remove')}</button></div>
  </section>`;
}

/* ---------- おまかせ: a draft from levels, total points and kinds ---------- */
const omOf = () => (E.om = Object.assign({ lv: [4, 4, 2], total: 100, kinds: [...KINDS] }, E.om || {}));
const TERM_KINDS = ['write', 'choice', 'desc'];
const keyOf = x => TERM_KINDS.includes(x.t) ? 'w:' + x.r : x.t + ':' + x.r;
function poolOf(kind) {
  const ls = +E.lesson, lc = ls && chOfLesson(ls);
  return chosenChs().filter(c => !lc || c.n === lc.n).flatMap(c => bank(kind, ls ? 'lesson-' + ls : 'ch-' + c.n).map(r => ({ t: kind, r, c: c.n })));
}
/* n questions from cands, in turn from each kind × chapter */
function spread(cands, n, have) {
  const groups = {};
  shuffle(cands).forEach(x => { const k = x.t + '|' + x.c; (groups[k] = groups[k] || []).push(x); });
  const gs = shuffle(Object.values(groups)), got = [];
  for (let k = 0; got.length < n && gs.some(g => g.length); k++) { const g = gs[k % gs.length]; if (!g.length) continue; const x = g.pop(); if (!have.has(keyOf(x))) { have.add(keyOf(x)); got.push(x); } }
  return got;
}
function omMake() {
  const o = omOf(), all = o.kinds.flatMap(poolOf), have = new Set(), out = [];
  let short = 0;
  [1, 2, 3].forEach(L => { const want = Math.max(0, +o.lv[L - 1] || 0), got = spread(all.filter(x => levelOf(x.t, x.r) === L), want, have); out.push(...got); short += want - got.length; });
  if (short) out.push(...spread(all.filter(x => !have.has(keyOf(x))), short, have));
  const pos = new Map(all.map((x, k) => [x.t + ':' + x.r, k]));
  out.sort((a, b) => KINDS.indexOf(a.t) - KINDS.indexOf(b.t) || pos.get(a.t + ':' + a.r) - pos.get(b.t + ':' + b.r));
  E.items = out.map(x => ({ t: x.t, r: x.r, p: 0 }));
  fitPts(o.total);
  return { n: out.length, short: Math.max(0, o.lv.reduce((a, b) => a + (+b || 0), 0) - out.length), filled: short };
}
/* share the total out by level (覚える 2 : わかる 3 : 使う 4), whole points, the sum exact */
function fitPts(tot) {
  tot = Math.max(0, +tot || 0); if (!E.items.length) return;
  const w = E.items.map(x => [2, 3, 4][lvOfItem(x) - 1]), sw = w.reduce((a, b) => a + b, 0);
  const raw = w.map(v => tot * v / sw), p = raw.map(Math.floor);
  let left = tot - p.reduce((a, b) => a + b, 0);
  raw.map((v, i) => [v - p[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { p[i]++; left--; } });
  E.items.forEach((x, i) => { x.p = p[i]; });
}
/* another question of the same kind: same level and chapter if possible, then same level, then any */
function swapOf(i) {
  const x = E.items[i], lv = lvOfItem(x), ch = itemCh(x), have = new Set(E.items.map(keyOf));
  const cands = poolOf(x.t).filter(y => !have.has(keyOf(y)));
  const tiers = [cands.filter(y => levelOf(y.t, y.r) === lv && y.c === ch), cands.filter(y => levelOf(y.t, y.r) === lv), cands];
  const t1 = tiers.find(a => a.length);
  return t1 ? t1[Math.floor(Math.random() * t1.length)] : null;
}
function omHTML() {
  const o = omOf(), n = o.lv.reduce((a, b) => a + (+b || 0), 0);
  const chs = E.chs && E.chs.length ? E.chs.map(c => X.T('range.chapter', { n: c })).join(' · ') : X.T('ex.allCh');
  return `<section class="ex-om"><h2 class="ex-h">${I.shuffle}${X.H('ex.om')}</h2>
    <p class="muted small">${X.H('ex.omSub')}</p>
    <p class="small ex-om-range"><b>${X.H('ex.omRange')}</b> ${esc(chs)}${+E.lesson ? ' · ' + esc(X.T('range.lesson', { n: E.lesson })) : ''} <button class="linkbtn small" data-act="exPane" data-p="bank">${X.H('ex.omChange')}</button></p>
    <div class="ex-om-lv">${[1, 2, 3].map(L => `<label class="fld"><span>${lvBadge(L)}${X.H('ex.lv.' + L)}</span><input type="number" min="0" max="40" value="${+o.lv[L - 1] || 0}" data-ex-om="${L}"></label>`).join('')}</div>
    <div class="ex-om-sum"><label class="fld"><span>${X.H('ex.omTotal')}</span><input type="number" min="0" max="300" value="${+o.total || 0}" data-ex-om="total"></label>
      <div><span class="muted small">${X.H('ex.omN')}</span><b>${n}</b></div></div>
    <div class="fld"><span>${X.H('ex.omKinds')}</span><div class="ex-kinds sm">${KINDS.map(k => `<button class="${o.kinds.includes(k) ? 'on' : ''}" data-act="exOmKind" data-k="${k}" aria-pressed="${o.kinds.includes(k)}">${X.H('ex.k.' + k)}</button>`).join('')}</div></div>
    <div class="row-btns left"><button class="btn btn-primary" data-act="exOmGo" ${n && o.kinds.length ? '' : 'disabled'}>${I.shuffle}${X.H('ex.omGo')}</button>
      <button class="btn btn-ghost btn-sm" data-act="exFit" ${E.items.length ? '' : 'disabled'}>${X.H('ex.fitPts', { n: +o.total || 0 })}</button></div>
  </section>`;
}

function sheetsHTML() {
  const lang = E.lang, TL = (k, v) => th(k, lang, v), title = E.title || t('ex.defTitle', lang), tot = total();
  const head = ans => `<header class="sheet-head">
      <div><h2>${esc(title)}${ans ? ` — ${TL('t.answers')}` : ''}</h2>${E.sub ? `<p>${esc(E.sub)}</p>` : ''}
        <p>${TL('ex.time', { m: +E.minutes || 0 })} · ${TL('ex.full', { n: tot })} · ${TL('t.version')} ${esc(E.version)}</p></div>
      ${ans ? '' : `<div class="sheet-fields">${E.fid ? `<span>${TL('ex.sid')}${bi2(L2() && th('ex.sid', L2()), 1)}</span>` : ''}${E.fname ? `<span>${TL('t.name')}${bi2(L2() && th('t.name', L2()), 1)}</span>` : ''}<span>${TL('t.score')}${bi2(L2() && th('t.score', L2()), 1)} &nbsp; / ${tot}</span></div>`}
    </header>`;
  if (!E.items.length) return `<section class="sheet ex-empty">${head(false)}<p class="muted">${X.H('ex.empty')}</p></section>`;
  let no = 0;
  const ps = parts();
  const test = ps.map((p, k) => { const sum = p.idx.reduce((a, i) => a + (+E.items[i].p || 0), 0);
    return `<section class="ex-part"><h3>${TL('ex.part', { n: k + 1 })}<span class="ex-inst">${TL(INST[p.t])}${bi2(L2() && th(INST[p.t], L2()))}</span><span class="ex-pts">（${TL('ex.ptsN', { n: sum })}）</span></h3>
      <ol class="ex-qs" start="${no + 1}">${p.idx.map(i => { no++; return itemHTML(E.items[i], i, lang); }).join('')}</ol></section>`; }).join('');
  no = 0;
  const ans = ps.map((p, k) => `<section class="ex-part"><h3>${TL('ex.part', { n: k + 1 })}</h3><ol class="ex-as" start="${no + 1}">${p.idx.map(i => { no++; const x = E.items[i];
    return `<li>${answerHTML(x, lang)} <span class="ex-pts">（${TL('ex.ptsN', { n: +x.p || 0 })}）</span>${lvBadge(lvOfItem(x))}</li>`; }).join('')}</ol></section>`).join('');
  return `<section class="sheet ex-sheet">${head(false)}${test}</section><section class="sheet ex-sheet">${head(true)}${ans}</section>`;
}

function bankHTML() {
  const groups = bankByCh(E.kind), left = groups.reduce((a, g) => a + leftOf(g.list).length, 0), all = !(E.chs && E.chs.length);
  const label = r => {
    if (E.kind === 'check') { const n = r.split('.')[0]; return `<span class="ex-b-tag">${X.H('range.lesson', { n })}-Q${ckNo(r)}</span>${esc(rawTxt(ckKey(r) + 'q', X.L()))}`; }
    if (E.kind === 'write' || E.kind === 'choice' || E.kind === 'desc') { const w = WORD_BY_ID[r]; return `<b lang="ja">${esc(w.term)}</b> <span class="muted">${esc(rawTxt(`w.${r}.desc`, X.L()))}</span>`; }
    return esc(rawTxt((E.kind === 'scene' ? 's.' : 'f.') + r, X.L()));
  };
  bankLabel = label;
  const lessonOpts = chosenChs().flatMap(c => Array.from({ length: c.to - c.from + 1 }, (_, k) => c.from + k));
  return `<section class="ex-bank">
    <h2 class="ex-h">${I.plus}${X.H('ex.pick')}</h2>
    <div class="fld"><span>${X.H('ex.chapters')}</span><div class="ex-chs">
      <button class="${all ? 'on' : ''}" data-act="exCh" data-c="0" aria-pressed="${all}">${X.H('ex.allCh')}</button>
      ${CHAPTERS.map(c => { const on = !all && E.chs.includes(c.n); return `<button class="${on ? 'on' : ''}" data-act="exCh" data-c="${c.n}" aria-pressed="${on}" title="${esc(X.T('ch.' + c.n))}"><b>${c.n}</b> ${X.H('ch.' + c.n)}</button>`; }).join('')}</div></div>
    <label class="fld"><span>${X.H('ex.lessonSel')}</span><select data-ex="lesson"><option value="0">${X.H('ex.allLessons')}</option>${lessonOpts.map(n => `<option value="${n}" ${+E.lesson === n ? 'selected' : ''}>${esc(X.T('range.lesson', { n }) + ' ' + X.T('lesson.' + n))}</option>`).join('')}</select></label>
    <div class="ex-kinds" role="radiogroup">${KINDS.map(k => `<button role="radio" aria-checked="${E.kind === k}" class="${E.kind === k ? 'on' : ''}" data-act="exKind" data-k="${k}">${X.H('ex.k.' + k)}</button>`).join('')}</div>
    <div class="ex-lvf" role="radiogroup" aria-label="${esc(X.T('ex.level'))}">${[0, 1, 2, 3, ...(STATS ? [4] : [])].map(n => `<button role="radio" aria-checked="${(+E.lvf || 0) === n}" class="${(+E.lvf || 0) === n ? 'on' : ''}" data-act="exLvf" data-n="${n}">${n === 4 ? '⚠' + X.H('ex.gapOnly') : n ? lvBadge(n) + X.H('ex.lv.' + n) : X.H('ex.lvAll')}</button>`).join('')}</div>
    <p class="muted small ex-stat">${statsState === 'ok' ? X.H('ex.statOk', { n: MIN_N }) : statsState === 'login' ? `${X.H('ex.statLogin')} <a href="#/class">${X.H('t.class')}</a>` : statsState === 'load' ? X.H('ex.statLoad') : statsState === 'err' ? X.H('ex.statErr') : ''}</p>
    <label class="ex-search">${I.search}<input type="search" data-ex-bq value="${esc(E.bq || '')}" placeholder="${esc(X.T('ex.search'))}" aria-label="${esc(X.T('ex.search'))}"></label>
    <div class="ex-auto"><span class="muted small">${X.H('ex.left', { n: left })}${groups.length > 1 ? ' · ' + X.H('ex.spread') : ''}</span>
      <select data-ex="autoN">${[3, 5, 10, 20].map(n => `<option ${+E.autoN === n ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <button class="btn btn-ghost btn-sm" data-act="exAuto" ${left ? '' : 'disabled'}>${I.shuffle}${X.H('ex.auto')}</button></div>
    <ul class="ex-blist">${blistHTML(groups, label)}</ul>
    <button class="btn btn-ghost btn-sm" data-act="exFree">${I.edit}${X.H('ex.addFree')}</button>
  </section>`;
}

/* the list of the bank, filtered by the search words (any language shown) */
function blistHTML(groups, label) {
  const q = (E.bq || '').trim().toLowerCase();
  if (q) groups = groups.map(g => ({ ...g, list: g.list.filter(r => searchText(E.kind, r).includes(q)) }));
  return groups.some(g => g.list.length) ? groups.filter(g => g.list.length).map(({ c, list }) => { const l = leftOf(list).length;
      return `<li class="ex-ch-h"><span><b>${X.H('range.chapter', { n: c.n })}</b> ${X.H('ch.' + c.n)}</span><span class="muted small">${l} / ${list.length}</span>
          ${groups.length > 1 ? `<button class="linkbtn small" data-act="exAutoCh" data-c="${c.n}" ${l ? '' : 'disabled'}>${X.H('ex.chAuto', { n: Math.min(+E.autoN || 5, l) })}</button>` : ''}</li>`
        + list.map(r => { const on = has(E.kind, r);
          return `<li><button class="ex-b ${on ? 'on' : ''}" data-act="exToggle" data-r="${r}" aria-pressed="${on}"><span class="ex-b-i">${on ? I.check : I.plus}</span><span class="ex-b-t">${lvBadge(levelOf(E.kind, r))}${rateHTML(E.kind, r, levelOf(E.kind, r))}${label(r)}</span></button></li>`; }).join(''); }).join('')
      : `<li class="muted small">${X.H('ex.none')}</li>`;
}
function searchText(kind, r) {
  if (kind === 'check') return rawTxt(ckKey(r) + 'q', X.L()).toLowerCase();
  if (TERM_KINDS.includes(kind)) { const w = WORD_BY_ID[r]; return (w.term + ' ' + w.en + ' ' + (w.full || '') + ' ' + rawTxt(`w.${r}.desc`, X.L())).toLowerCase(); }
  return rawTxt((kind === 'scene' ? 's.' : 'f.') + r, X.L()).toLowerCase();
}
let bankLabel = null;

function settingsHTML() {
  return `<section class="ex-set">
    <h2 class="ex-h">${I.print}${X.H('ex.settings')}</h2>
    <label class="fld"><span>${X.H('ex.title')}</span><input data-ex-in="title" value="${esc(E.title)}" placeholder="${esc(t('ex.defTitle', E.lang))}" maxlength="80"></label>
    <label class="fld"><span>${X.H('ex.sub')}</span><input data-ex-in="sub" value="${esc(E.sub)}" placeholder="${esc(X.T('ex.subPh'))}" maxlength="120"></label>
    <div class="tc-row"><label class="fld"><span>${X.H('ex.minutes')}</span><input type="number" min="0" max="300" data-ex-in="minutes" value="${+E.minutes || 0}"></label>
      <label class="fld"><span>${X.H('t.version')}</span><select data-ex="version">${LETTERS.map(v => `<option ${E.version === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
    <div class="tc-row"><label class="fld"><span>${X.H('t.descLang')}</span><select data-ex="lang">${LANGS.map(l => `<option value="${l.code}" ${E.lang === l.code ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}</select></label>
      <label class="fld"><span>${X.H('ex.lang2')}</span><select data-ex="lang2"><option value="">${X.H('ex.noLang2')}</option>${LANGS.filter(l => l.code !== E.lang).map(l => `<option value="${l.code}" ${E.lang2 === l.code ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}</select></label></div>
    <label class="chk"><input type="checkbox" data-ex="fid" ${E.fid ? 'checked' : ''}><span>${X.H('ex.fid')}</span></label>
    <label class="chk"><input type="checkbox" data-ex="fname" ${E.fname ? 'checked' : ''}><span>${X.H('ex.fname')}</span></label>
  </section>`;
}

export function examHTML() {
  loadStats();
  if (!textsReady()) return `<main class="wrap"><div class="loading"><div class="spinner"></div></div></main>`;
  if (sel >= E.items.length) sel = -1;
  const pn = pane || (E.items.length ? 'paper' : 'bank');
  setTimeout(fitPaper, 0);
  return `<main class="wrap ex-wrap"><div class="ex-top no-print"><h1 class="page-title">${X.H('t.test')}</h1><p class="muted">${X.H('ex.sub2')}</p></div>
    ${bandHTML()}
    <div class="ex-tabs no-print" role="tablist">${['bank', 'paper', 'set'].map(k => `<button role="tab" aria-selected="${pn === k}" class="${pn === k ? 'on' : ''}" data-act="exPane" data-p="${k}">${X.H('ex.pane.' + k)}${k === 'paper' && E.items.length ? ` <span class="ex-tabn">${E.items.length}</span>` : ''}</button>`).join('')}</div>
    <div class="ex-layout" data-pane="${pn}">
      <aside class="card ex-col ex-bankcol no-print">${bankHTML()}</aside>
      <div class="ex-center">${sendHTML()}<div class="paper" lang="${htmlLang(E.lang)}">${sheetsHTML()}</div></div>
      <aside class="ex-col ex-side no-print">${selHTML()}<div class="card ex-side-c">${omHTML()}${settingsHTML()}${savedHTML()}</div></aside>
    </div></main>`;
}
/* the sheets are 210 mm wide: scale them down to fit the middle column (screen only) */
function fitPaper() {
  const tb = document.querySelector('.topbar'); if (tb) document.documentElement.style.setProperty('--ex-tb', tb.offsetHeight + 'px');
  const c = document.querySelector('.ex-center'); if (!c) return;
  const w = c.clientWidth; if (!w) return;
  document.documentElement.style.setProperty('--ex-z', Math.min(innerWidth < 1280 ? 1 : .63, (w - 8) / 800).toFixed(3));
}

export function installExam(ctx) {
  X = ctx;
  /* every print of a test is kept (the print button or the browser's own print) */
  window.addEventListener('beforeprint', () => { if (/^#\/test/.test(location.hash)) keepPrint(); });
  const add = (kind, r) => E.items.push({ t: kind, r, p: DEF_PTS[kind] });
  Object.assign(X.actions, {
    exKind(el) { E.kind = el.dataset.k; save(); X.render(); },
    exSel(el) { const i = +el.dataset.i; sel = i === sel ? -1 : i; X.render(); },
    exPane(el) { pane = el.dataset.p; X.render(); scrollTo(0, 0); },
    exLvSet(el) { const x = E.items[+el.dataset.i], n = +el.dataset.n; if (n === levelOf(x.t, x.r) && x.t !== 'free') delete x.lv; else x.lv = n; save(); X.render(); },
    exSwap(el) {
      const i = +el.dataset.i, y = swapOf(i); if (!y) { toast(X.T('ex.swapNone')); return; }
      E.items[i] = { t: y.t, r: y.r, p: E.items[i].p }; save(); X.render(); toast(X.T('ex.swapDone'));
    },
    exOmKind(el) { const o = omOf(), k = el.dataset.k; o.kinds = o.kinds.includes(k) ? o.kinds.filter(x => x !== k) : KINDS.filter(x => x === k || o.kinds.includes(x)); save(); X.render(); },
    exOmGo() {
      if (E.items.length && !confirm(X.T('ex.omAsk'))) return;
      const r = omMake(); sel = -1; pane = 'paper'; save(); X.render();
      toast(X.T('ex.omDone', { n: r.n }) + (r.short ? ' ' + X.T('ex.omShort', { n: r.short }) : r.filled ? ' ' + X.T('ex.omFilled') : ''));
    },
    exFit() { fitPts(omOf().total); save(); X.render(); },
    exToggle(el) {
      const r = el.dataset.r, i = E.items.findIndex(x => x.t === E.kind && x.r === r);
      if (i >= 0) E.items.splice(i, 1); else add(E.kind, r);
      sel = -1; save(); X.render();
    },
    exAuto() { const pick = pickSpread(bankByCh(E.kind), +E.autoN || 5); pick.forEach(r => add(E.kind, r)); save(); X.render(); toast(X.T('ex.added', { n: pick.length })); },
    exAutoCh(el) { const pick = pickSpread(bankByCh(E.kind).filter(g => g.c.n === +el.dataset.c), +E.autoN || 5); pick.forEach(r => add(E.kind, r)); save(); X.render(); toast(X.T('ex.added', { n: pick.length })); },
    /* chapters: "all", or any set of them (clicking toggles one) */
    exCh(el) {
      const n = +el.dataset.c, cur = new Set(E.chs || []);
      if (!n) cur.clear(); else cur.has(n) ? cur.delete(n) : cur.add(n);
      E.chs = cur.size === CHAPTERS.length ? [] : [...cur].sort((a, b) => a - b);
      if (+E.lesson && !chosenChs().some(c => c.n === chOfLesson(+E.lesson).n)) E.lesson = 0;
      save(); X.render();
    },
    exFree() { E.items.push({ t: 'free', r: 'f' + Date.now().toString(36), p: DEF_PTS.free, q: '', a: '', lines: 3 }); sel = E.items.length - 1; pane = 'paper'; save(); X.render();
      setTimeout(() => { const ta = document.getElementById('ex-q-text'); if (ta) ta.focus(); }, 50); },
    exMove(el) { const i = +el.dataset.i, j = i + +el.dataset.d; if (j < 0 || j >= E.items.length) return; [E.items[i], E.items[j]] = [E.items[j], E.items[i]]; sel = j; save(); X.render(); },
    exDel(el) { E.items.splice(+el.dataset.i, 1); sel = -1; save(); X.render(); },
    exEdit(el) { sel = +el.dataset.i; X.render(); setTimeout(() => { const ta = document.getElementById('ex-q-text'); if (ta) ta.focus(); }, 50); },
    exSaveEdit(el) {
      const x = E.items[+el.dataset.i], q = document.getElementById('ex-q-text').value.trim();
      if (x.t === 'free') { x.q = q; x.a = document.getElementById('ex-a-text').value.trim(); x.lines = +document.getElementById('ex-lines').value; }
      else x.q = q && q !== plain({ ...x, q: undefined }, E.lang) ? q : undefined;
      save(); X.render();
    },
    exRestore(el) { delete E.items[+el.dataset.i].q; save(); X.render(); },
    exSave() { storeTest(false); X.render(); toast(X.T('ex.didSave', { name: nameOf(E) })); },
    exSaveNew() { storeTest(true); X.render(); toast(X.T('ex.didSave', { name: nameOf(E) })); },
    exNew() {
      if (dirty() && !confirm(X.T('ex.dropAsk'))) return;
      Object.assign(E, { id: null, title: '', sub: '', items: [] }); save(); X.render();
    },
    exOpen(el) {
      if (el.dataset.id === E.id && !dirty()) return;
      if (dirty() && !confirm(X.T('ex.dropAsk'))) return;
      const x = savedOf(el.dataset.id); if (!x) return;
      CONTENT.forEach(k => { E[k] = JSON.parse(JSON.stringify(x[k])); }); E.id = x.id; save();
      loadLang(E.lang).then(() => X.render());
    },
    exSDel(el) {
      const x = savedOf(el.dataset.id); if (!x || !confirm(X.T('ex.sDelAsk', { name: nameOf(x) }))) return;
      Store.set(SAVED, savedList().filter(y => y.id !== x.id));
      if (E.id === x.id) E.id = null;
      save(); X.render();
    },
    exLvf(el) { E.lvf = +el.dataset.n; save(); X.render(); },
    /* the teacher's own judgement: 1 → 2 → 3 → 1 */
    exLv(el) { const x = E.items[+el.dataset.i], n = lvOfItem(x) % 3 + 1; if (n === levelOf(x.t, x.r) && x.t !== 'free') delete x.lv; else x.lv = n; save(); X.render(); },
    exPrint() { window.print(); setTimeout(() => X.render(), 300); },
    exSendFrom(el) { SEND.open = true; SEND.src = el.dataset.src; SEND.done = null; X.render(); setTimeout(() => { const p = document.querySelector('.ex-send'); if (p) p.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 30); },
    exSendClose() { SEND.open = false; X.render(); },
    exOpenP(el) {
      if (dirty() && !confirm(X.T('ex.dropAsk'))) return;
      const x = printList().find(y => y.id === el.dataset.id); if (!x) return;
      CONTENT.forEach(k => { E[k] = JSON.parse(JSON.stringify(x[k])); }); E.id = null; save();
      loadLang(E.lang).then(() => X.render());
    },
    async exSendGo() {
      const src = srcOf(SEND.src), cls = (SEND.classes || []).find(c => c.id === SEND.cls); if (!src || !cls) return;
      const items = sendItems(src); if (!items.length) return;
      const running = cls.quick && !(cls.quick.end && Date.parse(cls.quick.end) < Date.now());
      if (running && !confirm(X.T('ex.sendRunning'))) return;
      SEND.busy = true; X.render();
      try {
        if (cls.quick) await X.BE.stopQuick(cls.id);
        const row = await X.BE.startQuick(cls.id, { mode: 'exam', range: 'all', items, title: nameOf(src) }, +SEND.min || 0);
        SEND.classes = SEND.classes.map(c => c.id === cls.id ? { ...c, ...(row || {}) } : c);
        SEND.done = { id: cls.id, name: nameOf(src), cls: cls.name };
        toast(X.T('ex.sendDone', { name: nameOf(src), cls: cls.name }));
      } catch (e) { toast(String(e.message || e)); }
      SEND.busy = false; X.render();
    },
    exClear() { if (!confirm(X.T('ex.clearAsk'))) return; E.items = []; save(); X.render(); },
  });
  document.addEventListener('change', async e => {
    const om = e.target.dataset && e.target.dataset.exOm;
    if (om) { const o = omOf(), v = Math.max(0, +e.target.value || 0); if (om === 'total') o.total = v; else o.lv[+om - 1] = v; save(); X.render(); return; }
    const sk = e.target.dataset && e.target.dataset.exSend;
    if (sk) { SEND[sk] = e.target.value; SEND.done = null; X.render(); return; }
    const el = e.target, k = el.dataset && el.dataset.ex;
    if (!k) return;
    E[k] = el.type === 'checkbox' ? el.checked : k === 'lesson' ? +el.value : el.value;
    if ((k === 'lang' || k === 'lang2') && el.value) await loadLang(el.value);
    save(); X.render();
  });
  /* drag a question on the sheet to move it */
  const clearDrop = () => document.querySelectorAll('.ex-q.drop-b, .ex-q.drop-a').forEach(q => q.classList.remove('drop-b', 'drop-a'));
  document.addEventListener('dragstart', e => { const q = e.target.closest && e.target.closest('.ex-q[draggable]'); if (!q) return; dragI = +q.dataset.i; q.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', String(dragI)); } catch (_) {} });
  document.addEventListener('dragover', e => { const q = dragI >= 0 && e.target.closest && e.target.closest('.ex-q[draggable]'); if (!q) return; e.preventDefault(); const r = q.getBoundingClientRect(), after = e.clientY > r.top + r.height / 2; clearDrop(); q.classList.add(after ? 'drop-a' : 'drop-b'); });
  document.addEventListener('drop', e => {
    const q = dragI >= 0 && e.target.closest && e.target.closest('.ex-q[draggable]'); if (!q) return; e.preventDefault();
    const to0 = +q.dataset.i + (q.classList.contains('drop-a') ? 1 : 0), from = dragI; clearDrop(); dragI = -1;
    const to = to0 > from ? to0 - 1 : to0; if (to === from) return;
    const [x] = E.items.splice(from, 1); E.items.splice(to, 0, x); sel = to; save(); X.render();
  });
  document.addEventListener('dragend', () => { dragI = -1; clearDrop(); document.querySelectorAll('.ex-q.dragging').forEach(q => q.classList.remove('dragging')); });
  window.addEventListener('resize', fitPaper);
  /* typing: kept as you type, the sheet follows without redrawing the form */
  document.addEventListener('input', e => {
    const el = e.target;
    if (el.dataset && el.dataset.exIn) { E[el.dataset.exIn] = el.dataset.exIn === 'minutes' ? +el.value || 0 : el.value; save(); redrawSheets(); }
    if (el.dataset && el.dataset.exBq !== undefined) { E.bq = el.value; save(); const ul = document.querySelector('.ex-blist'); if (ul && bankLabel) ul.innerHTML = blistHTML(bankByCh(E.kind), bankLabel); return; }
    if (el.dataset && el.dataset.exPts !== undefined) { E.items[+el.dataset.exPts].p = Math.max(0, Math.min(100, +el.value || 0)); save(); redrawSheets(true); }
  });
}
/* redraw the sheets only (the focus stays in the box being typed in) */
function redrawSheets(keepPts) {
  const paper = document.querySelector('.ex-center .paper'), band = document.querySelector('.ex-band');
  if (band) band.outerHTML = bandHTML();
  const sv = document.querySelector('.ex-saved');
  if (sv) sv.outerHTML = savedHTML();
  if (!paper) return;
  const a = document.activeElement, at = a && a.dataset && a.dataset.exPts;
  paper.innerHTML = sheetsHTML();
  if (keepPts && at !== undefined) { const b = paper.querySelector(`[data-ex-pts="${at}"]`); if (b) { b.focus(); const v = b.value; b.value = ''; b.value = v; } }
}
