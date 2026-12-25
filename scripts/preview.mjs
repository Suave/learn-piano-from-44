import { brotliCompressSync, constants } from 'node:zlib';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.pdf': 'application/pdf' };
export function preview(port = 4173, { directory = 'dist', compress = false } = {}) {
  const compressed = new Map();
  return createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    if (pathname === '/' || pathname === '/piano') {
      return res.writeHead(302, { Location: '/piano/' }).end();
    }
    const path = pathname.slice('/piano/'.length);
    if (!pathname.startsWith('/piano/') || !/^[a-z0-9./-]*$/.test(path) || path.includes('..')) {
      return res.writeHead(404).end();
    }
    if (!pathname.endsWith('/') && !extname(path)) {
      return res.writeHead(301, { Location: pathname + '/' }).end();
    }
    const file = join(directory, path, pathname.endsWith('/') ? 'index.html' : '');
    try {
      const useBr = compress && /\.(html|js|css|svg)$/.test(file) && /\bbr\b/.test(req.headers['accept-encoding']);
      let data = (useBr && compressed.get(file)) || await readFile(file);
      if (useBr) {
        if (!compressed.has(file)) {
          data = brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } });
          compressed.set(file, data);
        }
        res.setHeader('Content-Encoding', 'br');
      }
      if (path.startsWith('assets/static/')) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
      res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(data);
    } catch {
      res.writeHead(404).end();
    }
  }).listen(port, '127.0.0.1');
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = preview(Number(process.env.PORT || 4173));
  server.on('listening', () => console.log('http://127.0.0.1:' + server.address().port + '/piano/'));
}
