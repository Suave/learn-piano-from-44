# Piano44 钢琴练习室

Piano44 是一个在浏览器里使用的钢琴练习网站。初学者可以跟着“小汤”逐课练习，也可以选一首曲子，放慢速度、分手练习，反复弹熟其中的几个小节。

网站由静态 HTML、CSS 和 JavaScript 组成，无需登录或配置后端。可以用鼠标、触屏或电脑键盘弹奏，也可以在支持 Web MIDI 的浏览器中连接电子琴或电钢琴。

## 练习内容

| 内容 | 可以做什么 | 站内路径 |
| --- | --- | --- |
| 练习室首页 | 浏览系列和单曲，继续上次的练习 | `/piano/` |
| 小汤 · 简易钢琴教程 | 浏览 John Thompson’s Easiest Piano Course 分册目录 | `/piano/series/thompson/` |
| 小汤第一册 | 从中央 C 开始，分五个阶段完成 27 课基础练习 | `/piano/series/thompson/1/` |
| 小汤第二册 | 分五个阶段完成 34 课，练习八分音符、黑键、双音与和弦 | `/piano/series/thompson/2/` |
| 卡农 | 切换编曲版本、移调、循环练习指定小节 | `/piano/pieces/canon/` |
| 平安夜 | 切换五线谱和简谱，对照两种伴奏型，下载双手对照谱 | `/piano/pieces/silent-night/` |
| 圣诞快乐，劳伦斯先生 | 在简易版和标准版之间切换，分别练习左右手 | `/piano/pieces/merry-christmas-mr-lawrence/` |

三个单曲页均可点击 **下载曲谱**（Sheet PDF）离线保存 A4 乐谱。《卡农》包含余老师 C 调版、简易版和标准版，《圣诞快乐，劳伦斯先生》包含标准版和简易版，两份均为双手五线谱。《平安夜》提供简谱与五线谱对照。PDF 保留各版本的默认调性，不随页面移调而变化。

小汤两册按教材曲名组织独立的基础练习，未收录教材原曲。每课可以先看**示范**，再用**跟弹**模式逐音练习，最后用**节奏**模式检查音高和起音时机。

