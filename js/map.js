/* =========================================================
 * map.js — 用語マップ (#/map): see the terms as one system
 *
 *   周期表   the terms in a table: rows = layers (L5–7 at the top … L1, then the basics), columns = their role.
 *            Filter by chapter (the others fade), ✓ = terms the student knows. Tap a term: its links.
 *   つながり the chosen term in the middle, the terms it is linked to around it, and each link as a sentence
 *            ("ARP は MACアドレス を調べる"); tap another term to move.
 *   データの旅 opening a web page, step by step, with the terms each step uses and its animation.
 *   穴埋め   some terms are taken out of the table; put them back (tap a term, then a ?).
 * The data is in js/termmap.js.
 * Elsewhere: miniMapHTML() — a small table of dots, one per term (the home page: the terms collected so far;
 *   the end of a swipe lesson: the lesson's terms lighting up); openMap(id) opens the map on one term's links;
 *   vsLinksOf(id) — the terms to learn by comparing (shown when a quiz answer is wrong).
 * ========================================================= */
import { MAP_ROWS, MAP_COLS, TABLE, PLACE, LINKS, linksOf, JOURNEY, FACTS, FRAME } from './termmap.js';

let X;
const st = () => X.S.map || (X.S.map = { tab: X.Store.get('netw.mapTab', 'table') || 'table', sel: null, ch: 0, fill: null });
const chOf = id => { const w = X.WORD_BY_ID[id]; const c = X.CHAPTERS.find(x => w.lesson >= x.from && w.lesson <= x.to); return c ? c.n : 0; };
const chip = (id, extra = '', act = 'mapSel') => {
  const w = X.WORD_BY_ID[id], M = st(), known = X.S.progress.known[id];
  const dim = M.ch && chOf(id) !== M.ch ? 'dim' : '';
  return `<button class="mp-chip ${dim} ${M.sel === id ? 'on' : ''} ${extra}" style="--gc:var(--g-${w.group})" data-act="${act}" data-id="${id}"><span lang="ja">${X.esc(w.term)}</span>${known ? `<i class="mp-known">${X.I.check}</i>` : ''}</button>`;
};
const rowName = r => X.H('layer.' + r), colName = c => X.H('map.col.' + c);

/* ---------- 周期表 ---------- */
function tableHTML(cell = (row, col, ids) => ids.map(id => chip(id)).join('')) {
  return `<div class="mp-table" role="table">
    <div class="mp-row mp-head" role="row"><div class="mp-rh"></div>${MAP_COLS.map(c => `<div class="mp-ch" role="columnheader">${colName(c)}</div>`).join('')}</div>
    ${MAP_ROWS.map(r => `<div class="mp-row mp-r-${r}" role="row"><div class="mp-rh" role="rowheader">${rowName(r)}</div>
      ${MAP_COLS.map(c => { const ids = (TABLE[r] || {})[c] || []; return `<div class="mp-cell ${ids.length ? '' : 'empty'}" role="cell"><span class="mp-cl">${colName(c)}</span>${cell(r, c, ids)}</div>`; }).join('')}</div>`).join('')}
  </div>`;
}
function chFilter() {
  const M = st();
  return `<div class="mp-chs">${[0, ...X.CHAPTERS.map(c => c.n)].map(n => `<button class="${M.ch === n ? 'on' : ''}" data-act="mapCh" data-n="${n}">${n ? X.H('range.chapter', { n }) : X.H('map.chAll')}</button>`).join('')}</div>`;
}

