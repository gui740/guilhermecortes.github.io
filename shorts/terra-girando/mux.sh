#!/bin/bash
set -e
cd "$(dirname "$0")/out"
ENC="-c:v libx264 -profile:v high -preset slow -b:v 14M -maxrate 18M -bufsize 28M -g 15 -bf 2 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart -shortest"
TOYUV="scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"
ffmpeg -hide_banner -loglevel error -y -i raw.mp4 -i paper.wav -vf "scale=in_color_matrix=bt601:in_range=tv,format=rgb24,ass=terra-girando.ass,$TOYUV" $ENC terra-girando_legendado.mp4
ffmpeg -hide_banner -loglevel error -y -i raw.mp4 -i paper.wav -vf "scale=in_color_matrix=bt601:in_range=tv,format=rgb24,$TOYUV" $ENC terra-girando_limpo.mp4
for f in terra-girando_legendado.mp4 terra-girando_limpo.mp4; do ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=width,height,r_frame_rate,nb_read_frames,pix_fmt,color_space -of csv=p=0 $f; ls -la $f; done
