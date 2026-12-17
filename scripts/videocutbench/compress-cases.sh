#!/usr/bin/env bash
# Compress the qualitative-case videos for the VideoCutBench homepage.
#
# Usage: scripts/videocutbench/compress-cases.sh <source-dir> [poster-second]
#
# <source-dir> holds one folder per case, named by task ID, containing the
# original deliverables named by system key (and optionally reference.mp4):
#   T03-0038/manus.mp4  T03-0038/gpt-6.2-sol.mp4  T03-0038/deepseek.mp4
#   T03-0038/reference.mp4
# Each file becomes public/videocutbench/cases/<task>/<name>.mp4 (H.264 High,
# at most 480 lines, 30 fps, CRF 30 capped at 700 kb/s, 64 kb/s AAC,
# faststart) plus a <name>.webp poster. The homepage shows a Play button only
# for files that exist, and creates the <video> element on click.
set -euo pipefail

src=${1:?source directory with <task>/<system>.mp4 files}
poster_at=${2:-1}
out=public/videocutbench/cases

shopt -s nullglob
for file in "$src"/T0[1-9]-[0-9][0-9][0-9][0-9]/*.mp4; do
  task=$(basename "$(dirname "$file")")
  name=$(basename "$file" .mp4)
  mkdir -p "$out/$task"
  ffmpeg -nostdin -loglevel error -y -i "$file" \
    -map 0:v:0 -map '0:a:0?' \
    -vf "scale=-2:'min(480,ih)':flags=lanczos,fps=30" \
    -c:v libx264 -profile:v high -preset slow -crf 30 -maxrate 700k -bufsize 1400k -pix_fmt yuv420p \
    -c:a aac -b:a 64k -ac 2 -movflags +faststart \
    "$out/$task/$name.mp4"
  ffmpeg -nostdin -loglevel error -y -ss "$poster_at" -i "$out/$task/$name.mp4" -frames:v 1 -c:v libwebp -quality 78 "$out/$task/$name.webp"
  printf '%s/%s  %s\n' "$task" "$name" "$(du -h "$out/$task/$name.mp4" | cut -f1)"
done
du -ch "$out"/T0*/*.mp4 2>/dev/null | tail -1
