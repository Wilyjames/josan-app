#!/bin/bash
cd "$(dirname "$0")"; F="--target=wasm32 -O3 -ffast-math -fno-builtin-memset -fno-builtin-memcpy -nostdlib -Wl,--no-entry -Wl,-z,stack-size=65536 -Wl,--strip-all"
clang $F -msimd128 satzleser.c -o satz-simd.wasm && clang $F -mno-simd128 satzleser.c -o satz-alt.wasm && ls -la *.wasm
