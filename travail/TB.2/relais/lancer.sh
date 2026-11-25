#!/bin/bash
# Lance un agent Claude Code headless par rôle, chacun facturé sur sa clé.
# Usage : bash lancer.sh <role 1-5> <n° de clé 1-5>     (ex. bash lancer.sh 5 5)
# La clé est passée par référence à la variable ANTHROPIC_API_KEY_<n> ; sa valeur n'est jamais affichée.
set -euo pipefail
R="${1:?rôle 1-5}"; K="${2:?n° de clé}"; V="ANTHROPIC_API_KEY_${K}"
[ -n "${!V:-}" ] || { echo "variable $V absente de l'environnement" >&2; exit 2; }
W="/home/user/relais-role${R}"; L="/home/user/relais-role${R}.log"
[ -d "$W" ] || git clone -q https://github.com/Wilyjames/josan-app.git "$W"
cd "$W" && git fetch -q origin coord/bus-1111
P="Tu es le rôle ${R} du relais TB.2. Lis d'abord : git show origin/coord/bus-1111:travail/TB.2/relais/BRIEF-RELAIS.md — et suis-le jusqu'au bout. Le bus se clone dans /home/user/bus-role${R} (branche coord/bus-1111), BUS_DIR=/home/user/bus-role${R}. Tests sous flock /tmp/banc-role${R}.lock."
ANTHROPIC_API_KEY="${!V}" nohup claude -p "$P" --allowedTools "Bash,Read,Edit,Write,Glob,Grep" > "$L" 2>&1 &
echo "rôle ${R} lancé sur la clé n°${K} (journal : $L, pid $!)"
