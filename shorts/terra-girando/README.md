# Short: "Por que a gente não sente a Terra girando?"

Papercraft pop-up diorama, 1080x1920, 30 fps, 55 s. Built with the papercraft kit (`lib/`, MIT, github.com/xikhar/papercraft) on three.js 0.187 (`vendor/`, MIT).

- `scene.js` — the whole film as a pure function of time (`window.__film.frame(t)`).
- `render.mjs` — `NODE_PATH=<global node_modules> node render.mjs video out/raw.mp4 0 55` (Playwright + ffmpeg), `stills 1,8,20`, `audio out/paper.wav`.
- `mux.sh` — burns `terra-girando.ass` and muxes the paper sounds into the final MP4s.
- `terra-girando.srt` — captions.
