/* =========================================================
 * battle.js — クイズバトル (the quiz battle): the rules and the arithmetic, nothing drawn (tools/check.mjs tests them).
 * The screens: battle-st.js (students), battle-tc.js (the teacher). Made after SQL Practice's battle (Tomo0916/sql-practice).
 *
 * The teacher picks a range and a time and starts. Until the time is up each student picks a card again and again:
 * a kind of question × a chapter (the later the chapter, the harder). One try; a wrong answer waits BT_WRONG_WAIT.
 *   mode 'team'  teams (random, or even by skill); a team's score = the average of the members who took part
 *        'solo'  everyone for themselves
 *        'raid'  ボス戦: the whole class against one boss (the CPU or the teacher)
 * The battle lives in net_classes.battle (the teacher writes it):
 *   { id, mode, range, sec, teams, assign: { user_id: team }, assignN: { nickname: team } (for the students' screens), bonus: { streak, speed, last }, state: 'ready' | 'run' | 'done',
 *     start, end (ms, the server's clock), n (students in the class at the start), boss: 'cpu' | 'teacher', level, skin,
 *     acts: [{ k, at }] (the teacher boss's moves), result (what the students see at the end) }
 * The answers are rows of net_attempts: kind 'battle', seed = battle id, pos = the student's question number, ms = time taken;
 * qid 'join' = the student opened the battle. The live board goes from the teacher's page by broadcast (nothing is stored).
 * ========================================================= */
import { WORD_BY_ID } from './words.js';
import { SCENE_BY_ID } from './scenes.js';
import { FACT_BY_ID } from './facts.js';
import { chapterOf } from './groups.js';
import { wordsIn, isRange, makeQuestion, sceneQuestion, factQuestion, scenesIn, factsIn } from './quiz.js';
import { seededRandom } from './ui.js';

export const BT_MODES = ['team', 'solo', 'raid'];
/* the kinds of question, easy → hard: 説明→用語 · 例→用語 · 用語→説明 · 場面 · 数字・順番 */
export const BT_TYPES = ['d2t', 'tip2t', 't2d', 's2t', 'fact'];
/* points: the kind × the chapter's difficulty (★1–5 = chapter 1–5) */
export const BT_PTS = {
  d2t: [20, 25, 30, 35, 40],
  tip2t: [25, 30, 35, 40, 50],
  t2d: [30, 35, 40, 50, 60],
  s2t: [40, 50, 60, 70, 80],
  fact: [50, 60, 70, 85, 100]
};
export const BT_SECS = [180, 300, 420, 600];
export const BT_WRONG_WAIT = 5000;   // a wrong answer: this long before the next card (guessing does not pay)
export const BT_TEAM_COLORS = ['#e5484d', '#3e63dd', '#d99a00', '#30a46c', '#8e4ec6', '#f76b15'];
export const BT_MAX_TEAMS = BT_TEAM_COLORS.length;
export const BT_COUNT = 5000;        // the countdown before the start
export const btNewId = () => Math.random().toString(36).slice(2, 8).padEnd(6, '0');
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
/** the battle of a class row (net_classes.battle), checked: null if none */
export const btOf = row => { const b = row && row.battle; return b && typeof b === 'object' && /^[a-z0-9]{1,12}$/.test(String(b.id)) && BT_MODES.includes(b.mode) ? b : null; };
/** 'ready' (set, not started) · 'count' (starting in a moment) · 'run' · 'done' */
export function btPhase(b, now) {
  if (!b) return null;
  if (b.state === 'done') return 'done';
  if (b.state !== 'run') return 'ready';
  return b.end && now >= b.end ? 'done' : now < b.start ? 'count' : 'run';
}

