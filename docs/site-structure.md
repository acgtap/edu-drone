---
title: 站点结构与渲染器
description: 天鸢实验室官网目录结构、渲染器工作方式，以及新增产品页、文章页的操作步骤。
keywords: 站点结构,静态站点渲染器,新增产品页,导航栏组件
---

# 站点结构与渲染器

## 一、目录结构

```text
edu-drone/
├── index.html            首页
├── about.html            关于我们
├── contact.html          联系我们
├── articles.html         文章列表
├── brochure.html         宣传册（A4 打印页，独立样式）
├── products/             产品页
├── articles/             文章页
├── docs/                 Markdown 文档（自动编译为网页）
├── assets/               图片与 JS
├── styles.css            全站样式
├── sitemap.xml           站点地图
├── site/
│   ├── site.config.mjs   导航、页脚、产品分类等数据
│   └── partials/         导航栏与页脚模板
├── scripts/
│   ├── build.mjs         构建：注入导航/页脚 + 编译文档
│   ├── dev.mjs           本地开发服务器
│   ├── init-markers.mjs  把老页面改成标记写法
│   └── lib/              模板渲染与 Markdown 渲染
└── dist/                 构建产物（由 npm run build 生成）
```

## 二、渲染器做了什么

1. 扫描项目内所有 `.html` 页面（跳过 `dist/`、`site/`、`scripts/`）；
2. 把 `<!--#nav-->` 换成统一渲染的导航栏，把 `<!--#footer-->` 换成统一渲染的页脚；
3. 根据页面所在层级自动计算资源前缀，所以首页用 `assets/...`、产品页自动变成 `../assets/...`；
4. 把 `docs/**/*.md` 编译成 `docs/**/*.html`；
5. 拷贝 `assets/`、`天鸢实验室/`、`styles.css`、`sitemap.xml` 等静态资源到 `dist/`。

每个页面的 `<title>`、`description`、`keywords`、`canonical`、`og:*` 和正文都不做任何改动，因此 SEO 表现与改造前一致。

## 三、导航栏的产品中心下拉

产品分类与产品链接来自 `site/site.config.mjs` 的 `PRODUCT_CATEGORIES`。同一个数据源同时驱动首页的产品矩阵与导航栏下拉面板，新增产品时只需改一处。

下拉面板交互在 `assets/js/nav.js`：点击展开、桌面悬停展开、点击外部或 Esc 收起。没有 JavaScript 时，样式表会让面板直接铺在导航下方，链接依然可点、爬虫依然可读。

## 四、新增一个产品页

1. 在 `products/` 下复制一个现有产品页，改文件名与内容；
2. 在 `site/site.config.mjs` 的 `PRODUCT_CATEGORIES` 对应分类里加一条；
3. 在 `sitemap.xml` 里加一条 `<url>`；
4. 需要出现在页脚或首页产品矩阵时，同步更新对应位置；
5. 执行 `npm run build` 或 `npm run dev` 查看效果。

## 五、新增一篇文章

1. 在 `articles/` 下新建页面，`<!--#nav-->` 与 `<!--#footer-->` 照抄现有文章；
2. 在 `articles.html` 的列表里加一张卡片；
3. 在 `sitemap.xml` 里加一条 `<url>`。

## 六、注意事项

- 页面正文不要手写导航栏和页脚，否则会出现两套导航。
- 图片放在 `assets/images/` 下按产品分子目录，文件名保持英文小写加连字符，便于 SEO 与维护。
- `dist/` 是构建产物，不要手工修改，也不要提交到仓库（已写入 `.gitignore`）。
