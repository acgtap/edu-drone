---
title: 本地开发与调试
description: 天鸢实验室官网本地调试指南：启动开发服务器、修改导航与页脚、新增页面与 Markdown 文档。
keywords: 本地调试,开发服务器,静态站点渲染器,Markdown 文档
---

# 本地开发与调试

## 一、准备环境

只需要 Node.js 18 或更高版本，项目没有任何第三方依赖，**不用执行 `npm install`**。

```bash
node -v   # v18 / v20 / v22 均可
```

## 二、启动本地预览

```bash
npm run dev
```

启动后打开 <http://localhost:3000> 即可。开发服务器做了三件事：

1. 先执行一次完整构建，把结果放进 `dist/`；
2. 托管 `dist/` 目录，并给 HTML 注入自动刷新脚本；
3. 监听源码变化，改动后自动重新构建并刷新浏览器。

端口被占用时可以换一个：

```bash
PORT=4000 npm run dev      # macOS / Linux / Git Bash
$env:PORT=4000; npm run dev # Windows PowerShell
```

## 三、只构建、不起服务

```bash
npm run build
```

产物在 `dist/`，目录结构与源码一致，可以直接用任何静态服务器托管：

```bash
npx serve dist
```

## 四、改导航栏和页脚

导航栏、页脚、产品分类、页脚栏目全部集中在两个地方：

| 文件 | 作用 |
| --- | --- |
| `site/site.config.mjs` | 品牌信息、导航项、产品分类与链接、页脚栏目 |
| `site/partials/nav.html` | 导航栏结构模板（含 `{{ROOT}}` 等占位符） |
| `site/partials/footer.html` | 页脚结构模板 |

改完保存，`npm run dev` 会自动重建，全站所有页面同时生效。

## 五、页面里怎么写

每个页面在原来放导航栏和页脚的位置写两个标记即可：

```html
<body>
  <!--#nav-->
  <main>
    ...
  </main>
  <!--#footer-->
</body>
```

构建时 `<!--#nav-->` 会被替换成完整的导航栏（含产品中心下拉面板），`<!--#footer-->` 会被替换成页脚。

老页面即使没写标记，只要还是 `<header class="nav">` 和 `<footer class="footer">` 的老写法，构建时也会被自动替换，因此可以平滑迁移。执行一次下面的命令即可把老页面统一改成标记写法：

```bash
npm run markers
```

## 六、新增一篇 Markdown 文档

在 `docs/` 下新建 `.md` 文件，顶部可写 frontmatter：

```markdown
---
title: 文档标题
description: 供搜索引擎使用的描述
keywords: 关键词一,关键词二
---

# 文档标题

正文……
```

构建后会自动生成 `docs/文件名.html`，并套用与其他页面一致的导航栏与页脚。

## 七、常见问题

- **页面打开是 404**：确认访问的是 `dist/` 构建产物，而不是直接双击源码 HTML 文件。
- **改了导航没生效**：确认保存的是 `site/site.config.mjs` 或 `site/partials/*.html`，然后看终端是否重建成功。
- **样式没更新**：浏览器缓存，强制刷新（Ctrl+F5）即可。
- **Windows 下 `PORT=3000 npm run dev` 报错**：改用 PowerShell 写法 `$env:PORT=3000; npm run dev`。
