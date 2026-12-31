<div align="center">

# OffFeed

**打开首页，先看到搜索框。**

在 X、B 站、小红书和抖音的桌面网页上隐藏推荐流。  
搜索结果、作者作品和关注动态照常浏览，没有条数上限。

[**安装 OffFeed ↗**](https://raw.githubusercontent.com/jielosc/OffFeed/main/OffFeed.user.js)　 · 　[查看源码](./OffFeed.user.js)　 · 　[反馈问题](https://github.com/jielosc/OffFeed/issues/new/choose)

</div>

![OffFeed 在 B 站首页的界面预览，中央是搜索框，右上角保留关注和历史入口](docs/preview.png)

## 安装

1. 在电脑浏览器安装 [Tampermonkey](https://www.tampermonkey.net/)。使用 Chrome 时，请在扩展程序详情中开启「允许用户脚本」。[查看官方说明](https://www.tampermonkey.net/faq.php#Q209)
2. 点击 [安装 OffFeed](https://raw.githubusercontent.com/jielosc/OffFeed/main/OffFeed.user.js)，在脚本管理器中确认安装。
3. 刷新已打开的网站。输入关键词后按回车，或粘贴本站的作品、帖子或作者链接。

如果链接打开的是源代码，可以新建一个用户脚本，用全部源码替换示例代码并保存。已经安装过早期版本的用户，请先停用旧脚本，避免两个首页同时出现。

## 每个网站会变成什么样？

| 桌面网站 | 隐藏或替换 | 仍可使用 |
| --- | --- | --- |
| [X](https://x.com/home) | 首页推荐、探索页、部分侧栏趋势 | 搜索、正在关注、书签、个人主页、帖子 |
| [B 站](https://www.bilibili.com/) | 首页、热门和分区推荐、部分播放页推荐 | 搜索、动态、历史、UP 主空间、视频 |
| [小红书](https://www.xiaohongshu.com/explore) | 发现页瀑布流、部分笔记推荐 | 搜索、作者主页、笔记，以及网页提供的关注入口 |
| [抖音](https://www.douyin.com/) | 首页推荐、精选和热点，暂停隐藏的播放器 | 搜索、关注、个人主页、作品直链 |

X 的推荐和关注共用首页。点击右上角「关注」后，OffFeed 会等待原站切换标签，再显示时间线。若无法识别关注标签，搜索框会保留在屏幕上。

## 边界与隐私

- **只改变网页显示。** 网站仍可能在后台加载推荐内容。脚本会尝试阻止独立视频自动跳转，无法保证适配每种播放器或页面实验。手机 App 不受影响。
- **不记录搜索或浏览历史。** 搜索直接交给当前网站，脚本没有统计服务和远程依赖。脚本管理器可通过 GitHub 检查更新。
- **遇到登录或验证遮挡时**，可先在脚本管理器中暂停 OffFeed，登录后重新启用并刷新页面。

## 测试与反馈

无需安装依赖。使用 Node.js 22 或更新版本，在项目根目录运行以下命令。

```sh
node --check OffFeed.user.js
node --test tests/routes.test.mjs
```

测试覆盖网址分类、关注入口和站内链接校验。首页界面在本地模拟页面中验证过，真实登录状态与站点改版仍可能影响效果。

遇到漏网推荐或误隐藏，请[提交 Issue](https://github.com/jielosc/OffFeed/issues/new/choose)。附上平台、浏览器、页面路径和复现步骤即可，记得删去链接中的登录参数和截图里的个人信息。
