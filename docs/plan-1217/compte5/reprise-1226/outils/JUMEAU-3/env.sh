export S=${S:-/tmp/claude-0/s/909545301215/scratchpad} WURZEL=${WURZEL:-/home/user/josan-app}; export SAAT=$S/saat-gl.mjs
export K="zwilling:loest_alles_1224,zwilling:ruhe_1224,zwilling:dossier_1225,planspiel:josan_antwort_1223,zwilling:ein_gedaechtnis_1224,concept:v2_ablesung_diff_1219,concept:v2_lektion_revision_1219,concept:v2_signal_eintraege_1219,concept:v2_ecran_modi_1218,concept:v2_zwilling_reel_1219,concept:v2_echte_daten_1217"
lauf(){ timeout 540 node $S/lauf2.mjs $1 $S/$2.mjs $3 "$K" $4 2>&1 | grep -av "^\[bank" | cut -c1-900; }
