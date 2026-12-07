#!/usr/bin/env bash
# PERA, OI? — baratas em 3D (three.js renderizado no Chromium headless)
#   reaproveita a narração de ../baratas/out/narr (gere lá com GEMINI_KEY_FILE=... ../baratas/make.sh)
set -euo pipefail
cd "$(dirname "$0")"
[ -d node_modules/three ] || npm install
python3 build_timeline.py
python3 audio.py
node render.js "${WORKERS:-3}"
ffmpeg -v error -y -i out/video.mp4 -i out/audio.wav -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=9" -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest out/pera_oi_baratas_3d.mp4
echo "pronto: out/pera_oi_baratas_3d.mp4"