/* ---------- the cards: a kind × a chapter ---------- */
const tierOfWord = id => clamp(chapterOf((WORD_BY_ID[id] || {}).lesson) || 1, 1, 5);
/** the points of a kind of question from a chapter (★1–5) */
export const btPts = (type, tier) => (BT_PTS[type] || BT_PTS.d2t)[clamp(tier || 1, 1, 5) - 1];
/** the cards of a battle, cheapest first → [{ type, tier, pts, items }] (items: word ids, or scene / fact ids) */
export function btCards(b) {
  if (!b || !isRange(b.range)) return [];
  const ids = wordsIn(b.range).map(w => w.id), out = new Map();
  const add = (type, word, item) => { const tier = tierOfWord(word), k = `${type}:${tier}`; if (!out.has(k)) out.set(k, { type, tier, pts: btPts(type, tier), items: [] }); out.get(k).items.push(item); };
  ids.forEach(id => ['d2t', 'tip2t', 't2d'].forEach(t => add(t, id, id)));
  scenesIn(ids).forEach(s => add('s2t', s.word, s.id));
  factsIn(ids).forEach(f => add('fact', f.word, f.id));
  return [...out.values()].sort((x, y) => x.pts - y.pts || BT_TYPES.indexOf(x.type) - BT_TYPES.indexOf(y.type) || x.tier - y.tier);
}
/** question n of a student from a card: the same on every device (seeded), another one for each student */
export function btQuestion(b, card, user, n) {
  const rnd = seededRandom(`bt|${b.id}|${user}|${n}|${card.type}|${card.tier}`), item = card.items[Math.floor(rnd() * card.items.length)];
  if (card.type === 's2t') return Object.assign(sceneQuestion(item, rnd), { tier: card.tier });
  if (card.type === 'fact') return Object.assign(factQuestion(item, rnd), { tier: card.tier });
  return Object.assign(makeQuestion(item, card.type, rnd), { tier: card.tier });
}
/** the kind of question of a row's qid (d2t:hub · s:hub3 · f:macbits) */
export const btTypeOfQid = qid => { const s = String(qid || ''); return s.startsWith('s:') ? 's2t' : s.startsWith('f:') ? 'fact' : BT_TYPES.includes(s.split(':')[0]) ? s.split(':')[0] : null; };
/** the chapter (★) of a row: from its word */
export const btTierOfRow = a => tierOfWord(a.word);

/* ---------- the rows ---------- */
export const btJoinRow = (classId, bid) => ({ class_id: classId, word: '_', qid: 'join', kind: 'battle', seed: bid, pos: null, choice: null, ok: true });
export const btRow = (classId, bid, n, q, choice, ok, ms) => ({ class_id: classId, word: q.id, qid: q.scene ? 's:' + q.scene : q.fact ? 'f:' + q.fact : q.type + ':' + q.id,
  kind: 'battle', seed: bid, pos: n, choice: String(choice).slice(0, 40), ok: !!ok, ms: Number.isFinite(ms) ? clamp(Math.round(ms), 0, 3600000) : null });
const isMine = (b, a) => a && a.kind === 'battle' && a.seed === b.id;

/* ---------- bonuses (battle.bonus = { streak, speed, last }) ----------
 *   streak  連続正解: + 5 from 3 right answers in a row, + 10 from 5 (a wrong answer starts again)
 *   speed   スピード: + up to half the points, less the longer it took (nothing at BT_SPEED_REF of its kind)
 *   last    ラスト1分: everything × 2 in the last minute (and the board is hidden then) */
export const BT_BONUS_KEYS = ['streak', 'speed', 'last'];
export const BT_SPEED_REF = { d2t: 14000, tip2t: 16000, t2d: 18000, s2t: 24000, fact: 24000 };
export const BT_STREAK = [[5, 10], [3, 5]];
export const BT_LAST_MS = 60000;
export const btBonusOf = b => Object.fromEntries(BT_BONUS_KEYS.map(k => [k, !!(b && b.bonus && b.bonus[k])]));
/* the last minute counts from the planned end (battle.lastFrom, set at the start and moved by +1 min): ending early does not move it */
export const btLastFrom = b => (Number.isFinite(b.lastFrom) ? b.lastFrom : (b.end || 0) - BT_LAST_MS);
export const btLastMinute = (b, now) => !!(btBonusOf(b).last && b.end && now >= btLastFrom(b) && now < b.end);
/** the points of one right answer x = { type, tier, ms, streak, at } → { pts, base, speed, streak, last } */
export function btPoints(b, x) {
  const bo = btBonusOf(b), base = btPts(x.type, x.tier);
  const speed = bo.speed && Number.isFinite(x.ms) ? Math.round(base * 0.5 * Math.max(0, 1 - x.ms / (BT_SPEED_REF[x.type] || 18000))) : 0;
  const streak = bo.streak ? ((BT_STREAK.find(([n]) => (x.streak || 0) >= n) || [0, 0])[1]) : 0;
  const last = !!(bo.last && b.end && x.at >= btLastFrom(b) && x.at <= b.end + 3000);
  return { pts: (base + speed + streak) * (last ? 2 : 1), base, speed, streak, last };
}
/** every answer of a battle in time order (each question once), with the run of right answers and the points:
 *  [{ user, n, type, tier, word, ok, ms, at, streak, pts }] — answers after the end (+3 s) do not count */
