/* =========================================================
 * battle-st.js — クイズバトル on the student page (#/battle): join, wait with the team, the countdown,
 * pick a card (kind × chapter) again and again until the time is up, the boss of the ボス戦, the results.
 * The rules: battle.js. The answers go to the class log; the teacher's page adds them up and sends the live board back.
 * ========================================================= */
import { btOf, btPhase, btCards, btQuestion, btRow, btJoinRow, btPoints, btBonusOf, btLastMinute, btBoardClean, places,
  BT_TEAM_COLORS, BT_WRONG_WAIT, RAID_PARTY, RAID_SKILLS, raidCpuDmg } from './battle.js';
import { raidSVG, raidSkin } from './battle-art.js';
import { fxDanger, fxHit, fxOff } from './battle-fx.js';

/* from student.js: { S, H, T, bi, esc, I, qBox, qOpt, now, BE, Store, render, toast, actions } */
let X = null;
export function installBattle(ctx) { X = ctx; Object.assign(ctx.actions, actions); }
const H = (k, v) => X.H(k, v), T = (k, v) => X.T(k, v), esc = s => X.esc(s);
const mmss = ms => { const v = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`; };
const stars = n => '★'.repeat(n) + '<span class="st-off">' + '★'.repeat(5 - n) + '</span>';
export const battleOf = () => btOf(X.S.klass);
export const battlePhase = () => btPhase(battleOf(), X.now());
const teamName = t => H('bt.team.' + t);
const teamChip = t => `<span class="bt-team" style="--tc:${BT_TEAM_COLORS[t]}">${teamName(t)}</span>`;

/* ---------- this device's run of the battle (kept, so a reload goes on) ---------- */
const KEY = 'netw.bt';
function me(b) {
  let m = X.Store.get(KEY, null);
  if (!m || m.bid !== b.id) m = { bid: b.id, joined: false, n: 0, pts: 0, ok: 0, tried: 0, streak: 0, cur: null, fb: null, wait: 0, sent: false };
  return m;
}
const keep = m => X.Store.set(KEY, m);
/* the team: the teacher's assignment by nickname (battle.assignN; the device does not know its user id) */
const teamFromBoard = b => (b.assignN && X.S.cls && Number.isInteger(b.assignN[X.S.cls.nick]) ? b.assignN[X.S.cls.nick] : -1);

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
  const old = X.S.btBoard; X.S.btBoard = bd;
  if (X.S.route.view !== 'battle') return;
  fxFromBoard(b, old, bd);
  drawLive();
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
  if (ph === 'ready') return `<main class="wrap narrow bt-page"><section class="card bt-wait">${headHTML(b)}${whoHTML(b)}<p class="bt-soon">${H('bt.wait', { m: Math.round((b.sec || 300) / 60) })}</p>${rulesHTML(b)}</section></main>`;
  if (ph === 'count') return `<main class="wrap narrow bt-page"><section class="card bt-wait">${headHTML(b)}${whoHTML(b)}<div class="countdown" id="bt-count">${Math.max(0, Math.ceil((b.start - X.now()) / 1000))}</div><p class="bt-soon">${H('bt.soon')}</p></section></main>`;
  return runHTML(b, m);
}
const headHTML = (b, plain) => `<div class="bt-head">${b.mode === 'raid' && !plain ? raidSVG(b, 64) : `<span class="bt-ico">${X.I.flag}</span>`}<div><h1>${H('bt.title')}</h1><span class="muted">${H('bt.mode.' + b.mode)} · ${esc(X.rangeLabel(b.range))} · ${H('bt.minN', { n: Math.round((b.sec || 300) / 60) })}</span></div></div>`;
function whoHTML(b) {
  if (b.mode === 'team') { const t = teamFromBoard(b); return t >= 0 ? `<p class="bt-you">${H('bt.youAre')} ${teamChip(t)}</p><p class="muted small">${H('bt.avgNote')}</p>` : `<p class="muted">${H('bt.noTeam')}</p>`; }
  if (b.mode === 'raid') return `<p class="bt-you">${H('raid.vs', { b: T('raid.skin.' + raidSkin(b)) })}</p>`;
  return `<p class="bt-you">${H('bt.soloLead')}</p>`;
}
function rulesHTML(b) {
  const bo = btBonusOf(b), on = Object.keys(bo).filter(k => bo[k]);
  const raid = b.mode === 'raid' ? `<ul class="bt-rules">${['hit', 'hp', 'miss', b.boss === 'teacher' ? 'teacher' : 'cpu', 'big', 'end'].map(k => `<li>${H('raid.r.' + k, { d: b.boss === 'teacher' ? RAID_SKILLS.atk.dmg : raidCpuDmg(b) })}</li>`).join('')}</ul>` : '';
  return `<div class="bt-rulebox"><h2>${H('bt.rules')}</h2><ul class="bt-rules"><li>${H('bt.r.cards')}</li><li>${H('bt.r.wrong', { n: BT_WRONG_WAIT / 1000 })}</li></ul>${raid}
    ${on.length ? `<h3>${H('bt.bonus')}</h3><ul class="bt-rules">${on.map(k => `<li><b>${H('bt.bonus.' + k)}</b> ${H('bt.bonusD.' + k)}</li>`).join('')}</ul>` : ''}</div>`;
}
function joinHTML(b, ph) {
  return `<main class="wrap narrow bt-page"><section class="card bt-wait">${headHTML(b)}
    <p class="bt-soon">${H(ph === 'ready' ? 'bt.joinLead' : 'bt.joinLate')}</p>
    <div class="row-btns"><button class="btn btn-primary btn-lg" data-act="btJoin">${X.I.flag}${H('bt.join')}</button></div>
    <p class="muted small">${H('bt.joinNote')}</p>${rulesHTML(b)}</section></main>`;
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
function liveHTML(b, m) {
  const bd = X.S.btBoard && X.S.btBoard.bid === b.id ? X.S.btBoard : null;
  if (b.mode === 'raid') return raidLiveHTML(b, bd);
  if (!bd) return `<div class="bt-live muted small">${H('bt.liveWait')}</div>`;
  if (bd.hide) return `<div class="bt-live hidden"><b>${H('bt.hiddenBig')}</b><span class="muted small">${H('bt.hidden')}</span></div>`;
  const r = bd.rank[X.S.cls.nick];
  if (b.mode === 'team') {
    const max = Math.max(1, ...bd.teams.map(t => t.avg || 0)), mine = teamFromBoard(b), pl = places(bd.teams, t => t.avg);
    return `<div class="bt-live"><ol class="bt-teams">${bd.teams.map((t, i) => `<li class="${t.t === mine ? 'me' : ''}" style="--tc:${BT_TEAM_COLORS[t.t]}"><span class="bt-pl">${pl[i]}</span>${teamName(t.t)}<span class="bt-tbar"><i style="width:${(t.avg || 0) / max * 100}%"></i></span><b>${t.avg ?? '–'}</b></li>`).join('')}</ol></div>`;
  }
  return `<div class="bt-live"><p>${r ? H('bt.rankSolo', { n: r[0], m: Object.keys(bd.rank).length }) : ''}</p><ol class="bt-top">${bd.top.map(p => `<li><b>${esc(p.nick)}</b><span>${p.pts}</span></li>`).join('')}</ol></div>`;
}
function raidLiveHTML(b, bd) {
  const r = bd && bd.raid;
  if (!r) return `<div class="bt-live raid-live">${raidSVG(b, 56)}<span class="muted small">${H('bt.liveWait')}</span></div>`;
  const hp = r.hp / r.max * 100, party = r.party / RAID_PARTY * 100;
  return `<div class="bt-live raid-live ${r.big ? 'big' : ''} ${r.guard ? 'guard' : ''}">${raidSVG(b, 64)}
    <div class="raid-bars"><div class="raid-bar boss"><span>${H('raid.skin.' + raidSkin(b))}</span><i style="width:${hp}%"></i><b>${r.hp} / ${r.max}</b></div>
      <div class="raid-bar party"><span>${H('raid.party')}</span><i style="width:${party}%"></i><b>${r.party} / ${RAID_PARTY}</b></div>
      <div class="muted small">${r.big ? H('raid.charging', { n: Math.ceil(r.big.in / 1000), d: r.big.d }) : r.guard ? H('raid.guarding', { n: Math.ceil(r.guard / 1000) }) : r.next != null ? H('raid.nextAtk', { n: Math.ceil(r.next / 1000) }) : ''}</div></div></div>`;
}
function drawLive() {
  const b = battleOf(), el = document.getElementById('bt-live'); if (!b || !el) return;
  el.innerHTML = liveHTML(b, me(b));
}
function cardsHTML(b, m) {
  const cards = btCards(b), wait = m.wait - X.now();
  if (wait > 0) return `<section class="card bt-pause"><p>${H('bt.waitNote', { n: Math.ceil(wait / 1000) })}</p><div class="countdown small" id="bt-wait">${Math.ceil(wait / 1000)}</div></section>`;
  return `<section class="bt-pick"><h2>${H('bt.pick')}</h2><p class="muted small">${H('bt.pickNote', { n: m.ok })}</p>
    <div class="bt-cards">${cards.map(c => `<button class="bt-card t-${c.type}" data-act="btPick" data-k="${c.type}:${c.tier}">
      <span class="bt-cpts">${H('bt.pts', { n: c.pts })}</span><span class="bt-ctype">${H('bt.type.' + c.type)}</span><span class="bt-stars" aria-label="${esc(T('bt.tierAria', { n: c.tier }))}">${stars(c.tier)}</span><span class="muted small">${H('ch.' + c.tier)}</span></button>`).join('')}</div></section>`;
}
function questionHTML(b, m) {
  const q = m.cur.q;
  return `<section class="bt-q"><p class="prompt">${H('quiz.' + q.type)} <span class="bt-qpts">${H('bt.pts', { n: btPoints(b, { type: q.type, tier: q.tier, ms: 0, streak: 0, at: 0 }).base })}</span></p>
    ${X.qBox(q)}
    <div class="opts">${q.opts.map((v, i) => `<button class="opt" data-act="btAnswer" data-id="${esc(v)}"><span class="k">${i + 1}</span>${X.qOpt(q, v, false)}</button>`).join('')}</div></section>`;
}
function fbHTML(b, m) {
  const f = m.fb, q = f.q;
  if (f.ok) return `<section class="card bt-fb ok"><p class="verdict">${X.I.check}${H(b.mode === 'raid' ? 'raid.hitYou' : 'bt.right', { n: f.pts })}</p>
    <div class="bt-chips">${f.speed ? `<span>${H('bt.chip.speed', { n: f.speed })}</span>` : ''}${f.streakB ? `<span>${H('bt.chip.streak', { k: f.streak, n: f.streakB })}</span>` : ''}${f.last ? `<span>${H('bt.chip.last')}</span>` : ''}</div></section>`;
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
  const mine = `<p class="bt-myscore">${H('bt.myScore', { n: m.pts })}</p><p class="muted">${H('bt.myOk', { n: m.ok, m: m.tried })}</p>`;
  if (!res) return `<main class="wrap narrow bt-page"><section class="card bt-wait">${headHTML(b)}<h2 class="bt-end">${H('bt.timeUp')}</h2>${m.joined ? mine : ''}<p class="muted">${H('bt.waitResult')}</p></section></main>`;
  let body = '';
  if (b.mode === 'raid' && res.raid) {
    const r = res.raid, name = T('raid.skin.' + raidSkin(b));
    body = `<div class="raid-end ${r.win ? 'won' : 'lost'}">${raidSVG(b, 120)}<h2>${H(r.win ? 'raid.end.win' : 'raid.end.lose', { b: name })}</h2>
      <p class="muted">${H('raid.end.stats', { d: r.dmg, m: r.max, p: r.party, n: res.people.length })}</p>${r.win && r.lastHit ? `<p>${H('raid.lastHit')}: <b>${esc(r.lastHit)}</b></p>` : ''}</div>
      <h3>${H('raid.dmgBoard')}</h3>${peopleHTML(res.people.slice(0, 10))}`;
  } else if (b.mode === 'team') {
    const pl = places(res.teams, t => t.avg), mine2 = teamFromBoard(b);
    body = `<ol class="bt-res-teams">${res.teams.map((t, i) => `<li class="${t.t === mine2 ? 'me' : ''} ${pl[i] === 1 && t.avg > 0 ? 'win' : ''}" style="--tc:${BT_TEAM_COLORS[t.t]}"><span class="bt-pl">${pl[i] === 1 && t.avg > 0 ? '🏆' : pl[i]}</span>${teamName(t.t)}<b>${H('bt.avg', { n: t.avg })}</b><span class="muted small">${H('bt.members', { n: t.n })}${t.mvp ? ' · ' + H('bt.mvp') + ' ' + esc(t.mvp) : ''}</span></li>`).join('')}</ol>`;
  } else body = peopleHTML(res.people.slice(0, 10));
  return `<main class="wrap narrow bt-page"><section class="card bt-wait">${headHTML(b, true)}<h2 class="bt-end">${H('bt.result')}</h2>${body}${m.joined ? mine : ''}
    <div class="row-btns"><a class="btn btn-ghost" href="#/">${H('nav.home')}</a></div></section></main>`;
}
function peopleHTML(list) {
  const pl = places(list, p => p.pts), nick = X.S.cls && X.S.cls.nick;
  return `<ol class="bt-res-people">${list.map((p, i) => `<li class="${p.nick === nick ? 'me' : ''}"><span class="bt-pl">${pl[i] === 1 && p.pts > 0 ? '🏆' : pl[i]}</span><b>${esc(p.nick)}</b><span>${p.pts}</span></li>`).join('')}</ol>`;
}

/* ---------- the effects from the board: the boss's attacks, the 必殺技, the last minute ---------- */
function fxFromBoard(b, old, bd) {
  if (bd.hide && !(old && old.hide)) fxHit('surge', T('bt.fx.last'));
  const r = bd.raid; if (!r) return;
  if (r.big) fxDanger(`<b class="fx-t">${H('raid.fx.bigComing', { b: T('raid.skin.' + raidSkin(b)) })}</b><span class="fx-sec">${Math.ceil(r.big.in / 1000)}</span>
    <div class="fx-gauge ${r.big.got >= r.big.need ? 'full' : ''}"><i style="width:${Math.min(100, r.big.got / r.big.need * 100)}%"></i></div><small>${H(r.big.got >= r.big.need ? 'raid.fx.ready' : 'raid.fx.gauge', { g: r.big.got, n: r.big.need })}</small>`);
  else fxDanger(null);
  const seen = new Set(((old && old.raid && old.raid.log) || []).map(e => e.k + e.at));
  r.log.filter(e => !seen.has(e.k + e.at) && ['atk', 'big', 'broke'].includes(e.k) && X.now() - e.at < 6000).slice(-1).forEach(e => fxHit(e.k, T(e.k === 'atk' ? 'raid.fx.hit' : e.k === 'big' ? 'raid.fx.bigHit' : 'raid.fx.broke', { n: e.d })));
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
    m.cur = { n: m.n, at: X.now(), q: btQuestion(b, card, X.S.cls.nick, m.n) }; keep(m);
    X.render(); window.scrollTo(0, 0);
  },
  btAnswer(el) {
    const b = battleOf(); if (!b) return;
    const m = me(b); if (!m.cur || m.fb) return;
    const q = m.cur.q, v = el.dataset.id, ok = v === q.answer, at = X.now(), ms = at - m.cur.at;
    X.BE.logAttempt(btRow(X.S.cls.id, b.id, m.cur.n, q, v, ok, ms));
    m.tried++; m.n = m.cur.n + 1;
    if (ok) {
      m.streak++; m.ok++;
      const p = btPoints(b, { type: q.type, tier: q.tier, ms, streak: m.streak, at });
      m.pts += p.pts; m.fb = { ok, q, pts: p.pts, speed: p.speed, streakB: p.streak, streak: m.streak, last: p.last };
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
