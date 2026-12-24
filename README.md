# Piano44 钢琴练习室

Piano44 是一个在浏览器里使用的钢琴练习网站。初学者可以跟着“小汤”逐课练习，也可以选一首曲子，放慢速度、分手练习，反复弹熟其中的几个小节。

网站由静态 HTML、CSS 和 JavaScript 组成，无需登录或配置后端。可以用鼠标、触屏或电脑键盘弹奏，也可以在支持 Web MIDI 的浏览器中连接电子琴或电钢琴。

## 练习内容

| 内容 | 可以做什么 | 站内路径 |
| --- | --- | --- |
| 练习室首页 | 浏览系列和单曲，继续上次的练习 | `/piano/` |
| 小汤 · 简易钢琴教程 | 浏览 John Thompson’s Easiest Piano Course 分册目录 | `/piano/series/thompson/` |
| 小汤第一册 | 从中央 C 开始，分五个阶段完成 27 课基础练习 | `/piano/series/thompson/1/` |
| 卡农 | 切换编曲版本、移调、循环练习指定小节 | `/piano/pieces/canon/` |
| 平安夜 | 切换五线谱和简谱，对照两种伴奏型，下载双手对照谱 | `/piano/pieces/silent-night/` |
| 圣诞快乐，劳伦斯先生 | 在简易版和标准版之间切换，分别练习左右手 | `/piano/pieces/merry-christmas-mr-lawrence/` |

三个单曲页均可点击 **下载曲谱**（Sheet PDF）离线保存 A4 乐谱。《卡农》包含余老师 C 调版、简易版和标准版，《圣诞快乐，劳伦斯先生》包含标准版和简易版，两份均为双手五线谱。《平安夜》提供简谱与五线谱对照。PDF 保留各版本的默认调性，不随页面移调而变化。

小汤第一册按教材曲名组织独立的基础练习，未收录教材原曲。每课可以先看**示范**，再用**跟弹**模式逐音练习，最后用**节奏**模式检查音高和起音时机。

也可以为某一课导入有权使用的未压缩 MusicXML 文件（`.musicxml` 或 `.xml`）。目前支持 F3 至 G4 范围内的白键单旋律、整拍时值和固定的 2/4、3/4 或 4/4 拍。文件在浏览器本地解析，可随时恢复内置练习。

首页、系列目录和单曲页共用中英文偏好，小汤第一册的练习界面使用中文。浏览器通过 `localStorage` 保存语言、练习进度和部分设置，沿用 `qinyu.*` 键名以兼容早期版本。记录不会跨设备、域名或端口同步，清除站点数据也会清除这些记录。

## 本地运行

需要 Node.js 22.12 或更高版本及 npm。在仓库根目录运行以下命令。

```sh
npm ci
npm run build
npm run preview
```

