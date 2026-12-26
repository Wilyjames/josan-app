import json,re,sys,subprocess,collections
d_,l1,l2,sha,nr,quelle=sys.argv[1:7]
S='/tmp/claude-0/s/542888767230/scratchpad/'
B=S+'bus/docs/plan-1217/compte4/reprise-1224/'
A={x['id']:x for x in json.load(open(S+d_+'/alles.json'))}
N={}
for f in('noten1.txt','noten2.txt'):
    for l in open(S+d_+'/'+f):
        p=l.rstrip('\n').split('|')
        if len(p)>=5: N[p[0].strip()]=(p[1].strip(),p[2].strip(),'|'.join(p[4:]).strip())
assert set(N)==set(A),(set(N)^set(A))
def c(ids):
    k=collections.Counter(N[i][0] for i in ids);return k
alle=list(A); a=c(alle); ta=c([i for i in alle if i[0]==l1]); di=c([i for i in alle if i[0]==l2])
print(a,ta,di)
o=[f"# 80 questions de direction de tous les jours, jamais vues (c4/z0-allgemein-1225 @ {sha[:11]})","",
f"Z0, {subprocess.check_output(['date','+%d.%m.%Y, %H:%M']).decode().strip()}. Deux correcteurs qui ne connaissent pas le code, chaque valeur comparée à la base inventée. Sans lecteur de MA-1, sans IA.","",
"| | répond juste | question utile | répond à côté | écran | rien |","|---|---|---|---|---|---|"]
def z(t,k,n,fett=''):
    r=k['richtig'];return f"| {t} | {fett}{r}{' (%d %%)'%round(r*100/n) if fett else f' sur {n}'}{fett} | {k['frage']+k['rueckfrage']} | {k['daneben']} | {k['schirm']+k['bildschirm']} | {k['nichts']} |"
print(set(x[0] for x in N.values()))
o+=[z('**80 jamais vues**',a,80,'**'),z('dont tapées',ta,40),z('dont comme le micro',di,40),"","| sujet | justes |","|---|---|"]
th=collections.OrderedDict()
for i in alle: th.setdefault(A[i]['thema'],[]).append(i)
for t,i in th.items(): o.append(f"| {t} | {c(i)['richtig']} sur {len(i)} |")
o+=["",open(S+d_+'/texte.md').read().strip(),"","## Les ratés (maintenant vus)","","| n° | métier | sujet | question | étage | ce qui ne va pas, et la vraie valeur |","|---|---|---|---|---|---|"]
g=lambda s:s.replace('|','/')
for i in sorted(alle,key=lambda i:(i[0],int(i[1:]))):
    if N[i][0]!='richtig': o.append(f"| {i} | {A[i]['p']} | {A[i]['thema']} | {g(A[i]['q'])} | {N[i][1]} | {g(N[i][2])} |")
fn=f'wily-fehler/FRAGEN-LEITUNG-{nr}-{sha[:11]}.md'
open(B+fn,'w').write('\n'.join(o)+'\n')
gf=B+'wily-examen/GESEHEN-1225.jsonl'
if quelle not in open(gf).read():
    with open(gf,'a') as f:
        for i in alle: f.write(json.dumps({"quelle":quelle,"nr":i,"profil":A[i]['p'],"art":"frage","satz":A[i]['q'],"gemeint":A[i]['soll'],"note":N[i][0]},ensure_ascii=False)+'\n')
print(fn); print('\n'.join(o[6:22]))
