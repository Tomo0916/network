#!/usr/bin/env node
/* =========================================================
 * tools/check.mjs — run before publishing:
 *     node tools/check.mjs
 *  (no npm install needed)
 *  1. words: ids, groups, lessons, confusable terms and animations exist
 *  2. language files: every term has its texts, keys match English,
 *     the same {placeholders}, no Japanese in other languages,
 *     furigana only in easy.js and every kanji in easy.js has furigana
 *  3. every text key the screens use exists in en.js
 *  4. the quiz can always make 4 different choices
 * Errors (✗) must be fixed. Warnings (!) are allowed (e.g. a language not translated yet).
 * ========================================================= */
import fs from 'fs';
/* texts that quote a Japanese example inside “…” on purpose (the character あ in lesson 43) */
const QUOTES_JA = new Set(['ls.43.p2', 'ls.43.cap2', 'fg.dataFormatAlt']);
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const imp = p => import(pathToFileURL(path.join(root, p)).href);
const { WORDS } = await imp('js/words.js');
const { GROUPS, LESSONS, DEMOS, LAYERS } = await imp('js/groups.js');
const { makeQuestion, RANGES, wordsIn } = await imp('js/quiz.js');
const { SCENES } = await imp('js/scenes.js');
const { FACTS, factKeys } = await imp('js/facts.js');
const { makeQuiz, poolSize } = await imp('js/quiz.js');
const { LESSON_PAGES, lessonKeys, termRefs } = await imp('js/lessons.js');
const { drillKeys } = await imp('js/drill.js');
const WORD_BY_ID = Object.fromEntries(WORDS.map(w => [w.id, w]));

let errors = 0, warnings = 0;
const err = (...a) => { errors++; console.log('  ✗', ...a); };
const warn = (...a) => { warnings++; console.log('  !', ...a); };

/* ---------- 1. words ---------- */
console.log('1. Words');
const ids = new Set(), groupIds = new Set(GROUPS.map(g => g.id));
const KANJI = /[一-鿿]/;
for (const w of WORDS) {
  if (!/^[a-z][a-z0-9]*$/.test(w.id)) err(`id "${w.id}": use lowercase letters and digits only`);
  if (ids.has(w.id)) err(`id "${w.id}" is used twice`);
  ids.add(w.id);
  if (!w.term) err(`${w.id}: term is empty`);
  if (!w.en) err(`${w.id}: en is empty`);
  if (KANJI.test(w.term) && !w.yomi) err(`${w.id}: "${w.term}" has kanji, add yomi`);
  if (!groupIds.has(w.group)) err(`${w.id}: group "${w.group}" is not in groups.js`);
  if (!LESSONS.includes(w.lesson)) err(`${w.id}: lesson ${w.lesson} is not in LESSONS (groups.js)`);
  if (w.demo && !DEMOS.includes(w.demo)) err(`${w.id}: demo "${w.demo}" is not in DEMOS (groups.js)`);
}
for (const w of WORDS) (w.related || []).forEach(r => {
  if (r === w.id) err(`${w.id}: related lists itself`);
  else if (!ids.has(r)) err(`${w.id}: related "${r}" is not a word id`);
});
GROUPS.forEach(g => { if (!WORDS.some(w => w.group === g.id)) warn(`group "${g.id}" has no words`); });
// overview / summary lessons may have no words of their own (they are left out of the range menu)
const NO_WORD_LESSONS = [2, 44];
LESSONS.forEach(n => { if (!NO_WORD_LESSONS.includes(n) && !WORDS.some(w => w.lesson === n)) warn(`lesson ${n} has no words`); });
DEMOS.forEach(d => { if (!fs.existsSync(path.join(root, 'js/demos', d + '.js'))) err(`demo "${d}": js/demos/${d}.js is missing`); });
const sceneIds = new Set();
for (const sc of SCENES) {
  if (!/^[a-z][a-z0-9]*$/.test(sc.id)) err(`scene "${sc.id}": use lowercase letters and digits only`);
  if (sceneIds.has(sc.id)) err(`scene "${sc.id}" is used twice`);
  sceneIds.add(sc.id);
  if (!ids.has(sc.word)) err(`scene ${sc.id}: word "${sc.word}" is not a word id`);
  if (!Array.isArray(sc.wrong) || sc.wrong.length !== 3 || new Set(sc.wrong).size !== 3) err(`scene ${sc.id}: needs 3 different wrong choices`);
  (sc.wrong || []).forEach(x => { if (x === sc.word) err(`scene ${sc.id}: the answer is also a wrong choice`); else if (!ids.has(x)) err(`scene ${sc.id}: wrong choice "${x}" is not a word id`); });
}
WORDS.forEach(w => { if (!SCENES.some(s => s.word === w.id)) warn(`${w.id} has no situation question yet`); });
const factIds = new Set();
for (const f of FACTS) {
  if (!/^[a-z][a-z0-9]*$/.test(f.id)) err(`fact "${f.id}": use lowercase letters and digits only`);
  if (factIds.has(f.id)) err(`fact "${f.id}" is used twice`);
  factIds.add(f.id);
  if (!ids.has(f.word)) err(`fact ${f.id}: word "${f.word}" is not a word id`);
  if (!Array.isArray(f.opts) || f.opts.length !== 4) err(`fact ${f.id}: needs 4 choices`);
  const seen = new Set((f.opts || []).map(o => JSON.stringify(o)));
  if (seen.size !== (f.opts || []).length) err(`fact ${f.id}: two choices are the same`);
  (f.opts || []).forEach(o => { if (o && o.seq) o.seq.forEach(t => { if (t.startsWith('w:') && !ids.has(t.slice(2))) err(`fact ${f.id}: "${t}" is not a word id`); }); });
}
console.log(`   ${WORDS.length} words, ${SCENES.length} situation questions, ${FACTS.length} number/order questions, ${GROUPS.length} groups, ${LESSONS.length} lessons`);

