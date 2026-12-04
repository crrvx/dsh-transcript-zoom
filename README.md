<p align="center">
  <img src="icon.svg" width="96" alt="dsh-transcript-zoom 图标：字母 A 与上下箭头表示缩放正文">
</p>

<h1 align="center">dsh-transcript-zoom</h1>

<p align="center"><strong>只缩放会话正文，输入框与界面其余部分保持原样</strong></p>

<p align="center">
  <a href="https://github.com/crrvx/dsh-transcript-zoom"><img src="https://img.shields.io/badge/version-v0.1.2-8AB4FF?labelColor=1B1C20" alt="版本 v0.1.2"></a>
  <img src="https://img.shields.io/badge/platform-DSH%20Web-2F2A22?labelColor=1B1C20" alt="平台 DSH Web">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-F0F1F5?labelColor=1B1C20" alt="许可证 AGPL-3.0"></a>
</p>

<p align="center">
  <img src="docs/preview.svg" width="640" alt="正文放大到 1.7 倍后两条消息变大，输入框保持原尺寸">
</p>

中文 | [English](README.en.md)

一个只缩放会话正文的 DeepSeek Harness 插件。

DSH 自带的字号设置会调整整个界面的文字，却没有办法只作用于「正文」里的纯文本。本插件补上这一点，只缩放消息列里的文字：控件是输入框下方工具行里的一个小按钮，按钮上显示当前倍率（如 `1`、`1.7`、`0.8`）：鼠标左击放大、右击缩小、中击恢复 `1`；触摸屏上滑放大、下滑缩小、长按恢复 `1`；范围 0.5–2.5，以 0.1 为一档；倍率记在本浏览器，对本浏览器的每个会话生效。

## 控件位置

输入框下方工具行的左侧，紧挨访问模式与计划 chip。按钮显示当前倍率：鼠标左击 +0.1、右击 −0.1、中击回到 `1`，悬浮会短暂显示这几条提示；触摸屏上滑 +0.1、下滑 −0.1、点击显示提示、长按回到 `1`。键盘上 ↑ / ↓ 调档，`Home` 或 `0` 复位。

## 不会改变什么

输入框、页头、侧栏和界面其余部分保持原尺寸，字号设置也不受影响。正文里缩放的是文字：标题、列表、表格和引用随倍率变化，图片保持原样，代码块沿用「代码字号」设置。倍率只保存在本浏览器，不发送给模型，也不改动任何会话数据。

## 说明

- 只改字号，不改布局：列宽仍由聊天宽度控件决定，图片、边框和间距保持原样，文字照常折行。
- 只作用于默认聊天视图的正文列（`[data-chat-flow]`）。其他会话视图有各自的排版，不共用这一列，因此不受影响。
- 停用或移除插件即可恢复默认字号；已选倍率仍留在本浏览器的 localStorage 里，重新启用后继续生效。
- 「设置 → 字号大小」调整的是整个界面的文字（正文、工具行、输入框、侧栏预览一起变），无法只改正文；本插件的倍率只作用于正文列，两者相互独立、可以叠加——例如字号 130% 再叠正文 130%，正文里是 169% 的字。
