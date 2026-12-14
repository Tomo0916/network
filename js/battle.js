/* =========================================================
 * battle.js — クイズバトル (the quiz battle): the rules and the arithmetic, nothing drawn (tools/check.mjs tests them).
 * The screens: battle-st.js (students), battle-tc.js (the teacher). Made to the same rules as SQL Practice's battle
 * (Tomo0916/sql-practice js/battle.js · js/raid.js), with the network app's 4-choice questions.
 *
 * The teacher picks a range and a time and starts. Until the time is up each student picks a card again and again:
 * a kind of question × a chapter (the later the chapter, the harder). One try; a wrong answer waits BT_WRONG_WAIT.
 *   mode 'team'  teams (random, or even by skill); a team's score = the average of the members who took part
 *        'solo'  everyone for themselves
 *        'raid'  ボス戦: the whole class against one boss (the CPU or the teacher), with or without tricks (gim)
 * The battle lives in net_classes.battle (the teacher writes it):
 *   { id, mode, range, sec, teams, split, assign: { user_id: team }, assignN: { nickname: team }, bonus: { streak, speed, last },
 *     hideLast (the board is a secret in the last minute), tplay (the teacher solves too: tp = [answers]),
 *     state: 'ready' | 'run' | 'done', start, end, lastFrom (ms, the server's clock), n (students in the class at the start),
 *     boss: 'cpu' | 'teacher', level, skin, gim, auto: { ab, med } (the boss's strength from the students' records),
 *     acts: [{ k, at, v }] (the teacher boss's moves), result (what the students see at the end) }
 * The answers are rows of net_attempts: kind 'battle', seed = battle id, pos = the student's question number, ms = time taken;
 * qid 'join' = the student opened the battle. The live board goes from the teacher's page by broadcast (nothing is stored).
 * net_classes.battle_log keeps the last battles ({ id, start, end, sec, mode }) for even teams and the boss's strength.
 * ========================================================= */
import { WORD_BY_ID } from './words.js';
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
export const BT_WRONG_WAIT = 8000;   // a wrong answer: this long before the next card (guessing does not pay) — as in SQL Practice
export const BT_TEAM_COLORS = ['#e5484d', '#3e63dd', '#d99a00', '#30a46c', '#8e4ec6', '#f76b15'];
export const BT_MAX_TEAMS = BT_TEAM_COLORS.length;
export const BT_COUNT = 5000;        // the countdown before the start
export const BT_TEACHER = '@teacher';   // the teacher in the answers (先生も解く); each screen writes 先生 in its language
export const BT_FEED_N = 6, BT_STREAK_SHOW = 3;
export const btNewId = () => Math.random().toString(36).slice(2, 8).padEnd(6, '0');
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const fnv = s => { let h = 2166136261 >>> 0; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619) >>> 0; } return h; };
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
/** a question again from its qid (d2t:hub · s:hub3 · f:macbits), e.g. for the teacher's 振り返り */
export function btQuestionOf(qid) {
  const s = String(qid || '');
  try {
    if (s.startsWith('s:')) return sceneQuestion(s.slice(2));
    if (s.startsWith('f:')) return factQuestion(s.slice(2));
    const [type, id] = s.split(':'); return BT_TYPES.includes(type) && WORD_BY_ID[id] ? makeQuestion(id, type) : null;
  } catch (e) { return null; }
}
/** the kind of question of a row's qid */
export const btTypeOfQid = qid => { const s = String(qid || ''); return s.startsWith('s:') ? 's2t' : s.startsWith('f:') ? 'fact' : BT_TYPES.includes(s.split(':')[0]) ? s.split(':')[0] : null; };
/** the chapter (★) of a row: from its word */
export const btTierOfRow = a => tierOfWord(a.word);

/* ---------- the rows ---------- */
export const btJoinRow = (classId, bid) => ({ class_id: classId, word: '_', qid: 'join', kind: 'battle', seed: bid, pos: null, choice: null, ok: true });
const qidOf = q => (q.scene ? 's:' + q.scene : q.fact ? 'f:' + q.fact : q.type + ':' + q.id);
export const btRow = (classId, bid, n, q, choice, ok, ms) => ({ class_id: classId, word: q.id, qid: qidOf(q),
  kind: 'battle', seed: bid, pos: n, choice: String(choice).slice(0, 40), ok: !!ok, ms: Number.isFinite(ms) ? clamp(Math.round(ms), 0, 3600000) : null });
/** one answer of the teacher (先生も解く): kept in the battle itself (the teacher is not a member of the class) */
export const btTpOf = (n, q, ok, at, ms) => ({ n, qid: qidOf(q), word: q.id, ok: !!ok, at, ms: Number.isFinite(ms) ? Math.round(ms) : null });
const isMine = (b, a) => a && a.kind === 'battle' && a.seed === b.id;
/** the teacher's answers of a battle, checked */
export const btTp = b => (b && b.tplay && Array.isArray(b.tp) ? b.tp.filter(x => x && Number.isInteger(x.n) && Number.isFinite(x.at) && btTypeOfQid(x.qid)) : []);

/* ---------- bonuses (battle.bonus = { streak, speed, last }) ----------
 *   streak  連続正解: + 5 from 3 right answers in a row, + 10 from 5 (a wrong answer starts again)
 *   speed   スピード: + up to half the points, less the longer it took (nothing at BT_SPEED_REF of its kind)
 *   last    ラスト1分: everything × 2 in the last minute */
