#!/bin/bash
cd /home/user/guilhermecortes.github.io/futexplicando-v3
npx remotion render Short-Escolhe2 videos/compartilhe/escolhe_um_parte2.mp4 --codec=h264 --crf=19 --audio-bitrate=192k --timeout=120000 --log=error --concurrency=4 || { echo FAIL; exit 1; }
ffmpeg -y -loglevel error -i videos/compartilhe/escolhe_um_parte2.mp4 -i public/compartilhe/escolhe2_trilha.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart videos/compartilhe/escolhe_um_parte2_SO_TRILHA.mp4
echo PRONTO
