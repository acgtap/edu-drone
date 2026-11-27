/**
 * 一次性迁移脚本（幂等，可重复执行）
 *
 * 把源码页面中的 <header class="nav">...</header> 与 <footer class="footer">...</footer>
 * 替换成 <!--#nav--> / <!--#footer--> 标记，让导航栏与页脚只在 site/partials 里维护一份。
 */

import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR, toPosix } from './lib/render.mjs';

const SKIP_DIRS = new Set(['dist', 'node_modules', '.git', '.workbuddy', 'site', 'scripts', '.vercel']);

function collect(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      collect(path.join(dir, entry.name), results);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html')) {
      results.push(path.join(dir, entry.name));
    }
  }
  return results;
}

const NAV = /^([ \t]*)<header class="nav"[\s\S]*?<\/header>\s*$/m;
const FOOTER = /^([ \t]*)<footer class="footer"[\s\S]*?<\/footer>\s*$/m;

let changed = 0;

for (const file of collect(ROOT_DIR)) {
  const original = fs.readFileSync(file, 'utf8');
  let next = original.replace(NAV, (_m, indent) => `${indent}<!--#nav-->`);
  next = next.replace(FOOTER, (_m, indent) => `${indent}<!--#footer-->`);
  if (next !== original) {
    fs.writeFileSync(file, next, 'utf8');
    changed++;
    console.log(`[markers] 已处理 ${toPosix(path.relative(ROOT_DIR, file))}`);
  }
}

console.log(`[markers] 完成，共更新 ${changed} 个文件。`);
