# 更新日志

## 1.3.3

- 修复部分 YouTube Shorts 跳转 `/watch?v=<id>` 后被服务端 `303` 弹回 `/shorts/<id>` 导致的无限重定向黑屏：通过 `sessionStorage` 识别弹回并放行该条单视频正常播放，同时在用户继续下滑至其他短视频 ID 时重新隐藏推荐流。
- 修复点击 YouTube 左侧栏 Shorts 入口时仍可能误跳至 `/watch` 播放页的问题：完整识别预填 `/shorts/<id>` 链接、侧栏容器 `title`/文本与 Shadow DOM 事件路径，并通过 `pointerdown` + `click` 提前捕获。
- 修复 `yt-shorts` 规则在 `<ytd-shorts>` 内嵌 `<ytd-comments>` 时可能被误豁免的问题。

## 1.3.2

- 优化 YouTube Shorts 跳转策略：从侧栏进入 `/shorts` 推荐流时保持隐藏并暂停，不再误转至随机短视频的普通播放页；主动打开单条 Shorts 链接仍正常转为 `/watch`。
- 优化 X 帖子页 `trimThread()`：基于虚拟列表的纵向偏移（`translateY`）定位「探索更多 / Discover more」分界线，避免标题滚出视口被卸载后漏隐藏或乱序节点误隐藏。
- 移除 B 站（`search/space/t/live.bilibili.com`）与抖音（`live.douyin.com`）无作用子域名的 `@match` 规则，加固媒体播放事件与 DOM 监听器的跨环境兼容性。
- 补充 `@license MIT`、内联 `@icon`、`LICENSE`、`CHANGELOG.md`、`.gitignore` 与 GitHub Actions CI。

## 1.3.1

- 新增 Linux.do 全站 `/unseen` 列表过滤，保留分类下的 `/l/unseen`、书签与个人记录。
- 隐藏知乎首页与热榜中的直播推荐条和「大家都在搜」卡片，不影响关注动态与创作中心。
- 补充懒加载行、轮换链接与动态卡片的本地浏览器回归测试。

## 1.3.0

- 新增支持 Linux.do（首页、全站最新/新/热门/排行榜列表及帖底推荐）。
- 新增支持知乎（首页推荐、热榜、相关问题及专栏底部推荐）。
- 新增本地社区回归测试夹具与项目标语 `Keep the platform. Lose the feed.`。

## 1.2.0

- 新增支持 YouTube 桌面主站（首页视频与 Shorts 推荐流、播放页相关推荐、部分片尾推荐）。
- 打开单条 Shorts 链接时自动转换为普通播放页，保留时间戳与评论参数；不影响 YouTube Music 与 Studio。

## 1.1.2

- 仅在 X 的「为你推荐」标签页隐藏悬浮新帖提醒按钮，保留「正在关注」和置顶列表的新帖提示。

## 1.1.1

- 修复 X 帖子内部嵌有标签栏时可能暴露「为你推荐」时间线的问题。
- 隐藏虚拟列表区域的同时保留原生发帖框。

## 1.1.0

- 架构重构：移除自定义替代搜索界面、全局隐藏规则和快捷键接管。
- 全面保留各网站原生首页、导航、搜索框和关注列表，仅通过 CSS 隐藏推荐流并暂停隐藏区域内的音视频。

## 1.0.1

- 首个发布版本，支持 X、B 站、小红书和抖音。
