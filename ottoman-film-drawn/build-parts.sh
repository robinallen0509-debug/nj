#!/bin/bash
# Check and render every part, then join them into one film.
cd /home/user/stickman-kino
for d in videos/ottoman-film-drawn/parts/part-*; do
  n=$(basename $d)
  echo "== check $n"; node bin/stickman.mjs check $d 2>&1 | grep -E "error\(s\)|✗|Check (passed|failed)" | tail -3
  echo "== render $n"; node bin/stickman.mjs render $d --quality looks --out renders/parts/$n.mp4 2>&1 | tail -1
done
for f in renders/parts/part-*.mp4; do echo "file '$PWD/$f'"; done > renders/parts/concat.txt
ffmpeg -v error -y -f concat -safe 0 -i renders/parts/concat.txt -c copy renders/ottoman-full-drawn-v2.mp4 && echo "== joined renders/ottoman-full-drawn-v2.mp4"
ffprobe -v error -show_entries format=duration -of csv=p=0 renders/ottoman-full-drawn-v2.mp4
echo ALL-DONE
