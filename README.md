<div align="center">

# OffFeed

**Keep the platform. Lose the feed.**

Linux.do · 知乎 · YouTube · X · B 站 · 小红书 · 抖音

[![Version](https://img.shields.io/badge/version-1.3.4-111827?style=flat-square)](./CHANGELOG.md)
[![CI](https://img.shields.io/github/actions/workflow/status/jielosc/OffFeed/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/jielosc/OffFeed/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-MIT-4b5563?style=flat-square)](./LICENSE)
[![Sites](https://img.shields.io/badge/sites-7-374151?style=flat-square)](#支持的网站)

[**一键安装 / 更新 ↗**](https://raw.githubusercontent.com/jielosc/OffFeed/main/OffFeed.user.js)　 · 　[查看源码](./OffFeed.user.js)　 · 　[更新日志](./CHANGELOG.md)　 · 　[反馈问题](https://github.com/jielosc/OffFeed/issues/new/choose)

</div>

---

OffFeed 是一款轻量、零依赖的桌面浏览器用户脚本。它只隐藏各平台的算法推荐流，完整保留原站首页、搜索框、导航栏、关注动态和创作者主页，让内容平台回到「主动获取」而非「被动刷流」的状态。

> **1.3.4**　修复抖音视频详情页误隐藏作者卡片与关注按钮的问题，补齐小红书 `/red_video` 推荐流与知乎专栏滚动推广横幅隐藏，并加固 X 帖子页虚拟列表与 YouTube Shorts 边界状态处理。更新后请刷新已打开的页面。详见 [CHANGELOG.md](./CHANGELOG.md)。

## 设计原则

- **保留原生体验**：不替换首页界面、不自动切标签、不锁定滚动、不劫持网站快捷键。
- **按需精确隐藏**：只匹配明确的推荐流区域，通过 CSS 隐藏并尝试暂停隐藏区域内的音视频；搜索结果、关注动态和作者作品均不设条数上限。
- **最小权限与零追踪**：仅在生效主站运行，不记录搜索或浏览历史，无第三方统计与远程配置。

## 支持的网站

| 网站 | 隐藏的内容 | 保留的原站功能 |
| --- | --- | --- |
| [Linux.do](https://linux.do/) | 首页、全站「最新」「新」、`/unseen`、「热门」「排行榜」列表及帖底推荐 | 搜索、类别、标签、我的帖子、已读、书签、通知、正文和回复 |
| [知乎](https://www.zhihu.com/) | 首页推荐、热榜、直播推荐条、「大家都在搜」、部分相关问题和专栏底部推荐 | 搜索、关注动态、创作中心、作者主页、问题、回答、评论和专栏正文 |
| [YouTube](https://www.youtube.com/) | 首页视频和 Shorts 推荐流、播放页相关推荐及部分片尾推荐 | 搜索、侧栏、订阅、频道作品、历史记录、播放列表、评论与直播聊天 |
| [X](https://x.com/home) | 「为你推荐」里的帖子、悬浮新帖提醒、探索页推荐及部分帖下推荐 | 发帖框、搜索、左右侧栏和时间线标签。点击「正在关注」或置顶列表即可阅读 |
| [B 站](https://www.bilibili.com/) | 首页推荐轮播与视频卡片、部分热门和播放页推荐 | 顶栏、分区、搜索、动态、历史和 UP 主空间 |
| [小红书](https://www.xiaohongshu.com/explore) | 发现页笔记瀑布流及部分相关笔记 | 搜索框、侧栏、频道栏、作者主页和站点提供的关注入口 |
| [抖音](https://www.douyin.com/) | 推荐页播放器、精选页视频卡片及部分相关推荐 | 顶栏搜索、左侧导航、关注、个人主页和作品直链 |

## 安装

适用于现代桌面浏览器（Chrome / Edge 105+、Firefox 121+、Safari 15.4+，需支持 CSS `:has()`）。

1. 安装用户脚本管理器，例如 [Tampermonkey](https://www.tampermonkey.net/) 或 [Violentmonkey](https://violentmonkey.github.io/)。若 Chrome 提示需要权限，请在扩展程序详情中开启「允许用户脚本」（[官方说明](https://www.tampermonkey.net/faq.php#Q209)）。
2. 点击 [**一键安装 / 更新 OffFeed**](https://raw.githubusercontent.com/jielosc/OffFeed/main/OffFeed.user.js)，在脚本管理器中确认安装。
3. 刷新已打开的网站。需要临时恢复原状时，在脚本管理器中停用脚本并刷新即可。

如果点击安装链接只打开了源代码，可以在脚本管理器中新建脚本，将 [OffFeed.user.js](./OffFeed.user.js) 的完整内容粘贴覆盖并保存。

## 工作方式与已知边界

- 脚本根据网址和当前激活标签在 `<html>` 上切换状态标记，由原生 CSS 控制推荐区显隐。
- 脚本会尝试暂停隐藏区域内正在播放的音视频，但网站仍可能在后台请求推荐数据，播放器自身的连播设置也保持不变。
- YouTube 频道下的 Shorts 标签页和搜索结果仍会正常展示。打开单条 Shorts 时，脚本会优先转为普通播放页并保留时间参数与评论链接；若 YouTube 服务端 `303` 强制弹回 `/shorts/<id>`，则会放行该条短视频直接播放（避免重定向循环），但继续下滑到其他短视频仍会被隐藏并暂停。从侧栏进入 `/shorts` 推荐流时直接隐藏并暂停。仅作用于 YouTube 桌面主站，不影响 Music 和 Studio。
- 脚本管理器可通过 GitHub 检查版本更新。
- 仅面向桌面网页。不同账号的 A/B 实验、语言设置或站点改版可能导致漏隐藏或误隐藏。欢迎[提交问题或新站适配请求](https://github.com/jielosc/OffFeed/issues/new/choose)，反馈时请附上站点、页面路径与复现步骤，并删去登录参数与个人信息。

## 本地验证

需要 Node.js 22 或更高版本，无需安装任何依赖：

```sh
node --check OffFeed.user.js
node --test tests/routes.test.mjs
node tests/x-home.mjs > x-home.html
node tests/youtube.mjs > youtube.html
node tests/communities.mjs > communities.html
```

用浏览器打开生成的三个 HTML 文件，页面均应显示 `PASS`。这些测试使用本地模拟页面，覆盖 X 的标签切换与新帖提醒、YouTube 的动态推荐和播放列表、Linux.do 的分类与话题回复，以及知乎的热榜、关注和问答。

手动回归时，建议依次确认首页搜索框可输入、账号菜单可打开、搜索结果与作者主页正常显示、X 和小红书在同一网址切换至关注标签后内容可见，以及浏览器后退后推荐流再次隐藏。

## 开源协议

本项目基于 [MIT License](./LICENSE) 开源。
