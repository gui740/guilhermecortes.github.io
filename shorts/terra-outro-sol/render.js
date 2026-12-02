// render.js — headless capture of the short.
//   node render.js stills 0,3.5,6.8 [outDir]      -> PNG key frames (film times in seconds)
//   node render.js frames <from> <to> <outDir>    -> JPEG frames f_00000.jpg .. (frame indices, to exclusive)
//   node render.js audio <out.json>               -> the sound cue list
// Serves this folder on a local port; the page exposes window.__short (scene.js).
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');

const ROOT = __dirname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png' };
function serve() {
  return new Promise((res) => {
    const s = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      fs.readFile(p, (e, d) => { if (e) { rsp.writeHead(404); rsp.end(); return; } rsp.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); rsp.end(d); });
    });
    s.listen(0, () => res(s));
  });
}
(async () => {
  const [mode, a, b, c] = process.argv.slice(2);
  const srv = await serve();
  const port = srv.address().port;
  const browser = await chromium.launch({ args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  const t0 = Date.now();
  await page.goto(`http://localhost:${port}/index.html`);
  await page.waitForFunction(() => window.__short && window.__short.ready, null, { timeout: 600000 });
  console.log('build', ((Date.now() - t0) / 1000).toFixed(1), 's');
  const save = (data, file) => fs.writeFileSync(file, Buffer.from(data.split(',')[1], 'base64'));
  if (mode === 'stills') {
    const out = b || path.join(ROOT, 'frames');
    fs.mkdirSync(out, { recursive: true });
    for (const t of a.split(',').map(Number)) {
      const s = Date.now();
      const d = await page.evaluate((t) => window.__short.png(t), t);
      save(d, path.join(out, `t_${t.toFixed(2).padStart(5, '0')}.png`));
      console.log('t', t, ((Date.now() - s) / 1000).toFixed(2), 's');
    }
  } else if (mode === 'frames') {
    const from = +a, to = +b, out = c; fs.mkdirSync(out, { recursive: true });
    for (let i = from; i < to; i++) {
      const s = Date.now();
      const d = await page.evaluate((i) => window.__short.frame(i, 0.95), i);
      save(d, path.join(out, `f_${String(i).padStart(5, '0')}.jpg`));
      if (i % 20 === 0) console.log('frame', i, ((Date.now() - s) / 1000).toFixed(2), 's');
    }
  } else if (mode === 'audio') {
    const cues = await page.evaluate(() => ({ T: window.__short.T, cues: window.__short.AUDIO }));
    fs.writeFileSync(a, JSON.stringify(cues, null, 1));
    console.log(cues.cues.length, 'cues');
  }
  await browser.close(); srv.close();
})();
