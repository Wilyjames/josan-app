S=/tmp/claude-0/s/242106313833/scratchpad; cd $S/voix/stadtout
export TXS='{"s000.wav":"Was ist heute wichtig?","s001.wav":"Wer fehlt morgen?","s003.wav":"Welche Schichten sind noch offen?"}'
K=josan:wily_plattform_1224,josan:namen_1224,josan:ohr_server_1225; B="$S/wg $S/bo22/dist $S/k/KSTAMM.tsv $S/voix/wav60"
BREITE=390,1440 TAG=neu node ../bank-stadt2.mjs $B s001.wav,s003.wav,s000.wav $K
WAHL=spaeter BREITE=390 TAG=spaeter node ../bank-stadt2.mjs $B s001.wav $K
TOT=1 BREITE=390 TAG=tot node ../bank-stadt2.mjs $B s001.wav,s003.wav $K
echo ENDE