/* ---------- つながり ---------- */
function graphSVG(id) {
  const ls = linksOf(id), others = [...new Set(ls.map(([a, , b]) => a === id ? b : a))].slice(0, 10);
  const W = 360, Hh = 250, cx = W / 2, cy = Hh / 2, R = 92, rx = 116;
  const pos = others.map((o, i) => { const t = -Math.PI / 2 + i * 2 * Math.PI / others.length; return { o, x: cx + rx * Math.cos(t), y: cy + R * Math.sin(t) }; });
  const name = i => X.esc(X.WORD_BY_ID[i].term);
  /* a long name is cut to fit its box (the full name is in the list below) */
  const short = i => { const t = X.WORD_BY_ID[i].term, wide = /[^\x00-\x7f]/.test(t), max = wide ? 6 : 11; return X.esc(t.length > max ? t.slice(0, max - 1) + '…' : t); };
  return `<svg class="mp-graph" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${X.esc(X.T('map.links'))}">
    ${pos.map(p => `<line x1="${cx}" y1="${cy}" x2="${p.x}" y2="${p.y}" class="mp-edge"/>`).join('')}
    ${pos.map(p => `<g class="mp-node" data-act="mapSel" data-id="${p.o}"><rect x="${p.x - 46}" y="${p.y - 13}" width="92" height="26" rx="13" style="fill:color-mix(in srgb, var(--g-${X.WORD_BY_ID[p.o].group}) 22%, var(--surface));stroke:var(--g-${X.WORD_BY_ID[p.o].group})"/><text x="${p.x}" y="${p.y + 4.5}" text-anchor="middle">${short(p.o)}</text></g>`).join('')}
    <g class="mp-center"><rect x="${cx - 62}" y="${cy - 17}" width="124" height="34" rx="17" style="fill:var(--g-${X.WORD_BY_ID[id].group})"/><text x="${cx}" y="${cy + 5}" text-anchor="middle">${name(id)}</text></g>
  </svg>`;
}
function focusHTML() {
  const M = st(), id = M.sel;
  if (!id) return `<section class="card mp-focus empty"><p class="muted">${X.H('map.noSel')}</p></section>`;
  const w = X.WORD_BY_ID[id], p = PLACE[id];
  const sentence = ([a, rel, b]) => X.th('map.rel.' + rel, X.L(), { a: a === id ? `<b lang="ja">${X.esc(X.WORD_BY_ID[a].term)}</b>` : chip(a, 'in'), b: b === id ? `<b lang="ja">${X.esc(X.WORD_BY_ID[b].term)}</b>` : chip(b, 'in') });
  return `<section class="card mp-focus">
    <div class="mp-f-head"><div><div class="mp-f-term">${X.termHTML(w)}</div><div>${X.enNameB(w)}${X.localName(w)}</div></div>
      <span class="mp-f-place">${rowName(p.row)} · ${colName(p.col)}</span></div>
    <p class="mp-f-desc">${X.bi(`w.${id}.desc`)}</p>
    ${factsHTML(id)}
    ${graphSVG(id)}
    <h3 class="mp-f-h">${X.H('map.links')}</h3>
    <ul class="mp-sent">${linksOf(id).map(l => `<li>${sentence(l)}</li>`).join('')}</ul>
    <div class="row-btns left">${w.demo ? `<a class="btn btn-ghost btn-sm" href="#/demos/${w.demo}">${X.I.play}${X.H('nav.demos')}</a>` : ''}
      <a class="btn btn-ghost btn-sm" href="#/lesson/${w.lesson}">${X.I.book}${X.H('range.lesson', { n: w.lesson })}</a></div>
  </section>`;
}

/* ---------- key facts (sizes, numbers, examples) ---------- */
function factVal(v) {
  if (Array.isArray(v)) return v.map(factVal).join('<span class="fx-sep"> · </span>');
  if (typeof v === 'string') return `<span class="fx-num">${X.esc(v)}</span>`;
  if (v.u) return `<span class="fx-num">${X.th('map.u.' + v.u, X.L(), { n: v.n })}</span>`;
  if (v.k) return X.H('map.v.' + v.k);
  if (v.ids) return v.ids.map(id => `<button class="mp-chip in" style="--gc:var(--g-${X.WORD_BY_ID[id].group})" data-act="termPop" data-id="${id}"><span lang="ja">${X.esc(X.WORD_BY_ID[id].term)}</span></button>`).join(' → ');
  return '';
}
function frameHTML(lit) {
  return `<div class="fx-frame">${FRAME.map(([k, n]) => `<span class="fx-fr ${k === lit ? 'lit' : ''} ${k === 'data' ? 'wide' : ''}"><b>${X.H('map.fr.' + k)}</b><small>${X.th('map.u.byte', X.L(), { n })}</small></span>`).join('')}</div>`;
}
/** the key facts of a term (empty if it has none) */
export function factsHTML(id) {
  const f = FACTS[id]; if (!f) return '';
  return `<dl class="fx">${f.map(([lab, v]) => lab === 'frame' ? `<div class="fx-row fx-wide"><dt>${X.H('map.f.frame')}</dt><dd>${frameHTML(v.frame)}</dd></div>`
    : `<div class="fx-row"><dt>${X.H('map.f.' + lab)}</dt><dd>${factVal(v)}</dd></div>`).join('')}</dl>`;
}

