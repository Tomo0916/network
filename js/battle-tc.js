/* =========================================================
 * battle-tc.js — クイズバトル on the teacher's page (the same flow as SQL Practice's バトル tab):
 *   1. 準備: team / everyone for themselves / ボス戦, teams and how to split them, the time, the range, the bonuses,
 *      the board kept secret in the last minute, 先生も解く, the boss (kind, look, tricks, strength), the projector's 2nd language
 *   2. 募集: a QR to join, who joined, the teams (made as students join; again on request)
 *   3. バトル中: the time, the board (teams / people / the boss), what was just solved, the teacher's moves as the boss,
 *      the teacher's own questions (先生も解く), 参加者の様子 (who is stuck) — the board goes to the students every 2 s
 *   4. 結果: teams with MVPs, everyone's points by kind, みんながつまずいた問題; shown to the students
 * ========================================================= */
import { btOf, btPhase, btCards, btQuestion, btResults, btPublish, btAssign, btPlayers, btAnswers, btBoard, btLastMinute, btHidden, places, btNewId, btFeed,
  btStumbles, btQuestionOf, btSkills, btDpm, btHistOf, btTpOf, btTp, btTeacherPts, BT_TEACHER,
  BT_MODES, BT_SECS, BT_TEAM_COLORS, BT_MAX_TEAMS, BT_BONUS_KEYS, BT_COUNT, BT_TYPES, BT_WRONG_WAIT,
  RAID_BOSSES, RAID_LEVELS, RAID_SKILLS, RAID_PARTY, RAID_GIM, RAID_COST, RAID_TARGET, RAID_TYPED_SKILLS, raidSkillKeys, raidState, raidCooldown, raidCpuDmg, raidBigDmg, raidEnergy, raidAbil, raidLevel } from './battle.js';
import { RAID_SKINS, raidSVG, raidSkin } from './battle-art.js';
import { sfx, sfxOn, sfxSet, sfxUnlock } from './battle-sfx.js';
import { fxDanger, fxHit, fxOff } from './battle-fx.js';

/* from teacher.js: { C, H, T, HL (key, lang, vars), esc, I, BE, act, keepRow, render, toast, actions, rangeLabel, rangeSelect,
 *   drawQR, joinURL, qPrompt, qOptText, LANGS, loadLang, hasLang, lang } */
