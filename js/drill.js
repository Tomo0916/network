/* =========================================================
 * drill.js — the binary and subnet drill (#/drill). No screen code here (student.js draws it).
 *
 * makeDrill(set, n, rnd) gives n questions. A question:
 *   { type, kind, prompt: {k, v}, answer, opts?, x: [{k, v}, …] }
 *     kind 'num'    the student types a number          (answer: '192')
 *     kind 'bits'   the student taps 8 bits             (answer: '11001000')
 *     kind 'choice' the student picks one of opts       (answer: one of opts; opts are strings, or dr.* keys)
 *     x             the worked solution, one line per entry (i18n key dr.x.* + its values)
 * The numbers are made fresh every time, so a student can do the same drill again and again.
 * ========================================================= */
export const DRILL_SETS = ['bin', 'mask', 'addr', 'mix'];
const TYPES = {
  bin: ['b2d', 'd2b'],
  mask: ['p2m', 'm2p', 'hosts'],
  addr: ['net', 'bc', 'same'],
  mix: ['b2d', 'd2b', 'p2m', 'm2p', 'hosts', 'net', 'bc', 'same']
};
export const PLACES = [128, 64, 32, 16, 8, 4, 2, 1];

/* ---------- small helpers ---------- */
export const bin8 = n => n.toString(2).padStart(8, '0');
export const maskOf = p => [0, 1, 2, 3].map(i => { const r = Math.max(0, Math.min(8, p - i * 8)); return 256 - 2 ** (8 - r); });
const dotted = a => a.join('.');
const ones = n => [...bin8(n)].filter(b => b === '1').length;
/** the network address (all host bits 0) and the broadcast address (all host bits 1) */
export const netOf = (ip, p) => ip.map((v, i) => v & maskOf(p)[i]);
export const bcOf = (ip, p) => ip.map((v, i) => (v & maskOf(p)[i]) | (255 - maskOf(p)[i]));
/** a random generator that gives the same numbers for the same seed (for tests); Math.random otherwise */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (arr, rnd) => arr[Math.floor(rnd() * arr.length)];
const int = (lo, hi, rnd) => lo + Math.floor(rnd() * (hi - lo + 1));
function shuffled(arr, rnd) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** 4 different choices: the answer and the first 3 different wrong ones, mixed */
function four(answer, wrong, rnd) {
  const set = [answer];
  for (const w of wrong) if (set.length < 4 && w !== null && w !== undefined && !set.includes(w)) set.push(w);
  return shuffled(set, rnd);
}
/** "128 + 64 + 8" for the 1-bits of v (or "0") */
const sumOf = v => PLACES.filter((p, i) => bin8(v)[i] === '1').join(' + ') || '0';
/** the octets the prefix runs through: 8 + 8 + 8 + 2 */
const parts = p => [8, 8, 8, 8].map((_, i) => Math.max(0, Math.min(8, p - i * 8))).filter((r, i, a) => r > 0 || i === 0).join(' + ');
/** an address that looks like the ones in class: 192.168.x.y, 172.16–31.x.y, 10.x.y.z */
function randomIp(rnd) {
  const kind = rnd();
  if (kind < .5) return [192, 168, int(0, 20, rnd), int(1, 254, rnd)];
  if (kind < .75) return [172, int(16, 31, rnd), int(0, 255, rnd), int(1, 254, rnd)];
  return [10, int(0, 255, rnd), int(0, 255, rnd), int(1, 254, rnd)];
}
/** a byte for the binary questions: half of them easy (few 1-bits, or a mask value), half anything */
function randomByte(rnd) {
  if (rnd() < .3) return pick([128, 192, 224, 240, 248, 252, 254, 255, 64, 32, 16, 8, 4, 2, 1], rnd);
  if (rnd() < .5) return PLACES.filter(() => rnd() < .35).reduce((a, b) => a + b, 0) || 10;
  return int(1, 254, rnd);
}

