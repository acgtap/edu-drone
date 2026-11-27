# 项目约定（天鸢实验室官网）

## 架构

- 静态站点 + 自研渲染器，**零第三方依赖**，不需要 `npm install`。
- 构建产物在 `dist/`，目录结构与源码一致；`dist/` 不入库（见 `.gitignore`）。
- 命令：`npm run dev`（本地 3000 端口，改动自动重建刷新）、`npm run build`、`npm run markers`。

## 改页面时必须遵守

- 导航栏和页脚**不要手写**，页面里只放 `<!--#nav-->` 与 `<!--#footer-->` 标记，由构建注入。
- 导航、页脚、产品分类、页脚栏目只在 `site/site.config.mjs` + `site/partials/` 维护一份。
- 新增产品页/文章页后，记得同步 `sitemap.xml`，并检查是否需要加入 `PRODUCT_CATEGORIES` 或文章列表。
- 新增静态资源目录要加进 `scripts/build.mjs` 的 `STATIC_ENTRIES`，否则不会进 `dist/`。
- 页面 `<head>` 里的 SEO 元信息不要动；不要引入英文小标题（kicker）这类重复标题。

## 站点约定

- 品牌统一叫「天鸢实验室」，官网 `www.tianyuan.space`，商务邮箱 `acgtrcaker@qq.com`，微信 `Snownekoer`。
- 产品分四类：实验室建设 / 科研无人机 / 教学开发飞行平台 / 巡检与集群无人机。
- 研学（星鸢计划）业务已下线：不新增研学相关页面与入口，旧地址 `/study-tour.html` 由 `vercel.json` 301 到 `/articles.html`。
- `brochure.html` 是 A4 打印宣传册，独立样式、不注入站点导航页脚，改动时注意不要破坏打印分页。
- 图片放 `assets/images/<产品名>/`，文件名用英文小写加连字符；`天鸢实验室/` 目录是宣传册用的实拍原图。
- 全站样式集中在 `styles.css`，导航下拉与文档页样式在该文件末尾。
- **板块标题（`.section-heading`）全站统一为「上下排布」**：`h2` 独占整行，描述 `<p>` 换行到标题下方、左对齐、`max-width: 760px`。不要改回左右分栏（`display: flex; justify-content: space-between`）——分栏会把 h2 挤成难看的折行，短描述还会飘在右侧留大片空白。改动前样式：`.section-heading { display:flex; justify-content: space-between; align-items:end; gap:28px }` + `p { max-width:540px }`。
- `.section-heading` 内部只允许出现 `h2`，或 `h2 + p` 两种组合，全站已核对。

## 本地验收（排版类改动必做）

- Windows 上本项目的 Bash 工具链常掉链子（`head`/`tail`/`dirname`/`rm` 可能整个坏掉）。**删文件、跑脚本一律用 node 的 `fs` 或 PowerShell 调 node 绝对路径**，不要依赖 coreutils。
- 视觉效果别靠猜：用无头 Chrome + CDP 量真实几何、截真实像素。
  - 起静态服务：`python -m http.server 4321 --directory dist`（**必须加 `--directory`**，否则进程 CWD 压在 `dist` 上，`npm run build` 会因 `EBUSY rmdir dist` 失败）。
  - 量布局：`chrome --headless=new --remote-debugging-port=9333`，再用 node 内置 `WebSocket` 连 CDP 跑 `Runtime.evaluate` 取 `getBoundingClientRect`。**用行数 × lineHeight 判断是否折行**，比肉眼看截图可靠。
  - 截图：`Page.captureScreenshot` + `clip`（配合 `captureBeyondViewport: true`）可以只截某个区块，比整页截图清楚得多。

## 部署

- Vercel 读 `vercel.json`：构建 `node scripts/build.mjs`，输出 `dist`。
- 站内技术文档：`/docs/index.html`、`/docs/local-dev.html`、`/docs/vercel-deploy.html`、`/docs/site-structure.html`。