打开 [本地练习室](http://127.0.0.1:4173/piano/)。预览服务只监听本机，按 Ctrl+C 停止。端口被占用时可运行 `PORT=4174 npm run preview`。修改源码后重新运行 `npm run build` 并刷新浏览器。

### 测试

```sh
npm test
```

测试需要本机安装 Google Chrome。`npm test` 会重新构建网站，使用独立的浏览器上下文，在 1280、390 和 320 像素宽度下检查页面导航、图片加载、语言切换、课程数量及进度显示。运行 `SCREENSHOTS=1 npm test` 可将中英文首页截图保存到 `tmp/`。

## 技术实现

| 技术 | 用途 |
| --- | --- |
| Node.js、ES Modules、npm | 读取课程目录，校验路径，生成静态页面并提供本地预览 |
| 原生 HTML、CSS、JavaScript | 页面布局、练习交互、语言切换和进度显示 |
| VexFlow、SVG、Bravura | 单曲页用 VexFlow 排版五线谱，小汤练习页用 SVG 和 Bravura 字体绘谱 |
| Web Audio API、Web MIDI API | 播放钢琴采样和节拍提示，接收外接 MIDI 键盘的输入 |
| Playwright Core、Sharp | 驱动 Chrome 做浏览器测试，在专项布局检查中处理截图 |

## 代码结构

```text
.
├── catalog.json                # 系列、分册和单曲的中英文信息与显示顺序
├── package.json                # 运行命令、Node.js 版本和依赖
├── package-lock.json           # 锁定依赖版本
├── scripts/
│   ├── build.mjs               # 生成首页、系列目录和练习页
│   └── preview.mjs             # 在 /piano/ 下预览 dist/
├── src/
│   ├── shared/                 # 目录模板、样式、语言及进度逻辑
│   ├── series/thompson/1/      # 小汤第一册的界面、练习逻辑、插图和构建脚本
│   ├── pieces/                 # 各单曲独立的 index.html
│   └── assets/                 # 钢琴采样、MusicXML 和 PDF 等源文件
├── tests/                      # 站点路由测试和小汤专项测试
├── dist/                       # 构建生成的静态网站，Git 忽略
└── LICENSE                     # 项目代码和文档的 MIT 许可证
```

[构建脚本](scripts/build.mjs) 从 [catalog.json](catalog.json) 读取条目，用 [目录模板](src/shared/catalog.mjs) 生成首页和系列目录。每个练习目录支持两种组织方式。

- **独立页面**。现有单曲将脚本和曲目素材内嵌在各自的 `index.html` 中。所有页面共用 [Piano44 图标](src/shared/piano.svg)，构建时将它嵌入单曲页和分册页，方便离线使用。
- **分文件维护**。如果目录有 `build.mjs`，构建脚本会优先调用其默认导出函数，传入当前条目的数据并接收 HTML 字符串。例如[小汤第一册](src/series/thompson/1/build.mjs)会将界面、练习逻辑、插图、字体和采样打包成一个页面。

## 添加练习

路径名优先采用英文名，使用小写字母、数字和连字符。中文原名没有通行英文名时可用拼音。系列采用稳定的英文名称或作者姓氏，例如 `thompson`，册号用数字。

1. **添加单曲**。创建 `src/pieces/<slug>/index.html`，在 `catalog.json` 的 `pieces` 数组中填写 `slug`、`title`、`english`、`composer` 和 `composerEn`。返回练习室的相对链接为 `../../`。
2. **添加分册**。创建 `src/series/<系列>/<册号>/`，在该系列的 `books` 数组中登记分册。参照第一册填写双语标题、说明、课数和封面。封面使用相对于 `src/` 的 WebP 路径。需要保存进度时，为每册设置独立的 `storageKey`。用 `../` 返回系列目录，用 `../../../` 返回练习室。
3. **验证**。运行 `npm test`，再用预览服务检查新增练习页的谱面、输入和导航。只修改源码，下一次构建会清空并重新生成 `dist/`。

## 静态部署

将 `dist/` **内的文件和目录**部署到静态站点的 `/piano/` 路径。接入 Astro 个人网站时，可在主站构建前把这些文件放入 `public/piano/`，确认入口是 `public/piano/index.html`。主站的 SEO 校验需要单独处理这组静态页面。

本仓库的构建命令只生成本地文件，不会修改主站或触发发布。

## 许可证与素材署名

Piano44 的原创代码和文档采用 [MIT License](LICENSE)。第三方代码、字体、图标和媒体素材保留各自的许可与署名。项目的 MIT 许可不授予教材、曲目、编曲、乐谱、封面或录音的额外使用权。

| 来源 | 许可或署名 |
| --- | --- |
| VexFlow | MIT，Mohit Muthanna Cheppudira |
| Lucide 图标 | ISC，部分源自 Feather 的图标采用 MIT |
| Bravura 乐谱字体 | SIL Open Font License 1.1，Steinberg Media Technologies |
| Salamander Grand Piano 钢琴采样 | Alexander Holm，[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| 《卡农》部分钢琴改编所依据的谱本 | [Mutopia Project](https://www.mutopiaproject.org/ftp/PachelbelJ/Canon_per_3_Violini_e_Basso/)，Michael Fischer v. Mollard，2015，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

各练习页的练习指南和 HTML 源码中保留了相关来源或许可声明。发布或再分发具体练习页前，请核对所用素材的授权范围。
