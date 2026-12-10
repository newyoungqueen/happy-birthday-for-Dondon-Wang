// 环节 1–5：封面 → 地球 → 合照 → 微信回顾 → 成就勋章 → 盲盒 → 进入 THE FLOWER ZODIAC
(() => {
  const P = new URLSearchParams(location.search);
  if (P.has('medal') || P.has('part6')) { document.querySelectorAll('.part').forEach(e => e.remove()); return; } // 调试：直接看环节 6
  Snd.init();
  const GEST = ['pointerdown', 'keydown', 'touchstart'];
  // 音乐 Dance With Me：一进网站就播，一直到环节 6 的视频开始播放时淡出（被拦截时第一次点击立刻补播）
  const dance = new Audio('assets/dance-with-me.mp3'); dance.loop = true; dance.volume = .9; let danceOn = true;
  dance.addEventListener('error', () => dev('音乐加载失败：assets/dance-with-me.mp3'));
  const playDance = () => { if (danceOn && dance.paused) dance.play().catch(() => {}); };
  playDance(); GEST.forEach(t => addEventListener(t, playDance)); setInterval(playDance, 1500);
  GEST.forEach(t => addEventListener(t, () => Snd.unlock(), { once: true }));
  window.stopDance = () => { danceOn = false; const v0 = dance.volume; let t = 0; const iv = setInterval(() => { t += 50; dance.volume = Math.max(0, v0 * (1 - t / 500)); if (t >= 500) { clearInterval(iv); dance.pause(); } }, 50); };

  const sw = async (from, to) => { const a = $(from), b = $(to); a.classList.remove('on'); await sleep(700); a.hidden = true; b.hidden = false; void b.offsetWidth; b.classList.add('on'); };
  const once = (el, fn) => { let d = 0; Snd.press(el, () => !d); el.addEventListener('click', () => { if (d) return; d = 1; Snd.playClick(); fn(); }); };

  // 1 封面
  once($('btn5'), async () => {
    $('btn5').classList.add('press'); await sw('p1', 'p2'); Earth.start($('earth'));
    await sleep(900); await fade($('e1'), true, 900); await sleep(500); await fade($('e2'), true, 900); await sleep(700); fade($('arrow'), true, 800);
  });
  // 2 地球 → 两张合照 → ENTER
  once($('arrow'), async () => {
    $('p2a').classList.remove('on'); await sleep(700); $('p2a').hidden = true; Earth.stop();
    $('p2b').hidden = false; void $('p2b').offsetWidth; $('p2b').classList.add('on');
    const f = document.querySelectorAll('.pair figure'); fade(f[0], true, 900); fade(f[1], true, 900); await sleep(1800); $('enter2').hidden = false; fade($('enter2'), true, 800);
  });
  const wrappedFrame = $('wrapped');
  let wrappedLoaded = false, wrappedRequested = false, moved = false;
  const revealWrapped = () => { $('btnQ').classList.add('leaving'); wrappedFrame.classList.add('on'); };
  // 提前加载微信回顾，在合照页点击 ENTER 进入下一页时就开始准备，减少等待。
  once($('enter2'), async () => {
    if (!wrappedFrame.getAttribute('src')) wrappedFrame.src = 'wrapped/index.html';
    await sw('p2', 'p3');
  });
  // 3 你的21岁，我参与了多少？ → 合并的微信回顾网站 → 最后一页下箭头
  once($('btnQ'), () => {
    wrappedRequested = true;
    $('btnQ').disabled = true;
    $('btnQ').textContent = '正在打开我们的回忆…';
    if (wrappedLoaded) revealWrapped();
  });
  addEventListener('message', async e => {
    if (e.source !== wrappedFrame.contentWindow) return;
    if (e.data === 'wrapped:ready') {
      wrappedLoaded = true;
      // 先让微信回顾完成加载，再后台预热后续视频，避免两者争抢首屏资源。
      const video = $('intro');
      if (video.preload !== 'auto') { video.preload = 'auto'; video.load(); }
      if (wrappedRequested) revealWrapped();
      return;
    }
    if (e.data !== 'wrapped:next' || moved) return;
    moved = true; Snd.playClick();
    wrappedFrame.classList.remove('on');
    await sw('p3', 'p4');
    wrappedFrame.src = 'about:blank';
  });
  // 4 成就勋章
  once($('btnBadge'), async () => {
    $('dim4').classList.add('on'); $('btnBadge').style.opacity = 0; $('btnBadge').style.pointerEvents = 'none'; await fade($('cap4'), false, 600);
    const bb = $('badgeBox'); bb.hidden = false; await fade(bb, true, 900); await sleep(1400); $('enter4').hidden = false; fade($('enter4'), true, 800);
  });
  addEventListener('pointermove', e => { const t = $('tilt'); t.style.setProperty('--ry', ((e.clientX / innerWidth - .5) * 24).toFixed(1)); t.style.setProperty('--rx', ((.5 - e.clientY / innerHeight) * 18).toFixed(1)); });
  once($('enter4'), () => sw('p4', 'p5'));
  // 5 盲盒：只能选一个，选哪个都是有线耳机
  let picked = false;
  document.querySelectorAll('.bx').forEach(b => Snd.press(b, () => !picked));
  document.querySelectorAll('.bx').forEach(b => b.addEventListener('click', async () => {
    if (picked) return; picked = true; Snd.playClick(); b.classList.add('shake');
    document.querySelectorAll('.bx').forEach(o => o !== b && o.classList.add('away')); await sleep(850);
    const r = b.getBoundingClientRect(), orb = $('orb'); orb.style.left = r.left + r.width / 2 + 'px'; orb.style.top = r.top + r.height / 2 + 'px';
    void orb.offsetWidth; orb.classList.add('burst'); b.classList.add('melt'); await sleep(750);
    orb.classList.add('center'); document.querySelectorAll('.bx').forEach(o => { o.style.transition = 'opacity .7s'; o.style.opacity = 0; }); await sleep(800);
    $('gift').classList.add('on'); orb.classList.add('out'); await sleep(1100); $('btnGift').hidden = false; fade($('btnGift'), true, 800);
  }));
  once($('btnGift'), async () => { startZodiac(); $('p5').classList.remove('on'); await sleep(800); $('p5').hidden = true; });
})();