let X = null;
export function installBattleTc(ctx) { X = ctx; Object.assign(ctx.actions, actions); }
const T = (k, v) => X.T(k, v), esc = s => X.esc(s);
/* 投影の2つめの言語: the projector screen also in a second language (this device's choice), smaller, under each label */
const SEC_KEY = 'netw.btSecond';
const secPick = () => { try { return localStorage.getItem(SEC_KEY) || ''; } catch (e) { return ''; } };
const sec = () => { const v = secPick(); return v && v !== X.lang() && X.hasLang(v) ? v : null; };
let BI = false;
const H = (k, v) => BI && sec() ? `<span class="tx">${X.H(k, v)}</span><span class="tx bi2" lang="${esc(sec())}">${X.HL(k, sec(), v)}</span>` : X.H(k, v);
const proj = fn => { const w = BI; BI = true; try { return fn(); } finally { BI = w; } };
const C = () => X.C;
const tnow = () => Date.now() + (C().skew || 0);
const mmss = ms => { const v = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`; };
const teamChip = t => `<span class="bt-team" style="--tc:${BT_TEAM_COLORS[t]}">${H('bt.team.' + t)}</span>`;
const typeName = v => T('bt.type.' + v);
const who = n => (n === BT_TEACHER ? T('bt.teacher') : n);
const DRAFT0 = { mode: 'team', sec: 300, teams: 4, split: 'skill', boss: 'cpu', level: 'normal', skin: '', gim: false, balance: 'auto', tplay: false, hideLast: false, bonus: { streak: true, speed: true, last: true } };
const draft = () => { const c = C(); if (!c.btd) { let o = {}; try { o = JSON.parse(localStorage.getItem('netw.btDraft') || '{}'); } catch (e) { o = {}; } c.btd = Object.assign({}, DRAFT0, o, { bonus: Object.assign({}, DRAFT0.bonus, o.bonus), range: o.range || (c.cur.task && c.cur.task.range) || 'all' }); } return c.btd; };
const keepDraft = () => { try { localStorage.setItem('netw.btDraft', JSON.stringify(C().btd)); } catch (e) { /* private mode */ } };
export const tcBattle = () => btOf(C().cur);
const rowsOf = b => C().all.filter(a => a.kind === 'battle' && a.seed === b.id);
const hist = () => (Array.isArray(C().cur.battle_log) ? C().cur.battle_log : []);
const nickOf = u => (C().members.find(m => m.user_id === u) || {}).nickname;

/* ---------- the panel ---------- */
export function battlePanelHTML() { return `<section class="card panel bt-tc" id="bt-panel">${panelInner()}</section>`; }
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
const seg = (k, vals, cur, name) => `<div class="seg bt-seg">${vals.map(v => `<button type="button" class="seg-b ${String(v) === String(cur) ? 'on' : ''}" data-act="btSet" data-k="${k}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${name(v)}</button>`).join('')}</div>`;
function setupHTML() {
  const d = draft(), c = C(), cards = btCards({ range: d.range }), kind = d.boss === 'teacher' ? 'teacher' : 'cpu';
  const skins = [['', T(d.boss === 'teacher' ? 'raid.tc.skinAutoT' : 'raid.tc.skinAuto')], ...RAID_SKINS[kind].map(s => [s, T('raid.skin.' + s)])];
  const fld = (label, body) => `<div class="fld bt-fld"><span>${label}</span>${body}</div>`;
  return `<div class="bt-tc-head"><h2>${X.I.flag} ${H('bt.title')}</h2></div><p class="muted small">${H('bt.tc.lead')}</p>
    <div class="form bt-setup">
      ${fld(H('bt.tc.mode'), seg('mode', BT_MODES, d.mode, v => H('bt.mode.' + v)))}
      ${d.mode === 'team' ? fld(H('bt.tc.teams'), seg('teams', [2, 3, 4, 5, 6], d.teams, v => String(v))) + fld(H('bt.tc.split'), seg('split', ['skill', 'random'], d.split, v => H('bt.tc.split.' + v))) : ''}
      ${d.mode === 'raid' ? fld(H('raid.tc.boss'), seg('boss', RAID_BOSSES, d.boss, v => H('raid.tc.kind.' + v)))
        + `<div class="bt-skin-row">${fld(H('raid.tc.skin'), `<select data-bt="skin">${skins.map(([v, l]) => `<option value="${v}" ${d.skin === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`)}${raidSVG(d.skin || (kind === 'teacher' ? 'maou' : 'dragon'), 72)}</div>`
        + fld(H('raid.tc.gim'), seg('gim', ['on', 'off'], d.gim ? 'on' : 'off', v => H('raid.tc.gim.' + v)))
        + fld(H('raid.tc.balance'), seg('balance', ['auto', 'fixed'], d.balance, v => H('raid.tc.bal.' + v)))
        + fld(H('raid.tc.level'), seg('level', RAID_LEVELS, d.level, v => H('raid.lv.' + v) + (d.balance === 'auto' ? ` <small>${Math.round(RAID_TARGET[v] * 100)}%</small>` : ''))) : ''}
      ${fld(H('range.label'), X.rangeSelect(d.range, 'data-bt="range"'))}
      ${fld(H('bt.tc.time'), seg('sec', BT_SECS, d.sec, v => H('bt.minN', { n: v / 60 })))}
      ${fld(H('bt.bonus'), `<div class="seg bt-seg">${BT_BONUS_KEYS.map(k => `<button type="button" class="seg-b ${d.bonus[k] ? 'on' : ''}" data-act="btSet" data-k="bonus" data-v="${k}" aria-pressed="${!!d.bonus[k]}">${H('bt.bonus.' + k)}</button>`).join('')}</div>`)}
      ${fld(H('bt.tc.tplay'), seg('tplay', ['off', 'on'], d.tplay ? 'on' : 'off', v => H(v === 'on' ? 'bt.tc.tplayOn' : 'bt.tc.tplayOff')))}
      ${d.mode === 'raid' ? '' : fld(H('bt.tc.live'), seg('hideLast', ['show', 'last'], d.hideLast ? 'last' : 'show', v => H(v === 'show' ? 'bt.tc.liveShow' : 'bt.tc.liveLast')))}
      ${fld(H('bt.tc.second'), `<select data-bt="second"><option value="">${esc(T('bt.tc.secondNone'))}</option>${X.LANGS.filter(x => x.code !== X.lang()).map(x => `<option value="${x.code}" ${secPick() === x.code ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>`)}
      ${d.mode === 'raid' ? raidRulesHTML(Object.assign({ id: 'preview' }, d, { auto: d.balance === 'auto' ? {} : null })) : ''}
      ${d.tplay ? `<p class="muted small">🧑‍🏫 ${H(d.mode === 'raid' && d.boss === 'teacher' ? 'bt.tc.tplayBoss' : d.mode === 'raid' ? 'bt.tc.tplayParty' : 'bt.tc.tplayRival')}</p>` : ''}
      <ul class="bt-rules small">${BT_BONUS_KEYS.filter(k => d.bonus[k]).map(k => `<li><b>${H('bt.bonus.' + k)}</b> ${H('bt.bonusD.' + k)}</li>`).join('')}<li>${H('bt.r.wrong', { n: BT_WRONG_WAIT / 1000 })}</li></ul>
      <details class="bt-pts"><summary>${H('bt.tc.ptsTable', { n: cards.length })}</summary>${ptsTableHTML()}</details>
      <p class="muted small">${H(d.mode === 'raid' ? 'raid.ptsNote' : 'bt.avgNote')}</p>
      <div class="row-btns left"><button class="btn btn-primary btn-lg" data-act="btOpen" ${cards.length && c.members.length ? '' : 'disabled'}>${X.I.users}${H(d.mode === 'team' ? 'bt.tc.make' : 'bt.tc.open')}</button></div>
      ${c.members.length ? '' : `<p class="muted small">${H('bt.tc.noMembers')}</p>`}</div>`;
}
/** the rules of a ボス戦 (setup and waiting) */
function raidRulesHTML(b) {
  const name = T('raid.skin.' + raidSkin(b)), auto = !!b.auto;
  return `<div class="raid-rules">${raidSVG(b, 88)}<div><p><b>${H('raid.vs', { b: name })}</b></p><ul class="bt-rules small">
      <li>${H('raid.r.hit')}</li><li>${H(auto ? 'raid.r.auto' : 'raid.r.hp', { p: Math.round((RAID_TARGET[raidLevel(b)] || 0.95) * 100) })}</li><li>${H('raid.r.miss')}</li>
      <li>${b.boss === 'teacher' ? H('raid.r.teacher', { d: RAID_SKILLS.atk.dmg }) : H('raid.r.cpu', { d: raidCpuDmg(b) })}</li><li>${H('raid.r.big')}</li>
      ${b.gim ? `<li>${H('raid.r.gim')}</li>${b.boss === 'teacher' ? `<li>${H('raid.r.gimT')}</li>` : ''}` : ''}<li>${H('raid.r.end')}</li></ul></div></div>`;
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
    <div class="bt-ready-row"><div>
      <p class="bt-tc-n"><b>${H('bt.tc.joinedN', { n: js.length, m: c.members.length })}</b></p>
      ${b.mode === 'raid' ? raidRulesHTML(b) : ''}
      ${b.tplay ? `<p class="muted small">🧑‍🏫 ${H(b.mode === 'raid' && b.boss === 'teacher' ? 'bt.tc.tplayBoss' : b.mode === 'raid' ? 'bt.tc.tplayParty' : 'bt.tc.tplayRival')}</p>` : ''}
      ${teams}${b.mode === 'team' && b.split === 'skill' ? `<p class="muted small">${H('bt.tc.splitNote')}</p>` : ''}
      ${b.mode !== 'team' && js.length ? `<p class="muted small">${js.map(m => esc(m.nickname)).join('・')}</p>` : ''}</div>
      <div class="bt-qr"><div id="bt-qr" class="qr small-qr"></div><b>${H('bt.tc.qrTitle')}</b><span class="muted small">${H('bt.tc.qrSub')}</span></div></div>
    <div class="row-btns left"><button class="btn btn-primary btn-lg" data-act="btStart" ${js.length || b.tplay ? '' : 'disabled'}>${X.I.play}${H('bt.tc.start')}</button>
      ${b.mode === 'team' ? `<button class="btn btn-ghost" data-act="btShuffle">${X.I.shuffle}${H(b.split === 'skill' ? 'bt.tc.shuffleSkill' : 'bt.tc.shuffle')}</button>` : ''}
      <button class="linkbtn danger" data-act="btCancel">${H('bt.tc.cancel')}</button></div>`;
}
const battleURL = () => { const u = new URL(X.joinURL(C().cur)); u.hash = '#/battle'; return u.href; };
function runHTML(b, ph) {
  const now = tnow();
  if (ph === 'count') return `<div class="countdown">${Math.max(0, Math.ceil((b.start - now) / 1000))}</div><p class="bt-tc-state">${H('bt.soon')}</p>`;
  return `<div class="bt-tc-run"><span class="bt-timer big ${b.end - now < 30000 ? 'hot' : ''}">${X.I.repeat}${mmss(b.end - now)}</span>
      <span class="muted">${H('bt.tc.joinedN', { n: joinedOf(b).length, m: C().members.length })}</span>${btLastMinute(b, now) ? `<span class="bt-lastchip">${H('bt.lastChip')}</span>` : ''}
      <span class="row-btns left"><button class="btn btn-ghost btn-sm" data-act="btMore">${H('bt.tc.more')}</button><button class="btn btn-danger btn-sm" data-act="btStop">${H('bt.tc.stop')}</button></span></div>
    ${boardHTML(b, false)}
    ${b.mode === 'raid' && b.boss === 'teacher' ? movesHTML(b) : ''}
    ${feedHTML(b, false)}
    ${b.tplay ? `<div id="tq-box">${tqHTML(b)}</div>` : ''}
    ${watchHTML(b)}`;
}
/** the board: teams, the people, or the boss (big = the projector) */
function boardHTML(b, big) {
  const rows = rowsOf(b), now = tnow(), res = btResults(b, rows, C().members), hide = btHidden(b, now);
  if (b.mode === 'raid') return raidBoardHTML(b, raidState(b, rows, C().members, now), big);
  if (hide && big) return `<div class="bt-board hidden"><b>${H('bt.hiddenBig')}</b><span>${H('bt.tc.hidden')}</span></div>`;
  const tRow = top => res.teacher ? `<li class="bt-trow" style="--tc:#8e4ec6"><span class="bt-pl">🧑‍🏫</span>${H('bt.teacher')}<span class="bt-tbar"><i style="width:${res.teacher.pts / Math.max(1, top) * 100}%"></i></span><b>${res.teacher.pts}</b><small></small></li>` : '';
  const secret = hide ? `<p class="muted small">🔒 ${H('bt.tc.hidden')}</p>` : '';
  if (b.mode === 'team') {
    const max = Math.max(1, ...res.teams.map(t => t.avg), res.teacher ? res.teacher.pts : 0), pl = places(res.teams, t => t.avg);
    return `<div class="bt-board">${secret}<ol class="bt-teams ${big ? 'big' : ''}">${res.teams.map((t, i) => `<li style="--tc:${BT_TEAM_COLORS[t.t]}"><span class="bt-pl">${pl[i]}</span>${H('bt.team.' + t.t)}<span class="bt-tbar"><i style="width:${t.avg / max * 100}%"></i></span><b>${t.avg}</b><small class="muted">${H('bt.members', { n: t.n })}</small></li>`).join('')}${tRow(max)}</ol>
      ${big ? `<ol class="bt-top big bt-top-cols">${res.people.slice(0, 6).map(p => `<li><span class="bt-dot" style="--tc:${BT_TEAM_COLORS[p.t] || '#888'}"></span><b>${esc(p.nick)}</b><span>${p.pts}</span></li>`).join('')}</ol>` : ''}</div>`;
  }
  const pl = places(res.people, p => p.pts), max = Math.max(1, ...res.people.map(p => p.pts), res.teacher ? res.teacher.pts : 0);
  return `<div class="bt-board">${secret}<ol class="bt-teams ${big ? 'big' : ''}">${res.people.slice(0, big ? 10 : 8).map((p, i) => `<li style="--tc:var(--accent)"><span class="bt-pl">${pl[i]}</span>${esc(p.nick)}<span class="bt-tbar"><i style="width:${p.pts / max * 100}%"></i></span><b>${p.pts}</b><small></small></li>`).join('')}${tRow(max)}</ol></div>`;
}
function raidBoardHTML(b, st, big) {
  const hp = st.hp / st.max * 100, pt = st.party / RAID_PARTY * 100;
  const tricks = [];
  if (st.weak && st.weak.t) tricks.push(`<span class="raid-trick weak">${H('raid.weak', { t: typeName(st.weak.t), n: Math.ceil(st.weak.left / 1000) })}</span>`);
  if (st.seal) tricks.push(`<span class="raid-trick seal">${H('raid.sealOn', { t: typeName(st.seal.t), n: Math.ceil(st.seal.left / 1000) })}</span>`);
  if (st.hero) tricks.push(`<span class="raid-trick hero">${H('raid.heroOn', { who: who(st.hero.nick), n: Math.ceil(st.hero.left / 1000) })}</span>`);
  if (st.rage && !st.out) tricks.push(`<span class="raid-trick rage">${H('raid.rageTag')}</span>`);
  if (st.minion) tricks.push(`<span class="raid-trick minion">${raidSVG(st.minion.id, 22)}${H('raid.minion', { m: T('raid.skin.' + st.minion.id) })} ${st.minion.hp}/${st.minion.max} <small>${H('raid.minionNote')}</small></span>`);
  const e = st.log.filter(x => x.k !== 'hit').pop();
  return `<div class="bt-board raid-live ${st.big ? 'big' : ''} ${st.guard ? 'guard' : ''} ${st.rage && !st.out ? 'rage' : ''} ${st.out ? (st.out.win ? 'won' : 'lost') : ''}">${raidSVG(b, big ? 220 : 96)}
    <div class="raid-bars"><div class="raid-bar boss"><span>${H('raid.skin.' + raidSkin(b))}</span><i style="width:${hp}%"></i><b>${st.hp} / ${st.max}</b></div>
      <div class="raid-bar party"><span>${H('raid.party')} (${st.n})</span><i style="width:${pt}%"></i><b>${st.party} / ${RAID_PARTY}</b></div>
      <div class="muted small">${st.big ? H('raid.charging', { n: Math.ceil(st.big.in / 1000), d: st.big.d }) + ` · ${st.big.got} / ${st.big.need}` : st.guard ? H('raid.guarding', { n: Math.ceil(st.guard / 1000) }) : st.next != null ? H('raid.nextAtk', { n: Math.ceil(st.next / 1000) }) : ''}</div>
      ${tricks.length ? `<div class="raid-tricks">${tricks.join('')}</div>` : ''}
      <div class="raid-last small">${e ? logLine(e) : '&nbsp;'}</div>
      <ol class="bt-top ${big ? 'big' : ''}">${st.top.slice(0, big ? 8 : 5).map(p => `<li><b>${esc(who(p.nick))}</b><span>${p.d}</span></li>`).join('')}</ol></div></div>`;
}
function logLine(e) {
  if (e.k === 'summon' || e.k === 'mdown') return H('raid.log.' + e.k, { m: T('raid.skin.' + e.nick) });
  if (e.k === 'weak' || e.k === 'seal') return H('raid.log.' + e.k, { t: typeName(e.nick) });
  if (e.k === 'heroOn') return H('raid.log.heroOn', { who: who(e.nick) });
  if (e.k === 'hero') return H('raid.log.hero', { who: who(e.nick), n: e.d });
  if (e.k === 'rage') return H('raid.log.rage');
  return H('raid.log.' + e.k, { n: e.d });
}
function feedHTML(b, big) {
  if (btHidden(b, tnow()) && big) return '';
  const xs = btFeed(b, rowsOf(b), nickOf, big ? 5 : 8);
  return `<ul class="bt-feed ${big ? 'big' : ''}">${xs.map(x => `<li>${x.t >= 0 ? `<span class="bt-dot" style="--tc:${BT_TEAM_COLORS[x.t]}"></span>` : ''}<b>${esc(who(x.nick))}</b> ${H(b.mode === 'raid' ? 'bt.feed.raid' : 'bt.feed.hit', { k: typeName(x.type), n: x.pts })}${x.streak ? ` <small class="bt-streak">${H('bt.feed.streak', { n: x.streak })}</small>` : ''}</li>`).join('')}</ul>`;
}
/* ---------- the teacher boss's moves ---------- */
function movesHTML(b) {
  const now = tnow(), st = raidState(b, rowsOf(b), C().members, now), en = raidEnergy(b, now), d = C().btMove || (C().btMove = { type: BT_TYPES[0], hero: '' });
  const lab = k => T('raid.sk.' + k, { n: k === 'atk' ? RAID_SKILLS.atk.dmg : k === 'big' ? raidBigDmg(b) : k === 'heal' ? Math.round(RAID_SKILLS.heal.part * 100) : k === 'guard' ? RAID_SKILLS.guard.ms / 1000 : k === 'seal' ? RAID_GIM.sealMs / 1000 : k === 'hero' ? RAID_GIM.heroMul : '' });
  const heroes = joinedOf(b);
  const btn = k => { const cd = raidCooldown(b, k, now, st.rage), poor = en !== null && en < RAID_COST[k], dis = cd > 0 || poor || (k === 'summon' && st.minion) || (k === 'hero' && !heroes.length);
    return `<button class="btn btn-sm ${k === 'big' ? 'btn-danger' : 'btn-ghost'}" data-act="btMove" data-k="${k}" ${dis ? 'disabled' : ''} title="${esc(k === 'summon' && st.minion ? T('raid.tc.minionThere') : k === 'hero' && !heroes.length ? T('raid.tc.noHero') : '')}">${esc(lab(k))}${en !== null ? ` <small>⚡${RAID_COST[k]}</small>` : ''}${cd > 0 ? ` <small>${Math.ceil(cd / 1000)}s</small>` : ''}</button>`; };
  const keys = raidSkillKeys(b);
  return `<div class="bt-moves"><b>${H('raid.tc.moves')}</b>${en !== null ? `<span class="raid-energy">⚡ ${H('raid.energy', { n: en })}</span>` : ''}
    ${keys.filter(k => !RAID_TYPED_SKILLS.includes(k) && k !== 'hero').map(btn).join('')}
    ${keys.some(k => RAID_TYPED_SKILLS.includes(k)) ? `<span class="bt-move-typed"><select data-bt="moveType">${BT_TYPES.map(t => `<option value="${t}" ${d.type === t ? 'selected' : ''}>${esc(typeName(t))}</option>`).join('')}</select>${keys.filter(k => RAID_TYPED_SKILLS.includes(k)).map(btn).join('')}</span>` : ''}
    ${keys.includes('hero') ? `<span class="bt-move-typed"><select data-bt="moveHero"><option value="">—</option>${heroes.map(m => `<option value="${esc(m.nickname)}" ${d.hero === m.nickname ? 'selected' : ''}>${esc(m.nickname)}</option>`).join('')}</select>${btn('hero')}</span>` : ''}</div>`;
}
/* ---------- 先生も解く: the teacher's own questions (on this page; not on the projector) ---------- */
function tq(b) { const c = C(); if (!c.tq || c.tq.bid !== b.id) c.tq = { bid: b.id, n: btTp(b).reduce((m, x) => Math.max(m, x.n + 1), 0), q: null, t0: 0, pick: null, wait: 0 }; return c.tq; }
function tqHTML(b) {
  const q = tq(b), me = btTeacherPts(b) || { pts: 0, ok: 0 }, en = b.mode === 'raid' && b.boss === 'teacher' ? raidEnergy(b, tnow()) : null;
  const head = `<div class="tq-head"><b>🧑‍🏫 ${H('bt.tc.tplayTitle')}</b><span>${H('bt.score')} <b>${me.pts}</b></span>${en !== null ? `<span>⚡ ${H('raid.energy', { n: en })}</span>` : ''}<small class="muted">${H('bt.tc.tplayPhone')}</small></div>`;
  if (!q.q) {
    const wait = q.wait - Date.now();
    if (wait > 0) return `<section class="tq-card">${head}<p class="muted">${H('bt.waitNote', { n: Math.ceil(wait / 1000) })}</p></section>`;
    return `<section class="tq-card">${head}<div class="tq-types">${btCards(b).map(c => `<button type="button" class="btn btn-ghost btn-sm" data-act="btTqNew" data-k="${c.type}:${c.tier}">${esc(typeName(c.type))} ${'★'.repeat(c.tier)} <b>${c.pts}</b></button>`).join('')}</div></section>`;
  }
  const x = q.q, done = q.pick !== null;
  return `<section class="tq-card">${head}<div class="tq-q">${X.qPrompt(x)}</div>
    <div class="tq-opts">${x.opts.map((v, i) => `<button type="button" class="opt ${done ? (v === x.answer ? 'ok' : v === q.pick ? 'ng' : 'dim') : ''}" data-act="btTqPick" data-v="${esc(v)}" ${done ? 'disabled' : ''}><span class="k">${i + 1}</span><span>${X.qOptText(x, v)}</span></button>`).join('')}</div>
    ${done ? `<div class="row-btns left"><button class="btn btn-primary btn-sm" data-act="btTqBack">${H('bt.next')}</button></div>` : ''}</section>`;
}
/** one answer of the teacher into the battle: read the class again first (another device of the teacher may have written) */
let saving = Promise.resolve();
function tqLog(b, x) {
  const here = tcBattle(); if (here && here.id === b.id) here.tp = [...(here.tp || []), x].slice(-300);
  saving = saving.then(async () => {
    const fresh = await X.BE.getClass(C().cur.id), fb = btOf(fresh);
    if (!fb || fb.id !== b.id || fb.state !== 'run') return;
    await put(Object.assign({}, fb, { tp: [...(fb.tp || []).filter(y => y.n !== x.n), x].slice(-300) }));
  }).catch(() => X.toast(T('bt.tc.saveErr')));
}
/* ---------- 参加者の様子 (this screen only, not the projector): who answers, who is stuck, which kinds go wrong ---------- */
const IDLE_MS = 90000;
function watchHTML(b) {
  const now = tnow(), rows = rowsOf(b), res = btResults(b, rows, C().members), ans = btAnswers(b, rows), last = new Map(), run = new Map();
  rows.forEach(a => { const t = Date.parse(a.created_at) || 0; if (t > (last.get(a.user_id) || 0)) last.set(a.user_id, t); });
  ans.forEach(x => run.set(x.user, x.ok ? x.streak : 0));
  const byType = Object.fromEntries(BT_TYPES.map(k => [k, { n: 0, ok: 0 }])); ans.forEach(x => { byType[x.type].n++; if (x.ok) byType[x.type].ok++; });
  const idleOf = t => now - Math.max(t || 0, b.start || 0) >= IDLE_MS;
  const list = res.people.map(p => ({ p, t: last.get(p.user) || 0 })).map(x => Object.assign(x, { idle: idleOf(x.t) })).sort((x, y) => (y.idle - x.idle) || (y.p.pts - x.p.pts));
  const idleN = list.filter(x => x.idle).length, open = C().btWatch !== false;
  return `<details class="bt-watch" ${open ? 'open' : ''}><summary data-act="btWatch"><b>${H('bt.tc.watch')}</b> <span class="muted">${H('bt.tc.joined', { n: list.length })}</span>${idleN ? ` <span class="bt-idle-n">${H('bt.tc.idleN', { n: idleN })}</span>` : ''}</summary>
    <div class="bt-wtypes">${BT_TYPES.map(k => { const s = byType[k], r = s.n ? Math.round(s.ok / s.n * 100) : null; return `<span class="${r !== null && r < 50 && s.n >= 4 ? 'low' : ''}"><b>${H('bt.type.' + k)}</b> ${H('bt.tc.typeN', { n: s.n })}${r === null ? '' : ` · ${H('bt.tc.typeOk', { r })}`}</span>`; }).join('')}</div>
    ${list.length ? `<ul class="bt-wlist">${list.map(({ p, t, idle }) => `<li class="${idle ? 'idle' : ''}">${p.t >= 0 ? `<span class="bt-dot" style="--tc:${BT_TEAM_COLORS[p.t]}"></span>` : ''}<b>${esc(p.nick)}</b><span>${p.pts}</span>
      <span class="muted small">${H('bt.tc.okOf', { ok: p.ok, n: p.tried })}${run.get(p.user) >= 3 ? ' · ' + H('bt.feed.streak', { n: run.get(p.user) }) : ''} · ${t && t > (b.start || 0) ? H('bt.tc.ago', { n: Math.round((now - t) / 1000) }) : H('bt.tc.notYet')}</span>${idle ? `<span class="bt-idle">${H('bt.tc.idle')}</span>` : ''}</li>`).join('')}</ul>` : `<p class="muted small">${H('bt.tc.watchNone')}</p>`}
    <p class="muted small">${H('bt.tc.watchNote', { n: IDLE_MS / 1000 })}</p></details>`;
}
/* ---------- the end ---------- */
function doneHTML(b) {
  const rows = rowsOf(b), res = btResults(b, rows, C().members), r = b.result;
  let body = '';
  if (b.mode === 'raid') {
    const st = raidState(b, rows, C().members, b.end || tnow()), name = T('raid.skin.' + raidSkin(b)), win = r && r.raid ? r.raid.win : st.out && st.out.win, why = r && r.raid ? r.raid.why : st.out ? st.out.why : 'time';
    body = `<div class="raid-end ${win ? 'won' : 'lost'}">${raidSVG(b, 96)}<div><h3>${H(win ? 'raid.end.win' : 'raid.end.lose', { b: name })}</h3><p class="muted">${H(win ? 'raid.won' : why === 'party' ? 'raid.lostParty' : 'raid.lostTime')}</p>
      <p class="small">${H('raid.end.stats', { d: st.dmg, m: st.max, p: st.party, n: st.n })}</p>${st.mins.length ? `<p class="small">${H('raid.minsBeaten')} ${st.mins.map(id => raidSVG(id, 28)).join('')}</p>` : ''}
      ${win && st.lastHit ? `<p>${H('raid.lastHit')}: <b>${esc(who(st.lastHit))}</b></p>` : ''}</div></div>`;
  } else if (b.mode === 'team') {
    const pl = places(res.teams, t => t.avg);
    body = `<ol class="bt-res-teams">${res.teams.map((t, i) => `<li style="--tc:${BT_TEAM_COLORS[t.t]}" class="${pl[i] === 1 && t.avg > 0 ? 'win' : ''}"><span class="bt-pl">${pl[i] === 1 && t.avg > 0 ? '🏆' : pl[i]}</span>${H('bt.team.' + t.t)}<b>${H('bt.avg', { n: t.avg })}</b><span class="muted small">${H('bt.members', { n: t.n })} · ${H('bt.tc.sum', { n: t.sum })}${t.mvp ? ' · ' + H('bt.mvp') + ' ' + esc(t.mvp) : ''}</span></li>`).join('')}</ol>`;
  }
  const tres = res.teacher ? `<p class="bt-tres">🧑‍🏫 ${H('bt.teacherRes', { n: res.teacher.pts, k: res.teacher.ok })}</p>` : '';
  const pl = places(res.people, p => p.pts);
  return `<h3 class="bt-end">${H('bt.result')}</h3>${body}${tres}
    <div class="tbl-scroll"><table class="bt-ptable"><thead><tr><th>#</th><th>${H('tc.students')}</th>${b.mode === 'team' ? `<th>${H('bt.tc.teamCol')}</th>` : ''}<th>${H('bt.score')}</th>${BT_TYPES.map(k => `<th class="num">${H('bt.type.' + k)}</th>`).join('')}<th class="num">${H('bt.tc.okTried')}</th></tr></thead>
      <tbody>${res.people.map((p, i) => `<tr><td>${pl[i]}</td><td>${esc(p.nick)}</td>${b.mode === 'team' ? `<td>${p.t >= 0 ? teamChip(p.t) : ''}</td>` : ''}<td class="num"><b>${p.pts}</b></td>${BT_TYPES.map(k => `<td class="num">${p.by[k] || 0}</td>`).join('')}<td class="num">${p.ok} / ${p.tried}</td></tr>`).join('') || `<tr><td colspan="10" class="muted">${H('bt.tc.nobody')}</td></tr>`}</tbody></table></div>
    ${stumbleHTML(b)}
    <p class="muted small bt-donenote">${H(r ? 'bt.tc.shown' : 'bt.tc.saving')}</p>
    <div class="row-btns left"><button class="btn btn-primary" data-act="btAgain">${X.I.reset}${H('bt.tc.again')}</button><button class="btn btn-ghost" data-act="btClear">${H('bt.tc.clear')}</button></div>`;
}
const btTypeOf = qid => (String(qid).startsWith('s:') ? 's2t' : String(qid).startsWith('f:') ? 'fact' : String(qid).split(':')[0]);
/** みんながつまずいた問題: the terms missed most, one question each, the answer shown on request (no names) */
function stumbleHTML(b) {
  const list = btStumbles(b, rowsOf(b)), open = C().btSt || {};
  if (!list.length) return `<section class="bt-stumble"><h3>${H('bt.st.title')}</h3><p class="muted small">${H('bt.st.none')}</p></section>`;
  return `<section class="bt-stumble"><h3>${H('bt.st.title')}</h3><p class="muted small">${H('bt.st.lead')}</p>
    ${list.map((g, i) => { const q = btQuestionOf(g.qid); if (!q) return '';
      return `<div class="bt-st-item"><div class="bt-st-head"><b>${i + 1}.</b> ${H('bt.type.' + btTypeOf(g.qid))} <span class="bt-st-rate">${H('bt.st.rate', { m: g.miss, n: g.tried })}</span></div>${X.qPrompt(q)}
        ${open[i] ? `<div class="opt shown ok">${X.qOptText(q, q.answer)}</div>` : ''}<button class="linkbtn" data-act="btStShow" data-i="${i}">${H(open[i] ? 'bt.st.hideModel' : 'bt.st.showModel')}</button></div>`; }).join('')}</section>`;
}

/* ---------- the projector ---------- */
function fullHTML() {
  const b = tcBattle(); if (!b) return '';
  const ph = btPhase(b, tnow()), now = tnow();
  const top = `<div class="bt-full-top"><b>${H('bt.title')}</b><span>${H('bt.mode.' + b.mode)}</span>${ph === 'run' ? `<span class="bt-timer big ${b.end - now < 30000 ? 'hot' : ''}">${mmss(b.end - now)}</span>` : ''}${btLastMinute(b, now) ? `<span class="bt-lastchip">${H('bt.lastChip')}</span>` : ''}<button class="btn btn-ghost btn-sm" data-act="btFull">${X.I.x}${X.H('btn.close')}</button></div>`;
  if (ph === 'ready') return top + `<div class="bt-full-mid"><p class="bt-full-big">${H('bt.tc.joinedN', { n: joinedOf(b).length, m: C().members.length })}</p>${b.mode === 'raid' ? raidSVG(b, 200) : ''}<div id="bt-qr-big" class="qr"></div><p>${H('bt.tc.qrTitle')}</p></div>`;
  if (ph === 'count') return top + `<div class="bt-full-mid"><div class="countdown huge">${Math.max(0, Math.ceil((b.start - now) / 1000))}</div><p class="bt-full-big">${H('bt.soon')}</p></div>`;
  if (ph === 'done') return top + `<div class="bt-full-mid">${doneHTML(b).split('<p class="muted small bt-donenote">')[0]}</div>`;
  return top + `<div class="bt-full-mid">${boardHTML(b, true)}${feedHTML(b, true)}</div>`;
}
function drawFull() {
  let el = document.getElementById('bt-full');
  if (!C().btFull || !tcBattle()) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'bt-full'; el.className = 'bt-full'; document.body.appendChild(el); }
  const keepQR = el.querySelector('#bt-qr-big');
  el.innerHTML = proj(fullHTML);
  const q = el.querySelector('#bt-qr-big'); if (q) { if (keepQR && keepQR.innerHTML) q.replaceWith(keepQR); else X.drawQR('bt-qr-big', battleURL()); }
}
export function drawBattle() {
  const el = document.getElementById('bt-panel');
  if (el) {
    const d = document.activeElement;
    if (!(d && el.contains(d) && /SELECT|INPUT/.test(d.tagName))) {
      const qr = el.querySelector('#bt-qr'); el.innerHTML = panelInner();
      const q2 = el.querySelector('#bt-qr'); if (q2) { if (qr && qr.innerHTML) q2.replaceWith(qr); else X.drawQR('bt-qr', battleURL()); }
    }
  }
  drawFull();
}
/** after the class page is drawn: the QR on the ready screen */
export function afterBattleRender() { const q = document.getElementById('bt-qr'); if (q && !q.innerHTML) X.drawQR('bt-qr', battleURL()); }