export function btAnswers(b, rows) {
  const seen = new Set(), run = new Map(), out = [];
  (rows || []).filter(a => isMine(b, a) && a.qid !== 'join' && Number.isInteger(a.pos))
    .map(a => ({ user: a.user_id, n: a.pos, type: btTypeOfQid(a.qid), tier: btTierOfRow(a), word: a.word, qid: a.qid, choice: a.choice, ok: !!a.ok, ms: Number.isFinite(a.ms) ? a.ms : null, at: Date.parse(a.created_at) || a.at || 0 }))
    .filter(x => x.type && (!b.start || x.at >= b.start - 3000) && (!b.end || x.at <= b.end + 3000))
    .sort((x, y) => x.at - y.at).forEach(x => {
      const k = x.user + '|' + x.n; if (seen.has(k)) return; seen.add(k);
      if (!x.ok) { run.set(x.user, 0); out.push(Object.assign(x, { streak: 0, pts: 0 })); return; }
      const streak = (run.get(x.user) || 0) + 1; run.set(x.user, streak);
      out.push(Object.assign(x, { streak, pts: btPoints(b, Object.assign({}, x, { streak })).pts }));
    });
  return out;
}
/** who took part: opened the battle or answered */
export const btPlayers = (b, rows) => new Set((rows || []).filter(a => isMine(b, a)).map(a => a.user_id));
/** each student's points: user → { pts, ok, tried, last } */
export function btScores(b, rows) {
  const out = new Map(), get = u => { let s = out.get(u); if (!s) out.set(u, s = { pts: 0, ok: 0, tried: 0, last: 0 }); return s; };
  btPlayers(b, rows).forEach(get);
  btAnswers(b, rows).forEach(x => { const s = get(x.user); s.tried++; if (x.ok) { s.pts += x.pts; s.ok++; s.last = Math.max(s.last, x.at); } });
  return out;
}
/** the results: { people: [{ user, nick, t, pts, ok, tried }] best first, teams: [{ t, n, sum, avg, mvp, members }] best first } */
export function btResults(b, rows, members) {
  const nick = new Map((members || []).map(m => [m.user_id, m.nickname])), sc = btScores(b, rows);
  const people = [...sc].filter(([u]) => nick.has(u)).map(([u, s]) => Object.assign({ user: u, nick: nick.get(u), t: b.mode === 'team' && b.assign && Number.isInteger(b.assign[u]) ? b.assign[u] : -1 }, s))
    .sort((x, y) => y.pts - x.pts || y.ok - x.ok || (x.last || Infinity) - (y.last || Infinity) || String(x.nick).localeCompare(String(y.nick)));
  const teams = b.mode === 'team' && b.teams > 0 ? Array.from({ length: b.teams }, (_, t) => {
    const ms = people.filter(p => p.t === t), sum = ms.reduce((s, p) => s + p.pts, 0);
    return { t, n: ms.length, sum, avg: ms.length ? Math.round(sum / ms.length * 10) / 10 : 0, mvp: ms.length && ms[0].pts > 0 ? ms[0].nick : null, members: ms };
  }).sort((x, y) => y.avg - x.avg || y.sum - x.sum || x.t - y.t) : [];
  return { people, teams };
}
/** places with ties (1, 2, 2, 4 …) of a sorted list */
export function places(list, val) { const out = []; list.forEach((x, i) => { out.push(i && val(x) === val(list[i - 1]) ? out[i - 1] : i + 1); }); return out; }
/** what the students see at the end (battle.result): small */
export function btPublish(b, res, raid) {
  const p = x => ({ user: x.user, nick: x.nick, pts: x.pts, ok: x.ok, t: x.t });
  return { at: Date.now(), people: res.people.slice(0, 60).map(p), teams: res.teams.map(tm => ({ t: tm.t, n: tm.n, avg: tm.avg, mvp: tm.mvp })), ...(raid ? { raid: { win: !!(raid.out && raid.out.win), why: raid.out ? raid.out.why : 'time', max: raid.max, dmg: raid.dmg, party: raid.party, lastHit: raid.lastHit || null } } : {}) };
}

