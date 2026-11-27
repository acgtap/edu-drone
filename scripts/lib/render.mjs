/**
 * 模板渲染引擎：把 site/site.config.mjs 的数据 + site/partials 的模板
 * 渲染成每页可用的导航栏与页脚 HTML。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BRAND, FOOTER_COLUMNS, NAV_ITEMS, PRODUCT_CATEGORIES } from '../../site/site.config.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(HERE, '../..');
const PARTIAL_DIR = path.join(ROOT_DIR, 'site', 'partials');

/** 页面在站点中的相对路径（posix 风格），用于计算资源前缀与导航高亮 */
export function toPosix(p) {
  return p.split(path.sep).join('/');
}

export function rootPrefix(relPath) {
  const depth = toPosix(relPath).split('/').length - 1;
  return '../'.repeat(depth);
}

function withRoot(href, root) {
  if (!href) return href;
  if (/^(https?:|mailto:|tel:|#)/.test(href)) return href;
  return `${root}${href}`;
}

function isActive(item, currentRel) {
  if (!item.match) return false;
  return item.match.some((token) => {
    if (token.endsWith('/')) return currentRel.startsWith(token);
    return currentRel === token;
  });
}

function renderNavLinks(currentRel, root) {
  return NAV_ITEMS.map((item) => {
    const active = isActive(item, currentRel) ? ' class="nav-current" aria-current="page"' : '';
    if (item.type === 'dropdown') {
      return `<div class="nav-item-products"><button type="button" class="nav-trigger${active ? ' nav-current' : ''}" aria-expanded="false" aria-controls="nav-products-panel"${active ? ' aria-current="page"' : ''}>${item.label}<span class="nav-caret" aria-hidden="true"></span></button></div>`;
    }
    return `<a href="${withRoot(item.href, root)}"${active}>${item.label}</a>`;
  }).join('');
}

function renderProductMenu(root) {
  const columns = PRODUCT_CATEGORIES.map((category) => {
    const items = category.items
      .map((product) => {
        if (!product.href) {
          return `<li><span class="nav-mega-item is-dev">${product.short}<em>${product.tag}</em></span></li>`;
        }
        return `<li><a class="nav-mega-item" href="${withRoot(product.href, root)}">${product.short}</a></li>`;
      })
      .join('');
    // 用普通元素做栏目名，避免导航面板里堆叠过多标题层级
    return `<div class="nav-mega-col"><p class="nav-mega-title">${category.title}</p><ul>${items}</ul></div>`;
  }).join('');

  const foot = `<div class="nav-mega-foot"><a class="nav-mega-all" href="${withRoot('index.html#products', root)}">查看全部产品</a><a class="nav-mega-all" href="${withRoot('contact.html', root)}">咨询与定制</a></div>`;

  return `<div class="nav-mega-inner">${columns}${foot}</div>`;
}

function renderFooterColumns(root) {
  return FOOTER_COLUMNS.map((column) => {
    const links = column.links
      .map((link) => {
        const extra = link.blank ? ' target="_blank" rel="noopener"' : '';
        return `<li><a href="${withRoot(link.href, root)}"${extra}>${link.label}</a></li>`;
      })
      .join('');
    return `<div class="footer-col"><h4>${column.title}</h4><ul>${links}</ul></div>`;
  }).join('');
}

function fill(template, tokens) {
  return template.replace(/\{\{([A-Z_]+)\}\}/g, (match, key) => {
    return Object.prototype.hasOwnProperty.call(tokens, key) ? tokens[key] : match;
  });
}

function readPartial(name) {
  return fs.readFileSync(path.join(PARTIAL_DIR, name), 'utf8').trim();
}

/** 渲染导航栏 HTML（含产品中心下拉面板与交互脚本） */
export function renderNav(currentRel) {
  const root = rootPrefix(currentRel);
  return fill(readPartial('nav.html'), {
    ROOT: root,
    BRAND: BRAND.name,
    LOGO: BRAND.logo,
    LOGO_ALT: BRAND.logoAlt,
    NAV_LINKS: renderNavLinks(currentRel, root),
    PRODUCT_MENU: renderProductMenu(root),
  });
}

/** 渲染页脚 HTML */
export function renderFooter(currentRel) {
  const root = rootPrefix(currentRel);
  return fill(readPartial('footer.html'), {
    ROOT: root,
    BRAND: BRAND.name,
    LOGO: BRAND.logo,
    LOGO_ALT: BRAND.logoAlt,
    INTRO: BRAND.intro,
    SITE: BRAND.site,
    ADDRESS: BRAND.address,
    INVEST: BRAND.invest,
    WECHAT: BRAND.wechat,
    FOOTER_COLUMNS: renderFooterColumns(root),
  });
}

/** 生成 Markdown 文档页面的完整 HTML */
export function renderDocPage({ relPath, title, description, keywords, body }) {
  const root = rootPrefix(relPath);
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <link rel="icon" type="image/png" href="${root}${BRAND.logo}" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}｜${BRAND.name}</title>
  <meta name="description" content="${description}" />
  ${keywords ? `<meta name="keywords" content="${keywords}" />\n  ` : ''}<link rel="canonical" href="${relPath}" />
  <meta property="og:title" content="${title}｜${BRAND.name}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:type" content="article" />
  <link rel="stylesheet" href="${root}styles.css" />
  <script>
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  </script>
  <script defer src="/_vercel/insights/script.js"></script>
</head>
<body>
${renderNav(relPath)}
  <main>
    <article class="section article-detail doc-page">
${body}
    </article>
  </main>
${renderFooter(relPath)}
</body>
</html>
`;
}