/* ---------- writing the battle ---------- */
async function put(b) { X.keepRow(await X.BE.updateClass(C().cur.id, { battle: b })); }
async function syncClock() { try { const d = await X.BE.serverNow(); if (d) C().skew = d.getTime() - Date.now(); } catch (e) { /* the device's clock then */ } }
function assignOf(b, old, seed) {
  const js = joinedOf(b), users = js.map(m => m.user_id), a = btAssign(users, b.teams, seed || b.id, old || b.assign || {}, b.split === 'skill' ? btSkills(users, C().all, hist()) : null);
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
    await put(done);
    const log = [...hist().filter(h => h && h.id !== b.id), btHistOf(done)].slice(-20);
    try { X.keepRow(await X.BE.updateClass(C().cur.id, { battle_log: log })); } catch (e) { /* network-battle.sql not run again yet */ }
    sendBoard(done, true);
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
  btSet(el) {
    const d = draft(), k = el.dataset.k, v = el.dataset.v;
    if (k === 'bonus') d.bonus[v] = !d.bonus[v];
    else if (k === 'gim' || k === 'tplay') d[k] = v === 'on';
    else if (k === 'hideLast') d.hideLast = v === 'last';
    else if (k === 'teams' || k === 'sec') d[k] = +v;
    else { d[k] = v; if (k === 'boss') d.skin = ''; }
    keepDraft(); drawBattle();
  },
  btOpen() {
    const d = draft(); sfxUnlock();
    X.act(async () => {
      await syncClock();
      const id = btNewId(), kind = d.boss === 'teacher' ? 'teacher' : 'cpu', skin = d.mode === 'raid' ? (d.skin || RAID_SKINS[kind][Math.floor(Math.random() * RAID_SKINS[kind].length)]) : null;
      const b = { id, mode: d.mode, range: d.range, sec: +d.sec, state: 'ready', bonus: Object.assign({}, d.bonus), at: tnow(), tplay: !!d.tplay, tp: [], hideLast: d.mode !== 'raid' && !!d.hideLast,
        ...(d.mode === 'team' ? { teams: +d.teams, split: d.split, assign: {}, assignN: {} } : {}),
        ...(d.mode === 'raid' ? { boss: d.boss, level: d.level, skin, gim: !!d.gim, balance: d.balance, acts: [] } : {}) };
      await put(b);
    });
  },
  btStart() {
    const b = tcBattle(); if (!b) return; sfxUnlock();
    X.act(async () => {
      await syncClock();
      const start = tnow() + BT_COUNT, nu = Object.assign({}, b, { state: 'run', start, end: start + b.sec * 1000, lastFrom: start + b.sec * 1000 - 60000, n: C().members.length }, b.mode === 'team' ? assignOf(b) : {});
      if (b.mode === 'raid' && b.balance === 'auto') nu.auto = raidAbil(nu, btDpm(C().all, hist()), C().members);
      await put(nu); sendBoard(nu, true);
    });
  },
  btShuffle() { const b = tcBattle(); if (!b) return; X.act(async () => { await put(Object.assign({}, b, assignOf(b, {}, btNewId()))); }); },
  btCancel() { if (!confirm(T('bt.tc.cancelConfirm'))) return; X.act(async () => { await put(null); C().btFull = false; drawFull(); fxOff(); }); },
  btMore() { const b = tcBattle(); if (!b || !b.end) return; X.act(async () => { await put(Object.assign({}, b, { end: b.end + 60000, sec: b.sec + 60, lastFrom: (Number.isFinite(b.lastFrom) ? b.lastFrom : b.end - 60000) + 60000 })); }); },
  btStop() { const b = tcBattle(); if (!b || !confirm(T('bt.tc.stopConfirm'))) return; finish(b, Math.min(b.end, tnow())); },
  btClear() { X.act(async () => { await put(null); C().btFull = false; C().btSt = {}; drawFull(); fxOff(); }); },
  btAgain() {
    const b = tcBattle(); if (!b) return;
    const d = draft(); Object.assign(d, { mode: b.mode, range: b.range, sec: b.sec, tplay: !!b.tplay, hideLast: !!b.hideLast }, b.teams ? { teams: b.teams, split: b.split } : {}, b.boss ? { boss: b.boss, level: b.level, gim: !!b.gim, balance: b.balance || 'fixed' } : {}); keepDraft();
    X.act(async () => { await put(null); C().btSt = {}; fxOff(); });
  },
  btMove(el) {
    const b = tcBattle(), k = el.dataset.k, now = tnow(); if (!b || !RAID_SKILLS[k]) return;
    const st = raidState(b, rowsOf(b), C().members, now), en = raidEnergy(b, now), m = C().btMove || {};
    if (raidCooldown(b, k, now, st.rage) > 0 || (en !== null && en < RAID_COST[k])) return;
    const v = RAID_TYPED_SKILLS.includes(k) ? (m.type || BT_TYPES[0]) : k === 'hero' ? m.hero : undefined;
    if (k === 'hero' && !v) { X.toast(T('raid.tc.noHero')); return; }
    sfxUnlock(); sfx(k === 'atk' ? 'skAtk' : k === 'big' ? 'charge' : k);
    X.act(async () => { const cur = tcBattle(); await put(Object.assign({}, cur, { acts: [...(cur.acts || []), Object.assign({ k, at: tnow() }, v ? { v } : {})] })); sendBoard(tcBattle(), true); });
  },
  btTqNew(el) {
    const b = tcBattle(); if (!b || btPhase(b, tnow()) !== 'run') return;
    const q = tq(b), card = btCards(b).find(c => `${c.type}:${c.tier}` === el.dataset.k); if (!card || q.wait > Date.now()) return;
    Object.assign(q, { q: btQuestion(b, card, BT_TEACHER, q.n), t0: Date.now(), pick: null }); q.n++;
    const box = document.getElementById('tq-box'); if (box) box.innerHTML = tqHTML(b);
  },
  btTqPick(el) {
    const b = tcBattle(); if (!b) return;
    const q = tq(b); if (!q.q || q.pick !== null) return;
    q.pick = el.dataset.v; const ok = q.pick === q.q.answer;
    tqLog(b, btTpOf(q.n - 1, q.q, ok, tnow(), Date.now() - q.t0));
    if (!ok) q.wait = Date.now() + BT_WRONG_WAIT;
    const box = document.getElementById('tq-box'); if (box) box.innerHTML = tqHTML(b);
  },
  btTqBack() { const b = tcBattle(); if (!b) return; Object.assign(tq(b), { q: null, pick: null }); const box = document.getElementById('tq-box'); if (box) box.innerHTML = tqHTML(b); },
  btStShow(el) { const o = C().btSt || (C().btSt = {}); o[el.dataset.i] = !o[el.dataset.i]; drawBattle(); },
  btWatch() { setTimeout(() => { const d = document.querySelector('.bt-watch'); C().btWatch = !!(d && d.open); }, 0); },
  btFull() { C().btFull = !C().btFull; sfxUnlock(); drawFull(); },
  btSound() { sfxSet(!sfxOn()); if (sfxOn()) sfxUnlock(); drawBattle(); }
};
/** the setup form's changes */
export function battleChange(el) {
  if (!el.matches('[data-bt]')) return false;
  const k = el.dataset.bt;
  if (k === 'moveType' || k === 'moveHero') { const m = C().btMove || (C().btMove = {}); m[k === 'moveType' ? 'type' : 'hero'] = el.value; return true; }
  if (k === 'second') { try { localStorage.setItem(SEC_KEY, el.value); } catch (e) { /* private mode */ } if (el.value && !X.hasLang(el.value)) X.loadLang(el.value).then(drawFull).catch(() => {}); return true; }
  const d = draft(); d[k] = el.value; if (k === 'boss') d.skin = '';
  keepDraft(); const p = document.getElementById('bt-panel'); if (p) p.innerHTML = panelInner();
  return true;
}

