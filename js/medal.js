// 最后一环节：星座勋章 MEDAL_REVEAL → 合照 FINAL_PHOTO
// 整张项链图（两条链子 + 勋章）从屏幕顶端垂挂：链子从顶端进入，勋章居中；摆动与摇晃都作用在这一张图上
const MedalScene = (() => {
  const F = FZ; let ready = false, locked = false;
  const hex = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  const load = src => new Promise(res => { const i = new Image(); i.onload = res; i.onerror = () => { dev('素材加载失败：' + src); res(); }; i.src = src; });
  const prep = z => load(F.zodiacMedalAssets[z]);

  function layout(z) {
    const g = F.zodiacMedalGeo[z], L = F.medalLayout, vw = innerWidth, vh = innerHeight, port = vw < 760 || vw < vh * .9;
    const cT = vh * (port ? L.centerPortrait : L.centerY), pad = vh * .03, Db = Math.min(vh * L.minD, vw * .66);
    let s = Math.max(Db / g.d, (cT + pad) / g.cy); s = Math.min(s, vw * .8 / g.d);
    const top = Math.min(cT - s * g.cy, -pad), cy = top + s * g.cy, R = s * g.d / 2, px = s * g.cx, W = s * g.w, H = s * g.h;
    Object.assign($('nkDrop').style, { left: vw / 2 - px + 'px', top: top + 'px', width: W + 'px', height: H + 'px' });
    for (const id of ['nkDrop', 'nkSway', 'nkShake']) $(id).style.transformOrigin = `${px}px ${-top}px`; // 枢轴：屏幕顶端中央
    const dd = g.d * s * 1.06;
    Object.assign($('hitDisk').style, { left: px - dd / 2 + 'px', top: s * g.cy - dd / 2 + 'px', width: dd + 'px', height: dd + 'px' });
    Object.assign($('hitChain').style, { left: px - .3 * g.d * s + 'px', top: '0px', width: .6 * g.d * s + 'px', height: s * (g.cy - g.d / 2) + 'px' });
    const hs = R * 3.8; Object.assign($('halo').style, { left: vw / 2 - hs / 2 + 'px', top: cy - hs / 2 + 'px', width: hs + 'px', height: hs + 'px' });
    $('mtext').style.top = cy + R + vh * .03 + 'px';
    return { cy, R, bottom: cy + R };
  }

  function shake() { // 点勋章或链条：整条项链受力摆动 + 3D 倾斜，逐渐衰减；重复点击从当前姿态平滑重启，不叠加
    if (!ready || locked) return;
    Snd.playClick();
    const el = $('nkShake'), from = getComputedStyle(el).transform; el.getAnimations().forEach(a => a.cancel());
    const C = (z, y, x) => `perspective(1200px) rotateZ(${z}deg) rotateY(${y}deg) rotateX(${x}deg)`, e = 'ease-in-out';
    el.animate([{ transform: from }, { transform: C(-7, 12, 4), offset: .2, easing: e }, { transform: C(5.5, -10, -3), offset: .42, easing: e }, { transform: C(-3.6, 6, 2), offset: .62, easing: e }, { transform: C(2, -3, -1), offset: .8, easing: e }, { transform: C(-.8, 1.2, .4), offset: .92, easing: e }, { transform: C(0, 0, 0), offset: 1 }], { duration: 1150 });
    $('halo').getAnimations().filter(a => a.effect.getKeyframes().some(k => 'scale' in k)).forEach(a => a.cancel());
    $('halo').animate([{ scale: 1 }, { scale: 1.1, offset: .35 }, { scale: 1 }], { duration: 900, easing: 'ease-out' });
  }

  async function toPhoto() { // 续写缘分：音效立即响 → 按压 → 场景淡出 → 合照淡入 → 静止
    if (locked) return; locked = true; ready = false;
    if (!setStage('FINAL_PHOTO')) return;
    Snd.playClick(); $('go').classList.add('press');
    await sleep(160);
    $('mscene').classList.add('leaving');
    await sleep(600);
    const ph = $('photo'); ph.hidden = false; void ph.offsetWidth; ph.classList.add('on');
    ph.animate([{ scale: 1 }, { scale: 1.015 }], { duration: 9000, easing: 'ease-out', fill: 'forwards' });
    await sleep(1500); $('mscene').hidden = true; $('wave').hidden = true;
  }

  async function run(R) {
    if (!setStage('MEDAL_REVEAL')) return;
    const z = R.finalZodiac, src = F.zodiacMedalAssets[z], th = F.zodiacTheme[z] || { g1: '#2a2a2a', g2: '#181818', g3: '#080909', glow: '#D6B56D' };
    if (!src) dev('缺少星座勋章配置：' + z);
    await prep(z);
    $('nkImg').src = src;
    const sc = $('mscene'), bg = $('mbg');
    ['g1', 'g2', 'g3'].forEach(k => bg.style.setProperty('--' + k, th[k]));
    sc.style.setProperty('--glowA', hex(th.glow, .4));
    $('halo').style.background = `radial-gradient(closest-side,${hex(th.glow, .32)},${hex(th.glow, 0)} 72%)`;
    $('zn').textContent = z; $('zg').textContent = R.greeting;
    sc.hidden = false; const m = layout(z); addEventListener('resize', () => !locked && layout(z));
    void bg.offsetWidth; bg.classList.add('on');                        // 先出现背景
    const Y = m.bottom + innerHeight * .05, T = (y, r) => `translateY(${y}px) rotate(${r}deg)`, e = 'ease-in-out';
    const drop = $('nkDrop').animate([                                  // 从屏幕顶端垂落：加速 → 轻微下坠回弹 → 几次衰减摆动
      { transform: T(-Y, 0), offset: 0, easing: 'cubic-bezier(.5,0,.9,.55)' }, { transform: T(16, 1.6), offset: .46, easing: 'ease-out' },
      { transform: T(-7, -1.4), offset: .62, easing: e }, { transform: T(3, .8), offset: .78, easing: e }, { transform: T(0, -.3), offset: .9, easing: e }, { transform: T(0, 0), offset: 1 }
    ], { duration: 2300, delay: 300, fill: 'backwards' });
    await drop.finished;
    $('nkSway').classList.add('sway'); $('nkDrop').classList.add('lit'); $('halo').classList.add('on');
    for (const id of ['hitDisk', 'hitChain']) { Snd.press($(id), () => ready && !locked); $(id).addEventListener('click', shake); $(id).addEventListener('pointerenter', () => sc.classList.add('hov')); $(id).addEventListener('pointerleave', () => sc.classList.remove('hov')); }
    ready = true;
    await fade($('zl'), true, 700); await sleep(200);
    await fade($('zn'), true, 900); await sleep(300);
    await fade($('zg'), true, 900); await sleep(300);
    await fade($('go'), true, 900);
    Snd.press($('go'), () => !locked); $('go').addEventListener('click', toPhoto, { once: true });
  }
  return { run, prep };
})();
