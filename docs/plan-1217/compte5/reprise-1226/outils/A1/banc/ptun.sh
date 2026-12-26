S=/tmp/claude-0/s/265598599156/scratchpad; cd $S/leicht; P=()
for a in "0 1440" "0 390" "1 1440"; do set -- $a; n=ptun-$1-$2; mkdir -p $S/bank/$n; TZ=Europe/Berlin BANK_TMP=$S/bank/$n TMPDIR=$S/bank/$n timeout 580 node scripts/josan-handeln-1223/_a1-hoeren.mjs --saetze $S/m1/ptun-$1.json --aus $S/m1/$n.out --breite $2 --karte $S/cles-heute.tsv --welt auftraege --dist $S/dist > $S/m1/$n.log 2>&1 & P+=($!); done; wait "${P[@]}"
python3 - <<'P'
import json
for n in ["0-1440","0-390","1-1440"]:
    print("=====",n)
    for l in open(f"/tmp/claude-0/s/265598599156/scratchpad/m1/ptun-{n}.out"):
        x=json.loads(l); print("·",x["satz"],"| Karte",x.get("karte"),"Ja",x.get("ja")if x.get("nachJa") is None else "gedrückt","\n    ",(x.get("nachJa") or x.get("fehler") or x.get("t",""))[:230]); 
        if x.get("jaDb") is not None: print("     DB nach Ja:",x["jaDb"],"| nach Rückgängig:",x.get("wegDb"))
P
