#!/bin/sh
# La série allemande du film du Mitarbeiter, thème par thème, livrée au fil de l'eau.
# Ordre de Wilfrid (08.10, 13 h 20, mot pour mot) : « ab now tu ne vas faire que les
# videos en allemand... ». Aucune capture ni rendu turc.
#
#   AUFNAHME=1 sh video/mitarbeiter/reihe-de.sh 03 04 … 15
#     AUFNAHME=1 : recapture d'abord le thème (Vite doit servir JOSAN_URL, défaut 5211)
#
# Réécrit le 08.10 vers 13 h 45. L'ancienne version écrivait « REIHE DE FINIE » après
# douze plantages de node : « node … | tail -2 || echo » ne lit que le code de tail.
# Ici chaque étape est vérifiée sans tube, le mp4 est rendu dans un dossier d'attente,
# relu (poids, durée contre la timeline, image 720 x 1280, son AAC, décodage complet
# sans erreur), et seulement alors déplacé dans LIEFERUNG et inscrit dans LIVRAISONS.txt.
# « FINIE » ne s'écrit que si TOUS les thèmes demandés sont livrés ; sinon le script
# écrit la liste des thèmes manquants et sort avec le code 1.

ICI=$(cd "$(dirname "$0")" && pwd)
cd "$ICI/../.." || exit 1
B=output/video-themen
export JOSAN_BILDER=output/video-mitarbeiter/szenen
export PYTHONIOENCODING=utf-8
export PYTHONPATH='C:\Users\wilfr\AppData\Local\Temp\claude\C--Users-wilfr-josan-app\20692ad0-ec03-44ad-b319-347e941f483f\scratchpad\py;C:\Users\wilfr\josan-app\video\mitarbeiter'
export FFMPEG="C:/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/20692ad0-ec03-44ad-b319-347e941f483f/scratchpad/py/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe"
WORKTREE="${WORKTREE:-C:/Users/wilfr/AppData/Local/Temp/josan-video}"
KOORD="C:/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/c6e9b8b8-429d-451f-8062-a7e44b853f79/scratchpad"
LIEF_DIR=output/video-mitarbeiter/LIEFERUNG/503
LIEF=$LIEF_DIR/LIVRAISONS.txt
WARTE=output/video-mitarbeiter/render-warte
LOGS=output/video-mitarbeiter/reihe-de-logs
mkdir -p "$WARTE" "$LOGS" "$LIEF_DIR/de"

suite_laeuft() { for s in "$KOORD"/suite-*.start; do [ -f "$s" ] || continue; [ -f "${s%.start}.exit" ] || return 0; done; return 1; }
frei_mo() { powershell -NoProfile -Command "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)" 2>/dev/null | tr -d '\r\n '; }
warte_ram() {  # Chrome seulement au-dessus de 300 Mo libres
  while :; do m=$(frei_mo); [ -n "$m" ] && [ "$m" -gt 300 ] && return 0; echo "  mémoire libre ${m:-?} Mo, attente"; sleep 20; done
}
jetzt() { date '+%Y-%m-%d %H:%M:%S'; }

