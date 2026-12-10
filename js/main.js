// 流程控制：开场文字 → 视频 → ENTER → 十二花 → 选花 → 花束 → 关键词 → 扫描 → 波浪 → 勋章 → 合照
(() => {
  const F = FZ, A = F.assets, P = new URLSearchParams(location.search);
  const OPEN = '接下来，玩点好玩的！';
  const TEXT = '黄玫瑰、康乃馨、小苍兰、百合、郁金香、非洲菊、满天星、勿忘我、尤加利叶、剑兰、鸢尾花和大丽花代表人的十二种性格，选出最吸引你的 4种，看看它们将如何定义你的22岁，解锁你的22岁专属人格与生日祝福！';
  const GEST = ['pointerdown', 'keydown', 'touchstart'];
  let started = false, gestured = false, locked = false, R = null, finish;
  const sel = [], picked = new Promise(r => { finish = r; });
  const audioBlocked = async () => { try { const c = new (window.AudioContext || window.webkitAudioContext)(); await sleep(120); const b = c.state !== 'running'; c.close(); return b; } catch (e) { return false; } };

  function pick(id, b) {
    if (locked) return;
    const i = sel.indexOf(id);
    if (i >= 0) { sel.splice(i, 1); b.classList.remove('sel'); }
    else { if (sel.length >= 4) return; sel.push(id); b.classList.add('sel'); } // 按点击顺序保存
    Snd.playClick();
    $('count').textContent = `${sel.length} / 4 SELECTED`;
    $('grid').classList.toggle('full', sel.length === 4);
    if (sel.length === 4) {
      locked = true; R = F.calculateZodiac(sel);
      window.FLOWER_ZODIAC_RESULT = R; try { localStorage.setItem('flowerZodiacResult', JSON.stringify(R)); } catch (e) {}
      MedalScene.prep(R.finalZodiac); // 提前加载对应勋章
      console.log('[FZ] 结果', R); finish();
    }
  }
  function build() {
    F.order.forEach(k => {
      const n = F.flowerNames[k], s = document.createElement('div'); s.className = 'sc'; s.append(mkImg(F.flowerImages[k], 'face', n)); $('track').append(s);
      const b = document.createElement('button'); b.className = 'card'; b.setAttribute('aria-label', n);
      b.append(mkImg(F.flowerImages[k], 'face', n), mkImg(A.stamp, 'stamp')); b.onclick = () => pick(k, b); Snd.press(b, () => !locked && (sel.includes(k) || sel.length < 4)); $('grid').append(b);
    });
    [A.background, A.bouquet].forEach(s => { const i = new Image(); i.onerror = () => dev('素材加载失败：' + s); i.src = s; });
    $('photo').addEventListener('error', () => dev('素材加载失败：' + A.photo));
  }

  async function run() {
    if (started) return; started = true;
    Snd.init(); build();
    document.addEventListener('contextmenu', e => e.preventDefault());
    GEST.forEach(t => addEventListener(t, () => { gestured = true; Snd.unlock(); Snd.warm($('intro')); }, { once: true }));
    const dbg = P.get('medal'); // 调试：?medal=狮子座 直接看勋章环节
    if (dbg && F.zodiacSymbols[dbg]) { $('intro').hidden = true; STAGES.slice(0, 12).forEach(setStage); return MedalScene.run({ finalZodiac: dbg, greeting: F.getZodiacGreeting(dbg) }); }

    // 0 开场文字 → 粉末消散
    setStage('OPENING_TEXT'); await show($('oscene'), 500); await typewrite($('open'), OPEN, 'p', 90); await sleep(1600);
    if (!gestured && await audioBlocked()) while (!gestured) await sleep(100); // 浏览器禁止无手势播放声音：文字停留，等第一次点击
    setStage('OPENING_DISSOLVE'); await dissolve($('open'), $('fx')); $('oscene').hidden = true;
    // 1 直接播放视频（有声）
    setStage('INTRO_VIDEO'); const v = $('intro'); v._real = 1; v.muted = false; v.hidden = false; v.style.transitionDuration = '0ms'; v.classList.add('on'); window.stopDance && stopDance();
    await new Promise(res => {
      v.addEventListener('ended', res, { once: true });
      v.addEventListener('error', () => { dev('视频加载失败：' + A.video); res(); }, { once: true });
      v.addEventListener('pause', () => { if (!v.ended) v.play().catch(() => {}); }); // 不允许暂停
      v.currentTime = 0; v.play().catch(() => { const k = () => v.play().catch(() => {}); GEST.forEach(t => addEventListener(t, k, { once: true })); });
    });
    // 2 最后一帧停住，底部出现粉色 ENTER
    setStage('WAIT_ENTER'); const en = $('enter'); await sleep(500); await show(en, 1000);
    Snd.press(en, () => !!en.onclick);
    await new Promise(r => { en.onclick = () => { Snd.unlock(); Snd.playClick(); en.onclick = null; en.style.pointerEvents = 'none'; r(); }; });
    // 3 视频淡出的同时，背景图从下面浮现
    setStage('INTRO_TEXT'); fade($('bg'), true, 1800); fade($('shade'), true, 1800); hide(en, 600); await hide(v, 1800);
    await show($('tscene'), 600); await typewrite($('typed'), TEXT); await sleep(1000);
    // 4 碎点消散
    setStage('TEXT_DISSOLVE'); await dissolve($('typed'), $('fx')); $('tscene').hidden = true;
    // 5 十二花自动展示（约 1 分钟），同时开始播放背景音乐
    setStage('FLOWER_SHOWCASE'); Snd.startBgm(); await show($('sscene'), 600); await runShowcase($('track'), F.timing.showcase); await hide($('sscene'), 800);
    // 6 自选
    setStage('FLOWER_SELECTION'); await show($('pick'), 1000); await picked; await sleep(1200);
    $('pick').classList.add('leave'); await hide($('pick'), 1000);
    // 7 花束
    setStage('BOUQUET_REVEAL');
    $('bg').style.transitionDuration = $('shade').style.transitionDuration = '1500ms';
    $('bg').classList.add('blur'); $('shade').classList.add('dim'); // 只模糊背景层
    const bq = $('bq'); await show($('bscene'), 400); await show(bq, 1500); bq.classList.add('glow');
    // 8 关键词
    setStage('PERSONALITY_REVEAL'); await fade($('l1'), true, 900);
    const l2 = $('l2'); l2.innerHTML = R.flowerKeywords.map((k, i) => `<span class="k fade rise">${i ? '<i>+</i>' : ''}${k}</span>`).join('');
    l2.style.transitionDuration = '0ms'; l2.classList.add('on');
    for (const s of l2.children) { fade(s, true, 700); await sleep(260); }
    await sleep(3700); await Promise.all([fade($('l1'), false, 900), fade(l2, false, 900)]);
    // 9 扫描
    setStage('FLOWER_SCANNING');
    const st = $('st'), bar = $('bar'), sc = $('scan'), fill = bar.querySelector('i'), pct = bar.querySelector('b');
    fade(st, true, 700); await fade(bar, true, 500); sc.classList.add('on');
    await frames(4600, p => {
      const q = p < .5 ? p * 2 : 2 - p * 2;
      sc.style.transform = `translateY(${q * bq.clientHeight - 42}px)`;
      fill.style.width = p * 100 + '%'; pct.textContent = Math.round(p * 100) + '%';
    });
    await sleep(500); sc.classList.remove('on'); await Promise.all([fade(bar, false, 500), fade(st, false, 500)]);
    bq.classList.remove('glow'); bq.classList.add('glow2'); await sleep(1100);
    // 10 波浪吞噬
    setStage('WAVE_TRANSITION'); const r = $('bimg').getBoundingClientRect();
    await runWave($('wave'), r.left + r.width / 2, r.top + r.height / 2);
    ['bg', 'shade', 'bscene'].forEach(i => { $(i).hidden = true; });
    // 11–12 勋章 → 续写缘分 → 合照
    await MedalScene.run(R);
  }
  window.startZodiac = () => { gestured = true; Snd.unlock(); Snd.warm($('intro')); run().catch(e => dev('流程错误：' + e.message)); };
  if (P.has('medal') || P.has('part6')) startZodiac();
})();
