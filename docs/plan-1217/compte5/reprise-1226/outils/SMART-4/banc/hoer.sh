cd /home/user/wt/zs4; S=/tmp/claude-0/s/387654291483/scratchpad; rm -f $S/vn.jsonl; BANK_TMP=$S/bank timeout 560 node scripts/josan-handeln-1223/saetze-hoeren.mjs --saetze $S/vn.json --aus $S/vn.jsonl --karte /home/user/wt/bus/docs/plan-1217/controle/CLES-PROD-1223-H96.tsv --an josan:wily_plattform_1224 --dist $S/bank/dist50 >/dev/null 2>&1
python3 -c "
import json
for l in open('$S/vn.jsonl'):
    r=json.loads(l); t=(r.get('t') or r.get('fehler','')); t=t[t.find('☆ Wily')+13:]; print('•',r['satz'],'→',t.split('War das hilfreich')[0][:1200])"
