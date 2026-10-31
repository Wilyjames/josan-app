cd /home/user/josan-app
S=/tmp/claude-0/-home-user-josan-app/e5f106bb-aac6-5c7f-8537-bf1b4c16f9f6/scratchpad/seen-mon; touch $S
last=$(date -u -d '-3 minutes' +%Y-%m-%dT%H:%M:%SZ)
while true; do
  now=$(date -u -d '-5 seconds' +%Y-%m-%dT%H:%M:%SZ)
  for pr in 43 36 20; do
    gh api --paginate "repos/Wilyjames/josan-app/issues/$pr/comments?per_page=100&since=$last" \
      --jq '.[] | (.body[0:200]) as $k | select(($k|test("K1-TRAIN-[0-9]+|→ K4[,· ]|K4-ABWESENHEIT-BAU|K4-UMZUG-[A-Z0-9-]+|K1-DOMAENEN|KV-PLAN|K1-BAU-F[0-9]* →")) or (.body|test("PRÜFER GESUCHT|Prüfer gesucht[^\\n]*K4|@Leitstand K4")) or ($k|test("→ [^·]*Leitstand K4|K4-PRÜFER-[0-9]+|K4-RECHTE-ZURUECK|K4-QUER-BAU|K4-SAMMEL-BAU|K4-ZEILEN-BAU|K4-SAMMEL-AUFLAGEN|K1-TRAIN-5|K4-QCM-(1|N2) →|K4-KRAFTSTOFF-NAVI|K4-(FEHLER|RETTUNG|AUFGABEN|NOTATION)-BAU|K4-TRAIN-FIX →|K1-FEHLER-72|K1-RUECKWEG-4|K1-BAU-B →|K1-LOHN-NACHZUG|K1-PAD-QUER-2|K1-PAD-QUER-3|K1-CSS-AUDIT-2 →|K4-SAMMEL-AUFLAGEN-2|K1-AUFLAGEN-4|K1-TRAIN-[0-9]+ →|PROD OK|HILFE DEPLOY|Mahnung|AUSFALL"))) | select(($k|test("gepostet vom Leitstand K4|^\\*\\*K4 →"))|not) | "#'"$pr"' \(.id) \(.created_at) \(.body[0:300]|gsub("\n";" "))"' 2>/dev/null | while read -r line; do id=$(echo "$line" | awk '{print $2}'); grep -qx "$id" $S || { echo "$id" >> $S; echo "$line"; }; done || true
  done
  last=$now; sleep 120
done