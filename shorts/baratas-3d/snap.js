// node snap.js pagina.html t1,t2 prefixo  -> PNGs de frames (teste)
const { chromium } = require("playwright");
const path = require("path");
const serve = require("./serve");
(async () => {
  const [page_, ts, pre] = process.argv.slice(2);
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on("console", (m) => console.log("console:", m.text()));
  p.on("pageerror", (e) => console.log("ERRO:", e.message));
  const { srv, port } = await serve(__dirname);
  await p.goto(`http://127.0.0.1:${port}/${page_}`);
  await p.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  for (const t of ts.split(",")) {
    const t0 = Date.now();
    await p.evaluate((x) => window.renderFrame(parseFloat(x)), t);
    await p.screenshot({ path: `out/${pre}_${t}.png` });
    console.log("frame", t, Date.now() - t0, "ms");
  }
  await b.close(); srv.close();
})();
