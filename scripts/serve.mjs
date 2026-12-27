import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import cfg from '../site.config.mjs';

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.xml': 'application/xml' };
const root = path.resolve('dist');
http
  .createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (url === '/') return res.writeHead(302, { location: cfg.base }).end();
    let file = path.join(root, url.startsWith(cfg.base) ? url.slice(cfg.base.length) : '404.html');
    if (url.endsWith('/')) file = path.join(file, 'index.html');
    const found = file.startsWith(root + path.sep) && fs.existsSync(file) && fs.statSync(file).isFile();
    const send = found ? file : path.join(root, '404.html');
    res.writeHead(found ? 200 : 404, { 'content-type': TYPES[path.extname(send)] ?? 'application/octet-stream' });
    fs.createReadStream(send).pipe(res);
  })
  .listen(5173, '127.0.0.1', () => console.log(`http://127.0.0.1:5173${cfg.base}`));