/* ---------- teams ----------
 * user → team: the ones already in a team stay; each other one goes to a team with the fewest members.
 * skill (user → 0..1, e.g. the share of right answers): the strongest first, each to the weakest of the smallest teams. */
export function btAssign(users, teams, seed, old = {}, skill = null) {
  const rnd = seededRandom(`btteam|${seed}`), out = {}, size = Array(teams).fill(0), sum = Array(teams).fill(0), sk = u => (skill && skill.get(u)) || 0;
  const pick = a => a[Math.floor(rnd() * a.length)];
  users.forEach(u => { const t = old[u]; if (Number.isInteger(t) && t >= 0 && t < teams) { out[u] = t; size[t]++; sum[t] += sk(u); } });
  let rest = users.filter(u => out[u] === undefined).map(u => [u, rnd()]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  if (skill) rest = rest.map((u, i) => [u, i]).sort((a, b) => sk(b[0]) - sk(a[0]) || a[1] - b[1]).map(x => x[0]);
  rest.forEach(u => {
    const min = Math.min(...size), cands = size.map((s, i) => (s === min ? i : -1)).filter(i => i >= 0);
    const tm = skill ? pick(cands.filter(i => sum[i] <= Math.min(...cands.map(j => sum[j])) + 1e-9)) : pick(cands);
    out[u] = tm; size[tm]++; sum[tm] += sk(u);
  });
  return out;
}

/* ---------- ボス戦 (mode 'raid') ----------
 *  - Every right answer hits the boss for its points. The boss's HP grows with the students (per head × minutes × the level),
 *    counting at least 3/4 of the class at the start, so the first ones in cannot win alone.
 *  - The class shares one HP (100). A wrong answer: the level's counter ÷ the students.
 *  - CPU boss: attacks every 30 s (shown 5 s before); 1 in 3 is a 必殺技 (× 2.5), shown 10 s before. If the class deals
 *    enough in those 10 s (per student), the boss flinches (ひるむ): half damage.
 *  - 先生 boss: the teacher attacks, starts a 必殺技 (lands 10 s later), heals the boss or guards (half damage 15 s).
 *  - The boss falls: the class wins; the class's HP 0 or the time up: the boss wins.
 * Everything comes from the rows and the teacher's moves, so every screen works out the same. */
export const RAID_BOSSES = ['cpu', 'teacher'];
export const RAID_LEVELS = ['easy', 'normal', 'hard'];
export const RAID_LV = { easy: { rate: 110, atk: 0.4, ctr: 2 }, normal: { rate: 160, atk: 0.6, ctr: 3 }, hard: { rate: 220, atk: 0.8, ctr: 5 } };
export const RAID_PARTY = 100;
export const RAID_EVERY = 30000, RAID_WARN = 5000, RAID_MIN_SHARE = 0.75;
export const RAID_BIG = { chance: 3, mul: 2.5, warn: 10000, need: 40 };
export const RAID_SKILLS = { atk: { cd: 30000, dmg: 8 }, big: { cd: 120000, dmg: 20 }, heal: { cd: 60000, part: 0.06 }, guard: { cd: 60000, ms: 15000 } };
export const RAID_SKILL_KEYS = Object.keys(RAID_SKILLS);
export const raidLevel = b => (RAID_LV[b && b.level] ? b.level : 'normal');
const fnv = s => { let h = 2166136261 >>> 0; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619) >>> 0; } return h; };
const attacks = b => Math.max(1, Math.floor((b.sec || 300) * 1000 / RAID_EVERY));
export const raidIsBig = (b, i) => fnv(`${b.id}|big|${i}`) % RAID_BIG.chance === 0;
export const raidCpuDmg = b => Math.max(1, Math.round(RAID_PARTY * RAID_LV[raidLevel(b)].atk / (1 + (RAID_BIG.mul - 1) / RAID_BIG.chance) / attacks(b)));
export const raidBigDmg = b => (b.boss === 'teacher' ? RAID_SKILLS.big.dmg : Math.round(raidCpuDmg(b) * RAID_BIG.mul));
export const raidBigNeed = n => Math.ceil(Math.max(1, n) * RAID_BIG.need / 10) * 10;
export const raidMax = (b, n) => Math.max(100, Math.round(Math.max(1, n) * RAID_LV[raidLevel(b)].rate * (b.sec || 300) / 60 / 10) * 10);
const actsOf = b => (Array.isArray(b && b.acts) ? b.acts.filter(x => x && RAID_SKILLS[x.k] && Number.isFinite(x.at)) : []);
/** the CPU's attack i (1, 2, …): when, and whether it is a 必殺技 */
const cpuAtk = (b, i) => ({ at: b.start + i * RAID_EVERY, big: raidIsBig(b, i) });
/** ms until the teacher can use a move again (0 = now) */
export function raidCooldown(b, k, now) {
  const last = actsOf(b).filter(x => x.k === k).reduce((m, x) => Math.max(m, x.at), 0);
  return RAID_SKILLS[k] ? Math.max(0, last + RAID_SKILLS[k].cd - now) : Infinity;
}
/**
 * The fight now: { n, max, dmg, hp, party, out: null | { win, at, why: 'boss' | 'party' | 'time' }, lastHit, guard (ms left),
 *   next (ms to the CPU's next attack), big: null | { in, need, got, d }, top: [{ user, nick, d }], log: [{ k, nick, d, at }] }
 */
