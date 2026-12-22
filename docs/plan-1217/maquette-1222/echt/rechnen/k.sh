#!/bin/bash
# k.sh "<js>" [zeichen]  oder  k.sh @datei [zeichen]
curl -sS --max-time ${T:-100} -X POST --data-binary "$1" http://127.0.0.1:${PORT:-8898}/ | cut -c1-${2:-3000}; echo