# un thème de bout en bout ; rend 0 seulement si le fichier est livré
thema() {
  n=$1
  e=$(ls -d $B/de/$n-*/ 2>/dev/null | head -1)
  [ -n "$e" ] || { echo "THEMA $n introuvable"; return 1; }
  e=$(basename "$e")
  log="$LOGS/$e.log"
  : > "$log"
  echo "=== $e $(date +%H:%M:%S)"

  if [ "${AUFNAHME:-0}" = 1 ]; then
    warte_ram
    node scripts/handbuch/video-szenen.mjs de "$e" >> "$log" 2>&1
    rc=$?; [ $rc -eq 0 ] || { echo "  CAPTURE ÉCHOUÉE ($rc)"; tail -5 "$log"; return 1; }
    grep -E "^\s+(!|x) " "$log" | sed 's/^/  /'
  fi
  node video/mitarbeiter/bauen2.mjs $B output/video-mitarbeiter/szenen "$WORKTREE" >> "$log" 2>&1 || { echo "  BAUEN ÉCHOUÉ"; tail -5 "$log"; return 1; }
  python video/mitarbeiter/stimmen.py $B de >> "$log" 2>&1 || { echo "  VOIX ÉCHOUÉES"; tail -5 "$log"; return 1; }
  python video/mitarbeiter/mischen2.py "$B/de/$e" >> "$log" 2>&1 || { echo "  MIX ÉCHOUÉ"; tail -5 "$log"; return 1; }

  while suite_laeuft; do echo "  suite en cours, attente"; sleep 30; done
  warte_ram
  rm -f "$WARTE"/de/*.mp4
  JOSAN_OHNE_ZEILE=1 JOSAN_LIEFERUNG="$WARTE" node video/mitarbeiter/rendern2.mjs $B de "$e" >> "$log" 2>&1
  rc=$?
  [ $rc -eq 0 ] || { echo "  RENDU ÉCHOUÉ (node $rc) :"; grep -v "^\s*at " "$log" | tail -6; return 1; }

  # la relecture
  f=$(ls -t "$WARTE"/de/*.mp4 2>/dev/null | head -1)
  [ -n "$f" ] && [ -f "$f" ] || { echo "  AUCUN MP4"; return 1; }
  octets=$(stat -c %s "$f")
  [ "$octets" -gt 1000000 ] || { echo "  MP4 TROP PETIT ($octets octets)"; return 1; }
  [ "$octets" -lt 26214400 ] || { echo "  MP4 TROP LOURD POUR WHATSAPP ($octets octets)"; return 1; }
  info=$("$FFMPEG" -hide_banner -i "$f" 2>&1)
  echo "$info" | grep -q "Video: h264.*720x1280" || { echo "  IMAGE PAS EN H.264 720 x 1280"; return 1; }
  echo "$info" | grep -q "Audio: aac" || { echo "  PAS DE SON AAC"; return 1; }
  dauer=$(echo "$info" | sed -n 's/.*Duration: \([0-9]*\):\([0-9]*\):\([0-9.]*\),.*/\1 \2 \3/p' | awk '{printf "%.1f", $1*3600+$2*60+$3}')
  soll=$(node -e "console.log(JSON.parse(require('fs').readFileSync('$B/de/$e/timeline.json','utf8')).dauer.toFixed(1))")
  awk -v a="$dauer" -v b="$soll" 'BEGIN{d=a-b; if(d<0)d=-d; exit !(a>20 && a<=151 && d<2.5)}' || { echo "  DURÉE $dauer s (timeline $soll s, plafond 150 s)"; return 1; }
  "$FFMPEG" -v error -i "$f" -f null - > "$LOGS/$e.decode" 2>&1
  [ ! -s "$LOGS/$e.decode" ] || { echo "  DÉCODAGE EN ERREUR :"; head -3 "$LOGS/$e.decode"; return 1; }

  ziel="$LIEF_DIR/de/$(basename "$f")"
  mv -f "$f" "$ziel" || { echo "  DÉPLACEMENT ÉCHOUÉ"; return 1; }
  abs=$(cygpath -w "$(pwd)/$ziel")
  titel=$(node -e "const d=JSON.parse(require('fs').readFileSync('$B/de/$e/timeline.json','utf8'));console.log(d.titel)")
  mo=$(awk -v o="$octets" 'BEGIN{printf "%.1f", o/1048576}')
  echo "$(jetzt)  $abs  $mo Mo  $dauer s  de  $titel" >> "$LIEF"
  echo "  LIVRÉ $abs  $mo Mo  $dauer s"
  return 0
}

ok=""; ko=""
for n in "$@"; do
  if thema "$n"; then ok="$ok $n"; else ko="$ko $n"; echo "# ÉCHEC thème $n $(date +%H:%M), voir $LOGS (le thème n'est pas livré)" >> "$LIEF"; fi
done
if [ -z "$ko" ]; then
  echo "# REIHE DE FINIE $(date +%H:%M) : thèmes livrés et relus :$ok" >> "$LIEF"
  echo "REIHE DE FINIE :$ok"
else
  echo "# REIHE DE INCOMPLÈTE $(date +%H:%M) : livrés :${ok:- aucun} ; MANQUENT :$ko" >> "$LIEF"
  echo "REIHE DE INCOMPLÈTE, manquent :$ko"
  exit 1
fi
