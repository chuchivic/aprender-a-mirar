#!/bin/sh
# Rehace todo lo de ../../cuarto/
set -e
cd "$(dirname "$0")"; S=../../cuarto; T=$(mktemp -d); mkdir -p $S
g++ -O3 -march=native -ffast-math -o $T/figura figura.cpp -lpthread
$T/figura volumen $T/v.pgm && convert $T/v.pgm -define webp:lossless=true $S/volumen.webp
$T/figura persona 800 938 $T/p.g
node cuarto.mjs persona $S $T/p.g & node cuarto.mjs alta $S & node cuarto.mjs ancha $S & wait
rm -r $T
