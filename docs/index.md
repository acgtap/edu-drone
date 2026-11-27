---
title: 技术文档
description: 天鸢实验室官网技术文档索引，包含本地开发调试、Vercel 部署配置与站点结构说明。
keywords: 天鸢实验室,技术文档,网站开发,本地调试,Vercel 部署
---

# 技术文档

本站使用自研静态渲染器构建：导航栏与页脚只在 `site/partials/` 中维护一份，所有页面在构建时统一注入；本目录下的 Markdown 文档也会被编译成与其他页面同款的网页。

## 文档列表

- [本地开发与调试](local-dev.html)：如何在本地跑起来、如何改页面、如何预览
- [部署到 Vercel](vercel-deploy.html)：`vercel.json` 配置逐项说明、两种部署方式
- [站点结构与渲染器](site-structure.html)：目录结构、组件与页面标记、如何新增产品或页面

## 常用命令

```bash
npm run dev     # 本地预览，改代码自动重建并刷新
npm run build   # 生成 dist/ 构建产物
npm run markers # 把老页面的导航/页脚替换成 <!--#nav--> 标记
```

## 关于 SEO

站点地址（如 `/products/f450.html`）与页面 `<title>`、`description`、`keywords`、`canonical`、`og:*` 元信息全部保持不变，渲染器只替换 `<body>` 中的导航栏与页脚区块。
