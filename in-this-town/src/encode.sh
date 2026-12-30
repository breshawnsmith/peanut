#!/bin/bash
# encode.sh <frames dir> <wav> <out.mp4> [fps]
ffmpeg -v error -y -framerate ${4:-24} -i "$1/%05d.jpg" -i "$2" -af "loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000" -c:v libx264 -preset ${PRESET:-medium} -crf ${CRF:-22} -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -vf "${VF:+$VF,}scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 192k -movflags +faststart -shortest "$3"
