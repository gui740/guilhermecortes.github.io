#!/usr/bin/env bash
# PERA, OI? — o que a maconha faz no cérebro (3D, three.js no Chromium headless)
#   GEMINI_KEY_FILE=arquivo_da_chave ./make.sh
set -euo pipefail
cd "$(dirname "$0")"
[ -d node_modules/three ] || npm install
[ -f out/narr/words.json ] || python3 tts_gemini.py out/narr Algenib
python3 build_timeline.py
python3 audio.py
node render.js "${WORKERS:-3}"
ffmpeg -v error -y -i out/video.mp4 -i out/audio.wav -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=9" -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest out/pera_oi_maconha_3d.mp4
echo "pronto: out/pera_oi_maconha_3d.mp4"