/* ---------- the clock: redraw, send the board, sounds and effects, the end ---------- */
let lastPh = null, lastLog = '', lastBig = false, lastSec = null, lastJoin = -1, lastRows = 0, lastLead = null;
setInterval(() => {
  if (!X || !C().cur) return;
  const b = tcBattle(); if (!b) { if (lastPh) { lastPh = null; fxOff(); } return; }
  const now = tnow(), ph = btPhase(b, now);
  if (secPick() && !X.hasLang(secPick())) X.loadLang(secPick()).catch(() => {});
  if (ph !== lastPh) { if (ph === 'run' && lastPh === 'count') sfx('go'); lastPh = ph; }
  if (ph === 'ready') { const n = joinedOf(b).length; if (n !== lastJoin) { lastJoin = n; reassign(); } }
  if (ph === 'count') { const s = Math.ceil((b.start - now) / 1000); if (s !== lastSec && s <= 3 && s > 0) sfx('tick'); lastSec = s; sendBoard(b); }
  if (ph === 'run') {
    sendBoard(b);
    const s = Math.ceil((b.end - now) / 1000); if (s !== lastSec) { if (s <= 10 && s > 0) sfx(s <= 3 ? 'tock2' : 'tock'); if (b.bonus && b.bonus.last && s === 60) { sfx('last'); if (C().btFull) fxHit('surge', T('bt.fx.last')); } lastSec = s; }
    const rows = rowsOf(b); if (rows.length > lastRows && rows.slice(lastRows).some(a => a.ok && a.qid !== 'join')) sfx('ding'); lastRows = rows.length;
    if (b.mode === 'team' && C().btFull && !btHidden(b, now)) { const res = btResults(b, rows, C().members), lead = res.teams[0] && res.teams[0].avg > 0 ? res.teams[0].t : null;
      if (lead !== null && lastLead !== null && lead !== lastLead) { sfx('lead'); fxHit('lead', T('bt.fx.leadTc', { t: T('bt.team.' + lead) })); } lastLead = lead; }
    if (b.mode === 'raid') {
      const st = raidState(b, rows, C().members, now), key = st.log.map(e => e.k + e.at).join();
      if (key !== lastLog) {
        const fresh = st.log.filter(e => !lastLog.includes(e.k + e.at) && now - e.at < 4000); lastLog = key;
        fresh.forEach(e => {
          const pop = (k, msg) => { if (C().btFull) fxHit(k, msg); };
          if (e.k === 'atk') { sfx('atk'); pop('atk', T('raid.fx.hit', { n: e.d })); }
          else if (e.k === 'big') { sfx('boom'); pop('big', T('raid.fx.bigHit', { n: e.d })); }
          else if (e.k === 'broke') { sfx('broke'); pop('broke', T('raid.fx.broke', { n: e.d })); }
          else if (e.k === 'rage') { sfx('rage'); pop('big', T('raid.fx.rage', { b: T('raid.skin.' + raidSkin(b)) })); }
          else if (e.k === 'summon') { sfx('summon'); pop('surge', T('raid.fx.summon', { m: T('raid.skin.' + e.nick) })); }
          else if (e.k === 'mdown') { sfx('mdown'); pop('broke', T('raid.fx.mdown', { m: T('raid.skin.' + e.nick) })); }
          else if (e.k === 'weak') { sfx('weak'); pop('lead', T('raid.fx.weak', { t: typeName(e.nick) })); }
          else if (e.k === 'seal') { sfx('seal'); pop('surge', T('raid.fx.seal', { t: typeName(e.nick) })); }
          else if (e.k === 'heroOn') { sfx('hero'); pop('lead', T('raid.fx.hero', { who: who(e.nick) })); }
          else if (e.k === 'heal') sfx('heal'); else if (e.k === 'guard') sfx('guard');
        });
      }
      if (!!st.big !== lastBig) { lastBig = !!st.big; if (lastBig) sfx('siren'); }
      if (st.big) sfx('beat');
      if (C().btFull) fxDanger(st.big ? `<b class="fx-t">${X.H('raid.fx.bigComing', { b: T('raid.skin.' + raidSkin(b)) })}</b><span class="fx-sec">${Math.ceil(st.big.in / 1000)}</span><div class="fx-gauge ${st.big.got >= st.big.need ? 'full' : ''}"><i style="width:${Math.min(100, st.big.got / st.big.need * 100)}%"></i></div><small>${X.H('raid.fx.gauge', { g: st.big.got, n: st.big.need })}</small>` : null);
      if (st.out) { finish(b, st.out.at); return; }
    }
  }
  if (ph === 'done' && b.state !== 'done' && !finishing) { finish(b); return; }
  drawBattle();
}, 1000);
