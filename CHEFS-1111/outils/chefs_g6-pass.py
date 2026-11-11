import sys,time,os,json
# usage: g6-pass.py <passage> ; lit g6-tete.txt (ligne 2), g6-compte.txt (ligne 3), g6-rouges.txt (ligne 4) si présents ; g6-log.txt = ligne à ajouter (puis vidé) ; g6-rep.json = [[ancien,nouveau],...] (puis vidé)
d=os.path.dirname(os.path.abspath(__file__)); p=os.path.join(d,'groupe-6.md'); s=open(p).read().rstrip('\n').split('\n')
t=time.strftime('%H:%MZ',time.gmtime())
s[0]=f'# Groupe 6 — Parcours 036 à 070 — passage {sys.argv[1]} — {t} (tenu par le chef des groupes 5 et 6)'
for i,f in ((1,'g6-tete.txt'),(2,'g6-compte.txt'),(3,'g6-rouges.txt'),(5,'g6-wilfrid.txt')):
    f=os.path.join(d,f)
    if os.path.exists(f): s[i]=open(f).read().strip().replace('\n',' ')
s='\n'.join(s)
r=os.path.join(d,'g6-rep.json')
if os.path.exists(r) and open(r).read().strip():
    for a,b in json.load(open(r)):
        if a not in s: print('MANQUE:',a[:60])
        s=s.replace(a,b,1)
    open(r,'w').write('')
for f,anc in (('g6-rows.txt','\n\n## Pour le coordinateur'),('g6-prows.txt','\n\n\n## Fautes')):
    f=os.path.join(d,f)
    if os.path.exists(f) and open(f).read().strip():
        if anc not in s: anc=anc.replace('\n\n\n','\n\n'); 
        if anc not in s: print('ANCRE MANQUE',f)
        else: s=s.replace(anc,'\n'+open(f).read().strip()+anc,1); open(f,'w').write('')
l=os.path.join(d,'g6-log.txt')
if os.path.exists(l) and open(l).read().strip():
    s+='\n- '+t+' : '+open(l).read().strip().replace('\n',' '); open(l,'w').write('')
open(p,'w').write(s+'\n'); print(t)
