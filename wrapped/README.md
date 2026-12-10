# OUR WECHAT WRAPPED.

这是一个独立可运行的微信年度聊天回顾网站。页面采用全屏章节式纵向切换：**鼠标滚轮每次切换一整页，手机向上/向下滑动也切换一页**，并支持键盘方向键、右侧章节点和底部翻页按钮。

## 文件结构

- `index.html`：网站主文件（样式、交互及统计数据均内嵌，可直接运行；勋章图像从 assets/ 读取）
- `OUR_WECHAT_WRAPPED_standalone.html`：单文件版，六枚勋章已内嵌为图片数据，可直接复制、独立部署或作为整页源文件使用
- `data.json`：结构化统计数据，方便二次开发
- `assets/badges/`：六枚独立勋章 PNG/WebP 图片素材
- `assets/badge-sheet-original.png`：勋章原始整版素材

## 本地预览

保持 `index.html` 与 `assets/` 文件夹的相对位置不变，直接用浏览器打开 `index.html` 即可。

## 嵌入其他网站

把整个文件夹部署到静态网站托管服务，假设地址为 `https://example.com/wrapped/`，在其他页面中加入：

```html
<iframe
  src="https://example.com/wrapped/"
  title="OUR WECHAT WRAPPED"
  style="width:100%;height:100vh;border:0;display:block;"
  loading="lazy"
  allow="fullscreen"
></iframe>
```

如果 Claude 生成的网站可以编辑源代码，建议直接合并本项目的 `index.html` 内容，并一并复制 `assets/` 文件夹；这样可以避免跨站 iframe 的尺寸和滚动冲突。

## 数据口径说明

- 周期：2025-12-10 至 2026-12-09。
- 有效双向消息：8,996 条，已排除 96 条系统消息；Naim 5,804 条，朋友 3,192 条。
- 425 段聊天时段按照相邻消息间隔超过 30 分钟切分。首条/末条发送者只用于描述时段边界，不代表语义上的话题发起者或关系主动性。
- 话题分类为关键词命中统计，各类可能重叠，不等同于逐条人工语义标注。
- 2026-11-23 的 4 条超长成语题库消息包含大量“题目、答案、形容、比喻”等词，因此这些词频没有被用来推断朋友的日常口头禅。
- 2026 年 9 月只有 11 条记录，无法仅凭当前导出文件判断是导出缺口还是实际低谷。

## 二次编辑提示

网页中 `const DATA = ...` 内嵌了当前统计数据。修改 `data.json` 后，如需让网页采用新数据，也要同步替换 `index.html` 中该对象。勋章图片路径相对于 `index.html`，请勿单独移动 `assets/` 文件夹。