/* ---------- データの旅 ---------- */
function journeyHTML() {
  return `<section class="mp-journey"><h2 class="sec-title">${X.H('map.j.title')}</h2><p class="muted">${X.bi('map.j.sub')}</p>
    <ol class="mp-steps">${JOURNEY.map((s, i) => `<li class="mp-step"><span class="mp-step-n">${i + 1}</span><div class="card mp-step-b">
      <b>${X.H(`map.j.${i + 1}.t`)}</b><p>${X.bi(`map.j.${i + 1}.d`)}</p>
      <div class="mp-step-terms">${s.terms.map(id => chip(id, '', 'termPop')).join('')}</div>
      ${s.demo ? `<a class="linkbtn" href="#/demos/${s.demo}">${X.I.play} ${X.H('demo.' + s.demo)}</a>` : ''}</div></li>`).join('')}</ol></section>`;
}

/* ---------- 穴埋め ---------- */
const FILL_N = 8;
function newFill() {
  const M = st(), pool = Object.keys(PLACE).filter(id => !M.ch || chOf(id) === M.ch);
  const ids = X.shuffle(pool).slice(0, Math.min(FILL_N, pool.length));
  M.fill = { ids, tray: X.shuffle([...ids]), slots: ids.map(id => ({ cell: PLACE[id], put: null })), sel: null, miss: 0, ng: -1 };
}
function fillHTML() {
  const M = st(); if (!M.fill) newFill();
  const F = M.fill, hidden = new Set(F.ids), done = F.slots.every(s => s.put);
  const cell = (row, col, ids) => ids.filter(id => !hidden.has(id)).map(id => `<span class="mp-chip still" style="--gc:var(--g-${X.WORD_BY_ID[id].group})"><span lang="ja">${X.esc(X.WORD_BY_ID[id].term)}</span></span>`).join('')
    + F.slots.map((s, i) => s.cell.row === row && s.cell.col === col ? (s.put ? `<span class="mp-chip ok" style="--gc:var(--g-${X.WORD_BY_ID[s.put].group})"><span lang="ja">${X.esc(X.WORD_BY_ID[s.put].term)}</span></span>`
      : `<button class="mp-slot ${F.ng === i ? 'ng' : ''}" data-act="mapPut" data-i="${i}" aria-label="?">?</button>`) : '').join('');
  return `<section class="mp-fill"><p class="muted">${X.bi('map.fill.sub')}</p>
    ${done ? `<div class="card mp-fill-done"><b>${X.H('map.fill.done', { n: F.miss })}</b><button class="btn btn-primary" data-act="mapFillNew">${X.I.reset}${X.H('map.fill.again')}</button></div>`
      : `<div class="mp-tray card"><span class="muted small">${X.H('map.fill.pick')}</span><div>${F.tray.filter(id => !F.slots.some(s => s.put === id)).map(id => `<button class="mp-chip ${F.sel === id ? 'on' : ''}" style="--gc:var(--g-${X.WORD_BY_ID[id].group})" data-act="mapPick" data-id="${id}"><span lang="ja">${X.esc(X.WORD_BY_ID[id].term)}</span></button>`).join('')}</div></div>`}
    ${tableHTML(cell)}</section>`;
}

export function mapHTML() {
  const M = st();
  const tabs = ['table', 'journey', 'fill'];
  return `<main class="wrap map"><div class="page-head"><div><h1 class="page-title">${X.H('map.title')}</h1><p class="muted">${X.bi('map.sub')}</p></div></div>
    <nav class="tc-tabs" role="tablist">${tabs.map(t => `<button role="tab" class="tc-tab ${M.tab === t ? 'on' : ''}" aria-selected="${M.tab === t}" data-act="mapTab" data-tab="${t}">${X.I[{ table: 'list', journey: 'flag', fill: 'quiz' }[t]]}<span>${X.H('map.tab.' + t)}</span></button>`).join('')}</nav>
    ${M.tab === 'journey' ? journeyHTML() : M.tab === 'fill' ? `${chFilter()}${fillHTML()}`
      : `${chFilter()}<p class="muted small mp-tip">${X.H('map.tapTip')} <span class="mp-known-key">${X.I.check}</span> ${X.H('map.knownKey')}</p>
        <div class="mp-layout"><div class="mp-main">${tableHTML()}</div><div class="mp-side" id="mp-side">${focusHTML()}</div></div>`}
  </main>`;
}

