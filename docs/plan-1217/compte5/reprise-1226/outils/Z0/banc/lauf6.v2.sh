# drei Arme : aus, alt (51f14caea47 an), neu (27d948a492a an). $1 = Name, $2 = Quelle-Liste (p|art|satz|soll|nr)
S=/tmp/claude-0/s/542888767230/scratchpad; export UHR=2026-12-24T22:30:00+01:00; X=$1
hol(){ cd $S/a && git checkout -q -f --detach $1 && cp $S/saetze.sicher.mjs scripts/z0-smart-v5/saetze.mjs; [ -f scripts/z0-smart-v5/uhr.mjs ] || cp $S/n/scripts/z0-smart-v5/uhr.mjs scripts/z0-smart-v5/; }
python3 - $X $2 <<'P'
import sys,os
S='/tmp/claude-0/s/542888767230/scratchpad/'; X,q=sys.argv[1:]
R=[l.rstrip('\n').split('|') for l in open(q)]; ps=sorted({r[0] for r in R},key=lambda k:-sum(r[0]==k for r in R)); T=[[],[],[],[]]
for k in ps: min(T,key=len).extend(r for r in R if r[0]==k)
for v in('neu',):
    os.makedirs(S+f'{X}-{v}',exist_ok=True)
    for i,t in enumerate(T,1): open(S+f'{X}-{v}/t{i}.txt','w').write(''.join('|'.join(r)+'\n' for r in t))
P
hol a581b80b23357f0c3bf587e33c0624ce4a339867; KARTE=$S/kn-an.tsv bash $S/examen-c.sh $S/$X-neu
echo LAUF6 $X FERTIG
