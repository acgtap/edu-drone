/**
 * 本地开发服务器
 *
 * - 先构建一次，再托管 dist/
 * - 监听源码变化（页面 / 组件 / Markdown / 样式），自动重新构建
 * - 通过 SSE 通知浏览器自动刷新
 *
 * 用法：node scripts/dev.mjs  （或 npm run dev），默认 http://localhost:3000
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT_DIR, toPosix } from './lib/render.mjs';

const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PORT = Number(process.env.PORT || 3000);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

const RELOAD_SNIPPET = `
<script>
(function () {
  if (!window.EventSource) return;
  var source = new EventSource('/__dev/reload');
  source.onmessage = function () { location.reload(); };
})();
</script>
`;

function build() {
  const result = spawnSync(process.execPath, [path.join(ROOT_DIR, 'scripts', 'build.mjs')], {
    stdio: 'inherit',
  });
  if (result.status !== 0) console.error('[dev] 构建失败，请检查上面的报错信息。');
}

/** 把源路径解析成 dist 内的目标文件；目录地址补 index.html */
function resolveTarget(urlPath) {
  let clean = decodeURIComponent(urlPath.split('?')[0]);
  if (clean.endsWith('/')) clean += 'index.html';
  const target = path.join(DIST_DIR, clean);
  if (!target.startsWith(DIST_DIR)) return null;
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    return path.join(target, 'index.html');
  }
  return target;
}

const clients = new Set();

function notifyReload() {
  for (const res of clients) res.write('data: reload\n\n');
}

/** 构建产物与依赖目录的变化要忽略，否则会形成「重建 → 写 dist → 再重建」的死循环 */
const IGNORED_TOP = new Set(['dist', 'node_modules', '.git', '.workbuddy', '.vercel']);

let timer = null;
function scheduleRebuild(changedPath) {
  const rel = toPosix(path.relative(ROOT_DIR, changedPath));
  if (!rel || IGNORED_TOP.has(rel.split('/')[0])) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    console.log(`[dev] 检测到变化：${rel}，重新构建…`);
    build();
    notifyReload();
  }, 180);
}

const server = http.createServer((req, res) => {
  if (req.url === '/__dev/reload') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    res.write('\n');
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  const target = resolveTarget(req.url || '/');
  if (!target || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<h1>404</h1><p>页面不存在：' + req.url + '</p><p><a href="/">返回首页</a></p>');
    return;
  }

  const ext = path.extname(target).toLowerCase();
  const type = MIME[ext] || 'application/octet-stream';
  let body = fs.readFileSync(target);

  if (ext === '.html') {
    body = Buffer.from(String(body).replace('</body>', `${RELOAD_SNIPPET}</body>`), 'utf8');
  }

  res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
});

build();

server.listen(PORT, () => {
  console.log(`[dev] 本地预览：http://localhost:${PORT}`);
  console.log('[dev] 修改源码会自动重新构建并刷新浏览器，Ctrl+C 退出。');
});

fs.watch(ROOT_DIR, { recursive: true }, (_event, filename) => {
  if (!filename) return;
  scheduleRebuild(path.join(ROOT_DIR, filename.toString()));
});
