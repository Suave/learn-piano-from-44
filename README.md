# Piano44 钢琴练习室

独立维护的静态钢琴练习站。部署入口为 `/piano/`，构建产物为 `dist/`。

## 本地使用

使用 Node.js 22.12 以上版本和 npm。首次运行 `npm ci`，然后执行：

```sh
npm run build
npm run preview
```

访问 [本地练习室](http://127.0.0.1:4173/piano/)。改动后重新构建，刷新浏览器。预览服务只监听本机，按 Ctrl+C 停止。可用 `PORT=4174 npm run preview` 更换端口。

`npm test` 会重新构建，并用本机 Google Chrome 检查桌面和手机宽度下的导航、图片、课程数量及进度显示。测试使用临时浏览器配置，不会写入日常使用的浏览器。

## 语言与进度

首页、系列目录和三个单曲页共用语言偏好，默认中文。点击右上角的 EN 或中文切换。小汤第一册练习界面保留中文。更名后沿用浏览器中已有的 `qinyu.*` 键，保留语言、进度和选曲设置。

## 路径与目录

| 内容 | URL |
| --- | --- |
| 练习室 | `/piano/` |
| 小汤 · 简易钢琴教程 | `/piano/series/thompson/` |
| 小汤第一册 | `/piano/series/thompson/1/` |
| 卡农 | `/piano/pieces/canon/` |
| 平安夜 | `/piano/pieces/silent-night/` |
| 圣诞快乐，劳伦斯先生 | `/piano/pieces/merry-christmas-mr-lawrence/` |

- `catalog.json` 决定首页和系列目录中的名称、顺序、封面和链接。slug 使用英文名，小写字母、数字及单个连字符。中文原名且没有通行英文名时可用拼音。小汤采用 John Thompson 的姓氏，册号用数字。
- `src/series/<系列>/<册号>/` 存放分册源码。小汤第一册的 `ui.html`、`app.js`、`art/` 和节拍样本由同目录的 `build.mjs` 打包。保留 `qinyu.primer.v1` 用于读取同一来源下的进度。浏览器不会跨域名、端口或设备同步记录。
- `src/pieces/<曲名>/index.html` 存放独立单曲页。现有三个单曲页各自包含所需的脚本与素材。
- `src/shared/` 存放目录模板、样式、图标和进度显示逻辑。`src/assets/` 存放已有采样、乐谱和 PDF 等源文件。构建只输出页面及其必要资源。
- `scripts/` 存放静态构建和本地预览程序。`tests/` 存放路由测试和小汤原有的专项测试。
- `dist/` 每次构建都会重新生成。`tmp/`、`output/` 和依赖目录均不参与版本管理。

## 增加内容

1. 新单曲放入 `src/pieces/<slug>/index.html`，在 `catalog.json` 的 `pieces` 中添加一条记录。页头返回练习室的链接使用 `../../`。
2. 新分册放入 `src/series/<slug>/<册号>/`，在对应的 `books` 中登记。封面填写相对于 `src/` 的 WebP 文件路径。每册单独保存进度，未接入进度时省略 `storageKey`。分册用 `../` 返回系列目录，`../../../` 返回练习室。
3. 每个练习目录可以提供自包含的 `index.html`，也可以提供默认导出函数的 `build.mjs`，接收本条目录数据并返回 HTML 字符串。若两者都有，优先使用构建函数。
4. 运行 `npm test`，再用预览服务检查新增页面。

## 接入个人网站

将 `dist/` **里面的文件和目录**放到 personal-site 的 `public/piano/`，确保入口是 `public/piano/index.html`。主站需要单独处理这些静态页面的 SEO 校验。当前仓库的构建不会修改或发布主站。公开前核对各页面的素材授权和署名。
