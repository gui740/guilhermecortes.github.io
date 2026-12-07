// node render.js [workers] -> out/video.mp4 (sem áudio): cada worker grava um trecho com ffmpeg
const { chromium } = require("playwright");
const { spawn } = require("child_process");
const fs = require("fs");
const serve = require("./serve");
const TL = JSON.parse(fs.readFileSync("out/timeline.json"));
const FPS = 30, N = TL.NFRAMES, NW = parseInt(process.argv[2] || "3");
(async () => {
  const { srv, port } = await serve(__dirname);
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const per = Math.ceil(N / NW);
  const t0 = Date.now();
  await Promise.all([...Array(NW).keys()].map(async (w) => {
    const a = w * per, z = Math.min(N, a + per);
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on("pageerror", (e) => console.log("ERRO:", e.message));
    await p.goto(`http://127.0.0.1:${port}/index.html`);
    await p.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", `out/seg${w}.mp4`]);
    for (let f = a; f < z; f++) {
      await p.evaluate((t) => window.renderFrame(t), f / FPS);
      const buf = await p.screenshot({ type: "jpeg", quality: 93 });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
      if (w === 0 && (f - a) % 50 === 0) console.log(`w0 ${f - a}/${z - a}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await new Promise((r) => ff.on("close", r));
    console.log("worker", w, "ok");
  }));
  fs.writeFileSync("out/segs.txt", [...Array(NW).keys()].map((w) => `file 'seg${w}.mp4'`).join("\n"));
  await new Promise((r) => spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "out/segs.txt", "-c", "copy", "out/video.mp4"], { stdio: "inherit" }).on("close", r));
  await b.close(); srv.close();
  console.log("pronto", ((Date.now() - t0) / 1000).toFixed(0), "s");
})();
