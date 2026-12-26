#!/bin/bash
# seite.sh <sha de la page> <dist> : bâtit la page de la ville depuis sa source et la pose dans dist
set -e; cd /home/user/josan-app; W=$(mktemp -d /tmp/claude-0/s/419036702540/scratchpad/bus-XXXX); D=docs/plan-1217
git archive $1 $D/planspiel-direkt-1223/seite $D/planspiel-direkt-1223/muster $D/maquette-1222/echt | tar -x -C $W
node - "$W/$D" "$2" <<'JS'
const fs=require("fs"),src=fs.readFileSync("scripts/planspiel-fassung/host-bank.mjs","utf8");const i=src.indexOf("function seiteBauen"),j=src.indexOf("\n}\n",i)+2;
fs.writeFileSync("/tmp/claude-0/s/419036702540/scratchpad/b/_seite.mjs",`import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';\n${src.slice(i,j)}\nseiteBauen(process.argv[2], process.argv[3]);\n`);
JS
rm -rf $2/planspiel-fassung.alt; mv $2/planspiel-fassung $2/planspiel-fassung.alt 2>/dev/null || true
node /tmp/claude-0/s/419036702540/scratchpad/b/_seite.mjs $W/$D $2
rm -rf $W $2/planspiel-fassung.alt; ls $2/planspiel-fassung; cat $2/planspiel-fassung/*.html $2/planspiel-fassung/*.js | grep -o "loesungZ" | wc -l
