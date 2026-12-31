<div align="center">

# OffFeed

**保留原来的首页，藏起推荐流。**

X · B 站 · 小红书 · 抖音　｜　桌面浏览器用户脚本

[**安装或更新 OffFeed ↗**](https://raw.githubusercontent.com/jielosc/OffFeed/main/OffFeed.user.js)　 · 　[查看源码](./OffFeed.user.js)　 · 　[反馈问题](https://github.com/jielosc/OffFeed/issues/new/choose)

</div>

打开网站，继续用熟悉的搜索框、导航栏和账号菜单。推荐卡片所在的位置会留空，OffFeed 不会另外画一个首页，也不会把你跳转到其他页面。搜索结果、关注动态和作者作品均不设条数上限。

> **更新到 1.1.2**　X「为你推荐」上方的蓝色新帖提示不再遮挡发帖框。「正在关注」和置顶列表仍可接收新帖提示。点击上方安装链接，在脚本管理器中确认更新，再刷新已打开的标签页。

## 在四个网站上如何使用

| 网站 | 隐藏的内容 | 保留的原站功能 |
| --- | --- | --- |
| [X](https://x.com/home) | 「为你推荐」里的帖子、探索页的推荐条目及部分帖子下方的推荐 | 发帖框、搜索、左右侧栏和时间线标签。点击「正在关注」或置顶列表即可阅读 |
| [B 站](https://www.bilibili.com/) | 首页推荐轮播与视频卡片、部分热门和播放页推荐 | 顶栏、分区、搜索、动态、历史和 UP 主空间 |
| [小红书](https://www.xiaohongshu.com/explore) | 发现页笔记瀑布流及部分相关笔记 | 搜索框、侧栏、频道栏、作者主页和站点提供的关注入口 |
| [抖音](https://www.douyin.com/) | 推荐页播放器、精选页视频卡片及部分相关推荐 | 顶栏搜索、左侧导航、关注、个人主页和作品直链 |

## 安装

1. 在电脑浏览器中安装 [Tampermonkey](https://www.tampermonkey.net/)。若 Chrome 提示需要权限，请在扩展程序详情中开启「允许用户脚本」。[官方说明](https://www.tampermonkey.net/faq.php#Q209)
2. 点击 [安装或更新 OffFeed](https://raw.githubusercontent.com/jielosc/OffFeed/main/OffFeed.user.js)，在脚本管理器中确认。
3. 刷新已打开的网站。想恢复原状时，在脚本管理器中停用脚本并刷新即可。

如果安装链接只打开了源代码，可以在脚本管理器中新建一个脚本，用完整源码替换示例代码并保存。

## 工作方式和限制

- 脚本按网址与当前选中的标签识别推荐区，用 CSS 隐藏对应内容。不会自动切换标签、锁定网页滚动或接管快捷键。
- 脚本会尝试暂停隐藏区域内的音视频。网站仍可能在后台加载内容，播放器自己的连播设置保持不变。
- 脚本不记录搜索或浏览历史，无第三方统计。脚本管理器可通过 GitHub 检查更新。
- 仅适用于桌面网页。不同账号的页面实验、语言或站点改版可能造成漏隐藏或误隐藏。遇到问题时，请[提交反馈](https://github.com/jielosc/OffFeed/issues/new/choose)，附上站点、页面路径和复现步骤，删去登录参数及个人信息。

## 验证

使用 Node.js 22 或更高版本，无需安装依赖。

```sh
node --check OffFeed.user.js
node --test tests/routes.test.mjs
node tests/x-home.mjs > x-home.html
```

用浏览器打开生成的 `x-home.html`。页面应显示 `PASS`，表示内嵌标签、动态插入的帖子、滚动占位、原生控件和标签切换均通过检查。该测试使用本地模拟页面，无需登录 X。

手动检查时，先确认首页搜索框可输入、账号菜单可打开，再进入搜索结果和作者主页。X 和小红书在同一网址切换标签时也要检查关注内容能否正常显示。最后用浏览器后退，确认推荐流再次隐藏。
