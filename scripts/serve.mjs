import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
const dir = path.resolve('dist'),
  port = Number(process.env.PORT || 4173);
const prefix = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};
http
  .createServer(async (req, res) => {
    try {
      const u = new URL(req.url, 'http://127.0.0.1'),
        route = decodeURIComponent(u.pathname);
      if (!route.startsWith(prefix)) throw Error();
      const file = path.resolve(dir, '.' + '/' + route.slice(prefix.length));
      if (file !== dir && !file.startsWith(dir + path.sep)) throw Error();
      const info = await stat(file);
      if (info.isDirectory() && !route.endsWith('/')) {
        res.writeHead(301, { Location: u.pathname + '/' + u.search });
        res.end();
        return;
      }
      const target = info.isDirectory() ? path.join(file, 'index.html') : file;
      const size = (await stat(target)).size;
      res.writeHead(200, {
        'Content-Type': mime[path.extname(target)] || 'application/octet-stream',
        'Content-Length': size,
      });
      if (req.method === 'HEAD') res.end();
      else
        createReadStream(target)
          .on('error', () => res.destroy())
          .pipe(res);
    } catch {
      res.writeHead(404);
      res.end('Not found');
    }
  })
  .listen(port, '127.0.0.1', () => console.log('FolioCrate: http://127.0.0.1:' + port + prefix));
