---
title: 部署到 Vercel
description: 天鸢实验室官网 Vercel 部署配置说明：构建命令、输出目录、301 跳转、缓存策略与常见问题排查。
keywords: Vercel 部署,vercel.json,静态站点部署,301 跳转
---

# 部署到 Vercel

## 一、vercel.json 逐项说明

```json
{
  "buildCommand": "node scripts/build.mjs",
  "outputDirectory": "dist",
  "redirects": [
    { "source": "/study-tour.html", "destination": "/articles.html", "permanent": true },
    { "source": "/study-tour", "destination": "/articles.html", "permanent": true }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [{ "key": "Cache-Control", "value": "public, max-age=604800" }]
    }
  ]
}
```

| 字段 | 作用 |
| --- | --- |
| `buildCommand` | Vercel 每次部署时执行的构建命令，把源码渲染成 `dist/` |
| `outputDirectory` | 站点根目录指向 `dist/`，Vercel 只对外提供构建产物 |
| `redirects` | 研学页面已下线，旧地址用 301 永久跳转到文章页，保住原有收录与权重 |
| `headers` | 图片等静态资源缓存 7 天，减少重复请求 |

项目没有依赖，所以不需要 `installCommand`，Vercel 默认的安装步骤会很快跳过。

## 二、方式一：Git 仓库自动部署（推荐）

1. 把项目推送到 GitHub / GitLab / 码云。
2. 登录 Vercel，选择 **Add New → Project**，导入该仓库。
3. 框架预设选 **Other**；Vercel 会自动读取 `vercel.json`，构建命令与输出目录无需手填。
4. 点击 **Deploy**，之后每次 `git push` 都会自动重新部署。

## 三、方式二：命令行部署

```bash
npm i -g vercel   # 或直接 npx vercel
vercel            # 首次会引导关联项目，生成预览环境
vercel --prod     # 发布到正式环境
```

## 四、绑定域名

在 Vercel 项目页 **Settings → Domains** 添加 `www.tianyuan.space`，按提示在域名服务商处配置 CNAME 记录；建议把裸域重定向到 `www`。页面里的 `canonical` 与 `sitemap.xml` 用的都是 `https://www.tianyuan.space/...`，域名保持一致才不会产生重复内容问题。

## 五、Web Analytics

页面 `<head>` 中的 `/_vercel/insights/script.js` 由 Vercel 平台提供，在项目页 **Analytics** 标签里开启 Web Analytics 后即可生效。该脚本与输出目录无关，改用 `dist/` 作为产物后无需改动。

## 六、部署后自查清单

- 首页、产品页、文章页的导航栏与页脚是否完全一致；
- 「产品中心」点击后是否能下拉出全部四个分类的产品；
- 旧地址 `/study-tour.html` 是否 301 跳到 `/articles.html`；
- `https://www.tianyuan.space/sitemap.xml` 是否可访问且不再包含研学页面；
- 页面源代码里 `<title>`、`description`、`canonical` 与部署前一致。

## 七、常见问题

- **部署后大量 404**：多半是 `outputDirectory` 没指向 `dist`，或者新增的静态资源目录没有加入 `scripts/build.mjs` 的 `STATIC_ENTRIES`。
- **构建失败**：本地先跑一次 `npm run build`，终端会直接给出报错文件与行号。
- **旧的研学页面还能打开**：`redirects` 需要重新部署才生效，确认最新一次部署已成功。
- **想同时保留 `/about` 这种无扩展名地址**：在 `vercel.json` 里加 `"cleanUrls": true` 即可，但要注意原有链接仍带 `.html`，两种写法同时可用不影响收录。
