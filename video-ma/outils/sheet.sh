#!/bin/bash
# sheet.sh fichier.mp4 pas(s) sortie.jpg [debut] [cols]
ffmpeg -loglevel error -y -ss ${4:-0} -i "$1" -vf "fps=1/$2,scale=270:-1,tile=${5:-7}x2" -frames:v 1 -q:v 4 "$3"
