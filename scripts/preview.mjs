import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
export function preview(port = 4173) {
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
    const file = join('dist', path, pathname.endsWith('/') ? 'index.html' : '');
    try {
      const data = await readFile(file);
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