/* ---------- the small table (home, end of a lesson) ---------- */
/** collected: answered right at least once, or marked as known */
export const collected = id => !!(X.S.progress.known[id] || ((X.S.progress.stats[id] || {}).ok > 0));
export function miniMapHTML({ lit = [], showCount = true, act = '' } = {}) {
  const ids = Object.keys(PLACE), n = ids.filter(collected).length, litS = new Set(lit);
  const dot = id => `<i class="${X.S.progress.known[id] ? 'k' : collected(id) ? 'c' : ''} ${litS.has(id) ? 'lit' : ''}" style="--gc:var(--g-${X.WORD_BY_ID[id].group})" title="${X.esc(X.WORD_BY_ID[id].term)}"></i>`;
  return `<div class="mm" ${act}>
    <div class="mm-grid">${MAP_ROWS.map(r => `<span class="mm-rh">${r === 'base' ? '0' : r.replace('L57', 'L5-7')}</span>${MAP_COLS.map(c => `<span class="mm-cell">${((TABLE[r] || {})[c] || []).map(dot).join('')}</span>`).join('')}`).join('')}</div>
    ${showCount ? `<div class="mm-count"><b>${n}</b><span> / ${ids.length}</span></div>` : ''}
  </div>`;
}
/** where the given terms sit, grouped by place: "L3 · アドレス・番号: IPアドレス, ホスト部" */
export function placesHTML(ids) {
  const by = {};
  ids.filter(id => PLACE[id]).forEach(id => { const p = PLACE[id], k = p.row + '|' + p.col; (by[k] = by[k] || []).push(id); });
  return `<ul class="mm-places">${Object.entries(by).map(([k, list]) => { const [r, c] = k.split('|');
    return `<li><span class="mp-f-place">${rowName(r)} · ${colName(c)}</span>${list.map(id => chip(id, '', 'mapGo')).join('')}</li>`; }).join('')}</ul>`;
}
/** open the map on one term (its links) */
export function openMap(id) {
  const M = st(); M.tab = 'table'; M.sel = id || M.sel; M.ch = 0;
  if (location.hash === '#/map') X.render(); else location.hash = '#/map';
  setTimeout(() => { const el = document.getElementById('mp-side'); if (el && innerWidth < 1100) el.scrollIntoView({ block: 'start' }); }, 60);
}
/** the terms to learn together with this one (links of the kind "compare") */
export const vsLinksOf = id => LINKS.filter(([a, r, b]) => r === 'vs' && (a === id || b === id)).map(([a, , b]) => a === id ? b : a);

export function installMap(ctx) {
  X = ctx;
  Object.assign(X.actions, {
    mapTab(el) { st().tab = el.dataset.tab; X.Store.set('netw.mapTab', el.dataset.tab); X.render(); },
    mapCh(el) { const M = st(); M.ch = +el.dataset.n; if (M.tab === 'fill') newFill(); X.render(); },
    mapSel(el) {
      st().sel = el.dataset.id; X.render();
      /* on a phone the links are under the table: bring them into view */
      const side = document.getElementById('mp-side'); if (side && side.getBoundingClientRect().top > innerHeight * .6) side.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    mapPick(el) { const F = st().fill; F.sel = F.sel === el.dataset.id ? null : el.dataset.id; F.ng = -1; X.render(); },
    mapPut(el) {
      const F = st().fill, i = +el.dataset.i; if (!F.sel) return;
      const p = PLACE[F.sel], s = F.slots[i];
      if (p.row === s.cell.row && p.col === s.cell.col) { s.put = F.sel; F.sel = null; F.ng = -1; }
      else { F.miss++; F.ng = i; }
      X.render();
    },
    mapFillNew() { newFill(); X.render(); },
    mapGo(el) { if (X.closeModal) X.closeModal(); openMap(el.dataset.id); },
  });
}
