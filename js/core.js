// 公共：阶段状态、开发错误提示、图片加载、音频管理
const STAGES = ['OPENING_TEXT','OPENING_DISSOLVE','INTRO_VIDEO','WAIT_ENTER','INTRO_TEXT','TEXT_DISSOLVE','FLOWER_SHOWCASE','FLOWER_SELECTION','BOUQUET_REVEAL','PERSONALITY_REVEAL','FLOWER_SCANNING','WAVE_TRANSITION','MEDAL_REVEAL','FINAL_PHOTO'];
let _si = -1;
const setStage = n => { // 只允许按顺序前进，重复/越级触发直接拒绝
  const i = STAGES.indexOf(n);
  if (i !== _si + 1) { console.warn('[FZ] 拒绝重复/越级阶段：', n); return false; }
  _si = i; document.body.dataset.stage = n; return true;
};
const dev = m => { console.error('[FZ] ' + m); const d = $('dev'); d.hidden = false; if (!d.textContent.includes(m)) d.append(m + '\n'); };
const missing = (el, src) => { dev('素材加载失败：' + src); const d = document.createElement('div'); d.className = el.className + ' missing'; d.textContent = '缺少素材\n' + src; el.replaceWith(d); };
const mkImg = (src, cls, alt = '') => { const i = new Image(); i.className = cls; i.alt = alt; i.draggable = false; i.onerror = () => missing(i, src); i.src = src; return i; };

const Snd = {
  bgm: null, click: null, ok: true, live: new Set(), ctx: null, buf: null, early: 0, wake: null,
  init() {
    if (this.bgm) return;
    const A = FZ.audio;
    this.bgm = new Audio(A.bgm); this.bgm.loop = true; this.bgm.preload = 'auto'; this.bgm.volume = .85;
    this.bgm.addEventListener('error', () => dev('音乐加载失败：' + A.bgm));
    this.click = new Audio(A.click); this.click.preload = 'auto';
    this.click.addEventListener('error', () => { this.ok = false; dev('音效文件缺失：' + A.click + '（ENTER / 点花卡 / 续写缘分 共用）'); });
    this.initFast();
  },
  // 点击音效：iPad / iPhone 上每次 new Audio() 都要重新加载，声音会慢半拍。
  // 这里改成 Web Audio：启动时把音效解码进内存，之后每次点击直接播放内存里的声音，几乎没有延迟；
  // 解码没完成 / 浏览器不支持时，自动退回原来的 Audio 播放方式。
  initFast() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC || this.ctx) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} // iOS 16.4+：不被静音拨片吃掉
    try { this.ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { try { this.ctx = new AC(); } catch (e2) { return; } }
    const c = this.ctx;
    fetch(FZ.audio.click).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(ab => new Promise((res, rej) => { const p = c.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); }))
      .then(b => { this.buf = b; }).catch(() => { this.buf = null; });
    // iOS Safari 只有在 touchend / click 这类真实手势里 resume 才会出声；一直监听，被系统打断（来电、切后台）后下一次点击会自动恢复
    let primed = false;
    this.wake = () => {
      if (c.state === 'running') return;
      const p = c.resume(); if (p && p.then) p.then(() => { if (primed || c.state !== 'running') return; primed = true; const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); }).catch(() => {});
    };
    ['touchend', 'pointerup', 'click', 'keydown'].forEach(t => addEventListener(t, this.wake, { capture: true, passive: true }));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.wake(); });
  },
  fast() { return !!(this.ctx && this.buf && this.ctx.state === 'running'); },
  blip() { const s = this.ctx.createBufferSource(); s.buffer = this.buf; s.connect(this.ctx.destination); s.start(0); },
  // 按下即响：在手指刚碰到按钮的瞬间就播放，之后同一次点击里的 playClick 会自动跳过，不会响两遍
  press(el, ok = () => true) {
    el.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!this.fast() || !ok()) return;
      this.blip(); this.early = performance.now();
    });
  },
  // 在用户手势里给媒体元素“预授权”，之后才能无手势自动播放（Safari / iOS 也需要）
  warm(el) {
    if (!el || el._w || !el.paused) return; el._w = 1; const m = el.muted; el.muted = true;
    const p = el.play();
    if (p) p.then(() => { if (!el._real) { el.pause(); el.currentTime = 0; } el.muted = el._real ? false : m; }).catch(() => { el.muted = m; el._w = 0; });
  },
  unlock() { this.warm(this.bgm); this.warm(this.click); this.wake && this.wake(); },
  playClick() { // 每次点击独立播放一份，不循环；切换画面也不会被截断
    if (this.early && performance.now() - this.early < 900) { this.early = 0; return; } // 按下的瞬间已经响过了
    if (this.ctx && this.buf) { this.wake && this.wake(); this.blip(); return; }
    if (!this.ok) return;
    const a = new Audio(FZ.audio.click); this.live.add(a);
    a.addEventListener('ended', () => this.live.delete(a)); a.addEventListener('error', () => this.live.delete(a));
    a.play().catch(() => this.live.delete(a));
  },
  startBgm() { // 从花卡展示起一直播到最后（循环）；被系统暂停 / 切后台回来 / 播放结束 / 被浏览器拦截，都会自动续上
    const b = this.bgm; if (this.want) return; this.want = true; b._real = 1; b.muted = false; b.loop = true;
    const play = () => { if (b.paused) b.play().catch(() => {}); };
    b.addEventListener('pause', () => setTimeout(play, 50));
    b.addEventListener('ended', () => { b.currentTime = 0; play(); });
    document.addEventListener('visibilitychange', play);
    ['pointerdown', 'keydown', 'touchstart'].forEach(t => addEventListener(t, play));
    setInterval(play, 1500); play();
  }
};
