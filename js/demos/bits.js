/* bits — 8 lamps (bits) with their weights 128 … 1. Tap a lamp to switch it between 0 and 1;
 * the decimal number is the sum of the weights of the lamps that are 1. Typing a number lights its lamps.
 * The basis for the dotted addresses, subnet masks and prefix lengths of chapter 3. */
import { sleep, autoplay } from './kit.js';

const W = [128, 64, 32, 16, 8, 4, 2, 1];

export default {
  id: 'bits',
  mount(el, ctx, opts = {}) {
    const st = { v: Number.isInteger(opts.v) ? opts.v : 192 };
    el.innerHTML = `<div class="demo bits-wide">
      <div class="stage card bits-stage">
        <div class="bits-row bits-w">${W.map(w => `<span class="mono">${w}</span>`).join('')}</div>
        <div class="bits-row bits-lamps">${W.map((w, i) => `<button class="bits-lamp mono" data-i="${i}" aria-pressed="false" aria-label="${w}"></button>`).join('')}</div>
        <div class="bits-eq"><span class="bits-sum mono"></span><span class="bits-dec mono"></span></div>
      </div>
      <div class="demo-side">
        <div class="narr" aria-live="polite">${ctx.H('dm.btIntro')}</div>
        <div class="demo-ctl"><label>${ctx.H('dm.btType')} <input class="bits-in mono" type="number" inputmode="numeric" min="0" max="255" value="${st.v}"></label></div>
        <div class="demo-ctl"><button class="btn btn-ghost btn-sm" data-k="zero">${ctx.H('dm.btZero')}</button><button class="btn btn-ghost btn-sm" data-k="all">${ctx.H('dm.btAll')}</button><button class="btn btn-ghost btn-sm" data-k="auto"></button></div>
      </div></div>`;
    const stage = el.querySelector('.bits-stage'), input = el.querySelector('.bits-in');
    function draw(fromInput) {
      const bits = st.v.toString(2).padStart(8, '0');
      el.querySelectorAll('.bits-lamp').forEach((b, i) => { const on = bits[i] === '1'; b.textContent = bits[i]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      const on = W.filter((w, i) => bits[i] === '1');
      el.querySelector('.bits-sum').textContent = on.length ? on.join(' + ') + ' =' : '';
      el.querySelector('.bits-dec').textContent = st.v;
      if (!fromInput) input.value = st.v;
      stage.classList.remove('pulse'); void stage.offsetWidth; stage.classList.add('pulse');
    }
    const set = v => { st.v = Math.max(0, Math.min(255, v | 0)); draw(); };
    el.addEventListener('click', e => {
      const lamp = e.target.closest('.bits-lamp');
      if (lamp) { st.v ^= W[+lamp.dataset.i]; draw(); return; }
      const k = e.target.closest('[data-k]')?.dataset.k;
      if (k === 'zero') set(0);
      if (k === 'all') set(255);
    });
    input.addEventListener('input', () => { const v = Number(input.value); if (Number.isInteger(v) && v >= 0 && v <= 255) { st.v = v; draw(true); } });
    autoplay(el, el.querySelector('[data-k="auto"]'), ctx, async alive => {
      const say = k => { el.querySelector('.narr').innerHTML = ctx.H(k); };
      const steps = [[[1, 2, 4, 8, 16, 32, 64, 128], 'dm.btS1', 900], [[192], 'dm.btS2', 4200], [[10], 'dm.btS3', 4200], [[255], 'dm.btS4', 4200], [[128, 192, 224, 240, 248, 252, 254, 255], 'dm.btS5', 1100]];
      for (const [vals, k, wait] of steps) {
        if (!alive()) return;
        say(k);
        for (const v of vals) { if (!alive()) return; set(v); await sleep(wait); }
      }
      await sleep(2500);
    });
    draw();
  }
};