export const BT_BONUS_KEYS = ['streak', 'speed', 'last'];
export const BT_SPEED_REF = { d2t: 14000, tip2t: 16000, t2d: 18000, s2t: 24000, fact: 24000 };
export const BT_STREAK = [[5, 10], [3, 5]];
export const BT_LAST_MS = 60000;
export const btBonusOf = b => Object.fromEntries(BT_BONUS_KEYS.map(k => [k, !!(b && b.bonus && b.bonus[k])]));
/* the last minute counts from the planned end (battle.lastFrom, set at the start and moved by +1 min): ending early does not move it */
export const btLastFrom = b => (Number.isFinite(b.lastFrom) ? b.lastFrom : (b.end || 0) - BT_LAST_MS);
export const btLastMinute = (b, now) => !!(btBonusOf(b).last && b.end && now >= btLastFrom(b) && now < b.end);
/** is the board a secret now (the teacher's choice: the last minute)? */
export const btHidden = (b, now) => !!(b && b.hideLast && b.mode !== 'raid' && b.end && now >= btLastFrom(b) && now < b.end);
/** the points of one right answer x = { type, tier, ms, streak, at } → { pts, base, speed, streak, last } */
export function btPoints(b, x) {
  const bo = btBonusOf(b), base = btPts(x.type, x.tier);
  const speed = bo.speed && Number.isFinite(x.ms) ? Math.round(base * 0.5 * Math.max(0, 1 - x.ms / (BT_SPEED_REF[x.type] || 18000))) : 0;
  const streak = bo.streak ? ((BT_STREAK.find(([n]) => (x.streak || 0) >= n) || [0, 0])[1]) : 0;
  const last = !!(bo.last && b.end && x.at >= btLastFrom(b) && x.at <= b.end + 3000);
  return { pts: (base + speed + streak) * (last ? 2 : 1), base, speed, streak, last };
}
/** every answer of a battle in time order (each question once), with the run of right answers and the points:
 *  [{ user, n, type, tier, word, qid, choice, ok, ms, at, streak, pts }] — the teacher's answers too when withTeacher */
