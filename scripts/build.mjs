/**
 * 静态站点渲染器（构建脚本）
 *
 * 做什么：
 *   1. 把每个页面里的 <!--#nav--> / <!--#footer--> 标记替换成统一渲染出来的导航栏与页脚；
 *   2. 把 docs/**\/*.md 渲染成 dist/docs/**\/*.html（带同样的导航栏与页脚）；
 *   3. 把静态资源原样拷贝到 dist/。
 *
 * 输出目录：dist/  —— 与源码目录结构完全一致，因此所有相对链接与 SEO 地址保持不变。
 * 零依赖，只用 Node 内置模块。
 */

import fs from 'node:fs';
import path from 'node:path';
import { renderDocPage, renderFooter, renderNav, ROOT_DIR, toPosix } from './lib/render.mjs';
import { parseFrontmatter, renderMarkdown } from './lib/markdown.mjs';

const DIST_DIR = path.join(ROOT_DIR, 'dist');

/** 不参与页面扫描/拷贝的目录 */
const SKIP_DIRS = new Set(['dist', 'node_modules', '.git', '.workbuddy', 'site', 'scripts', '.vercel']);

/** 需要整体拷贝到 dist 的静态资源（目录或文件） */
const STATIC_ENTRIES = [
  'assets',
  '天鸢实验室',
  'styles.css',
  'sitemap.xml',
  'robots.txt',
  'favicon.ico',
];

const NAV_MARKER = /<!--\s*#nav\s*-->/;
const FOOTER_MARKER = /<!--\s*#footer\s*-->/;

const stats = { pages: 0, injected: 0, docs: 0, copied: 0, untouched: [] };

function rmrf(target) {
  if (fs.existsSync(target)) fs.rmSync(target, { recursive: true, force: true });
}

function mkdirp(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

/** 递归扫描页面（.html），跳过构建产物与配置目录 */
function collectPages(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') && entry.name !== '.well-known') continue;
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      collectPages(path.join(dir, entry.name), results);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html')) {
      results.push(path.relative(ROOT_DIR, path.join(dir, entry.name)));
    }
  }
  return results;
}

/** 拷贝静态资源 */
function copyStatic(src, dest) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    mkdirp(dest);
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      copyStatic(path.join(src, entry.name), path.join(dest, entry.name));
    }
  } else {
    mkdirp(path.dirname(dest));
    fs.copyFileSync(src, dest);
    stats.copied++;
  }
}

/** 注入导航栏与页脚 */
function injectLayout(html, relPath) {
  const hasNavMarker = NAV_MARKER.test(html);
  const hasFooterMarker = FOOTER_MARKER.test(html);
  if (hasNavMarker || hasFooterMarker) {
    stats.injected++;
    return html
      .replace(NAV_MARKER, renderNav(relPath))
      .replace(FOOTER_MARKER, renderFooter(relPath));
  }

  // 兼容：老页面直接写着 <header class="nav"> / <footer class="footer">
  const legacyNav = /<header class="nav"[\s\S]*?<\/header>/;
  const legacyFooter = /<footer class="footer"[\s\S]*?<\/footer>/;
  if (legacyNav.test(html) || legacyFooter.test(html)) {
    stats.injected++;
    return html
      .replace(legacyNav, () => renderNav(relPath))
      .replace(legacyFooter, () => renderFooter(relPath));
  }

  stats.untouched.push(toPosix(relPath));
  return html;
}

/** 渲染 docs/*.md 为页面 */
function buildDocs() {
  const docsDir = path.join(ROOT_DIR, 'docs');
  if (!fs.existsSync(docsDir)) return;

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (!entry.name.toLowerCase().endsWith('.md')) continue;

      const relFromDocs = toPosix(path.relative(docsDir, full));
      const relPath = `docs/${relFromDocs.replace(/\.md$/i, '.html')}`;
      const raw = fs.readFileSync(full, 'utf8');
      const { meta, body } = parseFrontmatter(raw);
      const html = renderMarkdown(body);

      const titleMatch = /<h1>([\s\S]*?)<\/h1>/.exec(html);
      const firstParagraph = /<p>([\s\S]*?)<\/p>/.exec(html);
      const title = meta.title || (titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '') : path.basename(full, '.md'));
      const description = meta.description || (firstParagraph ? firstParagraph[1].replace(/<[^>]+>/g, '').slice(0, 150) : title);

      const page = renderDocPage({
        relPath,
        title,
        description,
        keywords: meta.keywords || '',
        body: html,
      });

      const target = path.join(DIST_DIR, relPath);
      mkdirp(path.dirname(target));
      fs.writeFileSync(target, page, 'utf8');
      stats.docs++;
    }
  };

  walk(docsDir);
}

function build() {
  const started = Date.now();
  rmrf(DIST_DIR);
  mkdirp(DIST_DIR);

  const pages = collectPages(ROOT_DIR);
  for (const relPath of pages) {
    const source = fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
    const output = injectLayout(source, relPath);
    const target = path.join(DIST_DIR, relPath);
    mkdirp(path.dirname(target));
    fs.writeFileSync(target, output, 'utf8');
    stats.pages++;
  }

  buildDocs();

  for (const entry of STATIC_ENTRIES) {
    copyStatic(path.join(ROOT_DIR, entry), path.join(DIST_DIR, entry));
  }

  const ms = Date.now() - started;
  console.log(`[build] 页面 ${stats.pages} 个（注入布局 ${stats.injected} 个），Markdown 文档 ${stats.docs} 个，静态资源 ${stats.copied} 个，用时 ${ms}ms`);
  if (stats.untouched.length) {
    console.log(`[build] 未使用导航/页脚标记的页面（原样输出）：${stats.untouched.join('、')}`);
  }
  console.log(`[build] 输出目录：${DIST_DIR}`);
}

build();
