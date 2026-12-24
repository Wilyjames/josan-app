source /tmp/claude-0/s/431028195639/scratchpad/prod/umgebung-pose.sh
cd /tmp/claude-0/s/431028195639/scratchpad/sinn
B=/tmp/claude-0/s/431028195639/scratchpad/prod/h103b
L='Lage|Dokumente|Baustellen-Postfach|Wochenplan|Anträge|Koordination|Stammdaten|Lohn|Digitaler Zwilling|Unterkunft|Kraftstoff|Projekte|Chat|QM|Leistungsnachweise'
(NUR="$L" WARTE=3500 DROLE=chefin timeout 400 node st-rundgang.mjs $B/r360 360 780 > $B/r360.txt 2>&1) &
(NUR="$L" WARTE=3500 DROLE=master timeout 400 node st-rundgang.mjs $B/r1440 1440 900 > $B/r1440.txt 2>&1) &
wait; echo fertig >> $B/r360.txt
