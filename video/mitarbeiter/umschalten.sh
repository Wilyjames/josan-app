#!/bin/sh
# Remplace l'enchaînement de rendu en cours par celui qui connaît toutes les
# suites de la coordination, à la frontière d'un épisode (08.10, chaîne 8 bis).
B=output/video-mitarbeiter
D="$B/de/09-wenn-etwas-dazwischenkommt"
until [ -f "$D/fertig" ] && [ "$D/fertig" -nt "$D/timeline.json" ]; do sleep 2; done
powershell -NoProfile -Command "\$m=@(('*nach-suite'+'.sh rendu*'),('*mit-ram'+'.sh output*'),('*alles2'+'.sh output*'),('*rendern'+'.mjs output*'),('*mischen'+'.py output*')); Get-CimInstance Win32_Process | Where-Object { \$c=\$_.CommandLine; \$c -and (\$m | Where-Object { \$c -like \$_ }) } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force -ErrorAction SilentlyContinue; \$_.ProcessId }"
echo "$(date +%T) ancien enchaînement arrêté après l'épisode 09"
rm -rf "$B/de/10-die-woche-abschliessen/fertig"
exec sh video/mitarbeiter/nach-suite.sh rendu
