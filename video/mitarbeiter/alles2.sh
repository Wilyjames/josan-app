#!/bin/sh
# Rend une langue épisode par épisode et livre chaque PARTIE (trois en tout,
# zusammenfuegen.mjs) dès que son dernier épisode est fini. Reprend : un épisode
# dont le témoin « fertig » est plus récent que son minutage n'est pas rendu
# une seconde fois.
set -e
B="$1"; L="$2"
# la coordination : pendant n'importe laquelle de ses suites complètes (un
# suite-*.start sans son .exit), l'épisode commencé finit, le suivant attend
KOORD="C:/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/c6e9b8b8-429d-451f-8062-a7e44b853f79/scratchpad"
suite_laeuft() {
  for s in "$KOORD"/suite-*.start; do
    [ -f "$s" ] || continue
    [ -f "${s%.start}.exit" ] || return 0
  done
  return 1
}
warte_suite() { while suite_laeuft; do sleep 30; done; }
for d in "$B/$L"/[0-9][0-9]-*/; do
  e=$(basename "$d")
  if [ -f "$d/fertig" ] && [ "$d/fertig" -nt "$d/timeline.json" ]; then echo "$e déjà rendu"; else
    for versuch in 1 2; do
      warte_suite
      python video/mitarbeiter/mischen.py "$B/$L/$e"
      node video/mitarbeiter/rendern.mjs "$B" "$L" "$e"
      # 08.10 : deux épisodes sont sortis « finis » avec des zones de zéros au
      # milieu ; on relit tout le fichier avant de le déclarer fait
      if [ -z "$("$FFMPEG" -v error -i "$d/film.mp4" -f null - 2>&1 | head -1)" ]; then break; fi
      echo "ABÎMÉ $e (essai $versuch)"
      [ $versuch -eq 2 ] && exit 3
    done
    date > "$d/fertig"
  fi
  case "$e" in
    03-*) [ -f "$B/$L/teil-1.json" ] && [ "$B/$L/teil-1.json" -nt "$d/fertig" ] || node video/mitarbeiter/zusammenfuegen.mjs "$B" "$L" 1 ;;
    07-*) [ -f "$B/$L/teil-2.json" ] && [ "$B/$L/teil-2.json" -nt "$d/fertig" ] || node video/mitarbeiter/zusammenfuegen.mjs "$B" "$L" 2 ;;
    12-*) [ -f "$B/$L/teil-3.json" ] && [ "$B/$L/teil-3.json" -nt "$d/fertig" ] || node video/mitarbeiter/zusammenfuegen.mjs "$B" "$L" 3 ;;
  esac
done
