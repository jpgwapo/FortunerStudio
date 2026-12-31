#!/bin/sh
# Recreate the offline entry point from the supplied Blood, geometry and studio source.
set -eu
cd "$(dirname "$0")"
export PATH="$HOME/.blood/bin:$PATH"
export RELEASE=1
samples="${1:-192}"
case "$samples" in *[!0-9]*|0|'') echo "Use a positive sample count." >&2; exit 1 ;; esac
mkdir -p out
if command -v blood >/dev/null 2>&1; then
  sh model/compile.sh
elif [ ! -f model/fortuner.wasm ] || [ model/main.blood -nt model/fortuner.wasm ] || [ model/package.blood -nt model/fortuner.wasm ]; then
  echo "Install Blood and wasm-ld to compile the modified Blood source." >&2
  exit 1
else
  echo "Using the supplied Blood WebAssembly module."
fi
if [ ! -x out/occlusion ] || [ src/occlusion.cpp -nt out/occlusion ]; then
  c++ -O3 -std=c++17 -pthread src/occlusion.cpp -o out/occlusion
fi
node src/build.mjs
out/occlusion out/model.data out/model.ao "$samples"
node src/package.mjs
cp out/index.html ../index.html
echo "Built FortunerStudio/index.html"
