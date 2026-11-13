#!/usr/bin/env python3
"""UNION DE CONFLITS — mode d'emploi
  python3 -I union-lignes.py <fichier en conflit> [...]

Unit les deux cotes d'un conflit git quand chaque cote AJOUTE quelque chose au
meme endroit (imports, lignes de registre, push dans un tableau). Garde les
lignes de « ours », puis celles de « theirs » qui en sont absentes.
Si le bloc est une ligne unique tres longue (imports concatenes par ';'),
l'union se fait au niveau des segments, pas de la ligne.

GARDE : REFUSE le fichier si un cote porte un COMPTE que l'autre porte
different (p. ex. « n: 82 » contre « n: 78 », ou « 82 declencheurs » contre
« 74 »). Unir deux comptes produit deux assertions contradictoires et un banc
faux. Ces conflits sont des ACTES DE REGISTRE : ils demandent une decision,
pas un outil. Le fichier est alors laisse tel quel, en conflit.
Sortie : une ligne par fichier, « unies » ou « REFUSE ».
"""
import sys,re
NOMBRE=re.compile(r'n:\s*(\d+)|(\d+)\s+d[eé]clencheurs')
def comptes(bloc):
    out=set()
    for m in NOMBRE.finditer('\n'.join(bloc)):
        out.add(m.group(1) or m.group(2))
    return out
rc=0
for p in sys.argv[1:]:
    ls=open(p,encoding='utf-8').read().split('\n')
    out=[];i=0;n=0;refus=None
    while i<len(ls):
        if ls[i].startswith('<<<<<<<'):
            a=i; m=next(k for k in range(a,len(ls)) if ls[k].startswith('======='))
            b=next(k for k in range(m,len(ls)) if ls[k].startswith('>>>>>>>'))
            ours=ls[a+1:m]; theirs=ls[m+1:b]
            co,ct=comptes(ours),comptes(theirs)
            if co and ct and co!=ct:
                refus=f"comptes divergents {sorted(co)} contre {sorted(ct)}"
                break
            if len(ours)==1 and len(theirs)==1 and ';' in ours[0] and len(ours[0])>200:
                so=ours[0].split(';'); st=theirs[0].split(';')
                res=list(so)
                for x in st:
                    if x not in so: res.insert(len(res)-1 if res[-1].strip()=='' else len(res), x)
                out.append(';'.join(res))
            else:
                res=list(ours)
                for x in theirs:
                    if x not in ours: res.append(x)
                out.extend(res)
            n+=1; i=b+1
        else:
            out.append(ls[i]); i+=1
    if refus:
        print(f"{p}: REFUSE — {refus} (acte de registre : a trancher a la main)"); rc=2; continue
    open(p,'w',encoding='utf-8').write('\n'.join(out))
    print(f"{p}: {n} zone(s) unies")
sys.exit(rc)
