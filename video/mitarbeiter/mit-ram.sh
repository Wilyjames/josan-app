#!/bin/sh
# Rend une langue quand la mémoire le permet : trois lectures d'affilée au-dessus
# de 700 Mo, espacées de 25 s (un seul échantillon se laisse tromper par un pic,
# mesuré par la fenêtre QM le 08.10 : 717 Mo une seconde, puis 119).
#   sh video/mitarbeiter/mit-ram.sh <build> <lang>
B="$1"; L="$2"
frei() { powershell -NoProfile -Command "[math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)" | tr -d '\r'; }
ok=0
while [ $ok -lt 3 ]; do
  if [ "$(frei)" -ge 700 ]; then ok=$((ok+1)); else ok=0; fi
  [ $ok -lt 3 ] && sleep 25
done
echo "$(date +%T) $L démarre ($(frei) Mo libres)"
sh video/mitarbeiter/alles2.sh "$B" "$L" > "$B/$L.log" 2>&1
X=$?
echo "$(date +%T) $L fini, code $X"
exit $X
