#!/bin/sh
# Lance les deux langues en respectant la mémoire (ordre de Wilfrid du 24.09 :
# tout en fonction de la RAM ; sous 500 Mo rien ne démarre).
B="$1"
frei() { powershell -NoProfile -Command "[math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)" | tr -d '\r'; }
warte() { while [ "$(frei)" -lt "$1" ]; do sleep 20; done; }
warte 700
echo "$(date +%T) de démarre ($(frei) Mo libres)"
sh video/mitarbeiter/alles.sh "$B" de > "$B/de.log" 2>&1 &
DE=$!
sleep 90
if [ "$(frei)" -ge 700 ]; then
  echo "$(date +%T) tr démarre en parallèle ($(frei) Mo libres)"
  sh video/mitarbeiter/alles.sh "$B" tr > "$B/tr.log" 2>&1
  TR=$?
  wait $DE; DEX=$?
else
  echo "$(date +%T) tr attend la fin de de ($(frei) Mo libres)"
  wait $DE; DEX=$?
  warte 700
  sh video/mitarbeiter/alles.sh "$B" tr > "$B/tr.log" 2>&1
  TR=$?
fi
echo "$(date +%T) fini : de=$DEX tr=$TR"
[ $DEX -eq 0 ] && [ $TR -eq 0 ]
