# 天鸢实验室官网

静态站点，使用自研零依赖渲染器构建：导航栏与页脚只在 `site/` 下维护一份，构建时统一注入所有页面；`docs/` 下的 Markdown 文档会自动编译成同款网页。

## 命令

```bash
npm run dev     # 本地预览 http://localhost:3000，改动自动重建并刷新
npm run build   # 构建到 dist/
npm run markers # 把老页面里的导航/页脚替换成 <!--#nav--> / <!--#footer--> 标记
```

无需 `npm install`，项目没有任何第三方依赖。

## 目录

| 路径 | 说明 |
| --- | --- |
| `site/site.config.mjs` | 品牌信息、导航项、产品分类、页脚栏目（改这里全站生效） |
| `site/partials/` | 导航栏与页脚模板 |
| `scripts/build.mjs` | 构建入口 |
| `scripts/dev.mjs` | 本地开发服务器 |
| `docs/` | Markdown 文档源文件 |
| `dist/` | 构建产物 |

## 部署

Vercel 读取 `vercel.json`：构建命令 `node scripts/build.mjs`，输出目录 `dist`，并把已下线的研学页面旧地址 301 跳转到文章页。

站内文档：

- `/docs/index.html` 技术文档索引
- `/docs/local-dev.html` 本地开发与调试
- `/docs/vercel-deploy.html` 部署到 Vercel
- `/docs/site-structure.html` 站点结构与渲染器
