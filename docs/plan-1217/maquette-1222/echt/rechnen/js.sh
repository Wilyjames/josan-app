#!/bin/bash
# js.sh <datei.js> <ausgabe.json>
curl -sS --max-time 110 -X POST --data-binary @"$1" http://127.0.0.1:8899/js -o "$2"; ls -la "$2" | awk '{print $5}'
