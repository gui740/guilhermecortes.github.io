# PERA, OI? — E SE A TERRA MUDASSE DE SOL?

YouTube Short animado 100% em código: vertical 1080x1920, 30 fps, 33,6 s (1008 frames, 56 tempos a 100 bpm), em loop
(o último frame emenda no frame 0). Trilha e efeitos sonoros sintetizados.

- `terra-outro-sol.mp4` — o vídeo final (H.264 + AAC).
- `index.html` + `scene.js` — diorama pop-up de papel em three.js (kit papercraft: material de papel fosco, cartões
  com borda de corte, sombras PCSS coloridas, lente macro tilt-shift). Cada frame é função pura do tempo `t`.
- `art.js` — as estampas: colagem em camadas + acabamento de gravura astronômica (hachuras, pontilhado, anéis).
- `overlay.js` — letras de revista (ransom note), legendas Montserrat Black mostarda, números em Anton, contador.
- `narration.py` — narração pt-BR sintetizada (Piper TTS, voz `pt_BR-faber-medium`), cada fala no tempo da sua cena.
- `audio.py` — trilha espacial 100 bpm + flaps de papel, virada de página, boom da Sirius, batida seca, silêncio.
- `render.js` — captura headless (Playwright): `node render.js stills 0,4.5`, `node render.js frames 0 1008 <dir>`,
  `node render.js audio cues.json`.

Pré-visualização: sirva a pasta (`python3 -m http.server`) e abra `index.html?play` (tempo real) ou `index.html?t=12.8`.

Montagem:

```
pip install piper-tts  # + baixar pt_BR-faber-medium.onnx(.json) de huggingface.co/rhasspy/piper-voices
python3 narration.py pt_BR-faber-medium.onnx narration.wav
node render.js audio cues.json && python3 audio.py cues.json mix.wav narration.wav
node render.js frames 0 1008 fr/
ffmpeg -framerate 30 -i fr/f_%05d.jpg -i mix.wav -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -shortest terra-outro-sol.mp4
```

Créditos: kit papercraft (MIT, xikhar) em `lib/`, three.js r187 (MIT) em `vendor/`, fontes Google Fonts (OFL) em `fonts/`.