/* ---------- 2. languages ---------- */
console.log('2. Language files');
const LANGS = ['ja', 'easy', 'en', 'ne', 'fr', 'my', 'bn', 'si', 'id', 'vi', 'zh'];
const MUST = ['ja', 'easy', 'en'];       // the teacher writes these three
const dicts = {};
for (const l of LANGS) {
  dicts[l] = { ...(await imp(`i18n/${l}.js`)).default };
  /* the textbook texts (text/<lang>/*.js) are checked together with the screens' texts */
  const dir = path.join(root, 'text', l);
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort()) {
    const part = (await imp(`text/${l}/${f}`)).default;
    for (const k of Object.keys(part)) if (k in dicts[l]) err(`${l}: "${k}" is in i18n/${l}.js and in text/${l}/${f}`);
    const want = f === 'fig.js' ? 'fg.' : f === 'road.js' ? 'rd.' : f === 'names.js' ? 'nm.' : `ls.${f.replace('.js', '')}.`;
    for (const k of Object.keys(part)) if (!k.startsWith(want)) err(`text/${l}/${f}: "${k}" belongs in another file (keys here start with ${want})`);
    Object.assign(dicts[l], part);
  }
}
const en = dicts.en;
const wordKeys = [...WORDS.flatMap(w => [`w.${w.id}.desc`, `w.${w.id}.tip`]), ...SCENES.map(s => `s.${s.id}`), ...FACTS.map(f => `f.${f.id}`), ...factKeys()];
wordKeys.forEach(k => { if (!(k in en)) err(`en.js is missing "${k}"`); });
const KANA = /[぀-ヿ]/, CJK = /[぀-ヿ一-鿿]/, RUBY = /\{[^{}|]+\|[^{}]+\}/g;
const ph = s => [...new Set([...String(s).matchAll(/\{(\w+)\}/g)].map(m => m[1]))].sort().join();
for (const l of LANGS) {
  const d = dicts[l];
  const missing = Object.keys(en).filter(k => !(k in d));
  if (missing.length) {
    if (MUST.includes(l)) missing.filter(k => !(['ja', 'easy'].includes(l) && /^nm\.[a-z0-9]+$/.test(k))).forEach(k => err(`${l}.js is missing "${k}"`));
    else warn(`${l}.js: ${missing.length} of ${Object.keys(en).length} texts not translated yet (shown in English)`);
  }
  Object.keys(d).forEach(k => { if (!(k in en)) warn(`${l}.js has "${k}", which en.js does not have`); });
  for (const [k, v] of Object.entries(d)) {
    if (typeof v !== 'string' || !v.trim()) { err(`${l}.js "${k}" is empty`); continue; }
    if (k in en && ph(v) !== ph(en[k])) err(`${l}.js "${k}": placeholders {${ph(v)}} ≠ English {${ph(en[k])}}`);
    const plain = v.replace(RUBY, '');
    /* the roadmap may quote what a Japanese Windows shows, in “…” */
    const own = (k.startsWith('rd.') || QUOTES_JA.has(k)) ? plain.replace(/[“«][^”»]*[”»]/g, '') : plain;
    if (l !== 'ja' && l !== 'easy' && (l === 'zh' ? KANA.test(own) : CJK.test(own))) err(`${l}.js "${k}" contains Japanese: ${v}`);
    if (l !== 'easy' && RUBY.test(v)) err(`${l}.js "${k}" uses furigana markup (only easy.js may)`);
    RUBY.lastIndex = 0;
    if (l === 'easy') {
      if (KANJI.test(plain)) err(`easy.js "${k}": kanji without furigana: ${plain.match(/[一-鿿]+/g).join(' ')}`);
      if (/\{[^{}]*$|^[^{}]*\}/.test(v.replace(RUBY, '').replace(/\{\w+\}/g, ''))) err(`easy.js "${k}": broken { } markup`);
      for (const m of v.matchAll(/\{([^{}|]+)\|([^{}]+)\}/g)) if (!/^[ぁ-ゖー]+$/.test(m[2])) err(`easy.js "${k}": reading "${m[2]}" should be hiragana`);
    }
  }
}

