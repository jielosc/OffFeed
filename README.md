<div align="center">

# OffFeed

**Use the platform. Don't let it use you.**

你来用平台，而不是被平台刷走时间。

Linux.do · 知乎 · YouTube · X · B 站 · 小红书 · 抖音

[![Version](https://img.shields.io/badge/version-1.3.5-111827?style=flat-square)](./CHANGELOG.md)
[![CI](https://img.shields.io/github/actions/workflow/status/jielosc/OffFeed/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/jielosc/OffFeed/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-MIT-4b5563?style=flat-square)](./LICENSE)
[![Sites](https://img.shields.io/badge/sites-7-374151?style=flat-square)](#支持的网站)

[**一键安装 / 更新 ↗**](https://raw.githubusercontent.com/jielosc/OffFeed/main/OffFeed.user.js)　·　[查看源码](./OffFeed.user.js)　·　[更新日志](./CHANGELOG.md)　·　[反馈问题](https://github.com/jielosc/OffFeed/issues/new/choose)

</div>

---

内容平台本身很有价值，真正消耗注意力的是首页那条永无止境的推荐流。

OffFeed 只做一件事：用一个零依赖脚本，悄悄关掉 7 大平台的算法推荐区——搜索、关注、导航与创作者主页全部保持原样，不改版、不弹窗、不说教。

## 效果一览

| 开启前 · 算法推荐流 | 开启后 · 首页归于安静 |
| :---: | :---: |
| ![开启前](./assets/bilibili-before.webp) | ![开启后](./assets/bilibili-after.webp) |

<sub>以 B 站首页为例：顶栏、搜索框、分区导航与动态入口完整保留，只隐去算法推荐内容。</sub>

## 设计克制

| OffFeed 做什么 | OffFeed 绝不做什么 |
| --- | --- |
| 精准隐藏明确的算法推荐流与相关推荐卡片 | 不替换原生首页，不强塞简陋的自定义界面 |
| 纯 CSS 控制显隐，并尝试暂停隐藏区音视频 | 不自动切标签、不锁定滚动、不劫持快捷键 |
| 仅在生效主站运行，单文件、零外部依赖 | 不弹窗说教、不限流打卡、无任何统计与追踪 |

## 支持的网站

| 网站 | 关掉的推荐区 | 保留的原站体验 |
| --- | --- | --- |
| [Linux.do](https://linux.do/) | 首页、全站「最新」「新」、`/unseen`、「热门」「排行榜」列表及帖底推荐 | 搜索、类别、标签、我的帖子、已读、书签、通知、正文与回复 |
| [知乎](https://www.zhihu.com/) | 首页推荐、热榜、顶部轮播推广条、「大家都在搜」、相关问题与专栏底部推荐 | 搜索、关注动态、创作中心、作者主页、问题、回答、评论与专栏正文 |
| [YouTube](https://www.youtube.com/) | 首页视频与 Shorts 推荐流、播放页相关推荐及部分片尾推荐 | 搜索、侧栏、订阅、频道作品、历史记录、播放列表、评论与直播聊天 |
| [X](https://x.com/home) | 「为你推荐」帖子、悬浮新帖提醒、探索页推荐及帖下「探索更多」 | 发帖框、搜索、左右侧栏与时间线标签（切至「正在关注」或列表即正常阅读） |
| [B 站](https://www.bilibili.com/) | 首页推荐轮播与视频卡片、热门/排行榜列表、普通视频和播放列表页（含「稍后再看」）的侧栏推荐 | 顶栏、分区、搜索、动态、历史、弹幕列表、播放列表与 UP 主空间 |
| [小红书](https://www.xiaohongshu.com/explore) | 发现页与 `/red_video` 瀑布流推荐、笔记相关推荐 | 搜索框、侧栏、频道栏、作者主页与关注入口 |
| [抖音](https://www.douyin.com/) | 推荐页播放器、精选页视频卡片与详情页右侧推荐视频 | 顶栏搜索、左侧导航、关注、个人主页、作品直链与作者信息卡 |

## 安装

适用于现代桌面浏览器（Chrome / Edge 105+、Firefox 121+、Safari 15.4+，需支持 CSS `:has()`）。

1. 安装用户脚本管理器，如 [Tampermonkey](https://www.tampermonkey.net/) 或 [Violentmonkey](https://violentmonkey.github.io/)。若 Chrome 提示权限要求，请在扩展详情中开启「允许用户脚本」（[官方说明](https://www.tampermonkey.net/faq.php#Q209)）。
2. 点击 [**一键安装 / 更新 OffFeed**](https://raw.githubusercontent.com/jielosc/OffFeed/main/OffFeed.user.js)，在脚本管理器中确认安装。
3. 刷新已打开的页面即可生效；需要临时恢复原状时，在脚本管理器中停用脚本并刷新。

> 如果点击安装链接只打开了源码，可在脚本管理器中新建脚本，将 [OffFeed.user.js](./OffFeed.user.js) 完整粘贴覆盖并保存。最新变更见 [CHANGELOG.md](./CHANGELOG.md)。

## 边界说明

- 脚本根据当前网址与激活标签在 `<html>` 上切换 `data-offfeed` 状态标记，由原生 CSS 控制显隐，并尝试暂停隐藏区域内的音视频（网站仍可能在后台请求推荐数据，播放器自身的连播设置保持不变）。
- YouTube 桌面主站的频道 Shorts 标签页与搜索结果正常展示。打开单条 Shorts 时优先转到普通播放页，保留时间和评论参数。浏览器无法读写会话存储或网站将播放请求重定向回 Shorts 时，原地播放这一条视频。继续下滑或从侧栏进入 Shorts 推荐流时，仍会隐藏并暂停推荐。不影响 Music 与 Studio。
- 仅面向桌面网页。各平台 A/B 实验、语言设置或改版可能导致漏隐藏或误隐藏，欢迎[提交 Issue](https://github.com/jielosc/OffFeed/issues/new/choose)（反馈时请附上站点、路径与复现步骤，并删去个人信息）。

<details>
<summary><strong>本地验证与开发测试</strong>（Node.js 22+，零依赖）</summary>

```sh
node --check OffFeed.user.js
node --test tests/routes.test.mjs
node tests/x-home.mjs > x-home.html
node tests/youtube.mjs > youtube.html
node tests/communities.mjs > communities.html
```

用桌面浏览器打开生成的三个 HTML 文件，页面均应显示 `PASS`。它们基于本地模拟页面，覆盖 X 标签切换与虚拟列表帖子页、YouTube 动态推荐与 Shorts、Linux.do 分类与话题、知乎热榜与问答、B 站侧栏推荐，以及抖音精选页的排版与预览暂停。

</details>

## 开源协议

本项目基于 [MIT License](./LICENSE) 开源。
