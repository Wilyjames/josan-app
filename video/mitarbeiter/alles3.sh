#!/bin/sh
# Les vidéos par thème, de bout en bout, une langue après l'autre :
#   sh video/mitarbeiter/alles3.sh            (variables FFMPEG, PYTHONPATH avec video/mitarbeiter)
# Pour chaque thème : mixage, rendu, relecture complète du fichier, livraison.
# Respecte les suites de la coordination (un suite-*.start sans .exit : on attend
# avant le thème suivant) et la mémoire (trois lectures > 700 Mo).
set -e
B=output/video-themen
export JOSAN_BILDER=output/video-mitarbeiter/szenen
KOORD="C:/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/c6e9b8b8-429d-451f-8062-a7e44b853f79/scratchpad"
frei() { powershell -NoProfile -Command "[math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)" | tr -d '\r'; }
suite_laeuft() { for s in "$KOORD"/suite-*.start; do [ -f "$s" ] || continue; [ -f "${s%.start}.exit" ] || return 0; done; return 1; }
bereit() {
  while suite_laeuft; do sleep 30; done
  ok=0; while [ $ok -lt 3 ]; do if [ "$(frei)" -ge 700 ]; then ok=$((ok+1)); else ok=0; fi; [ $ok -lt 3 ] && sleep 25; done
}
node video/mitarbeiter/bauen2.mjs $B $JOSAN_BILDER C:/Users/wilfr/AppData/Local/Temp/josan-video
python video/mitarbeiter/stimmen.py $B
# Wilfrid, 08.10 : « fait 1 en allemand et sa contrepartie en turc ..quand u as
# fini tu envoie immediatement avant d aller a la deuxieme video » : thème par
# thème, l'allemand puis le turc, chacun livré dès qu'il est fini
for t in "$B/de"/[0-9][0-9]-*/; do
  e=$(basename "$t")
  for L in de tr; do
    d="$B/$L/$e"
    if [ -f "$d/fertig" ] && [ "$d/fertig" -nt "$d/timeline.json" ]; then echo "$e déjà livré"; continue; fi
    bereit
    python video/mitarbeiter/mischen2.py "$d"
    node video/mitarbeiter/rendern2.mjs $B $L $e
    f=$(ls -t "$B/LIEFERUNG/$L"/Josan-*-$(echo $e | cut -c1-2)-*.mp4 | head -1)
    if [ -n "$("$FFMPEG" -v error -i "$f" -f null - 2>&1 | head -1)" ]; then echo "ABÎMÉ $f"; node video/mitarbeiter/rendern2.mjs $B $L $e; fi
    date > "$d/fertig"
    echo "LIVRÉ $f"
  done
done
echo "TOUT LIVRÉ"