/* ---------- 3. keys used by the screens ---------- */
console.log('3. Text keys used in the code');
const used = new Set();
for (const f of ['js/student.js', 'js/teacher.js', 'js/common.js', 'js/figures.js', 'js/battle-st.js', 'js/battle-tc.js', 'js/swipe.js', 'js/exam.js', 'js/map.js', 'js/termmap.js', ...DEMOS.map(d => `js/demos/${d}.js`)]) {
  const src = fs.readFileSync(path.join(root, f), 'utf8');
  for (const m of src.matchAll(/\b(?:T|H|bi)\(\s*'([a-z]+(?:\.[A-Za-z0-9]+)+)'(?!\s*\+)/g)) used.add(m[1]);
  for (const m of src.matchAll(/'((?:dm|quiz|cards|review|home|words|sort|btn|set|pres|prog|range|demos?|layer|nav|mode|t|foot)\.[A-Za-z0-9]+)'(?!\s*\+)/g)) used.add(m[1]);
}
['home', 'words', 'cards', 'quiz', 'sort', 'review', 'demos'].forEach(v => used.add('nav.' + v));
['present', 'share', 'test'].forEach(v => used.add('t.' + v));
['d2t', 't2d', 's2t', 'e2t', 'tip2t', 'listen', 'fact'].forEach(v => used.add('quiz.' + v));
['mix', 'scene', 'fact', 'listen'].forEach(m => { used.add('quiz.m.' + m); used.add('quiz.m.' + m + 'Sub'); });
['t.qFact', 't.fFact'].forEach(k => used.add(k));
['t.qChoice', 't.qScene', 't.qWrite'].forEach(k => used.add(k));
GROUPS.forEach(g => used.add('g.' + g.id));
LAYERS.forEach(l => used.add('layer.' + l));
DEMOS.forEach(d => used.add('demo.' + d));
for (let i = 0; i < 6; i++) used.add('dm.cs' + i);
lessonKeys().forEach(k => used.add(k));
drillKeys().forEach(k => used.add(k));
['bin', 'mask', 'addr', 'mix'].forEach(s => { used.add('dr.set.' + s); used.add('dr.set.' + s + 'Sub'); });
for (const n of Object.keys(LESSON_PAGES)) used.add('lesson.' + n);
/* the quiz battle: keys made from parts */
{ const B = await imp('js/battle.js'), A = await imp('js/battle-art.js');
  B.BT_MODES.forEach(m => used.add('bt.mode.' + m)); B.BT_TYPES.forEach(t => used.add('bt.type.' + t)); B.BT_BONUS_KEYS.forEach(k => { used.add('bt.bonus.' + k); used.add('bt.bonusD.' + k); });
  for (let i = 0; i < B.BT_MAX_TEAMS; i++) used.add('bt.team.' + i);
  B.RAID_LEVELS.forEach(k => used.add('raid.lv.' + k)); B.RAID_BOSSES.forEach(k => used.add('raid.tc.kind.' + k)); B.RAID_SKILL_KEYS.forEach(k => used.add('raid.sk.' + k));
  ['hit', 'hp', 'auto', 'miss', 'cpu', 'teacher', 'big', 'gim', 'gimT', 'end'].forEach(k => used.add('raid.r.' + k));
  ['atk', 'heal', 'guard', 'big', 'broke', 'summon', 'mdown', 'weak', 'seal', 'hero', 'heroOn', 'rage'].forEach(k => used.add('raid.log.' + k));
  ['auto', 'fixed'].forEach(k => used.add('raid.tc.bal.' + k)); ['on', 'off'].forEach(k => used.add('raid.tc.gim.' + k));
  ['bt.tc.tplayOn', 'bt.tc.tplayOff', 'bt.tc.liveShow', 'bt.tc.liveLast', 'bt.tc.split.skill', 'bt.tc.split.random', 'bt.tplayBossS', 'bt.tplayPartyS', 'bt.tplayRivalS', 'bt.tc.tplayBoss', 'bt.tc.tplayParty', 'bt.tc.tplayRival',
    'raid.won', 'raid.lostParty', 'raid.lostTime', 'bt.st.showModel', 'bt.st.hideModel', 'bt.tc.shuffle', 'bt.tc.shuffleSkill', 'bt.tc.make', 'bt.tc.open', 'raid.over', 'bt.timeUp', 'raid.ptsNote', 'bt.avgNote', 'raid.r.auto', 'raid.r.hp'].forEach(k => used.add(k));
  [...A.RAID_SKINS.cpu, ...A.RAID_SKINS.teacher].forEach(s => used.add('raid.skin.' + s));
  ['bt.banner', 'bt.bannerJoin', 'bt.back', 'bt.join', 'bt.joinLead', 'bt.joinLate', 'bt.tc.recruit', 'bt.tc.recruitSolo', 'bt.tc.soundOn', 'bt.tc.soundOff', 'bt.tc.shown', 'bt.tc.saving',
    'raid.end.win', 'raid.end.lose', 'raid.fx.ready', 'raid.fx.gauge', 'raid.hitYou', 'bt.right', 'raid.tc.skinAuto', 'raid.tc.skinAutoT', 'raid.fx.hit', 'raid.fx.bigHit', 'raid.fx.broke'].forEach(k => used.add(k)); }
/* lesson texts: [[id:…]] must name a real term, and every language links the same terms */
for (const k of lessonKeys()) for (const [l, d] of Object.entries(dicts)) {
  if (!(k in d)) continue;
  const refs = termRefs(d[k]);
  refs.filter(id => !WORD_BY_ID[id]).forEach(id => err(`${l}.js "${k}": [[${id}:…]] is not a term`));
  if (refs.sort().join() !== termRefs(en[k]).sort().join()) err(`${l}.js "${k}": linked terms differ from en.js`);
}
for (let i = 0; i < 5; i++) used.add('dm.fr' + i);
['Dst', 'Src', 'Type', 'Data', 'Fcs'].forEach(f => used.add('dm.f' + f));
used.forEach(k => { if (!(k in en)) err(`en.js is missing "${k}" (used by the app)`); });

/* ---------- 4. quiz ---------- */
console.log('4. Quiz');
for (const w of WORDS) for (let i = 0; i < 20; i++) {
  const q = makeQuestion(w.id);
  if (q.opts.length !== Math.min(4, WORDS.length) || new Set(q.opts).size !== q.opts.length || !q.opts.includes(w.id)) { err(`${w.id}: bad choices ${q.opts}`); break; }
}
RANGES.forEach(r => { if (!wordsIn(r).length) warn(`range "${r}" has no words`); });
const all = WORDS.map(w => w.id);
for (const mode of ['mix', 'scene', 'fact', 'listen']) for (let i = 0; i < 10; i++) {
  const qs = makeQuiz(all, 40, mode);
  if (qs.length !== Math.min(40, poolSize(all, mode))) { err(`quiz ${mode}: made ${qs.length} questions`); break; }
  const bad = qs.find(q => q.opts.length !== 4 || new Set(q.opts).size !== 4 || !q.opts.includes(q.answer));
  if (bad) { err(`quiz ${mode}: bad question ${JSON.stringify(bad)}`); break; }
}
console.log(`   questions in all words: mix ${poolSize(all, 'mix')}, situations ${poolSize(all, 'scene')}, numbers/order ${poolSize(all, 'fact')}, listening ${poolSize(all, 'listen')}`);

/* a question must not give its answer away: the term (or its English / full / local name) in its own
   explanation or hint (both are asked as "which term is this?"), in a situation question, and the right
   choice inside a number/order question or a lesson's check question. Known harmless matches are listed. */
const LEAK_OK = new Set(['f.gwsame', 'ls.27.c2', 'en:ls.23.c2', 'en:w.ack.desc', 'en:s.ack1', 'en:s.ack2', 'en:w.as.desc', 'id:w.as.desc', 'id:s.as3', 'id:ls.32.c1', 'vi:w.lan.tip']);
{
  const nz = t => String(t || '').replace(/\{([^|}]*)\|[^}]*\}/g, '$1').replace(/\[\[[^:\]]*:([^\]]*)\]\]/g, '$1').normalize('NFKC').toLowerCase().replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const leaks = [];
  for (const l of ['ja', 'easy', 'en', 'ne', 'fr', 'my', 'bn', 'si', 'id', 'vi', 'zh']) {
    const D = (await imp(`i18n/${l}.js`)).default;
    const names = w => [w.term.replace(/[（(].*$/, ''), w.en, w.full, D['nm.' + w.id]].filter(Boolean).map(nz).filter(x => x.length >= 2);
    const chk = (key, text, ans) => { if (LEAK_OK.has(key) || LEAK_OK.has(l + ':' + key)) return; const t = nz(text); const hit = ans.find(a => t.includes(a)); if (hit) leaks.push(`${l}:${key} contains "${hit}"`); };
    WORDS.forEach(w => ['desc', 'tip'].forEach(f => chk(`w.${w.id}.${f}`, D[`w.${w.id}.${f}`], names(w))));
    SCENES.forEach(sc => chk('s.' + sc.id, D['s.' + sc.id], names(WORD_BY_ID[sc.word])));
    FACTS.forEach(f => { const a = nz(String(f.opts[0]).replace(/^@/, '')); if (a.length >= 2) chk('f.' + f.id, D['f.' + f.id], [a]); });
    for (const n of LESSONS) { let T; try { T = (await imp(`text/${l}/${n}.js`)).default; } catch { continue; }
      ['c1', 'c2', 'e1', 'e2'].forEach(i => { const a = nz(T[`ls.${n}.${i}a`]); if (a.length >= 2) chk(`ls.${n}.${i}`, T[`ls.${n}.${i}q`], [a]); }); }
  }
  leaks.forEach(x => warn('the answer shows in the question: ' + x));
}

console.log(errors ? `\n${errors} error(s), ${warnings} warning(s)` : `\nOK (${warnings} warning(s))`);
process.exit(errors ? 1 : 0);
