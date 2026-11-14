import re,os,sys
SP=os.path.dirname(__file__); B=os.path.expanduser('~/bus/travail/M4/audit/ORDRES-INBOX-M3.md')
cur=open(B).read().split('\n')
old=set(open(SP+'/b1.old').read().split('\n'))|set(open(SP+'/b2.old').read().split('\n'))
manual=[l for l in cur if l.startswith('| inbox/') and l not in old]
def rd(n): return [l for l in open(SP+'/'+n).read().split('\n') if l.startswith('| ')]
b1=rd('b1n.txt'); b2=rd('b2n.txt'); b4=rd('b4n.txt'); b3b=rd('b3b.txt'); proc=rd('proc.txt')
# patch b2 proofs
o=[]
for l in b2:
    s=l.split('|')[4]
    if 'PAS EN PROD' in l and 'W1' in s and ('T36' in s or 'W1-38' in s): l=l[:-2]+' ; SpeicherView est toujours dans src/legacy/App.jsx:14839 (pas sorti en module) |'
    if 'PAS EN PROD' in l and 'MsgsView' in s: l=l[:-2]+' ; MsgsView est toujours dans src/legacy/App.jsx:13650 |'
    if '438012487e' in s: l=l[:-2]+' ; la tête ne porte que rapport et mesures (RAPPORT-m3-perf-team-rendu-1112.md), aucun code |'
    if '369125c248' in s: l=l[:-2]+' ; la tête ne porte que RAPPORT-m3-vitesse-w1-1112.md |'
    o.append(l.replace('.md:7 |','.md:8 |'))
b2=o
rows=b1+manual+b3b+b2+b4
seen=set(); R=[]
for r in rows:
    if r in seen: continue
    seen.add(r); R.append(r)
e=sum(' | EN PROD | ' in r for r in R); n=sum(' | PAS EN PROD | ' in r for r in R)
hdr=f"""# ORDRES-INBOX-M3 — audit par les ordres (M2.a2-droits, 14.11)
- Consigne : travail/M4/audit/CONSIGNE-ORDRES.md. PROD = origin/coord/train-ecrans-5 @86cba9abef ; train 39 = origin/a/train39b-1113 @536a7f2678. Lecture seule.
- Source : inbox/M3 du bus, 649 messages. Lus d'abord : 1 JETON, 37 URGENT, 66 DEMANDE, 71 VERDICT, 114 RENDU, 7 BLOQUE (296). Les INFO (351) n'ont pas été dépouillés ligne à ligne.
- Fin estimée : 08:30Z. Fini à {sys.argv[1]}. Travail fait seul, sans sous-agent.
- Totaux : **{len(R)} lignes · {e} EN PROD · {n} PAS EN PROD**, plus {len(proc)} consignes de travail sans effet dans l'app (section 2).
- Méthode de preuve :
  - un commit cité est EN PROD s'il est ancêtre de la prod (merge-base --is-ancestor) ;
  - sinon on compare, fichier par fichier, les fichiers src/supabase du lot (merge-base → tête) à la prod : « k/n identiques ». Le lot est EN PROD seulement si n/n ;
  - une migration est EN PROD si un fichier du même numéro est dans supabase/migrations de la prod.
- Limite : une tête refusée ou remplacée garde sa propre ligne. Quand une tête suivante existe, c'est sa ligne qui fait foi. Exemple : la pile ln-ordre « -2 » est PAS EN PROD, la pile « -3 » (8fe380edb0, f8523f416b, cf2d71e0dd) est EN PROD, et src/modules/ln/lnOrdre.js est en prod.

## 1. Ordres, décisions, lots rendus, défauts

| source | date | qui | ce qui était demandé | EN PROD / PAS EN PROD | preuve |
|---|---|---|---|---|---|
"""
sec2="""
## 2. Consignes de travail (fonctionnement des fenêtres, sans effet dans l'app : ni EN PROD ni PAS EN PROD)

| source | date | qui | consigne |
|---|---|---|---|
"""
open(B,'w').write(hdr+'\n'.join(R)+'\n'+sec2+'\n'.join(proc)+'\n')
print(len(R),e,n,len(proc),len(manual))