export function raidState(b, rows, members, now) {
  const lv = RAID_LV[raidLevel(b)], nick = new Map((members || []).map(m => [m.user_id, m.nickname])), t0 = b.start || 0, tEnd = Math.min(b.end || now, now);
  const who = new Set([...btPlayers(b, rows)].filter(u => nick.has(u))), ev = [], cpu = b.boss !== 'teacher';
  btAnswers(b, rows).forEach(x => { if (nick.has(x.user) && x.at >= t0 && x.at <= tEnd + 3000) ev.push({ at: x.at, k: x.ok ? 'hit' : 'miss', u: x.user, d: x.pts }); });
  if (!cpu) actsOf(b).forEach(x => {
    if (x.at < t0) return;
    if (x.k === 'big') { if (x.at + RAID_BIG.warn <= tEnd) ev.push({ at: x.at + RAID_BIG.warn, k: 'big', d: raidBigDmg(b) }); }
    else if (x.at <= tEnd) ev.push({ at: x.at, k: x.k, d: x.k === 'atk' ? RAID_SKILLS.atk.dmg : 0 });
  });
  if (cpu && t0) for (let i = 1; ; i++) { const a = cpuAtk(b, i); if (a.at > tEnd || a.at > (b.end || Infinity)) break; ev.push({ at: a.at, k: a.big ? 'big' : 'atk', d: a.big ? raidBigDmg(b) : raidCpuDmg(b) }); }
  ev.sort((x, y) => x.at - y.at);
  const n = Math.max(1, who.size, Math.ceil((+b.n || 0) * RAID_MIN_SHARE)), max = raidMax(b, n), need = raidBigNeed(n), by = new Map(), log = [], hits = [];
  const dealtIn = (from, to) => hits.reduce((s, h) => s + (h.at >= from && h.at < to ? h.d : 0), 0);
  let dmg = 0, party = RAID_PARTY, guardTo = 0, out = null, lastHit = null;
  for (const e of ev) {
    if (e.k === 'hit') {
      const d = e.at < guardTo ? Math.ceil(e.d / 2) : e.d;
      dmg += d; hits.push({ at: e.at, d }); by.set(e.u, (by.get(e.u) || 0) + d); log.push({ k: 'hit', nick: nick.get(e.u), d, at: e.at });
      if (dmg >= max) { out = { win: true, at: e.at, why: 'boss' }; lastHit = nick.get(e.u); break; }
    } else if (e.k === 'miss') party -= lv.ctr / n;
    else if (e.k === 'atk') { party -= e.d; log.push({ k: 'atk', d: e.d, at: e.at }); }
    else if (e.k === 'big') { const broke = dealtIn(e.at - RAID_BIG.warn, e.at) >= need, d = broke ? Math.ceil(e.d / 2) : e.d; party -= d; log.push({ k: broke ? 'broke' : 'big', d, at: e.at }); }
    else if (e.k === 'heal') { const d = Math.min(dmg, Math.round(max * RAID_SKILLS.heal.part)); dmg -= d; log.push({ k: 'heal', d, at: e.at }); }
    else if (e.k === 'guard') { guardTo = e.at + RAID_SKILLS.guard.ms; log.push({ k: 'guard', d: 0, at: e.at }); }
    if (party <= 0.001) { out = { win: false, at: e.at, why: 'party' }; break; }
  }
  if (!out && b.end && now >= b.end) out = { win: false, at: b.end, why: 'time' };
  let next = null, big = null;
  if (!out && t0 && now >= t0) {
    if (cpu) {
      const i = Math.floor((now - t0) / RAID_EVERY) + 1, a = cpuAtk(b, i);
      if (!b.end || a.at <= b.end) { next = a.at - now; if (a.big && next <= RAID_BIG.warn) big = { in: next, need, got: dealtIn(a.at - RAID_BIG.warn, now), d: raidBigDmg(b) }; }
    } else {
      const x = actsOf(b).filter(a => a.k === 'big' && a.at <= now && a.at + RAID_BIG.warn > now).pop();
      if (x) big = { in: x.at + RAID_BIG.warn - now, need, got: dealtIn(x.at, now), d: raidBigDmg(b) };
    }
  }
  const top = [...by].map(([u, d]) => ({ user: u, nick: nick.get(u), d })).sort((x, y) => y.d - x.d || String(x.nick).localeCompare(String(y.nick)));
  return { n, max, dmg: Math.min(dmg, max), hp: Math.max(0, max - dmg), party: Math.max(0, Math.ceil(party)), out, lastHit, guard: Math.max(0, guardTo - now), next, big, top, log: log.slice(-6) };
}

