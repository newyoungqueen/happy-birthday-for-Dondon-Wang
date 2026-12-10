# 生日网站（环节 1–6）

## 运行
- 本地：在本文件夹执行 `python3 -m http.server 8080`，打开 http://localhost:8080
- Netlify：把整个文件夹拖到 https://app.netlify.com/drop（无需构建）。所有文件名均为英文/数字（避免中文名在解压或部署时乱码）。
- 调试：`index.html?part6` 直接进入环节 6；`index.html?medal=狮子座` 直接看星座项链。
- 算法测试：`node tests/algorithm.test.js`

## 流程
1 封面「我们的五年」→ 2 自转地球（程序生成）+ 文案 → ↓ → 两张合照（照片下方标注“最早的合照 / 2022年4月”与“最近的合照 / 2026年10月”）→ ENTER → 3 「你的21岁，我参与了多少？」（背景 assets/new-bg.jpg）→ 微信年度回顾（进入前预加载，wrapped/ 最后一页下箭头触发下一环节）→ 4 成就勋章（勋章上方「六出海浪」、勋章下方「陪伴我青春的朋友」）→ ENTER → 5 盲盒 → 有线耳机 → Claim → 6 THE FLOWER ZODIAC（开场文字 → 视频 → … → 星座项链 → 续写缘分 → 合照）

## 音乐 / 音效
- Dance With Me：进站即播，环节 6 的视频开始播放时淡出（assets/dance-with-me.mp3）
- Babylon：从花卡展示起播放到最后（assets/bgm-babylon.mp3）
- 点击音效：assets/sfx-click.mp3，所有按钮 / 花卡 / 盲盒 / 勋章共用

## 常改位置
- 星座项链路径：`js/medal-data.js`（assets/medals/aries.png … pisces.png）
- 项链位置/大小：`js/flower-data.js` 的 `medalLayout`
- 微信回顾：`wrapped/index.html`（只在最后一页加了下箭头按钮）

## 字体（华文中宋）
- 中文统一使用自带的华文中宋（fonts/zhongsong-a.woff2 + zhongsong-b.woff2，由 STZHONGS.TTF 切片而来），所以 iPad / iPhone / 安卓 / 电脑上显示一致；样式在 css/fonts.css。
- 只覆盖汉字和中文标点（unicode-range），英文和数字仍是原来的 Times New Roman。微信回顾（wrapped/）是独立页面，字体完全没动。
- a = 本站现有文案用到的字（约 118KB，先加载）；b = GB2312 一级常用字（约 700KB，只有出现 a 里没有的字才会下载）。如果以后加了生僻字，用 pyftsubset 对原字体重新切一次片即可。

## 点击音效
- js/core.js：音效在启动时解码进内存（Web Audio），点击时直接播放；按钮在手指按下的瞬间就响（Snd.press），同一次点击不会响两遍。浏览器不支持时自动退回原来的 Audio 播放。

## 合照页
- 两张合照统一高度（css/intro.css 的 `--ph`），标题和日期始终在同一水平线上。
