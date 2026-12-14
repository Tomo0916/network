/* =========================================================
 * battle-st.js — クイズバトル on the student page (#/battle), the same flow as SQL Practice's battle-ui.js:
 * join, wait with the team, the countdown, pick a card (kind × chapter) again and again until the time is up, the live
 * board (with what everyone just solved and ドキドキ effects), the boss of the ボス戦 and its tricks, the results, 振り返り.
 * The rules: battle.js. The answers go to the class log; the teacher's page adds them up and sends the live board back.
 * ========================================================= */
import { btOf, btPhase, btCards, btQuestion, btRow, btJoinRow, btPoints, btBonusOf, btLastMinute, btBoardClean, places, btQuestionOf,
  BT_TEAM_COLORS, BT_WRONG_WAIT, BT_TEACHER, RAID_PARTY, RAID_SKILLS, RAID_GIM, raidCpuDmg, raidLevel, RAID_TARGET, raidWeak, raidSeal, raidGim } from './battle.js';
import { raidSVG, raidSkin } from './battle-art.js';
import { fxDanger, fxHit, fxOff } from './battle-fx.js';

/* from student.js: { S, H, T, bi, esc, I, qBox, qOpt, now, BE, Store, render, toast, actions, rangeLabel, record } */
let X = null;
export function installBattle(ctx) { X = ctx; Object.assign(ctx.actions, actions); }
const H = (k, v) => X.H(k, v), T = (k, v) => X.T(k, v), esc = s => X.esc(s);
const mmss = ms => { const v = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`; };
const stars = n => '★'.repeat(n) + '<span class="st-off">' + '★'.repeat(5 - n) + '</span>';
export const battleOf = () => btOf(X.S.klass);
const teamName = t => H('bt.team.' + t);
const teamChip = t => `<span class="bt-team" style="--tc:${BT_TEAM_COLORS[t]}">${teamName(t)}</span>`;
const typeName = v => T('bt.type.' + v);
const myNick = () => (X.S.cls ? X.S.cls.nick : '');
const who = n => (n === BT_TEACHER ? T('bt.teacher') : n);
const bossName = b => T('raid.skin.' + raidSkin(b));

/* ---------- this device's run of the battle (kept, so a reload goes on) ---------- */
const KEY = 'netw.bt';
function me(b) {
  let m = X.Store.get(KEY, null);
  if (!m || m.bid !== b.id) m = { bid: b.id, joined: false, n: 0, pts: 0, ok: 0, tried: 0, streak: 0, cur: null, fb: null, wait: 0, log: [], by: {} };
  if (!Array.isArray(m.log)) m.log = [];
  return m;
}
const keep = m => X.Store.set(KEY, m);
/* the team: the teacher's assignment by nickname (battle.assignN; the device does not know its user id) */
const teamFromBoard = b => (b.assignN && X.S.cls && Number.isInteger(b.assignN[X.S.cls.nick]) ? b.assignN[X.S.cls.nick] : -1);
const board = b => (X.S.btBoard && X.S.btBoard.bid === b.id ? X.S.btBoard : null);

/* ---------- the banner on every page, and going to the battle when it starts ---------- */
export function battleBanner() {
  const b = battleOf(); if (!b || !X.S.cls || X.S.route.view === 'battle') return '';
  const ph = btPhase(b, X.now()), m = me(b);
  if (ph === 'done') return b.result && !X.Store.get('netw.btSeen', {})[b.id] && m.joined
    ? `<div id="bt-banner" class="live-banner bt-banner"><div class="wrap">${X.I.flag}<span>${H('bt.bannerDone')}</span><a class="btn btn-light btn-sm" href="#/battle">${H('bt.see')}${X.I.next}</a></div></div>` : '';
  return `<div id="bt-banner" class="live-banner bt-banner"><div class="wrap">${X.I.flag}<span>${H(m.joined ? 'bt.banner' : 'bt.bannerJoin')}</span><a class="btn btn-light btn-sm" href="#/battle">${H(m.joined ? 'bt.back' : 'bt.join')}${X.I.next}</a></div></div>`;
}
/** after the class row changed: a battle that starts takes the ones who joined to it */
export function battleChanged(prev) {
  const b = battleOf(); if (!b) return;
  const ph = btPhase(b, X.now()), m = me(b);
  if (m.joined && (ph === 'count' || ph === 'run') && X.S.route.view !== 'battle' && !(prev && prev.id === b.id && prev.state === b.state)) location.hash = '#/battle';
}
/** the live board from the teacher's page */
export function battleBoard(payload) {
  const bd = btBoardClean(payload), b = battleOf(); if (!bd || !b || bd.bid !== b.id) return;
  const seen = new Set(((X.S.btBoard && X.S.btBoard.bid === b.id && X.S.btBoard.feed) || []).map(f => f.nick + f.at));
  bd.feed.forEach(f => { f.fresh = !seen.has(f.nick + f.at); });
  const old = X.S.btBoard && X.S.btBoard.bid === b.id ? X.S.btBoard : null; X.S.btBoard = Object.assign(bd, { got: Date.now() });
  if (X.S.route.view !== 'battle' || btPhase(b, X.now()) !== 'run') return;
  if (old) { rivalFx(b, old, bd); trickFx(b, old, bd); }
  raidDanger(b, bd);
  drawLive();
  /* a sealed kind or the weak kind changed: the cards follow */
  const m = me(b); if (!m.cur && !m.fb && b.mode === 'raid' && raidGim(b)) { const el = document.getElementById('bt-main'); if (el) el.innerHTML = cardsHTML(b, m); }
}

/* ---------- the page ---------- */
export function battleHTML() {
  const S = X.S, b = battleOf();
  if (!S.cls) return `<main class="wrap narrow"><section class="card empty"><div class="empty-icon">${X.I.flag}</div><h1>${H('bt.title')}</h1><p class="muted">${H('bt.needClass')}</p><div class="row-btns"><a class="btn btn-primary" href="#/class">${H('cls.join')}</a></div></section></main>`;
  if (!b) { fxOff(); return `<main class="wrap narrow"><section class="card empty"><div class="empty-icon">${X.I.flag}</div><h1>${H('bt.title')}</h1><p class="muted">${H('bt.none')}</p><div class="row-btns"><a class="btn btn-ghost" href="#/">${H('nav.home')}</a></div></section></main>`; }
  const ph = btPhase(b, X.now()), m = me(b);
  if (ph !== 'run') fxOff();
  if (ph === 'done') return doneHTML(b, m);
  if (!m.joined) return joinHTML(b, ph);
  if (ph === 'ready') return `<main class="wrap narrow bt-page"><section class="card bt-wait">${headHTML(b)}${whoHTML(b)}<p class="bt-soon">${H('bt.wait', { m: Math.round((b.sec || 300) / 60) })}</p>${tplayNote(b)}${rulesHTML(b)}</section></main>`;
  if (ph === 'count') return `<main class="wrap narrow bt-page"><section class="card bt-wait">${headHTML(b)}${whoHTML(b)}<div class="countdown" id="bt-count">${Math.max(0, Math.ceil((b.start - X.now()) / 1000))}</div><p class="bt-soon">${H('bt.soon')}</p></section></main>`;
  return runHTML(b, m);
}
const headHTML = (b, plain) => `<div class="bt-head">${b.mode === 'raid' && !plain ? raidSVG(b, 64) : `<span class="bt-ico">${X.I.flag}</span>`}<div><h1>${H('bt.title')}</h1><span class="muted">${H('bt.mode.' + b.mode)} · ${esc(X.rangeLabel(b.range))} · ${H('bt.minN', { n: Math.round((b.sec || 300) / 60) })}</span></div></div>`;
const tplayNote = b => (b.tplay ? `<p class="bt-tnote">🧑‍🏫 ${H(b.mode === 'raid' && b.boss === 'teacher' ? 'bt.tplayBossS' : b.mode === 'raid' ? 'bt.tplayPartyS' : 'bt.tplayRivalS')}</p>` : '');
function whoHTML(b) {
  if (b.mode === 'team') { const t = teamFromBoard(b); return t >= 0 ? `<p class="bt-you">${H('bt.youAre')} ${teamChip(t)}</p><p class="muted small">${H('bt.avgNote')}</p>` : `<p class="muted">${H('bt.noTeam')}</p>`; }
  if (b.mode === 'raid') return `<p class="bt-you">${H('raid.vs', { b: bossName(b) })}</p>`;
  return `<p class="bt-you">${H('bt.soloLead')}</p>`;
}
function rulesHTML(b) {
  const bo = btBonusOf(b), on = Object.keys(bo).filter(k => bo[k]);
  const raid = b.mode === 'raid' ? `<ul class="bt-rules">${['hit', b.auto ? 'auto' : 'hp', 'miss', b.boss === 'teacher' ? 'teacher' : 'cpu', 'big', ...(b.gim ? ['gim'] : []), 'end'].map(k => `<li>${H('raid.r.' + k, { d: b.boss === 'teacher' ? RAID_SKILLS.atk.dmg : raidCpuDmg(b), p: Math.round((RAID_TARGET[raidLevel(b)] || 0.95) * 100) })}</li>`).join('')}</ul>` : '';
  return `<div class="bt-rulebox"><h2>${H('bt.rules')}</h2><ul class="bt-rules"><li>${H('bt.r.cards')}</li><li>${H('bt.r.wrong', { n: BT_WRONG_WAIT / 1000 })}</li>${b.hideLast ? `<li>${H('bt.tc.liveLast')}</li>` : ''}</ul>${raid}
    ${on.length ? `<h3>${H('bt.bonus')}</h3><ul class="bt-rules">${on.map(k => `<li><b>${H('bt.bonus.' + k)}</b> ${H('bt.bonusD.' + k)}</li>`).join('')}</ul>` : ''}</div>`;
}
function joinHTML(b, ph) {
  return `<main class="wrap narrow bt-page"><section class="card bt-wait">${headHTML(b)}
    <p class="bt-soon">${H(ph === 'ready' ? 'bt.joinLead' : 'bt.joinLate')}</p>
    <div class="row-btns"><button class="btn btn-primary btn-lg" data-act="btJoin">${X.I.flag}${H('bt.join')}</button></div>
    <p class="muted small">${H('bt.joinNote')}</p>${tplayNote(b)}${rulesHTML(b)}</section></main>`;
}

/* ---------- running ---------- */
function runHTML(b, m) {
  const left = b.end - X.now(), last = btLastMinute(b, X.now());
  return `<main class="wrap narrow bt-page bt-run">
    <div class="bt-bar"><span class="bt-timer ${left < 30000 ? 'hot' : ''}" id="bt-timer">${X.I.repeat}${mmss(left)}</span>
      ${b.mode === 'team' && teamFromBoard(b) >= 0 ? teamChip(teamFromBoard(b)) : ''}
      <span class="bt-mine"><b id="bt-pts">${m.pts}</b> ${H('bt.ptsUnit')}</span>${last ? `<span class="bt-lastchip">${H('bt.lastChip')}</span>` : ''}</div>
    <div id="bt-live">${liveHTML(b, m)}</div>
    <div id="bt-main">${m.fb ? fbHTML(b, m) : m.cur ? questionHTML(b, m) : cardsHTML(b, m)}</div>
  </main>`;
}
/* the board and the feed keep their height, so the question below never moves; while answering, one line only */
function liveHTML(b, m) {
  const bd = board(b), solving = !!(m.cur && !m.fb);
  if (b.mode === 'raid') return raidLiveHTML(b, bd);
  if (!bd) return `<div class="bt-live muted small">${H('bt.liveWait')}</div>`;
  if (bd.hide) return `<div class="bt-live hidden"><b>${H('bt.hiddenBig')}</b><span class="muted small">${H('bt.hidden')}</span></div>`;
  const mine = teamFromBoard(b), r = bd.rank[myNick()];
  let place = '';
  if (b.mode === 'team') { const pl = places(bd.teams, t => t.avg), i = bd.teams.findIndex(t => t.t === mine); if (i >= 0) place = H('bt.liveRank', { n: pl[i] }); }
  else if (r) place = H('bt.rankSolo', { n: r[0], m: Object.keys(bd.rank).length });
  const f = bd.feed[0];
  if (solving) return `<div class="bt-live compact">${place ? `<b>${place}</b>` : ''}${f ? `<span class="bt-cfeed ${f.fresh ? 'fresh' : ''}"><b>${esc(who(f.nick))}</b> ${H('bt.feed.hit', { k: typeName(f.type), n: f.pts })}</span>` : ''}</div>`;
  const tRow = bd.teacher != null ? `<li class="bt-trow" style="--tc:#8e4ec6"><span class="bt-pl">🧑‍🏫</span>${H('bt.teacher')}<span class="bt-tbar"><i style="width:0"></i></span><b>${bd.teacher}</b></li>` : '';
  let body;
  if (b.mode === 'team') {
    const max = Math.max(1, ...bd.teams.map(t => t.avg || 0), bd.teacher || 0), pl = places(bd.teams, t => t.avg);
    body = `<ol class="bt-teams">${bd.teams.map((t, i) => `<li class="${t.t === mine ? 'me' : ''}" style="--tc:${BT_TEAM_COLORS[t.t]}"><span class="bt-pl">${pl[i]}</span>${teamName(t.t)}<span class="bt-tbar"><i style="width:${(t.avg || 0) / max * 100}%"></i></span><b>${t.avg ?? '–'}</b></li>`).join('')}${tRow}</ol>`;
  } else body = `<ol class="bt-top">${bd.top.slice(0, 3).map(p => `<li class="${p.nick === myNick() ? 'me' : ''}"><b>${esc(p.nick)}</b><span>${p.pts}</span></li>`).join('')}${bd.teacher != null ? `<li class="bt-trow"><b>🧑‍🏫 ${H('bt.teacher')}</b><span>${bd.teacher}</span></li>` : ''}</ol>`;
  return `<div class="bt-live"><div class="bt-live-h"><span class="muted small">${H('bt.liveTitle')}</span>${place ? `<b>${place}</b>` : ''}</div>${body}${feedHTML(b, bd)}</div>`;
}
function feedHTML(b, bd) {
  return `<ul class="bt-feed st">${bd.feed.slice(0, 3).map(x => `<li class="${x.fresh ? 'fresh' : ''} ${x.nick === myNick() ? 'me' : ''}">${x.t >= 0 ? `<span class="bt-dot" style="--tc:${BT_TEAM_COLORS[x.t]}"></span>` : ''}<b>${esc(who(x.nick))}</b> ${H(b.mode === 'raid' ? 'bt.feed.raid' : 'bt.feed.hit', { k: typeName(x.type), n: x.pts })}${x.streak ? ` <small class="bt-streak">${H('bt.feed.streak', { n: x.streak })}</small>` : ''}</li>`).join('')}</ul>`;
}
function raidLiveHTML(b, bd) {
  const r = bd && bd.raid;
  if (!r) return `<div class="bt-live raid-live">${raidSVG(b, 56)}<span class="muted small">${H('bt.liveWait')}</span></div>`;
  const hp = r.hp / r.max * 100, party = r.party / RAID_PARTY * 100, tricks = [];
  if (raidGim(b) && !r.out) {
    if (r.weak) tricks.push(`<span class="raid-trick weak">${H('raid.weakShort', { t: typeName(r.weak.t) })}</span>`);
    if (r.seal) tricks.push(`<span class="raid-trick seal">${H('raid.sealShort', { t: typeName(r.seal.t) })}</span>`);
    if (r.hero) tricks.push(`<span class="raid-trick hero ${r.hero.nick === myNick() ? 'me' : ''}">${H('raid.heroShort', { who: who(r.hero.nick) })}</span>`);
    if (r.rage) tricks.push(`<span class="raid-trick rage">${H('raid.rageTag')}</span>`);
    if (r.minion) tricks.push(`<span class="raid-trick minion">${raidSVG(r.minion.id, 20)}${H('raid.minionShort', { m: T('raid.skin.' + r.minion.id), h: r.minion.hp })}</span>`);
  }
  const e = r.log.filter(x => x.k !== 'hit' && x.k !== 'hero').pop();
  return `<div class="bt-live raid-live ${r.big ? 'big' : ''} ${r.guard ? 'guard' : ''} ${r.rage && !r.out ? 'rage' : ''} ${r.out ? (r.out === 'win' ? 'won' : 'lost') : ''}">${raidSVG(b, 64)}
    <div class="raid-bars"><div class="raid-bar boss"><span>${esc(bossName(b))}</span><i style="width:${hp}%"></i><b>${r.hp} / ${r.max}</b></div>
      <div class="raid-bar party"><span>${H('raid.party')}</span><i style="width:${party}%"></i><b>${r.party} / ${RAID_PARTY}</b></div>
      <div class="muted small">${r.out ? H(r.out === 'win' ? 'raid.won' : 'raid.end.lose', { b: bossName(b) }) : r.big ? H('raid.charging', { n: Math.ceil(r.big.in / 1000), d: r.big.d }) : r.guard ? H('raid.guarding', { n: Math.ceil(r.guard / 1000) }) : r.next != null ? H('raid.nextAtk', { n: Math.ceil(r.next / 1000) }) : ''}</div>
      ${tricks.length ? `<div class="raid-tricks">${tricks.join('')}</div>` : ''}
      <div class="raid-last small">${e ? logText(e) : '&nbsp;'}</div></div></div>`;
}
function logText(e) {
  if (e.k === 'summon' || e.k === 'mdown') return H('raid.log.' + e.k, { m: T('raid.skin.' + e.nick) });
  if (e.k === 'weak' || e.k === 'seal') return H('raid.log.' + e.k, { t: typeName(e.nick) });
  if (e.k === 'heroOn') return H('raid.log.heroOn', { who: who(e.nick) });
  if (e.k === 'rage') return H('raid.log.rage');
  return H('raid.log.' + e.k, { n: e.d });
}
function drawLive() {
  const b = battleOf(), el = document.getElementById('bt-live'); if (!b || !el) return;
  el.innerHTML = liveHTML(b, me(b));
}
/* the weak kind and the sealed kind of the boss now (from the battle itself: the same on every screen) */
const weakNow = b => (b.mode === 'raid' && raidGim(b) ? raidWeak(b, X.now()) : null);
const sealNow = b => (b.mode === 'raid' && raidGim(b) ? raidSeal(b, X.now()) : null);
function cardsHTML(b, m) {
  const cards = btCards(b), wait = m.wait - X.now(), weak = weakNow(b), seal = sealNow(b);
  if (wait > 0) return `<section class="card bt-pause"><p>${H('bt.waitNote', { n: Math.ceil(wait / 1000) })}</p><div class="countdown small" id="bt-wait">${Math.ceil(wait / 1000)}</div></section>`;
  return `<section class="bt-pick"><h2>${H('bt.pick')}</h2><p class="muted small">${H('bt.pickNote', { n: m.ok })}</p>
    <div class="bt-cards">${cards.map(c => { const sealed = seal && seal.type === c.type, isWeak = weak === c.type;
      return `<button class="bt-card t-${c.type} ${isWeak ? 'weak' : ''} ${sealed ? 'sealed' : ''}" data-act="btPick" data-k="${c.type}:${c.tier}" ${sealed ? 'disabled' : ''}>
      <span class="bt-cpts">${H('bt.pts', { n: c.pts })}</span><span class="bt-ctype">${H('bt.type.' + c.type)}</span><span class="bt-stars" aria-label="${esc(T('bt.tierAria', { n: c.tier }))}">${stars(c.tier)}</span><span class="muted small">${H('ch.' + c.tier)}</span>
      ${isWeak ? `<span class="bt-ctag weak">${H('raid.weakTag')}</span>` : ''}${sealed ? `<span class="bt-ctag seal">${H('raid.sealedBtn', { n: Math.ceil((seal.until - X.now()) / 1000) })}</span>` : ''}</button>`; }).join('')}</div></section>`;
}
function questionHTML(b, m) {
  const q = m.cur.q, weak = weakNow(b) === q.type;
  return `<section class="bt-q"><p class="prompt">${H('quiz.' + q.type)} <span class="bt-qpts">${H('bt.pts', { n: btPoints(b, { type: q.type, tier: q.tier, ms: 0, streak: 0, at: 0 }).base })}${weak ? ` · ${H('raid.weakTag')}` : ''}</span></p>
    ${X.qBox(q)}
    <div class="opts">${q.opts.map((v, i) => `<button class="opt" data-act="btAnswer" data-id="${esc(v)}"><span class="k">${i + 1}</span>${X.qOpt(q, v, false)}</button>`).join('')}</div></section>`;
}
function fbHTML(b, m) {
  const f = m.fb, q = f.q;
  if (f.ok) return `<section class="card bt-fb ok"><p class="verdict">${X.I.check}${H(b.mode === 'raid' ? 'raid.hitYou' : 'bt.right', { n: f.pts })}</p>
    <div class="bt-chips">${f.speed ? `<span>${H('bt.chip.speed', { n: f.speed })}</span>` : ''}${f.streakB ? `<span>${H('bt.chip.streak', { k: f.streak, n: f.streakB })}</span>` : ''}${f.last ? `<span>${H('bt.chip.last')}</span>` : ''}${f.weak ? `<span>${H('raid.weakTag')}</span>` : ''}</div></section>`;
  const wait = m.wait - X.now();
  return `<section class="card bt-fb ng"><p class="verdict">${X.I.x}${H('bt.wrong')}</p>
    <p>${H('bt.answerWas')}</p><div class="opt shown ok">${X.qOpt(q, q.answer, true)}</div>
    <p class="muted small" id="bt-wait-t">${wait > 0 ? H('bt.waitNote', { n: Math.ceil(wait / 1000) }) : ''}</p>
    ${wait <= 0 ? `<div class="row-btns"><button class="btn btn-primary" data-act="btNext">${H('bt.next')}${X.I.next}</button></div>` : ''}</section>`;
}

/* ---------- the end ---------- */
function doneHTML(b, m) {
  const res = b.result;
  if (res && m.joined) { const seen = X.Store.get('netw.btSeen', {}); if (!seen[b.id]) { seen[b.id] = Date.now(); X.Store.set('netw.btSeen', seen); } }
  const by = Object.entries(m.by || {}).map(([k, n]) => `${esc(typeName(k))} ${n}`).join(' · ');
  const mine = m.joined ? `<section class="card bt-mine-card"><h2>${H(b.mode === 'raid' ? 'raid.over' : 'bt.timeUp')}</h2><p class="bt-myscore">${H('bt.myScore', { n: m.pts })}</p><p class="muted">${H('bt.myOk', { n: m.ok, m: m.tried })}${by ? ` (${by})` : ''}</p></section>` : '';
  const rv = m.joined ? reviewHTML(m) : '';
  if (!res) return `<main class="wrap narrow bt-page">${mine}<section class="card bt-wait">${headHTML(b)}<p class="muted">${H('bt.waitResult')}</p></section>${rv}</main>`;
  const tres = res.teacher ? `<p class="bt-tres">🧑‍🏫 ${H('bt.teacherRes', { n: res.teacher.pts, k: res.teacher.ok })}</p>` : '';
  let body = '';
  if (b.mode === 'raid' && res.raid) {
    const r = res.raid;
    body = `<div class="raid-end ${r.win ? 'won' : 'lost'}">${raidSVG(b, 120)}<h2>${H(r.win ? 'raid.end.win' : 'raid.end.lose', { b: bossName(b) })}</h2>
      <p class="muted">${H(r.win ? 'raid.won' : r.why === 'party' ? 'raid.lostParty' : 'raid.lostTime')}</p>
      <p class="small">${H('raid.end.stats', { d: r.dmg, m: r.max, p: r.party, n: r.n || res.people.length })}</p>
      ${Array.isArray(r.mins) && r.mins.length ? `<p class="small">${H('raid.minsBeaten')} ${r.mins.map(id => raidSVG(id, 28)).join('')}</p>` : ''}
      ${r.win && r.lastHit ? `<p>${H('raid.lastHit')}: <b>${esc(who(r.lastHit))}</b></p>` : ''}</div>${tres}
      <h3>${H('raid.dmgBoard')}</h3>${peopleHTML(res.people.filter(p => p.pts > 0).slice(0, 10))}`;
  } else if (b.mode === 'team') {
    const pl = places(res.teams, t => t.avg), mine2 = teamFromBoard(b);
    body = `${tres}<ol class="bt-res-teams">${res.teams.map((t, i) => `<li class="${t.t === mine2 ? 'me' : ''} ${pl[i] === 1 && t.avg > 0 ? 'win' : ''}" style="--tc:${BT_TEAM_COLORS[t.t]}"><span class="bt-pl">${pl[i] === 1 && t.avg > 0 ? '🏆' : pl[i]}</span>${teamName(t.t)}<b>${H('bt.avg', { n: t.avg })}</b>
      <span class="muted small">${H('bt.members', { n: t.n })}${t.mvp ? ' · ' + H('bt.mvp') + ' ' + esc(t.mvp) : ''}</span>
      ${Array.isArray(t.members) ? `<span class="bt-ms small">${t.members.map(p => `<span class="${p.nick === myNick() ? 'me' : ''}">${esc(p.nick)} ${p.pts}</span>`).join('')}</span>` : ''}</li>`).join('')}</ol>`;
  } else body = tres + peopleHTML(res.people.slice(0, 10));
  return `<main class="wrap narrow bt-page">${mine}<section class="card bt-wait">${headHTML(b, true)}<h2 class="bt-end">${H('bt.result')}</h2>${body}
    <div class="row-btns"><a class="btn btn-ghost" href="#/">${H('nav.home')}</a></div></section>${rv}</main>`;
}
function peopleHTML(list) {
  const pl = places(list, p => p.pts), nick = myNick();
  return `<ol class="bt-res-people">${list.map((p, i) => `<li class="${p.nick === nick ? 'me' : ''}"><span class="bt-pl">${pl[i] === 1 && p.pts > 0 ? '🏆' : pl[i]}</span><b>${esc(p.nick)}</b><span>${p.pts}</span></li>`).join('')}</ol>`;
}
/* ---------- 振り返り: the questions this student missed, with the right answer (the terms are in today's review already) ---------- */
function reviewHTML(m) {
  const miss = m.log.filter(x => !x.ok);
  if (!m.tried) return '';
  if (!miss.length) return `<section class="card bt-rv"><h2>${X.I.check}${H('bt.rv.title')}</h2><p class="muted">${H('bt.rv.none')}</p></section>`;
  return `<section class="card bt-rv"><h2>${X.I.repeat}${H('bt.rv.title')}</h2><p class="muted small">${H('bt.rv.lead')}</p>
    ${miss.map((x, i) => { const q = x.q || btQuestionOf(x.qid); if (!q) return '';
      return `<details class="bt-rv-item" ${i === 0 ? 'open' : ''}><summary><span class="bt-ctype">${H('bt.type.' + q.type)}</span></summary>${X.qBox(q)}
        ${x.v != null ? `<div class="bt-rv-lbl">${H('bt.rv.yours')}</div><div class="opt shown ng">${X.qOpt(q, x.v, true)}</div>` : ''}
        <div class="bt-rv-lbl">${H('bt.rv.right')}</div><div class="opt shown ok">${X.qOpt(q, q.answer, true)}</div></details>`; }).join('')}
    <p class="muted small">${H('bt.rv.toReview')}</p><div class="row-btns"><a class="btn btn-primary" href="#/review">${X.I.repeat}${H('bt.rv.goReview')}</a></div></section>`;
}

/* ---------- ドキドキ: rivals on the board, the boss's tricks and attacks (once each) ---------- */
const CLOSE_GAP = { team: 10, solo: 30 }, SURGE = { team: 15, solo: 60 };
let closeShown = {};
function rivalFx(b, prev, cur) {
  const now = Date.now();
  if (cur.hide && !prev.hide) { fxHit('surge', T('bt.fx.last')); return; }
  if (cur.hide || b.mode === 'raid') return;
  if (b.mode === 'team') {
    const tm = teamFromBoard(b); if (tm < 0) return;
    const rank = list => { const pl = places(list, x => x.avg), i = list.findIndex(x => x.t === tm); return i < 0 ? null : pl[i]; };
    const was = rank(prev.teams), is = rank(cur.teams), mine = cur.teams.find(x => x.t === tm), avg = t => ((prev.teams.find(x => x.t === t) || {}).avg || 0);
    if (!mine || was === null || is === null) return;
    const passer = cur.teams.find(x => x.t !== tm && x.avg > mine.avg && avg(x.t) <= avg(tm));
    if (is > was && passer) return fxHit('passed', T('bt.fx.passed', { t: T('bt.team.' + passer.t) }));
    if (is < was && is === 1) return fxHit('lead', T('bt.fx.lead'));
    const surge = cur.teams.find(x => x.t !== tm && x.avg - avg(x.t) >= SURGE.team);
    if (surge) return fxHit('surge', T('bt.fx.surge', { t: T('bt.team.' + surge.t) }));
    const close = cur.teams.find(x => x.t !== tm && x.avg < mine.avg && mine.avg - x.avg <= CLOSE_GAP.team && x.avg > avg(x.t));
    if (close && now - (closeShown[close.t] || 0) > 20000) { closeShown[close.t] = now; fxHit('close', T('bt.fx.close', { t: T('bt.team.' + close.t) }), 2200); }
    return;
  }
  const nick = myNick(), mineNow = cur.rank[nick], minePrev = prev.rank[nick]; if (!mineNow) return;
  const pts = (bd, n) => (bd.rank[n] || [0, 0])[1];
  const passer = Object.keys(cur.rank).find(n => n !== nick && pts(cur, n) > mineNow[1] && pts(prev, n) <= (minePrev ? minePrev[1] : 0));
  if (passer && minePrev && mineNow[0] > minePrev[0]) return fxHit('passed', T('bt.fx.passedSolo', { n: passer }));
  const close = Object.keys(cur.rank).find(n => n !== nick && pts(cur, n) < mineNow[1] && mineNow[1] - pts(cur, n) <= CLOSE_GAP.solo && pts(cur, n) > pts(prev, n));
  if (close && now - (closeShown[close] || 0) > 20000) { closeShown[close] = now; fxHit('close', T('bt.fx.closeSolo', { n: close }), 2200); }
}
const popQ = []; let popBusy = false;
function popFx(k, msg, ms = 1800) { if (popQ.length < 5) popQ.push([k, msg, ms]); if (!popBusy) nextPop(); }
function nextPop() { const x = popQ.shift(); if (!x) { popBusy = false; return; } popBusy = true; fxHit(...x); setTimeout(nextPop, x[2] + 150); }
function trickFx(b, prev, cur) {
  const r = cur.raid, p = prev.raid; if (!r || !p) return;
  const seen = new Set([...p.log, ...p.tricks].map(e => e.k + e.at)), now = X.now();
  [...r.tricks, ...r.log].filter(e => !seen.has(e.k + e.at) && now - e.at < 8000).sort((x, y) => x.at - y.at).forEach(e => {
    seen.add(e.k + e.at);
    if (e.k === 'atk') popFx('atk', T('raid.fx.hit', { n: e.d }));
    else if (e.k === 'big') popFx('big', T('raid.fx.bigHit', { n: e.d }));
    else if (e.k === 'broke') popFx('broke', T('raid.fx.broke', { n: e.d }));
    else if (e.k === 'rage') popFx('big', T('raid.fx.rage', { b: bossName(b) }));
    else if (e.k === 'summon') popFx('surge', T('raid.fx.summon', { m: T('raid.skin.' + e.nick) }));
    else if (e.k === 'mdown') popFx('broke', T('raid.fx.mdown', { m: T('raid.skin.' + e.nick) }));
    else if (e.k === 'weak') popFx('lead', T('raid.fx.weak', { t: typeName(e.nick) }));
    else if (e.k === 'seal') popFx('surge', T('raid.fx.seal', { t: typeName(e.nick) }));
    else if (e.k === 'heroOn') popFx('lead', e.nick === myNick() ? T('raid.fx.heroYou', { n: RAID_GIM.heroMul }) : T('raid.fx.hero', { who: who(e.nick) }), 2800);
  });
}
function raidDanger(b, bd) {
  const r = bd.raid; if (!r) return;
  if (r.big && !r.out) fxDanger(`<b class="fx-t">${H('raid.fx.bigComing', { b: bossName(b) })}</b><span class="fx-sec">${Math.ceil(r.big.in / 1000)}</span>
    <div class="fx-gauge ${r.big.got >= r.big.need ? 'full' : ''}"><i style="width:${Math.min(100, r.big.got / r.big.need * 100)}%"></i></div><small>${H(r.big.got >= r.big.need ? 'raid.fx.ready' : 'raid.fx.gauge', { g: r.big.got, n: r.big.need })}</small><small>${H('raid.fx.hint')}</small>`);
  else fxDanger(null);
}

/* ---------- what the student does ---------- */
const actions = {
  btJoin() {
    const b = battleOf(); if (!b) return;
    const m = me(b); m.joined = true; keep(m);
    X.BE.logAttempt(btJoinRow(X.S.cls.id, b.id));
    X.toast(T('bt.joined')); X.render();
  },
  btPick(el) {
    const b = battleOf(); if (!b || btPhase(b, X.now()) !== 'run') return;
    const m = me(b); if (m.cur || m.fb || m.wait > X.now()) return;
    const card = btCards(b).find(c => `${c.type}:${c.tier}` === el.dataset.k); if (!card) return;
    const sl = sealNow(b); if (sl && sl.type === card.type) { X.toast(T('raid.sealedToast', { t: typeName(card.type) })); return; }
    m.cur = { n: m.n, at: X.now(), q: btQuestion(b, card, myNick(), m.n) }; keep(m);
    X.render(); window.scrollTo(0, 0);
  },
  btAnswer(el) {
    const b = battleOf(); if (!b) return;
    const m = me(b); if (!m.cur || m.fb) return;
    const q = m.cur.q, v = el.dataset.id, ok = v === q.answer, at = X.now(), ms = at - m.cur.at;
    X.BE.logAttempt(btRow(X.S.cls.id, b.id, m.cur.n, q, v, ok, ms));
    if (X.record) X.record(q.id, ok);   // the learning record: a missed term goes to today's review
    m.tried++; m.n = m.cur.n + 1; m.log.push({ q, v, ok }); if (m.log.length > 80) m.log.shift();
    if (ok) {
      m.streak++; m.ok++; m.by[q.type] = (m.by[q.type] || 0) + 1;
      const p = btPoints(b, { type: q.type, tier: q.tier, ms, streak: m.streak, at });
      m.pts += p.pts; m.fb = { ok, q, pts: p.pts, speed: p.speed, streakB: p.streak, streak: m.streak, last: p.last, weak: weakNow(b) === q.type };
      setTimeout(() => { const mm = me(b); if (mm.fb && mm.fb.ok) { mm.fb = null; keep(mm); if (X.S.route.view === 'battle') X.render(); } }, 1300);
    } else { m.streak = 0; m.fb = { ok, q, v }; m.wait = at + BT_WRONG_WAIT; }
    m.cur = null; keep(m); X.render();
  },
  btNext() { const b = battleOf(); if (!b) return; const m = me(b); if (m.wait > X.now()) return; m.fb = null; keep(m); X.render(); }
};

/* ---------- the clock: the countdown, the timer, the wait after a wrong answer, the phase changes ---------- */
let lastPh = null;
setInterval(() => {
  if (!X || X.S.route.view !== 'battle') { if (X && lastPh) { lastPh = null; fxOff(); } return; }
  const b = battleOf(), ph = b ? btPhase(b, X.now()) : null;
  if (ph !== lastPh) { lastPh = ph; X.render(); return; }
  if (!b) return;
  const c = document.getElementById('bt-count'); if (c) c.textContent = Math.max(0, Math.ceil((b.start - X.now()) / 1000));
  const t = document.getElementById('bt-timer'); if (t) { t.lastChild.textContent = mmss(b.end - X.now()); t.classList.toggle('hot', b.end - X.now() < 30000); }
  const m = me(b), w = m.wait - X.now();
  const wt = document.getElementById('bt-wait'); if (wt) { if (w <= 0) X.render(); else wt.textContent = Math.ceil(w / 1000); }
  const wf = document.getElementById('bt-wait-t'); if (wf) { if (w <= 0 && wf.textContent) X.render(); else if (w > 0) wf.innerHTML = H('bt.waitNote', { n: Math.ceil(w / 1000) }); }
}, 250);
/* number keys 1–4 answer */
export function battleKey(e) {
  if (X.S.route.view !== 'battle' || !/^[1-4]$/.test(e.key)) return false;
  const b = battleOf(); if (!b) return false;
  const m = me(b); if (!m.cur || m.fb) return false;
  const v = m.cur.q.opts[+e.key - 1]; if (v === undefined) return false;
  actions.btAnswer({ dataset: { id: v } }); return true;
}
