#!/bin/bash
cd /home/user/guilhermecortes.github.io/futexplicando-v3
npx remotion render Short-SeAlguem videos/compartilhe/se_alguem_te_mandou.mp4 --codec=h264 --crf=18 --audio-bitrate=192k --timeout=120000 --log=error --concurrency=4 || { echo FAIL; exit 1; }
ffmpeg -y -loglevel error -i videos/compartilhe/se_alguem_te_mandou.mp4 -i public/compartilhe/trilha.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart videos/compartilhe/se_alguem_SO_TRILHA.mp4
echo PRONTO
