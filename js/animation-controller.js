// 统一动画控制：Promise + rAF，每个动画都有明确的开始和结束
const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const frames = (ms, fn) => new Promise(res => {
  const t0 = performance.now();
  const f = n => { const p = clamp((n - t0) / ms); fn(p); p < 1 ? requestAnimationFrame(f) : res(); };
  f(t0);
});
const fade = (el, on = true, ms = 800) => { el.style.transitionDuration = ms + 'ms'; void el.offsetWidth; el.classList.toggle('on', on); return sleep(ms); };
const show = async (el, ms = 800) => { el.hidden = false; void el.offsetWidth; await fade(el, true, ms); };
const hide = async (el, ms = 800) => { await fade(el, false, ms); el.hidden = true; };

// 逐字打字机：每个字一个 span，黄色底色与文字同步出现
async function typewrite(box, text, cls = '', step = 45) {
  box.innerHTML = '';
  const cs = [...text].map(ch => { const s = document.createElement('span'); s.className = ('c ' + cls).trim(); s.textContent = ch; box.append(s); return s; });
  for (const s of cs) {
    s.classList.add('on');
    const ch = s.textContent;
    await sleep(step + (ch === '，' ? 150 : '！。'.includes(ch) ? 300 : 0));
  }
}

// Canvas 碎点消散：按真实排版取样（黄色底色粒子 + 字形粒子），约 2 秒，结束后清理画布
async function dissolve(box, cv) {
  const W = cv.width = innerWidth, H = cv.height = innerHeight, c = cv.getContext('2d');
  const o = document.createElement('canvas'); o.width = W; o.height = H;
  const g = o.getContext('2d', { willReadFrequently: true });
  const cs = [...box.querySelectorAll('.c')], f = getComputedStyle(cs[0]);
  const hl = f.backgroundColor, hasHl = hl !== 'rgba(0, 0, 0, 0)' && hl !== 'transparent', ink = f.color;
  g.font = `${f.fontSize} ${f.fontFamily}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000';
  const rnd = Math.random, mk = (x, y) => [x, y, (rnd() - .4) * 70, (rnd() - .6) * 50, x / W * .5 + rnd() * .25];
  const PY = [], PK = [];
  for (const s of cs) {
    const r = s.getBoundingClientRect(), x0 = Math.max(0, Math.floor(r.left)), y0 = Math.max(0, Math.floor(r.top));
    const w = Math.min(W - x0, Math.ceil(r.width) + 2), h = Math.min(H - y0, Math.ceil(r.height) + 2);
    if (w <= 0 || h <= 0) continue;
    if (hasHl) for (let i = 0, n = r.width * r.height / 9; i < n; i++) PY.push(mk(r.left + rnd() * r.width, r.top + rnd() * r.height));
    g.clearRect(x0, y0, w, h); g.fillText(s.textContent, r.left + r.width / 2, r.top + r.height / 2);
    const d = g.getImageData(x0, y0, w, h).data;
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 110) PK.push(mk(x0 + x, y0 + y));
  }
  box.style.opacity = 0; // 真实文字快速淡出，粒子接管，不会出现两份文字
  await frames(2000, p => {
    const el = p * 2; c.clearRect(0, 0, W, H);
    for (const [P, col, sz] of [[PY, hl, 2.2], [PK, ink, 2]]) {
      c.fillStyle = col;
      for (const q of P) {
        const t = clamp((el - q[4]) / 1.2), a = 1 - t * t;
        if (a < .03) continue;
        c.globalAlpha = a; c.fillRect(q[0] + q[2] * t, q[1] + q[3] * t, sz, sz);
      }
    }
    c.globalAlpha = 1;
  });
  c.clearRect(0, 0, W, H); cv.width = cv.height = o.width = o.height = 0;
}

// 花卡轨道：整条轨道匀速由右向左穿过屏幕（约 24 秒），卡片进入时淡入上浮
async function runShowcase(track, ms = 24000) {
  const cs = [...track.children], vw = innerWidth, cw = cs[0].offsetWidth, total = cs.at(-1).offsetLeft + cw;
  await frames(ms, p => {
    const x = vw - p * (vw + total);
    track.style.transform = `translate3d(${x}px,0,0)`;
    for (const c of cs) {
      const l = c.offsetLeft + x, i = clamp((vw - l) / (vw * .18)), o = clamp((l + cw) / (vw * .12));
      c.style.opacity = i * o; c.style.transform = `translateY(${(1 - i) * 26}px)`;
    }
  });
}

// 水面涟漪吞噬：多圈不规则波纹 + 渐大的黑色圆盘，最终纯黑
async function runWave(cv, cx, cy, ms = 1800) {
  const W = cv.width = innerWidth, H = cv.height = innerHeight, c = cv.getContext('2d');
  const R = Math.max(Math.hypot(cx, cy), Math.hypot(W - cx, cy), Math.hypot(cx, H - cy), Math.hypot(W - cx, H - cy)) * 1.12;
  const ph = [0, 1, 2, 3].map(() => Math.random() * 6.28);
  const blob = (r, k) => {
    c.beginPath();
    for (let i = 0; i <= 120; i++) {
      const a = i / 120 * 6.2832, q = r * (1 + .022 * Math.sin(3 * a + ph[k % 4]) + .012 * Math.sin(7 * a + ph[(k + 1) % 4]));
      const x = cx + q * Math.cos(a), y = cy + q * Math.sin(a); i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath();
  };
  const E = p => p * p * (3 - 2 * p);
  await frames(ms, p => {
    c.clearRect(0, 0, W, H);
    for (let k = 0; k < 4; k++) {
      const u = (p - k * .09) / .68;
      if (u > 0 && u < 1) { blob(E(u) * R * .85, k); c.strokeStyle = `rgba(246,230,183,${.55 * (1 - u)})`; c.lineWidth = 2 + 7 * (1 - u); c.stroke(); }
    }
    const b = (p - .2) / .8;
    if (b > 0) {
      const r = b * b * R * 1.2, g = c.createRadialGradient(cx, cy, r * .8, cx, cy, r * 1.04);
      g.addColorStop(0, '#080909'); g.addColorStop(1, 'rgba(8,9,9,0)'); c.fillStyle = g; blob(r * 1.04, 0); c.fill();
    }
  });
  c.fillStyle = '#080909'; c.fillRect(0, 0, W, H);
}