/* ---------- the live board: from the teacher's page to the students (a broadcast every 2 s) ---------- */
export function btBoard(b, rows, members, now) {
  const res = btResults(b, rows, members), hide = btLastMinute(b, now);
  const board = { bid: b.id, at: now, hide, teams: res.teams.map(tm => ({ t: tm.t, n: tm.n, avg: tm.avg })), top: res.people.slice(0, 5).map(p => ({ nick: p.nick, pts: p.pts, t: p.t })), rank: {} };
  const pl = places(res.people, p => p.pts); res.people.forEach((p, i) => { board.rank[p.nick] = [pl[i], p.pts]; });
  if (b.mode === 'raid') { const st = raidState(b, rows, members, now); board.raid = { hp: st.hp, max: st.max, party: st.party, n: st.n, next: st.next, guard: st.guard, big: st.big, out: st.out ? (st.out.win ? 'win' : 'lose') : null, log: st.log }; }
  if (hide) { board.teams = board.teams.map(tm => ({ t: tm.t, n: tm.n, avg: null })); board.top = []; }
  return board;
}
/** a board that came over the network, checked (null if not one) */
export function btBoardClean(x) {
  if (!x || typeof x !== 'object' || typeof x.bid !== 'string') return null;
  const num = (v, lo, hi) => clamp(Number.isFinite(+v) ? +v : 0, lo, hi);
  const r = x.raid && typeof x.raid === 'object' ? x.raid : null;
  return { bid: x.bid, hide: !!x.hide,
    teams: (Array.isArray(x.teams) ? x.teams : []).slice(0, BT_MAX_TEAMS).map(t => ({ t: num(t.t, 0, BT_MAX_TEAMS - 1), n: num(t.n, 0, 999), avg: t.avg == null ? null : num(t.avg, 0, 1e6) })),
    top: (Array.isArray(x.top) ? x.top : []).slice(0, 5).map(p => ({ nick: String(p.nick || '').slice(0, 30), pts: num(p.pts, 0, 1e6), t: num(p.t, -1, BT_MAX_TEAMS) })),
    rank: x.rank && typeof x.rank === 'object' ? x.rank : {},
    raid: r ? { hp: num(r.hp, 0, 1e7), max: num(r.max, 1, 1e7), party: num(r.party, 0, RAID_PARTY), n: num(r.n, 0, 999), next: r.next == null ? null : num(r.next, 0, RAID_EVERY), guard: num(r.guard, 0, RAID_SKILLS.guard.ms),
      big: r.big && typeof r.big === 'object' ? { in: num(r.big.in, 0, RAID_BIG.warn), need: num(r.big.need, 1, 1e6), got: num(r.big.got, 0, 1e6), d: num(r.big.d, 0, RAID_PARTY) } : null,
      out: r.out === 'win' || r.out === 'lose' ? r.out : null,
      log: (Array.isArray(r.log) ? r.log : []).slice(-6).filter(e => e && ['hit', 'atk', 'big', 'broke', 'heal', 'guard'].includes(e.k)).map(e => ({ k: e.k, nick: String(e.nick || '').slice(0, 30), d: num(e.d, 0, 1e5), at: num(e.at, 0, 9e15) })) } : null };
}