export function btAnswers(b, rows, withTeacher = false) {
  const seen = new Set(), run = new Map(), out = [];
  const st = (rows || []).filter(a => isMine(b, a) && a.qid !== 'join' && Number.isInteger(a.pos))
    .map(a => ({ user: a.user_id, n: a.pos, type: btTypeOfQid(a.qid), tier: btTierOfRow(a), word: a.word, qid: a.qid, choice: a.choice, ok: !!a.ok, ms: Number.isFinite(a.ms) ? a.ms : null, at: Date.parse(a.created_at) || a.at || 0 }));
  const tc = withTeacher ? btTp(b).map(x => ({ user: BT_TEACHER, n: x.n, type: btTypeOfQid(x.qid), tier: tierOfWord(x.word), word: x.word, qid: x.qid, choice: null, ok: !!x.ok, ms: x.ms, at: x.at })) : [];
  [...st, ...tc].filter(x => x.type && (!b.start || x.at >= b.start - 3000) && (!b.end || x.at <= b.end + 3000))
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
/** each student's points: user → { pts, ok, tried, by: { kind: right answers }, last } */
export function btScores(b, rows) {
  const out = new Map(), get = u => { let s = out.get(u); if (!s) out.set(u, s = { pts: 0, ok: 0, tried: 0, by: {}, last: 0 }); return s; };
  btPlayers(b, rows).forEach(get);
  btAnswers(b, rows).forEach(x => { const s = get(x.user); s.tried++; if (x.ok) { s.pts += x.pts; s.ok++; s.by[x.type] = (s.by[x.type] || 0) + 1; s.last = Math.max(s.last, x.at); } });
  return out;
}
/** the teacher's points (先生も解く): { pts, ok, tried } or null */
export function btTeacherPts(b) {
  if (!b || !b.tplay) return null;
  const o = { pts: 0, ok: 0, tried: 0 };
  btAnswers(b, [], true).forEach(x => { o.tried++; if (x.ok) { o.pts += x.pts; o.ok++; } });
  return o;
}
/** the results: { people: [{ user, nick, t, pts, ok, tried, by }] best first, teams: [{ t, n, sum, avg, mvp, members }] best first, teacher } */
export function btResults(b, rows, members) {
  const nick = new Map((members || []).map(m => [m.user_id, m.nickname])), sc = btScores(b, rows);
  const people = [...sc].filter(([u]) => nick.has(u)).map(([u, s]) => Object.assign({ user: u, nick: nick.get(u), t: b.mode === 'team' && b.assign && Number.isInteger(b.assign[u]) ? b.assign[u] : -1 }, s))
    .sort((x, y) => y.pts - x.pts || y.ok - x.ok || (x.last || Infinity) - (y.last || Infinity) || String(x.nick).localeCompare(String(y.nick)));
  const teams = b.mode === 'team' && b.teams > 0 ? Array.from({ length: b.teams }, (_, t) => {
    const ms = people.filter(p => p.t === t), sum = ms.reduce((s, p) => s + p.pts, 0);
    return { t, n: ms.length, sum, avg: ms.length ? Math.round(sum / ms.length * 10) / 10 : 0, mvp: ms.length && ms[0].pts > 0 ? ms[0].nick : null, members: ms };
  }).sort((x, y) => y.avg - x.avg || y.sum - x.sum || x.t - y.t) : [];
  return { people, teams, teacher: btTeacherPts(b) };
}
/** places with ties (1, 2, 2, 4 …) of a sorted list */
export function places(list, val) { const out = []; list.forEach((x, i) => { out.push(i && val(x) === val(list[i - 1]) ? out[i - 1] : i + 1); }); return out; }
/** what the students see at the end (battle.result): small */
export function btPublish(b, res, raid) {
  const p = x => ({ nick: x.nick, pts: x.pts, ok: x.ok, t: x.t });
  return { at: Date.now(), people: res.people.slice(0, 60).map(p),
    teams: res.teams.map(tm => ({ t: tm.t, n: tm.n, avg: tm.avg, mvp: tm.mvp, members: tm.members.slice(0, 40).map(p) })),
    ...(res.teacher ? { teacher: { pts: res.teacher.pts, ok: res.teacher.ok } } : {}),
    ...(raid ? { raid: { win: !!(raid.out && raid.out.win), why: raid.out ? raid.out.why : 'time', max: raid.max, dmg: raid.dmg, party: raid.party, n: raid.n, lastHit: raid.lastHit || null, mins: (raid.mins || []).slice(0, 10) } } : {}) };
}

/* ---------- みんなの活躍: the right answers just made (the board and the students' screens) ---------- */
export function btFeed(b, rows, nameOf, max = BT_FEED_N) {
  const out = [];
  btAnswers(b, rows, true).forEach(x => {
    if (!x.ok) return;
    const nk = x.user === BT_TEACHER ? BT_TEACHER : nameOf(x.user); if (!nk) return;
    out.push({ nick: nk, type: x.type, pts: x.pts, t: b.mode === 'team' && b.assign && Number.isInteger(b.assign[x.user]) ? b.assign[x.user] : -1, streak: x.streak >= BT_STREAK_SHOW ? x.streak : 0, at: x.at });
  });
  return out.slice(-max).reverse();
}

/* ---------- 振り返り: what the class stumbled on (the teacher explains it on the projector) ----------
 * The terms missed most (the students' answers only): by the share of wrong answers among those tried, at least `min` tried. */
export function btStumbles(b, rows, { min = 3, top = 5 } = {}) {
  const by = new Map();
  btAnswers(b, rows).forEach(x => { let g = by.get(x.word); if (!g) by.set(x.word, g = { word: x.word, tried: 0, miss: 0, qids: new Map() }); g.tried++; if (!x.ok) { g.miss++; g.qids.set(x.qid, (g.qids.get(x.qid) || 0) + 1); } });
  return [...by.values()].filter(g => g.tried >= min && g.miss > 0)
    .map(g => Object.assign(g, { rate: g.miss / g.tried, qid: [...g.qids].sort((x, y) => y[1] - x[1])[0][0] }))
    .sort((x, y) => y.rate - x.rate || y.miss - x.miss || (x.word < y.word ? -1 : 1)).slice(0, top);
}

/* ---------- teams ----------
 * user → team: the ones already in a team stay; each other one goes to a team with the fewest members.
 * skill (user → strength): the strongest first, each to the weakest of the smallest teams. */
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
const avg = a => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
/** 実力で均等: each student's strength = their points in the recent battles (÷ the battle's average) and their share of right
 *  answers in class (÷ the class's average), 65 : 35 as in SQL Practice; unknown → the middle */
export function btSkills(users, rows, hist) {
  const rel = new Map(), acc = new Map();
  (Array.isArray(hist) ? hist : []).slice(-5).forEach(h => {
    const list = [...btScores(h, rows)].filter(([, x]) => x.tried > 0), m = avg(list.map(([, x]) => x.pts));
    if (m > 0) list.forEach(([u, x]) => { const r = rel.get(u) || []; r.push(x.pts / m); rel.set(u, r); });
  });
  (rows || []).forEach(a => { if (!a || a.kind === 'battle') return; const s = acc.get(a.user_id) || { n: 0, ok: 0 }; s.n++; if (a.ok) s.ok++; acc.set(a.user_id, s); });
  const accOf = u => { const s = acc.get(u); return s && s.n >= 5 ? s.ok / s.n : null; }, accAvg = avg(users.map(accOf).filter(x => x !== null)) || 1;
  const raw = new Map(users.map(u => { const r = rel.get(u), bb = r && r.length ? avg(r) : null, p = accOf(u) !== null ? accOf(u) / accAvg : null;
    return [u, bb !== null && p !== null ? 0.65 * bb + 0.35 * p : bb !== null ? bb : p]; }));
  const known = [...raw.values()].filter(v => v !== null).sort((a, b) => a - b), mid = known.length ? (known[(known.length - 1) >> 1] + known[known.length >> 1]) / 2 : 1;
  return new Map([...raw].map(([u, v]) => [u, Math.min(3, v === null ? mid : v)]));
}
/** each student's points per minute in the recent battles (for the boss's strength): user → number */
export function btDpm(rows, hist) {
  const per = new Map();
  (Array.isArray(hist) ? hist : []).slice(-10).forEach(h => {
    if (!h || !h.start) return;
    const end = h.end > h.start ? h.end : h.start + (h.sec || 300) * 1000, min = Math.max(0.5, (end - h.start) / 60000);
    btScores(h, rows).forEach((x, u) => { if (x.tried > 0) { const a = per.get(u) || []; a.push(x.pts / min); per.set(u, a); } });
  });
  return new Map([...per].map(([u, a]) => [u, avg(a.slice(-5))]));
}
/** what is kept of a finished battle (net_classes.battle_log): enough to add its answers up again */
export const btHistOf = b => ({ id: b.id, mode: b.mode, start: b.start, end: b.end, sec: b.sec, lastFrom: b.lastFrom, bonus: b.bonus });

/* ---------- ボス戦 (mode 'raid') — the same rules as SQL Practice's raid.js ----------
 *  - Every right answer hits the boss for its points. The boss's HP grows with the students (per head × minutes × the level),
 *    counting at least 3/4 of the class at the start, so the first ones in cannot win alone. 実力に合わせる (auto):
 *    the HP is what the students in the fight usually deal in the time (their recent battles) × the level's target.
 *  - The class shares one HP (100). A wrong answer: the level's counter ÷ the students.
 *  - CPU boss: attacks every 30 s (shown 5 s before); 1 in 3 is a 必殺技 (× 2.5), shown 10 s before. If the class deals
 *    enough in those 10 s (per student), the boss flinches (ひるむ): half damage.
 *  - 先生 boss: the teacher attacks, starts a 必殺技 (lands 10 s later), heals the boss or guards (half damage 15 s).
 *  - Tricks (gim): 弱点 (a kind ×2, a new one every minute) · 怒り (under half its HP: the CPU attacks every 20 s, the teacher's moves
 *    come back sooner) · 手下 (the CPU calls a minion at 3/4 and 3/10 of its HP; half of each hit goes to it) · 封印 (a kind sealed
 *    for 20 s) · ヒーロー指名 (the teacher names a student: their next right answer within 30 s ×3).
 *  - 先生も解く: with the CPU boss the teacher is one of the party (not counted for the HP); as the boss, the moves cost energy
 *    (the points of the teacher's right answers).
 *  - The boss falls: the class wins; the class's HP 0 or the time up: the boss wins.
 * Everything comes from the rows and the teacher's moves, so every screen works out the same. */
export const RAID_BOSSES = ['cpu', 'teacher'];
export const RAID_LEVELS = ['easy', 'normal', 'hard'];
export const RAID_LV = { easy: { rate: 110, atk: 0.4, ctr: 2 }, normal: { rate: 160, atk: 0.6, ctr: 3 }, hard: { rate: 220, atk: 0.8, ctr: 5 } };
export const RAID_TARGET = { easy: 0.8, normal: 0.95, hard: 1.1 };   // 実力に合わせる: of what the students should deal in the time
export const RAID_DPM_GUESS = 150;   // a student with no records and a class with none: this much per minute
export const RAID_PARTY = 100;
export const RAID_EVERY = 30000, RAID_WARN = 5000, RAID_MIN_SHARE = 0.75, GRACE = 3000;
export const RAID_BIG = { chance: 3, mul: 2.5, warn: 10000, need: 40 };
export const RAID_SKILLS = { atk: { cd: 30000, dmg: 8 }, big: { cd: 120000, dmg: 20 }, heal: { cd: 60000, part: 0.06 }, guard: { cd: 60000, ms: 15000 },
  weak: { cd: 30000 }, seal: { cd: 60000 }, summon: { cd: 90000 }, hero: { cd: 60000 } };
export const RAID_SKILL_KEYS = Object.keys(RAID_SKILLS);
export const RAID_TRICK_SKILLS = ['weak', 'seal', 'summon', 'hero'];
export const RAID_TYPED_SKILLS = ['weak', 'seal'];
export const RAID_COST = { atk: 20, big: 60, heal: 30, guard: 30, weak: 20, seal: 30, summon: 40, hero: 30 };
export const RAID_GIM = { weakEvery: 60000, weakMul: 2, rageAt: 0.5, rageEvery: 20000, rageCd: 2 / 3, summonAt: [0.75, 0.3], minionPart: 0.12,
  sealFirst: 45000, sealEvery: 90000, sealMs: 20000, heroMs: 30000, heroMul: 3 };
export const RAID_MINIONS = ['d.fire', 'd.ice', 'd.dark', 'd.mech'];
export const raidLevel = b => (RAID_LV[b && b.level] ? b.level : 'normal');
export const raidGim = b => !!(b && b.gim);
export const raidAuto = b => !!(b && b.auto && typeof b.auto === 'object');
export const raidSkillKeys = b => RAID_SKILL_KEYS.filter(k => raidGim(b) || !RAID_TRICK_SKILLS.includes(k));
const actsOf = b => (Array.isArray(b && b.acts) ? b.acts.filter(x => x && RAID_SKILLS[x.k] && Number.isFinite(x.at)) : []);
const attacks = b => Math.max(1, Math.floor((b.sec || 300) * 1000 / RAID_EVERY));
const AVG_MUL = 1 + (RAID_BIG.mul - 1) / RAID_BIG.chance;
export const raidIsBig = (b, i) => fnv(`${b.id}|big|${i}`) % RAID_BIG.chance === 0;
export const raidCpuDmg = b => Math.max(1, Math.round(RAID_PARTY * RAID_LV[raidLevel(b)].atk / AVG_MUL / attacks(b)));
export const raidBigDmg = b => (b.boss === 'teacher' ? RAID_SKILLS.big.dmg : Math.round(raidCpuDmg(b) * RAID_BIG.mul));
export const raidBigNeed = n => Math.ceil(Math.max(1, n) * RAID_BIG.need / 10) * 10;
export const raidMax = (b, n) => Math.max(100, Math.round(Math.max(1, n) * RAID_LV[raidLevel(b)].rate * (b.sec || 300) / 60 / 10) * 10);
/** the key of a student's ability kept on a battle (not the user id: the battle is read by the class) */
export const raidAbKey = (b, uid) => fnv(`${b && b.id}|${uid}`).toString(36).slice(0, 7);
/** the abilities kept on a battle when it starts: { ab: { key: points per minute }, med } */
export function raidAbil(b, dpm, members) {
  const ab = {};
  (members || []).forEach(m => { const v = dpm && dpm.get(m.user_id); if (Number.isFinite(v) && v > 0) ab[raidAbKey(b, m.user_id)] = Math.round(v * 10) / 10; });
  const vals = Object.values(ab).sort((x, y) => x - y), med = vals.length ? (vals[(vals.length - 1) >> 1] + vals[vals.length >> 1]) / 2 : 0;
  return { ab, med: Math.round(med * 10) / 10 };
}
/** the auto HP: what the students in the fight (at least n, the others counted as the middle one) should deal × the level's target */
export function raidAutoMax(b, uids, n) {
  const a = b.auto, guess = a.med > 0 ? a.med : RAID_DPM_GUESS;
  const per = (uids || []).map(u => { const v = a.ab && a.ab[raidAbKey(b, u)]; return Number.isFinite(v) && v > 0 ? v : guess; });
  while (per.length < n) per.push(guess);
  return Math.max(100, Math.round(per.reduce((s, v) => s + v, 0) * ((b.sec || 300) / 60) * (RAID_TARGET[raidLevel(b)] || RAID_TARGET.normal) / 10) * 10);
}
/** the weak type at t: the teacher's change (for a minute) or the minute's draw (never the same twice in a row) */
export function raidWeak(b, t) {
  if (!raidGim(b) || !b.start || t < b.start) return null;
  const ch = actsOf(b).filter(a => a.k === 'weak' && BT_TYPES.includes(a.v) && a.at <= t && t < a.at + RAID_GIM.weakEvery).pop();
  if (ch) return ch.v;
  const draw = k => BT_TYPES[fnv(`${b.id}|weak|${k}`) % BT_TYPES.length];
  const k = Math.floor((t - b.start) / RAID_GIM.weakEvery), v = draw(k);
  return k > 0 && v === draw(k - 1) ? BT_TYPES[(BT_TYPES.indexOf(v) + 1) % BT_TYPES.length] : v;
}
export function raidWeakLeft(b, t) {
  if (!raidGim(b) || !b.start) return 0;
  const ch = actsOf(b).filter(a => a.k === 'weak' && a.at <= t && t < a.at + RAID_GIM.weakEvery).pop();
  return ch ? ch.at + RAID_GIM.weakEvery - t : RAID_GIM.weakEvery - ((t - b.start) % RAID_GIM.weakEvery);
}
/** the sealed type at t: { type, until } or null (the teacher's seal, or the CPU's every 90 s) */
export function raidSeal(b, t) {
  if (!raidGim(b) || !b.start || t < b.start) return null;
  const tc = actsOf(b).filter(a => a.k === 'seal' && BT_TYPES.includes(a.v) && a.at <= t && t < a.at + RAID_GIM.sealMs).pop();
  if (tc) return { type: tc.v, until: tc.at + RAID_GIM.sealMs };
  if (b.boss === 'teacher') return null;
  const s = t - b.start - RAID_GIM.sealFirst; if (s < 0) return null;
  const k = Math.floor(s / RAID_GIM.sealEvery), from = b.start + RAID_GIM.sealFirst + k * RAID_GIM.sealEvery;
  if (t >= from + RAID_GIM.sealMs) return null;
  let v = BT_TYPES[fnv(`${b.id}|seal|${k}`) % BT_TYPES.length]; if (v === raidWeak(b, from)) v = BT_TYPES[(BT_TYPES.indexOf(v) + 1) % BT_TYPES.length];
  return { type: v, until: from + RAID_GIM.sealMs };
}
const cpuSeals = (b, tEnd) => { const out = []; if (!raidGim(b) || b.boss === 'teacher' || !b.start) return out;
  for (let at = b.start + RAID_GIM.sealFirst; at <= tEnd; at += RAID_GIM.sealEvery) { const x = raidSeal(b, at); if (x) out.push({ at, type: x.type }); } return out; };
/** the student named hero at t: { nick, until, at } or null */
export function raidHero(b, t) {
  if (!raidGim(b)) return null;
  const a = actsOf(b).filter(x => x.k === 'hero' && typeof x.v === 'string' && x.v && x.at <= t && t < x.at + RAID_GIM.heroMs).pop();
  return a ? { nick: a.v, until: a.at + RAID_GIM.heroMs, at: a.at } : null;
}
/** the boss's k-th minion: a look of a small dragon (battle-art.js) */
export const raidMinionId = (b, k) => RAID_MINIONS[fnv(`${b && b.id}|minion|${k}`) % RAID_MINIONS.length];
/** the time of the CPU's i-th attack: every 30 s, every 20 s once the boss is angry (rageAt) */
export function raidAtkAt(b, i, rageAt) {
  const t0 = b.start || 0; if (!rageAt) return t0 + i * RAID_EVERY;
  const k0 = Math.floor((rageAt - t0) / RAID_EVERY); if (i <= k0) return t0 + i * RAID_EVERY;
  const first = Math.min(t0 + (k0 + 1) * RAID_EVERY, rageAt + RAID_GIM.rageEvery);
  return first + (i - k0 - 1) * RAID_GIM.rageEvery;
}
export function raidNextAtk(b, now, rageAt) {
  let i = Math.max(1, Math.floor((now - (b.start || 0)) / RAID_EVERY) - 2);
  while (raidAtkAt(b, i, rageAt) <= now && i < 1e4) i++;
  return { i, at: raidAtkAt(b, i, rageAt) };
}
/** the teacher boss's energy now (先生も解く): points earned − moves used; null when the teacher does not solve */
export function raidEnergy(b, now = Infinity) {
  const t = btTeacherPts(b); if (!t || b.boss !== 'teacher') return null;
  return Math.max(0, t.pts - actsOf(b).filter(a => RAID_COST[a.k] && a.at <= now).reduce((s, a) => s + RAID_COST[a.k], 0));
}
/** ms until the teacher can use a move again (0 = now); angry: sooner */
export function raidCooldown(b, k, now, rageAt = null) {
  const last = actsOf(b).filter(x => x.k === k).reduce((m, x) => Math.max(m, x.at), 0);
  const cd = RAID_SKILLS[k] ? RAID_SKILLS[k].cd * (rageAt && raidGim(b) && last >= rageAt ? RAID_GIM.rageCd : 1) : 0;
  return RAID_SKILLS[k] ? Math.max(0, last + cd - now) : Infinity;
}
/**
 * The fight now: { n, max, dmg, hp, party, out: null | { win, at, why: 'boss' | 'party' | 'time' }, lastHit, guard (ms left),
 *   next (ms to the CPU's next attack), big: null | { in, need, got, d }, top: [{ user, nick, d }], log: [{ k, nick, d, at, w }],
 *   rage, minion: { id, hp, max } | null, mins: [beaten], weak: { t, left }, seal: { t, left }, hero: { nick, left }, tricks: [log of tricks] }
 */
export function raidState(b, rows, members, now) {
  const lv = RAID_LV[raidLevel(b)], nick = new Map((members || []).map(m => [m.user_id, m.nickname])), t0 = b.start || 0, tEnd = Math.min(b.end || now, now);
  const who = new Set([...btPlayers(b, rows)].filter(u => nick.has(u))), ev = [], cpu = b.boss !== 'teacher', gim = raidGim(b);
  const withT = cpu && b.tplay; if (withT) nick.set(BT_TEACHER, BT_TEACHER);
  btAnswers(b, rows, withT).forEach(x => {
    if (!nick.has(x.user) || x.at < t0 || x.at > tEnd + GRACE || (!x.ok && x.user === BT_TEACHER)) return;
    if (x.user !== BT_TEACHER) who.add(x.user);
    ev.push({ at: x.at, k: x.ok ? 'hit' : 'miss', u: x.user, d: x.pts, type: x.type });
  });
  if (!cpu) actsOf(b).forEach(x => {
    if (x.at < t0) return;
    if (x.k === 'big') { if (x.at + RAID_BIG.warn <= tEnd) ev.push({ at: x.at + RAID_BIG.warn, k: 'big', d: raidBigDmg(b) }); return; }
    if (RAID_TRICK_SKILLS.includes(x.k) && !gim) return;
    if (x.at <= tEnd) ev.push({ at: x.at, k: x.k, d: x.k === 'atk' ? RAID_SKILLS.atk.dmg : 0, v: x.v });
  });
  cpuSeals(b, tEnd).forEach(x => ev.push({ at: x.at, k: 'seal', v: x.type }));
  ev.sort((x, y) => x.at - y.at);
  const n = Math.max(1, who.size, Math.ceil((+b.n || 0) * RAID_MIN_SHARE)), max = raidAuto(b) ? raidAutoMax(b, [...who], n) : raidMax(b, n), need = raidBigNeed(n), by = new Map(), log = [], hits = [], mins = [], heroDone = new Set();
  const dealtIn = (from, to) => hits.reduce((s, h) => s + (h.at >= from && h.at < to ? h.d : 0), 0);
  let dmg = 0, party = RAID_PARTY, guardTo = 0, out = null, lastHit = null, rageAt = null, minion = null, summons = 0, ai = 1;
  const summon = at => { minion = { id: raidMinionId(b, summons), hp: Math.max(10, Math.round(max * RAID_GIM.minionPart)), at }; minion.max = minion.hp; summons++; log.push({ at, k: 'summon', nick: minion.id, d: minion.hp }); };
  const cpuAtk = () => { if (!cpu || !t0) return null; const at = raidAtkAt(b, ai, rageAt); return at <= tEnd && (!b.end || at <= b.end) ? { at, k: raidIsBig(b, ai) ? 'big' : 'atk', d: raidIsBig(b, ai) ? raidBigDmg(b) : raidCpuDmg(b), cpu: true } : null; };
  for (let j = 0; !out;) {
    const a = cpuAtk(), x = ev[j], e = a && (!x || a.at <= x.at) ? a : x; if (!e) break;
    if (e === a) ai++; else j++;
    if (e.k === 'hit') {
      let d = e.d; const nm = nick.get(e.u), tags = [];
      if (gim && raidWeak(b, e.at) === e.type) { d *= RAID_GIM.weakMul; tags.push('weak'); }
      const hr = gim ? raidHero(b, e.at) : null;
      if (hr && hr.nick === nm && !heroDone.has(hr.at)) { heroDone.add(hr.at); d *= RAID_GIM.heroMul; tags.push('hero'); }
      if (e.at < guardTo) d = Math.ceil(d / 2);
      let toBoss = d;
      if (minion) { const toMin = d - Math.floor(d / 2); toBoss = Math.floor(d / 2); minion.hp -= toMin; if (minion.hp <= 0) { log.push({ at: e.at, k: 'mdown', nick: minion.id, d: 0 }); mins.push(minion.id); minion = null; } }
      dmg += toBoss; hits.push({ at: e.at, d }); by.set(e.u, (by.get(e.u) || 0) + d); log.push({ at: e.at, k: tags.includes('hero') ? 'hero' : 'hit', nick: nm, d, w: tags.includes('weak') });
      if (dmg >= max) { out = { win: true, at: e.at, why: 'boss' }; lastHit = nm; break; }
      if (gim && !rageAt && max - dmg <= max * RAID_GIM.rageAt) { rageAt = e.at; log.push({ at: e.at, k: 'rage', d: 0 }); }
      if (gim && cpu && !minion && summons < RAID_GIM.summonAt.length && max - dmg <= max * RAID_GIM.summonAt[summons]) summon(e.at);
    } else if (e.k === 'miss') party -= lv.ctr / n;
    else if (e.k === 'atk') { party -= e.d; log.push({ at: e.at, k: 'atk', d: e.d }); }
    else if (e.k === 'big') { const broke = dealtIn(e.at - RAID_BIG.warn, e.at) >= need, d = broke ? Math.ceil(e.d / 2) : e.d; party -= d; log.push({ at: e.at, k: broke ? 'broke' : 'big', d }); }
    else if (e.k === 'heal') { const d = Math.min(dmg, Math.round(max * RAID_SKILLS.heal.part)); dmg -= d; log.push({ at: e.at, k: 'heal', d }); }
    else if (e.k === 'guard') { guardTo = e.at + RAID_SKILLS.guard.ms; log.push({ at: e.at, k: 'guard', d: 0 }); }
    else if (e.k === 'weak' && BT_TYPES.includes(e.v)) log.push({ at: e.at, k: 'weak', nick: e.v, d: 0 });
    else if (e.k === 'seal' && BT_TYPES.includes(e.v)) log.push({ at: e.at, k: 'seal', nick: e.v, d: 0 });
    else if (e.k === 'summon') { if (!minion) summon(e.at); }
    else if (e.k === 'hero' && typeof e.v === 'string') log.push({ at: e.at, k: 'heroOn', nick: e.v, d: 0 });
    if (!out && party <= 0.001) out = { win: false, at: e.at, why: 'party' };
  }
  if (!out && b.end && now >= b.end) out = { win: false, at: b.end, why: 'time' };
  let next = null, big = null;
  if (!out && t0 && now >= t0) {
    if (cpu) {
      const nx = raidNextAtk(b, now, rageAt);
      if (!b.end || nx.at <= b.end) { next = nx.at - now; if (raidIsBig(b, nx.i) && next <= RAID_BIG.warn) big = { in: next, need, got: dealtIn(nx.at - RAID_BIG.warn, now), d: raidBigDmg(b) }; }
    } else {
      const x = actsOf(b).filter(a => a.k === 'big' && a.at <= now && a.at + RAID_BIG.warn > now).pop();
      if (x) big = { in: x.at + RAID_BIG.warn - now, need, got: dealtIn(x.at, now), d: raidBigDmg(b) };
    }
  }
  const top = [...by].map(([u, d]) => ({ user: u, nick: nick.get(u), d })).sort((x, y) => y.d - x.d || String(x.nick).localeCompare(String(y.nick)));
  const live = !out && gim && t0 && now >= t0, sl = live ? raidSeal(b, now) : null, hr = live ? raidHero(b, now) : null;
  const TRICKS = ['rage', 'summon', 'mdown', 'seal', 'weak', 'heroOn'];
  return { n, max, dmg: Math.min(dmg, max), hp: Math.max(0, max - dmg), party: Math.max(0, Math.ceil(party)), out, lastHit, guard: Math.max(0, guardTo - now), next, big, top, log: log.slice(-6),
    tricks: log.filter(e => TRICKS.includes(e.k)).slice(-8), rage: rageAt, minion: minion && !out ? { id: minion.id, hp: Math.max(0, minion.hp), max: minion.max } : null, mins,
    weak: live ? { t: raidWeak(b, now), left: raidWeakLeft(b, now) } : null, seal: sl ? { t: sl.type, left: sl.until - now } : null,
    hero: hr && !heroDone.has(hr.at) ? { nick: hr.nick, left: hr.until - now } : null };
}

/* ---------- the live board: from the teacher's page to the students (a broadcast every 2 s) ---------- */
export function btBoard(b, rows, members, now) {
  const nick = new Map((members || []).map(m => [m.user_id, m.nickname])), res = btResults(b, rows, members), hide = btHidden(b, now);
  const board = { bid: b.id, at: now, hide, last: btLastMinute(b, now), teams: res.teams.map(tm => ({ t: tm.t, n: tm.n, avg: tm.avg })), top: res.people.slice(0, 5).map(p => ({ nick: p.nick, pts: p.pts, t: p.t })), rank: {},
    feed: hide ? [] : btFeed(b, rows, u => nick.get(u)).map(f => [f.nick, f.type, f.pts, f.t, f.streak, f.at]), teacher: res.teacher && b.mode !== 'raid' ? res.teacher.pts : null };
  const pl = places(res.people, p => p.pts); res.people.forEach((p, i) => { board.rank[p.nick] = [pl[i], p.pts]; });
  if (b.mode === 'raid') {
    const st = raidState(b, rows, members, now);
    board.raid = { hp: st.hp, max: st.max, party: st.party, n: st.n, next: st.next, guard: st.guard, big: st.big, out: st.out ? (st.out.win ? 'win' : 'lose') : null, log: st.log, rage: st.rage,
      minion: st.minion, weak: st.weak, seal: st.seal, hero: st.hero, tricks: st.tricks };
  }
  if (hide) { board.teams = board.teams.map(tm => ({ t: tm.t, n: tm.n, avg: null })); board.top = []; board.rank = {}; board.teacher = null; }
  return board;
}
/** a board that came over the network, checked (null if not one) */
export function btBoardClean(x) {
  if (!x || typeof x !== 'object' || typeof x.bid !== 'string') return null;
  const num = (v, lo, hi) => clamp(Number.isFinite(+v) ? +v : 0, lo, hi), str = v => String(v || '').slice(0, 30);
  const r = x.raid && typeof x.raid === 'object' ? x.raid : null, ty = v => (BT_TYPES.includes(v) ? v : null);
  const logOk = ['hit', 'atk', 'big', 'broke', 'heal', 'guard', 'hero', 'rage', 'summon', 'mdown', 'weak', 'seal', 'heroOn'];
  return { bid: x.bid, hide: !!x.hide, last: !!x.last,
    teams: (Array.isArray(x.teams) ? x.teams : []).slice(0, BT_MAX_TEAMS).map(t => ({ t: num(t.t, 0, BT_MAX_TEAMS - 1), n: num(t.n, 0, 999), avg: t.avg == null ? null : num(t.avg, 0, 1e6) })),
    top: (Array.isArray(x.top) ? x.top : []).slice(0, 5).map(p => ({ nick: str(p.nick), pts: num(p.pts, 0, 1e6), t: num(p.t, -1, BT_MAX_TEAMS) })),
    rank: x.rank && typeof x.rank === 'object' ? x.rank : {},
    feed: (Array.isArray(x.feed) ? x.feed : []).filter(f => Array.isArray(f) && typeof f[0] === 'string' && ty(f[1])).slice(0, BT_FEED_N).map(f => ({ nick: str(f[0]), type: f[1], pts: num(f[2], 0, 5000), t: Number.isInteger(f[3]) ? f[3] : -1, streak: num(f[4], 0, 999), at: num(f[5], 0, 9e15) })),
    teacher: x.teacher == null ? null : num(x.teacher, 0, 1e6),
    raid: r ? { hp: num(r.hp, 0, 1e7), max: num(r.max, 1, 1e7), party: num(r.party, 0, RAID_PARTY), n: num(r.n, 0, 999), next: r.next == null ? null : num(r.next, 0, RAID_EVERY), guard: num(r.guard, 0, RAID_SKILLS.guard.ms),
      big: r.big && typeof r.big === 'object' ? { in: num(r.big.in, 0, RAID_BIG.warn), need: num(r.big.need, 1, 1e6), got: num(r.big.got, 0, 1e6), d: num(r.big.d, 0, RAID_PARTY) } : null,
      out: r.out === 'win' || r.out === 'lose' ? r.out : null, rage: Number.isFinite(+r.rage) && +r.rage > 0 ? +r.rage : null,
      minion: r.minion && RAID_MINIONS.includes(r.minion.id) ? { id: r.minion.id, hp: num(r.minion.hp, 0, 1e7), max: num(r.minion.max, 1, 1e7) } : null,
      weak: r.weak && ty(r.weak.t) ? { t: r.weak.t, left: num(r.weak.left, 0, RAID_GIM.weakEvery) } : null,
      seal: r.seal && ty(r.seal.t) ? { t: r.seal.t, left: num(r.seal.left, 0, RAID_GIM.sealMs) } : null,
      hero: r.hero && typeof r.hero.nick === 'string' ? { nick: str(r.hero.nick), left: num(r.hero.left, 0, RAID_GIM.heroMs) } : null,
      log: (Array.isArray(r.log) ? r.log : []).slice(-6).filter(e => e && logOk.includes(e.k)).map(e => ({ k: e.k, nick: str(e.nick), d: num(e.d, 0, 1e5), at: num(e.at, 0, 9e15), w: !!e.w })),
      tricks: (Array.isArray(r.tricks) ? r.tricks : []).slice(-8).filter(e => e && logOk.includes(e.k)).map(e => ({ k: e.k, nick: str(e.nick), d: num(e.d, 0, 1e5), at: num(e.at, 0, 9e15) })) } : null };
}
