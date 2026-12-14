/* =========================================================
 * battle-tc.js — クイズバトル on the teacher's page: set it up (form, range, time, teams, boss, bonuses),
 * open it for the students to join, start, watch (board, feed, the boss's moves), and the results.
 * The teacher's page adds up the class log and sends the live board to the students every 2 s (broadcast).
 * ========================================================= */
import { btOf, btPhase, btCards, btResults, btPublish, btAssign, btPlayers, btAnswers, btBoard, btLastMinute, places, btNewId,
  BT_MODES, BT_SECS, BT_TEAM_COLORS, BT_MAX_TEAMS, BT_BONUS_KEYS, BT_COUNT, BT_TYPES,
  RAID_BOSSES, RAID_LEVELS, RAID_SKILL_KEYS, RAID_SKILLS, RAID_PARTY, raidState, raidCooldown, raidCpuDmg, raidBigDmg } from './battle.js';
import { RAID_SKINS, raidSVG, raidSkin } from './battle-art.js';
import { sfx, sfxOn, sfxSet, sfxUnlock } from './battle-sfx.js';
import { fxDanger, fxHit, fxOff } from './battle-fx.js';

/* from teacher.js: { C, H, T, esc, I, BE, act, keepRow, render, toast, rangeSelect } */
let X = null;
export function installBattleTc(ctx) { X = ctx; Object.assign(ctx.actions, actions); }
const H = (k, v) => X.H(k, v), T = (k, v) => X.T(k, v), esc = s => X.esc(s);
const C = () => X.C;
const tnow = () => Date.now() + (C().skew || 0);
const mmss = ms => { const v = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`; };
const teamChip = t => `<span class="bt-team" style="--tc:${BT_TEAM_COLORS[t]}">${H('bt.team.' + t)}</span>`;
const DRAFT0 = { mode: 'team', sec: 300, teams: 4, split: 'skill', boss: 'cpu', level: 'normal', skin: '', bonus: { streak: true, speed: true, last: true } };
const draft = () => { const c = C(); if (!c.btd) { let o = {}; try { o = JSON.parse(localStorage.getItem('netw.btDraft') || '{}'); } catch (e) { o = {}; } c.btd = Object.assign({}, DRAFT0, o, { range: o.range || (c.cur.task && c.cur.task.range) || 'all' }); } return c.btd; };
const keepDraft = () => { try { localStorage.setItem('netw.btDraft', JSON.stringify(C().btd)); } catch (e) { /* private mode */ } };
export const tcBattle = () => btOf(C().cur);
const rowsOf = b => C().all.filter(a => a.kind === 'battle' && a.seed === b.id);

/* ---------- the panel ---------- */
export function battlePanelHTML() {
  return `<section class="card panel bt-tc" id="bt-panel">${panelInner()}</section>`;
}
function panelInner() {
  const b = tcBattle();
  if (!b) return setupHTML();
  const ph = btPhase(b, tnow());
  const head = `<div class="bt-tc-head"><h2>${X.I.flag} ${H('bt.title')}</h2><span class="muted">${H('bt.mode.' + b.mode)} · ${esc(X.rangeLabel(b.range))} · ${H('bt.minN', { n: Math.round(b.sec / 60) })}</span>
    <span class="bt-tc-tools"><button class="btn btn-ghost btn-sm" data-act="btFull">${X.I.screen}${H('bt.tc.full')}</button><button class="btn btn-ghost btn-sm" data-act="btSound">${H(sfxOn() ? 'bt.tc.soundOn' : 'bt.tc.soundOff')}</button></span></div>`;
  if (ph === 'ready') return head + readyHTML(b);
  if (ph === 'count' || ph === 'run') return head + runHTML(b, ph);
  return head + doneHTML(b);
}
function setupHTML() {
  const d = draft(), c = C(), cards = btCards({ range: d.range });
  const sel = (k, opts, v = d[k]) => `<select data-bt="${k}">${opts.map(([val, l]) => `<option value="${val}" ${String(v) === String(val) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const skins = [['', T(d.boss === 'teacher' ? 'raid.tc.skinAutoT' : 'raid.tc.skinAuto')], ...RAID_SKINS[d.boss === 'teacher' ? 'teacher' : 'cpu'].map(s => [s, T('raid.skin.' + s)])];
  return `<div class="bt-tc-head"><h2>${X.I.flag} ${H('bt.title')}</h2></div><p class="muted small">${H('bt.tc.lead')}</p>
    <div class="form bt-setup">
      <div class="seg bt-modes">${BT_MODES.map(m => `<label class="seg-i"><input type="radio" name="btmode" data-bt="mode" value="${m}" ${d.mode === m ? 'checked' : ''}><span>${H('bt.mode.' + m)}</span></label>`).join('')}</div>
      <label class="fld"><span>${H('range.label')}</span>${X.rangeSelect(d.range, 'data-bt="range"')}</label>
      <div class="tc-row three"><label class="fld"><span>${H('bt.tc.time')}</span>${sel('sec', BT_SECS.map(s => [s, T('bt.minN', { n: s / 60 })]))}</label>
        ${d.mode === 'team' ? `<label class="fld"><span>${H('bt.tc.teams')}</span>${sel('teams', Array.from({ length: BT_MAX_TEAMS - 1 }, (_, i) => [i + 2, String(i + 2)]))}</label>
          <label class="fld"><span>${H('bt.tc.split')}</span>${sel('split', [['skill', T('bt.tc.split.skill')], ['random', T('bt.tc.split.random')]])}</label>` : ''}
        ${d.mode === 'raid' ? `<label class="fld"><span>${H('raid.tc.boss')}</span>${sel('boss', RAID_BOSSES.map(k => [k, T('raid.tc.kind.' + k)]))}</label>
          <label class="fld"><span>${H('raid.tc.level')}</span>${sel('level', RAID_LEVELS.map(k => [k, T('raid.lv.' + k)]))}</label>` : ''}</div>
      ${d.mode === 'raid' ? `<div class="bt-skin-row"><label class="fld"><span>${H('raid.tc.skin')}</span>${sel('skin', skins)}</label>${raidSVG(d.skin || (d.boss === 'teacher' ? 'maou' : 'dragon'), 72)}</div>` : ''}
      <fieldset class="bt-bonus"><legend>${H('bt.bonus')}</legend>${BT_BONUS_KEYS.map(k => `<label class="bt-chk"><input type="checkbox" data-bt="bonus" value="${k}" ${d.bonus[k] ? 'checked' : ''}><span><b>${H('bt.bonus.' + k)}</b> <small class="muted">${H('bt.bonusD.' + k)}</small></span></label>`).join('')}</fieldset>
      <details class="bt-pts"><summary>${H('bt.tc.ptsTable', { n: cards.length })}</summary>${ptsTableHTML()}</details>
      <div class="row-btns left"><button class="btn btn-primary" data-act="btOpen" ${cards.length && c.members.length ? '' : 'disabled'}>${X.I.flag}${H('bt.tc.open')}</button></div>
      ${c.members.length ? '' : `<p class="muted small">${H('bt.tc.noMembers')}</p>`}</div>`;
}
function ptsTableHTML() {
  const d = draft(), cards = btCards({ range: d.range }), tiers = [...new Set(cards.map(c => c.tier))].sort();
  return `<table class="bt-ptbl"><thead><tr><th></th>${tiers.map(t => `<th>${'★'.repeat(t)}<small>${H('ch.' + t)}</small></th>`).join('')}</tr></thead>
    <tbody>${BT_TYPES.map(ty => `<tr><th>${H('bt.type.' + ty)}</th>${tiers.map(t => { const c = cards.find(x => x.type === ty && x.tier === t); return `<td>${c ? c.pts : '–'}</td>`; }).join('')}</tr>`).join('')}</tbody></table>
    <p class="muted small">${H('bt.tc.ptsNote')}</p>`;
}
function joinedOf(b) { const ps = btPlayers(b, rowsOf(b)); return C().members.filter(m => ps.has(m.user_id)); }
function readyHTML(b) {
  const js = joinedOf(b), c = C();
  const teams = b.mode === 'team' ? `<div class="bt-tc-teams">${Array.from({ length: b.teams }, (_, t) => { const ms = js.filter(m => b.assign && b.assign[m.user_id] === t);
    return `<div class="bt-tc-team" style="--tc:${BT_TEAM_COLORS[t]}"><b>${H('bt.team.' + t)}</b> <span class="muted small">${ms.length}</span><ul>${ms.map(m => `<li>${esc(m.nickname)}</li>`).join('')}</ul></div>`; }).join('')}</div>` : '';
  return `<p class="bt-tc-state">${H(b.mode === 'team' ? 'bt.tc.recruit' : 'bt.tc.recruitSolo')}</p>
    <p class="bt-tc-n"><b>${H('bt.tc.joinedN', { n: js.length, m: c.members.length })}</b></p>
    ${b.mode === 'raid' ? `<div class="bt-skin-row">${raidSVG(b, 72)}<span>${H('raid.vs', { b: T('raid.skin.' + raidSkin(b)) })}</span></div>` : ''}
    ${teams}${b.mode !== 'team' && js.length ? `<p class="muted small">${js.map(m => esc(m.nickname)).join('・')}</p>` : ''}
    <div class="row-btns left"><button class="btn btn-primary btn-lg" data-act="btStart" ${js.length ? '' : 'disabled'}>${X.I.play}${H('bt.tc.start')}</button>
      ${b.mode === 'team' ? `<button class="btn btn-ghost" data-act="btShuffle">${X.I.shuffle}${H('bt.tc.shuffle')}</button>` : ''}
      <button class="linkbtn danger" data-act="btCancel">${H('bt.tc.cancel')}</button></div>`;
}
function runHTML(b, ph) {
  const now = tnow();
  if (ph === 'count') return `<div class="countdown">${Math.max(0, Math.ceil((b.start - now) / 1000))}</div><p class="bt-tc-state">${H('bt.soon')}</p>`;
  return `<div class="bt-tc-run"><span class="bt-timer big ${b.end - now < 30000 ? 'hot' : ''}">${X.I.repeat}${mmss(b.end - now)}</span>
      <span class="muted">${H('bt.tc.joinedN', { n: joinedOf(b).length, m: C().members.length })}</span>${btLastMinute(b, now) ? `<span class="bt-lastchip">${H('bt.lastChip')}</span>` : ''}
      <span class="row-btns left"><button class="btn btn-ghost btn-sm" data-act="btMore">${H('bt.tc.more')}</button><button class="btn btn-danger btn-sm" data-act="btStop">${H('bt.tc.stop')}</button></span></div>
    ${boardHTML(b, false)}
    ${b.mode === 'raid' && b.boss === 'teacher' ? movesHTML(b) : ''}
    ${feedHTML(b)}`;
}
/** the board: teams, the people, or the boss (big = the projector) */
function boardHTML(b, big) {
  const rows = rowsOf(b), now = tnow(), res = btResults(b, rows, C().members), hide = btLastMinute(b, now) && big;
  if (b.mode === 'raid') {
    const st = raidState(b, rows, C().members, now), hp = st.hp / st.max * 100, pt = st.party / RAID_PARTY * 100;
    return `<div class="bt-board raid-live ${st.big ? 'big' : ''} ${st.guard ? 'guard' : ''} ${st.out ? (st.out.win ? 'won' : 'lost') : ''}">${raidSVG(b, big ? 220 : 96)}
      <div class="raid-bars"><div class="raid-bar boss"><span>${H('raid.skin.' + raidSkin(b))}</span><i style="width:${hp}%"></i><b>${st.hp} / ${st.max}</b></div>
        <div class="raid-bar party"><span>${H('raid.party')} (${st.n})</span><i style="width:${pt}%"></i><b>${st.party} / ${RAID_PARTY}</b></div>
        <div class="muted small">${st.big ? H('raid.charging', { n: Math.ceil(st.big.in / 1000), d: st.big.d }) + ` · ${st.big.got} / ${st.big.need}` : st.guard ? H('raid.guarding', { n: Math.ceil(st.guard / 1000) }) : st.next != null ? H('raid.nextAtk', { n: Math.ceil(st.next / 1000) }) : ''}</div>
        <ol class="bt-top">${st.top.slice(0, big ? 8 : 5).map(p => `<li><b>${esc(p.nick)}</b><span>${p.d}</span></li>`).join('')}</ol></div></div>`;
  }
  if (hide) return `<div class="bt-board hidden"><b>${H('bt.hiddenBig')}</b><span>${H('bt.tc.hidden')}</span></div>`;
  if (b.mode === 'team') {
    const max = Math.max(1, ...res.teams.map(t => t.avg)), pl = places(res.teams, t => t.avg);
    return `<div class="bt-board"><ol class="bt-teams ${big ? 'big' : ''}">${res.teams.map((t, i) => `<li style="--tc:${BT_TEAM_COLORS[t.t]}"><span class="bt-pl">${pl[i]}</span>${H('bt.team.' + t.t)}<span class="bt-tbar"><i style="width:${t.avg / max * 100}%"></i></span><b>${t.avg}</b><small class="muted">${H('bt.members', { n: t.n })}</small></li>`).join('')}</ol>
      ${big ? `<ol class="bt-top big bt-top-cols">${res.people.slice(0, 6).map(p => `<li><span class="bt-dot" style="--tc:${BT_TEAM_COLORS[p.t] || '#888'}"></span><b>${esc(p.nick)}</b><span>${p.pts}</span></li>`).join('')}</ol>` : ''}</div>`;
  }
  const pl = places(res.people, p => p.pts);
  return `<div class="bt-board"><ol class="bt-top ${big ? 'big' : ''}">${res.people.slice(0, big ? 10 : 8).map((p, i) => `<li><span class="bt-pl">${pl[i]}</span><b>${esc(p.nick)}</b><span>${p.pts}</span></li>`).join('')}</ol></div>`;
}
function feedHTML(b) {
  const nick = new Map(C().members.map(m => [m.user_id, m.nickname]));
  const xs = btAnswers(b, rowsOf(b)).filter(x => x.ok).slice(-8).reverse();
  return `<ul class="bt-feed">${xs.map(x => `<li><b>${esc(nick.get(x.user) || '?')}</b> ${H('bt.type.' + x.type)} <span class="bt-fpts">+${x.pts}</span>${x.streak >= 3 ? ` <small>${H('bt.feed.streak', { n: x.streak })}</small>` : ''}</li>`).join('')}</ul>`;
}
function movesHTML(b) {
  const now = tnow();
  const lab = k => T('raid.sk.' + k, { n: k === 'atk' ? RAID_SKILLS.atk.dmg : k === 'big' ? raidBigDmg(b) : k === 'heal' ? Math.round(RAID_SKILLS.heal.part * 100) : RAID_SKILLS.guard.ms / 1000 });
  return `<div class="bt-moves"><b>${H('raid.tc.moves')}</b>${RAID_SKILL_KEYS.map(k => { const cd = raidCooldown(b, k, now);
    return `<button class="btn btn-sm ${k === 'big' ? 'btn-danger' : 'btn-ghost'}" data-act="btMove" data-k="${k}" ${cd > 0 ? 'disabled' : ''}>${esc(lab(k))}${cd > 0 ? ` <small>${Math.ceil(cd / 1000)}s</small>` : ''}</button>`; }).join('')}</div>`;
}
function doneHTML(b) {
  const res = btResults(b, rowsOf(b), C().members), r = b.result;
  let body;
  if (b.mode === 'raid') {
    const st = raidState(b, rowsOf(b), C().members, b.end || tnow()), name = T('raid.skin.' + raidSkin(b)), win = r && r.raid ? r.raid.win : st.out && st.out.win;
    body = `<div class="raid-end ${win ? 'won' : 'lost'}">${raidSVG(b, 96)}<div><h3>${H(win ? 'raid.end.win' : 'raid.end.lose', { b: name })}</h3><p class="muted">${H('raid.end.stats', { d: st.dmg, m: st.max, p: st.party, n: res.people.length })}</p></div></div>`;
  } else if (b.mode === 'team') {
    const pl = places(res.teams, t => t.avg);
    body = `<ol class="bt-res-teams">${res.teams.map((t, i) => `<li style="--tc:${BT_TEAM_COLORS[t.t]}" class="${pl[i] === 1 && t.avg > 0 ? 'win' : ''}"><span class="bt-pl">${pl[i] === 1 && t.avg > 0 ? '🏆' : pl[i]}</span>${H('bt.team.' + t.t)}<b>${H('bt.avg', { n: t.avg })}</b><span class="muted small">${H('bt.members', { n: t.n })} · ${H('bt.tc.sum', { n: t.sum })}${t.mvp ? ' · ' + H('bt.mvp') + ' ' + esc(t.mvp) : ''}</span></li>`).join('')}</ol>`;
  } else body = '';
  const pl = places(res.people, p => p.pts);
  return `<h3 class="bt-end">${H('bt.result')}</h3>${body}
    <div class="tbl-scroll"><table class="bt-ptable"><thead><tr><th>#</th><th>${H('tc.students')}</th>${b.mode === 'team' ? `<th>${H('bt.tc.teamCol')}</th>` : ''}<th>${H('bt.score')}</th><th>${H('bt.tc.okTried')}</th></tr></thead>
      <tbody>${res.people.map((p, i) => `<tr><td>${pl[i]}</td><td>${esc(p.nick)}</td>${b.mode === 'team' ? `<td>${p.t >= 0 ? teamChip(p.t) : ''}</td>` : ''}<td class="num">${p.pts}</td><td class="num">${p.ok} / ${p.tried}</td></tr>`).join('') || `<tr><td colspan="5" class="muted">${H('bt.tc.nobody')}</td></tr>`}</tbody></table></div>
    <p class="muted small">${H(r ? 'bt.tc.shown' : 'bt.tc.saving')}</p>
    <div class="row-btns left"><button class="btn btn-primary" data-act="btAgain">${X.I.reset}${H('bt.tc.again')}</button><button class="btn btn-ghost" data-act="btClear">${H('bt.tc.clear')}</button></div>`;
}

/* ---------- the projector ---------- */
function fullHTML() {
  const b = tcBattle(); if (!b) return '';
  const ph = btPhase(b, tnow()), now = tnow();
  const top = `<div class="bt-full-top"><b>${H('bt.title')}</b><span>${H('bt.mode.' + b.mode)}</span>${ph === 'run' ? `<span class="bt-timer big ${b.end - now < 30000 ? 'hot' : ''}">${mmss(b.end - now)}</span>` : ''}<button class="btn btn-ghost btn-sm" data-act="btFull">${X.I.x}${H('btn.close')}</button></div>`;
  if (ph === 'ready') return top + `<div class="bt-full-mid"><p class="bt-full-big">${H('bt.tc.joinedN', { n: joinedOf(b).length, m: C().members.length })}</p>${b.mode === 'raid' ? raidSVG(b, 240) : ''}<p>${H('bt.joinLead')}</p></div>`;
  if (ph === 'count') return top + `<div class="bt-full-mid"><div class="countdown huge">${Math.max(0, Math.ceil((b.start - now) / 1000))}</div></div>`;
  if (ph === 'done') return top + `<div class="bt-full-mid">${doneHTML(b).replace(/<div class="row-btns[\s\S]*$/, '')}</div>`;
  return top + `<div class="bt-full-mid">${boardHTML(b, true)}</div>`;
}
function drawFull() {
  let el = document.getElementById('bt-full');
  if (!C().btFull || !tcBattle()) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'bt-full'; el.className = 'bt-full'; document.body.appendChild(el); }
  el.innerHTML = fullHTML();
}
export function drawBattle() {
  const el = document.getElementById('bt-panel'); if (el) { const d = document.activeElement; if (!(d && el.contains(d) && /SELECT|INPUT/.test(d.tagName))) el.innerHTML = panelInner(); }
  drawFull();
}

/* ---------- writing the battle ---------- */
async function put(b) { X.keepRow(await X.BE.updateClass(C().cur.id, { battle: b })); }
async function syncClock() { try { const d = await X.BE.serverNow(); if (d) C().skew = d.getTime() - Date.now(); } catch (e) { /* the device's clock then */ } }
/* the share of right answers of each student in the class log (for even teams) */
function skillMap() {
  const by = new Map(); C().all.forEach(a => { if (a.kind === 'battle') return; const s = by.get(a.user_id) || { n: 0, ok: 0 }; s.n++; if (a.ok) s.ok++; by.set(a.user_id, s); });
  return new Map([...by].map(([u, s]) => [u, s.n >= 5 ? s.ok / s.n : 0.6]));
}
function assignOf(b, old, seed) {
  const js = joinedOf(b), a = btAssign(js.map(m => m.user_id), b.teams, seed || b.id, old || b.assign || {}, b.split === 'skill' ? skillMap() : null);
  return { assign: a, assignN: Object.fromEntries(js.map(m => [m.nickname, a[m.user_id]])) };
}
let assignBusy = false;
/* while students join: put each one in a team (old ones stay) */
async function reassign() {
  const b = tcBattle(); if (!b || b.mode !== 'team' || btPhase(b, tnow()) !== 'ready' || assignBusy) return;
  const nu = assignOf(b); if (JSON.stringify(nu.assign) === JSON.stringify(b.assign || {})) return;
  assignBusy = true; try { await put(Object.assign({}, b, nu)); } catch (e) { /* next time */ } finally { assignBusy = false; }
  drawBattle();
}
let finishing = false;
async function finish(b, endAt) {
  if (finishing) return; finishing = true;
  try {
    const end = endAt || b.end, done = Object.assign({}, b, { end, state: 'done' }), rows = rowsOf(b);
    const raid = b.mode === 'raid' ? raidState(done, rows, C().members, end) : null;
    done.result = btPublish(done, btResults(done, rows, C().members), raid);
    await put(done); sendBoard(done, true);
    sfx(b.mode === 'raid' ? (raid && raid.out && raid.out.win ? 'win' : 'lose') : 'end');
  } catch (e) { X.toast(T('bt.tc.saveErr')); } finally { finishing = false; }
  X.render();
}
let lastSend = 0;
function sendBoard(b, force) {
  const now = tnow(); if (!force && now - lastSend < 1800) return; lastSend = now;
  X.BE.battleBroadcast(C().cur.id, btBoard(b, rowsOf(b), C().members, now));
}

const actions = {
  btOpen() {
    const d = draft(); sfxUnlock();
    X.act(async () => {
      await syncClock();
      const id = btNewId(), skin = d.mode === 'raid' ? (d.skin || RAID_SKINS[d.boss === 'teacher' ? 'teacher' : 'cpu'][Math.floor(Math.random() * RAID_SKINS[d.boss === 'teacher' ? 'teacher' : 'cpu'].length)]) : null;
      const b = { id, mode: d.mode, range: d.range, sec: +d.sec, state: 'ready', bonus: Object.assign({}, d.bonus), at: tnow(),
        ...(d.mode === 'team' ? { teams: +d.teams, split: d.split, assign: {}, assignN: {} } : {}),
        ...(d.mode === 'raid' ? { boss: d.boss, level: d.level, skin, acts: [] } : {}) };
      await put(b);
    });
  },
  btStart() {
    const b = tcBattle(); if (!b) return; sfxUnlock();
    X.act(async () => {
      await syncClock();
      const start = tnow() + BT_COUNT, nu = Object.assign({}, b, { state: 'run', start, end: start + b.sec * 1000, lastFrom: start + b.sec * 1000 - 60000, n: C().members.length }, b.mode === 'team' ? assignOf(b) : {});
      await put(nu); sendBoard(nu, true);
    });
  },
  btShuffle() { const b = tcBattle(); if (!b) return; X.act(async () => { await put(Object.assign({}, b, assignOf(b, {}, btNewId()))); }); },
  btCancel() { if (!confirm(T('bt.tc.cancelConfirm'))) return; X.act(async () => { await put(null); C().btFull = false; drawFull(); fxOff(); }); },
  btMore() { const b = tcBattle(); if (!b || !b.end) return; X.act(async () => { await put(Object.assign({}, b, { end: b.end + 60000, sec: b.sec + 60, lastFrom: (Number.isFinite(b.lastFrom) ? b.lastFrom : b.end - 60000) + 60000 })); }); },
  btStop() { const b = tcBattle(); if (!b || !confirm(T('bt.tc.stopConfirm'))) return; finish(b, Math.min(b.end, tnow())); },
  btClear() { X.act(async () => { await put(null); C().btFull = false; drawFull(); fxOff(); }); },
  btAgain() {
    const b = tcBattle(); if (!b) return;
    const d = draft(); Object.assign(d, { mode: b.mode, range: b.range, sec: b.sec }, b.teams ? { teams: b.teams } : {}, b.boss ? { boss: b.boss, level: b.level } : {}); keepDraft();
    X.act(async () => { await put(null); fxOff(); });
  },
  btMove(el) {
    const b = tcBattle(), k = el.dataset.k; if (!b || !RAID_SKILLS[k] || raidCooldown(b, k, tnow()) > 0) return;
    sfxUnlock(); sfx(k === 'atk' ? 'skAtk' : k === 'big' ? 'charge' : k);
    X.act(async () => { const cur = tcBattle(); await put(Object.assign({}, cur, { acts: [...(cur.acts || []), { k, at: tnow() }] })); sendBoard(tcBattle(), true); });
  },
  btFull() { C().btFull = !C().btFull; sfxUnlock(); drawFull(); },
  btSound() { sfxSet(!sfxOn()); if (sfxOn()) sfxUnlock(); drawBattle(); }
};
/** the setup form's changes */
export function battleChange(el) {
  if (!el.matches('[data-bt]')) return false;
  const d = draft(), k = el.dataset.bt;
  if (k === 'bonus') d.bonus[el.value] = el.checked;
  else d[k] = el.type === 'radio' ? el.value : el.value;
  if (k === 'boss') d.skin = '';
  keepDraft(); const p = document.getElementById('bt-panel'); if (p) p.innerHTML = panelInner();
  return true;
}

/* ---------- the clock: redraw, send the board, sounds and effects, the end ---------- */
let lastPh = null, lastLog = '', lastBig = false, lastSec = null, lastJoin = -1;
setInterval(() => {
  if (!X || !C().cur) return;
  const b = tcBattle(); if (!b) { if (lastPh) { lastPh = null; fxOff(); } return; }
  const now = tnow(), ph = btPhase(b, now);
  if (ph !== lastPh) { if (ph === 'run' && lastPh === 'count') sfx('go'); lastPh = ph; }
  if (ph === 'ready') { const n = joinedOf(b).length; if (n !== lastJoin) { lastJoin = n; reassign(); } }
  if (ph === 'count') { const s = Math.ceil((b.start - now) / 1000); if (s !== lastSec && s <= 3 && s > 0) sfx('tick'); lastSec = s; sendBoard(b); }
  if (ph === 'run') {
    sendBoard(b);
    const s = Math.ceil((b.end - now) / 1000); if (s !== lastSec) { if (s <= 10 && s > 0) sfx(s <= 3 ? 'tock2' : 'tock'); if (b.bonus && b.bonus.last && s === 60) { sfx('last'); if (C().btFull) fxHit('surge', T('bt.fx.last')); } lastSec = s; }
    if (b.mode === 'raid') {
      const st = raidState(b, rowsOf(b), C().members, now), key = st.log.map(e => e.k + e.at).join();
      if (key !== lastLog) { const e = st.log[st.log.length - 1]; lastLog = key; if (e && now - e.at < 4000) { if (e.k === 'atk') { sfx('atk'); C().btFull && fxHit('atk', T('raid.fx.hit', { n: e.d })); } else if (e.k === 'big') { sfx('boom'); C().btFull && fxHit('big', T('raid.fx.bigHit', { n: e.d })); } else if (e.k === 'broke') { sfx('broke'); C().btFull && fxHit('broke', T('raid.fx.broke', { n: e.d })); } else if (e.k === 'hit') sfx('ding'); } }
      if (!!st.big !== lastBig) { lastBig = !!st.big; if (lastBig) sfx('siren'); }
      if (C().btFull) fxDanger(st.big ? `<b class="fx-t">${H('raid.fx.bigComing', { b: T('raid.skin.' + raidSkin(b)) })}</b><span class="fx-sec">${Math.ceil(st.big.in / 1000)}</span><div class="fx-gauge ${st.big.got >= st.big.need ? 'full' : ''}"><i style="width:${Math.min(100, st.big.got / st.big.need * 100)}%"></i></div><small>${H('raid.fx.gauge', { g: st.big.got, n: st.big.need })}</small>` : null);
      if (st.out) { finish(b, st.out.at); return; }
    }
  }
  if (ph === 'done' && b.state !== 'done' && !finishing) { finish(b); return; }
  drawBattle();
}, 1000);
