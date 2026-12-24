source /tmp/claude-0/s/431028195639/scratchpad/prod/umgebung-pose.sh
cd /tmp/claude-0/s/431028195639/scratchpad/sinn
B=/tmp/claude-0/s/431028195639/scratchpad/prod/h103b
L='Lage|Wochenplan|Fuhrpark|Fahrzeuge|Material|Unterkunft|Kraftstoff|Leistungsnachweise|Mein Überblick|Digitaler Zwilling|Zwilling-Steuerung|Lohn|Verwaltung|Team|Anträge'
(NUR="$L" WARTE=3500 DROLE=fuhrpark timeout 400 node st-rundgang.mjs $B/k360 360 780 > $B/k360.txt 2>&1) &
(NUR="$L" WARTE=3500 DROLE=chefin timeout 400 node st-rundgang.mjs $B/k1440 1440 900 > $B/k1440.txt 2>&1) &
wait; echo fertig >> $B/k360.txt