[第二册目录](https://detail.youzan.com/show/goods?alias=3et1gzbmn6ymp)中的每首曲目配一组四小节练习。键盘按当前课音域显示，范围可达 C3 至 C5。白键从 C3 起对应 `Z X C V B N M`，从中央 C 起对应 `Q W E R T Y U I`。两个八度的黑键分别对应 `S D G H J` 和 `2 3 5 6 7`。跟弹时可逐个按齐和弦，节奏模式要求每个音都在起拍前后 160 毫秒内弹出。两册分别保存进度，单手拆练双手曲目不会计为整课完成。

也可以为某一课导入有权使用的未压缩 MusicXML 文件（`.musicxml` 或 `.xml`）。目前支持 F3 至 G4 范围内的白键单旋律、整拍时值和固定的 2/4、3/4 或 4/4 拍。文件在浏览器本地解析，可随时恢复内置练习。

首页、系列目录、小汤两册练习页和单曲页共用中英文偏好。在小汤练习页切换语言会保留当前课程、练习模式和演奏位置。浏览器通过 `localStorage` 保存语言、练习进度和部分设置，沿用 `qinyu.*` 键名以兼容早期版本。记录不会跨设备、域名或端口同步，清除站点数据也会清除这些记录。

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

测试需要本机安装 Google Chrome。`npm test` 会重新构建网站，使用独立的浏览器上下文，在 1280、390 和 320 像素宽度下检查页面导航、图片加载、语言切换、课程数量及进度显示。测试还会暂停音色与插图请求，检查乐谱能否独立显示，再验证采样解码、版本切换与移调。运行 `npm run test:book` 可单独检查小汤的跟弹、节奏、MIDI 和导入功能。运行 `SCREENSHOTS=1 npm test` 可将中英文首页截图保存到 `tmp/`。

### 首次进入练习页的测速

构建后运行 `npm run perf`。脚本用本地 HTTP 预览、Brotli 5 和 Chrome 网络模拟，从首页实际点击进入每个练习页。每次都创建新浏览器环境。首屏已有音符、练习按钮可见且字体就绪后，取下一动画帧的时间。默认使用 390 × 844 视口、4 Mbps 下载、80 毫秒延迟，每页取 5 次的中位数。结果单位为毫秒。

```sh
# 用同一套脚本测试另一份已构建的静态目录
npm run perf -- /path/to/previous/dist
# 检查更快的网络，另记录全部钢琴采样解码完成的时间
MBPS=20 RTT=40 RUNS=5 AUDIO_READY=1 npm run perf
```

`AUDIO_READY` 仅适用于自动加载音色的版本。模拟网络用于比较构建产物，线上仍需在相同设备和网络下复测。

## 技术实现

| 技术 | 用途 |
| --- | --- |
| Node.js、ES Modules、npm | 读取课程目录，校验路径，生成静态页面并提供本地预览 |
| 原生 HTML、CSS、JavaScript | 页面布局、练习交互、语言切换和进度显示 |
| esbuild、VexFlow、SVG、Bravura | 单曲页用 VexFlow 排版五线谱，小汤练习页用 SVG 和 Bravura 字体绘谱 |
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
│   ├── assets.mjs              # 输出带内容哈希的静态资源，复用采样
│   ├── notation.mjs            # 打包钢琴谱使用的绘谱组件与字形
│   └── preview.mjs             # 在 /piano/ 下预览 dist/
├── src/
│   ├── shared/                 # 目录模板、样式、语言及进度逻辑
│   ├── series/thompson/        # 小汤共用界面、练习逻辑、字体和构建脚本
│   │   ├── 1/                  # 第一册的课程、指法练习和插画
│   │   └── 2/                  # 第二册的课程、指法练习和插画
│   ├── pieces/                 # 各单曲的 HTML 模板、插图和曲谱
│   └── assets/                 # 钢琴采样、MusicXML 和 PDF 等源文件
├── tests/                      # 站点路由测试和小汤专项测试
├── dist/                       # 构建生成的静态网站，Git 忽略
└── LICENSE                     # 项目代码和文档的 MIT 许可证
```

[构建脚本](scripts/build.mjs) 从 [catalog.json](catalog.json) 读取条目，用 [目录模板](src/shared/catalog.mjs) 生成首页和系列目录。练习页按在线访问设计，共用 [Piano44 图标](src/shared/piano.svg)。请用预览服务或网站打开页面，单独保存 HTML 无法完整练习。

- **单曲**。构建时将 HTML 模板中的资源标记替换为相对地址。三个单曲共用精简后的 VexFlow 4.2.5 绘谱脚本。浏览器优先加载绘谱脚本，随后获取插图和音色，点击下载时才请求 PDF。
- **小汤两册**。[共用构建脚本](src/series/thompson/build.mjs)将界面、练习逻辑和音乐符号字体嵌入 HTML。当前课加载主图，侧栏按可见范围加载缩略图。字体子集已入库，常规构建无需 Python。若增加音符类型，更新 [字形列表](scripts/subset-font.py) 后用安装了 `fonttools[woff]` 的 Python 运行该脚本。
- **钢琴音色**。五个练习页共用 `src/assets/piano/` 下的 27 个原始 MP3 文件，文件名对应 MIDI 音高。每页只请求自己使用的范围，从中央 C 附近开始，最多同时下载和解码 4 份。音色未就绪期间，单曲可能暂用合成音或等候采样，小汤会等待音色准备完成。

## 添加练习

路径名优先采用英文名，使用小写字母、数字和连字符。中文原名没有通行英文名时可用拼音。系列采用稳定的英文名称或作者姓氏，例如 `thompson`，册号用数字。

1. **添加单曲**。创建 `src/pieces/<slug>/index.html`，在 `catalog.json` 的 `pieces` 数组中填写 `slug`、`title`、`english`、`composer` 和 `composerEn`。返回练习室的相对链接为 `../../`。
2. **添加分册**。创建 `src/series/<系列>/<册号>/`，在该系列的 `books` 数组中登记分册。参照第一册填写双语标题、说明、课数和封面。封面使用相对于 `src/` 的 WebP 路径。需要保存进度时，为每册设置独立的 `storageKey`。用 `../` 返回系列目录，用 `../../../` 返回练习室。
3. **验证**。运行 `npm test`，再用预览服务检查新增练习页的谱面、输入和导航。只修改源码，下一次构建会清空并重新生成 `dist/`。

## 静态部署

将 `dist/` 中除 `_headers` 以外的内容部署到静态站点的 `/piano/` 路径。接入 Astro 主站时，入口为 `public/piano/index.html`。主站的 SEO 校验需要单独处理这组静态页面。

把 `dist/_headers` 的规则合并到**主站静态资源根目录**的 `_headers`（Astro 通常是 `public/_headers`），保留其他规则。检查 `/piano/assets/static/*` 的路径没有冲突。仅此目录下的带哈希文件使用一年缓存，HTML 和目录页保留更新检查。若通过函数动态返回资源，需要在对应响应上设置同样的缓存头。参见 [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/headers/) 和 [Workers 静态资源](https://developers.cloudflare.com/workers/static-assets/headers/)。

发布后，以浏览器网络面板检查绘谱脚本和音色的响应头，确认缓存生效。无缓存首次访问时，乐谱显示不应等待音色和插图，点击下载前不应有 PDF 请求。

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
