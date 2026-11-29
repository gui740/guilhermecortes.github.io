// node render.mjs stills t1,t2,... | video out.mp4 [from] [to] | audio out.wav
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.dirname(new URL(import.meta.url).pathname);
const [mode, arg, a2, a3] = process.argv.slice(2);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
let sink = null;
const srv = http.createServer((req, res) => {
  if (req.method === 'POST') { const chunks = []; req.on('data', (c) => chunks.push(c)); req.on('end', () => { const b = Buffer.concat(chunks); if (sink) sink.write(b, () => { res.end('ok'); }); else res.end('ok'); }); return; }
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(req.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e) { res.statusCode = 404; res.end(); return; } res.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream'); res.end(d); });
});
await new Promise((r) => srv.listen(0, r)); const port = srv.address().port;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('console', (m) => { if (['error', 'warning'].includes(m.type()) || /built/.test(m.text())) console.log('[page]', m.type(), m.text().slice(0, 300)); });
pg.on('pageerror', (e) => console.log('[pageerror]', e.message));
await pg.goto(`http://127.0.0.1:${port}/index.html`);
await pg.waitForFunction('window.__film && window.__film.ready', null, { timeout: 600000 });
const outDir = path.join(ROOT, 'frames'); fs.mkdirSync(outDir, { recursive: true });
if (mode === 'stills') {
  for (const t of arg.split(',').map(Number)) {
    const t0 = Date.now(); await pg.evaluate((t) => window.__film.frame(t), t);
    await pg.screenshot({ path: path.join(outDir, `s_${t.toFixed(2)}.png`) }); console.log('still', t, Date.now() - t0, 'ms');
  }
} else if (mode === 'video') {
  const fps = 30, from = Number(a2 || 0), to = Number(a3 || 55), n = Math.round((to - from) * fps);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1080x1920', '-r', String(fps), '-i', '-', '-vf', 'vflip,format=yuv444p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '12', arg], { stdio: ['pipe', 'inherit', 'inherit'] });
  sink = ff.stdin; const T = Date.now();
  for (let i = 0; i < n; i++) {
    const t = from + (i + 0.5) / fps * 0 + i / fps;
    await pg.evaluate(([t, u]) => window.__film.grab(t, u), [t, `http://127.0.0.1:${port}/frame`]);
    if (i % 30 === 0) console.log(`frame ${i}/${n} t=${t.toFixed(2)} ${((Date.now() - T) / (i + 1)).toFixed(0)} ms/frame`);
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); console.log('video done', arg);
} else if (mode === 'audio') {
  const b64 = await pg.evaluate(() => window.__film.audio()); fs.writeFileSync(arg, Buffer.from(b64, 'base64')); console.log('audio', arg);
}
await b.close(); srv.close();