/* ---------- one question of each type ---------- */
const MAKE = {
  /* binary → decimal: type the number */
  b2d(rnd) {
    const v = randomByte(rnd), b = bin8(v);
    return { kind: 'num', prompt: { k: 'dr.q.b2d', v: { b } }, answer: String(v),
      x: [{ k: 'dr.x.place' }, { k: 'dr.x.sum', v: { s: sumOf(v), n: v } }] };
  },
  /* decimal → binary: tap the bits */
  d2b(rnd) {
    const v = randomByte(rnd);
    const steps = [];
    let r = v;
    for (const p of PLACES) if (r >= p) { steps.push(`${r} − ${p} = ${r - p}`); r -= p; }
    return { kind: 'bits', prompt: { k: 'dr.q.d2b', v: { n: v } }, answer: bin8(v),
      x: [{ k: 'dr.x.place' }, { k: 'dr.x.greedy', v: { s: steps.join(' → ') } }, { k: 'dr.x.bitsAre', v: { b: bin8(v) } }] };
  },
  /* /p → mask */
  p2m(rnd) {
    const p = pick([8, 16, 24, 25, 26, 27, 28, 29, 30, 20, 22, 23, 18, 19], rnd);
    const m = maskOf(p), i = Math.min(3, Math.floor(p / 8)), r = p - i * 8;
    const near = q => q >= 1 && q <= 32 ? dotted(maskOf(q)) : null;
    const typical = r > 0 && r < 8 ? dotted(m.map((x, j) => j === i ? 2 ** (8 - r) : x)) : null;   // 256 − 2^h mixed up with 2^h
    const x = [{ k: 'dr.x.split', v: { p, s: parts(p) } }, { k: 'dr.x.full' }];
    if (r > 0 && r < 8) x.push({ k: 'dr.x.octet', v: { r, b: bin8(m[i]), v: m[i], s: sumOf(m[i]) } });
    x.push({ k: 'dr.x.answer', v: { a: dotted(m) } });
    return { kind: 'choice', prompt: { k: 'dr.q.p2m', v: { p } }, answer: dotted(m), opts: four(dotted(m), [typical, near(p + 1), near(p - 1), near(p + 8), near(p - 8), near(p + 2)], rnd), x };
  },
  /* mask → /p */
  m2p(rnd) {
    const p = pick([8, 16, 24, 25, 26, 27, 28, 29, 30, 20, 22, 23, 21], rnd), m = maskOf(p);
    const counts = m.map(ones);
    return { kind: 'choice', prompt: { k: 'dr.q.m2p', v: { m: dotted(m) } }, answer: '/' + p,
      opts: four('/' + p, [p + 1, p - 1, 32 - p, p + 2, p - 2].filter(q => q > 0 && q <= 32).map(q => '/' + q), rnd),
      x: [{ k: 'dr.x.full' }, ...m.filter(v => v !== 255 && v !== 0).map(v => ({ k: 'dr.x.octetOnes', v: { v, b: bin8(v), r: ones(v) } })), { k: 'dr.x.count', v: { s: counts.filter((c, j) => c || j === 0).join(' + '), p } }] };
  },
  /* how many addresses for devices */
  hosts(rnd) {
    const p = int(22, 30, rnd), h = 32 - p, all = 2 ** h, n = all - 2;
    return { kind: 'choice', prompt: { k: 'dr.q.hosts', v: { p } }, answer: String(n),
      opts: four(String(n), [String(all), String(all - 1), String(2 ** (h + 1) - 2), String(2 ** (h - 1) - 2), String(h)], rnd),
      x: [{ k: 'dr.x.hostBits', v: { p, h } }, { k: 'dr.x.pow', v: { h, n: all } }, { k: 'dr.x.minus2', v: { n: all, r: n } }] };
  },
  /* the network address of ip/p */
  net(rnd) {
    const p = pick([24, 25, 26, 27, 28, 29, 26, 27, 16, 20, 22], rnd), ip = randomIp(rnd);
    const na = netOf(ip, p), ba = bcOf(ip, p), x = workAnd(ip, p);
    x.push({ k: 'dr.x.answer', v: { a: dotted(na) } });
    const i = Math.min(3, Math.floor(p / 8)), size = 2 ** (8 - (p - i * 8));
    const off = d => p % 8 ? dotted(na.map((v, j) => j === i ? v + d : v)) : null;
    return { kind: 'choice', prompt: { k: 'dr.q.net', v: { ip: dotted(ip) + '/' + p } }, answer: dotted(na),
      opts: four(dotted(na), [dotted(ba), off(size), off(-size), dotted(ip), dotted(ip.map((v, j) => j === i ? maskOf(p)[j] : v)), dotted(na.map((v, j) => j === 3 ? v + 1 : v)), dotted(ba.map((v, j) => j === 3 ? v - 1 : v))].filter(valid), rnd), x };
  },
  /* the broadcast address of ip/p */
  bc(rnd) {
    const p = pick([24, 25, 26, 27, 28, 29, 26, 27, 16, 22], rnd), ip = randomIp(rnd);
    const na = netOf(ip, p), ba = bcOf(ip, p), x = workAnd(ip, p);
    const h = 32 - p;
    x.push({ k: 'dr.x.bcHost', v: { na: dotted(na), h } }, { k: 'dr.x.answer', v: { a: dotted(ba) } });
    return { kind: 'choice', prompt: { k: 'dr.q.bc', v: { ip: dotted(ip) + '/' + p } }, answer: dotted(ba),
      opts: four(dotted(ba), [dotted(na), dotted(ba.map((v, j) => j === 3 ? v - 1 : v)), dotted(ip.map((v, j) => j >= Math.floor(p / 8) ? 255 : v)), ...near(ba, p), dotted(na.map((v, j) => j === 3 ? v + 1 : v)), dotted(ip)].filter(valid), rnd), x };
  },
  /* same network or not */
  same(rnd) {
    const p = pick([24, 25, 26, 27, 28], rnd), a = randomIp(rnd);
    const na = netOf(a, p), size = 2 ** (32 - p);
    let b;
    if (rnd() < .5) { const off = int(1, Math.min(254, size - 2), rnd); const n = na[3] + off; b = [...na.slice(0, 3), Math.min(254, n)]; }
    else { const shift = p < 25 ? 1 : pick([1, -1], rnd); b = [...a]; if (p <= 24) b[2] = (a[2] + shift + 256) % 256; else b[3] = Math.max(1, Math.min(254, (na[3] + shift * size + int(1, size - 2, rnd) + 256) % 256)); }
    if (b.join() === a.join()) b[3] = b[3] === 254 ? 253 : b[3] + 1;
    const nb = netOf(b, p), same = dotted(na) === dotted(nb);
    return { kind: 'choice', prompt: { k: 'dr.q.same', v: { p, a: dotted(a), b: dotted(b) } }, answer: same ? 'dr.yes' : 'dr.no', opts: ['dr.yes', 'dr.no'],
      x: [{ k: 'dr.x.mask', v: { p, m: dotted(maskOf(p)) } }, { k: 'dr.x.netIs', v: { ip: dotted(a), na: dotted(na) } }, { k: 'dr.x.netIs', v: { ip: dotted(b), na: dotted(nb) } }, { k: same ? 'dr.x.sameYes' : 'dr.x.sameNo' }] };
  }
};
/** a dotted address with every number 0–255 (null passes, four() skips it) */
const valid = s => !s || s.split('.').every(n => /^\d+$/.test(n) && +n <= 255);
/** the same address one block before and after (block = 2^host bits in the number the prefix cuts) */
function near(a, p) {
  const i = Math.min(3, Math.floor(p / 8)), size = 2 ** (8 - (p - i * 8));
  return p % 8 ? [size, -size].map(d => dotted(a.map((v, j) => j === i ? v + d : v))) : [];
}
/** the working lines for "IP AND mask": only the number where the mask is neither 255 nor 0 needs a calculation */
function workAnd(ip, p) {
  const m = maskOf(p), x = [{ k: 'dr.x.mask', v: { p, m: dotted(m) } }, { k: 'dr.x.copy' }];
  const i = m.findIndex(v => v !== 255 && v !== 0);
  if (i >= 0) x.push({ k: 'dr.x.and', v: { i: i + 1, v: ip[i], vb: bin8(ip[i]), mv: m[i], mb: bin8(m[i]), rb: bin8(ip[i] & m[i]), r: ip[i] & m[i] } });
  return x;
}

/** n questions of a set; the types take turns so every kind comes up */
export function makeDrill(set, n = 10, rnd = Math.random) {
  const types = TYPES[set] || TYPES.mix, list = [];
  let order = shuffled(types, rnd);
  for (let i = 0; i < n; i++) {
    if (!order.length) order = shuffled(types, rnd);
    const type = order.pop(), q = MAKE[type](rnd);
    list.push({ type, ...q });
  }
  return list;
}
/** is the student's answer right? (numbers: spaces and leading zeros are fine) */
export function isRight(q, given) {
  if (q.kind === 'num') return /^\s*\d+\s*$/.test(String(given)) && Number(given) === Number(q.answer);
  return String(given) === q.answer;
}
/** every i18n key the drill can use (for tools/check.mjs) */
export function drillKeys() {
  const keys = new Set(['dr.yes', 'dr.no']);
  const rnd = seeded(7);
  for (const t of Object.keys(MAKE)) for (let i = 0; i < 60; i++) {
    const q = MAKE[t](rnd);
    keys.add(q.prompt.k); q.x.forEach(l => keys.add(l.k));
  }
  return [...keys];
}
export { MAKE as DRILL_TYPES };
