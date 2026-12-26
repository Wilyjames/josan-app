# spiel.sh name [breite] : joue m1/name.json en 2 moitiés, imprime réponse
S=/tmp/claude-0/s/265598599156/scratchpad; cd $S/leicht; B=${2:-1440}
python3 - $1 <<'P'
import json,sys
S='/tmp/claude-0/s/265598599156/scratchpad/m1/'; l=json.load(open(S+sys.argv[1]+'.json')); k=(len(l)+1)//2
for i in (0,1): json.dump(l[i*k:(i+1)*k],open(f'{S}{sys.argv[1]}.h{i}.json','w'),ensure_ascii=False)
P
P=(); for h in h0 h1; do n=$1-$h-$B; mkdir -p $S/bank/$n; TZ=Europe/Berlin BANK_TMP=$S/bank/$n TMPDIR=$S/bank/$n timeout 500 node scripts/josan-handeln-1223/_a1-hoeren.mjs --saetze $S/m1/$1.$h.json --aus $S/m1/$n.out --breite $B --karte $S/cles-heute.tsv --welt auftraege --gruppe Sommerfest --dist $S/dist > $S/m1/$n.log 2>&1 & P+=($!); done; wait "${P[@]}"
python3 - $1 $B <<'P'
import json,sys
S='/tmp/claude-0/s/265598599156/scratchpad/m1/'
for h in ('h0','h1'):
  for l in open(f'{S}{sys.argv[1]}-{h}-{sys.argv[2]}.out'):
    x=json.loads(l); t=(x.get('t') or x.get('fehler') or '').split(' W Wily ',1)[-1]
    print(f"{x['id']} {x['drole']} « {x['satz']} » K{int(bool(x.get('karte')))}\n   {t[:430]}")
P
