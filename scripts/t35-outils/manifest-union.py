#!/usr/bin/env python3
"""UNION DU MANIFESTE — mode d'emploi
  Depuis la racine du depot, pendant une fusion ou
  supabase/baseline/manifest-abweichungen.json est en conflit :
      python3 -I scripts/t35-outils/manifest-union.py
      git add supabase/baseline/manifest-abweichungen.json

A QUOI CA SERT. Le manifeste des ecarts est ACCUMULATIF : chaque wagon y ajoute
les cles de ses migrations. Deux wagons qui ajoutent des cles differentes au meme
endroit produisent un conflit qui n'est PAS un desaccord : les deux cotes ont
raison. Retirer les marqueurs a la main laisse en general un JSON INVALIDE, parce
que le marqueur « ======= » tombe au milieu d'un tableau qu'il faut refermer.

CE QUE FAIT L'OUTIL. Il lit les TROIS etapes de l'index (git show :1: :2: :3:),
donc la base, « ours » et « theirs », et fusionne les dictionnaires cle par cle,
en descendant recursivement. Les listes sont concatenees puis dedupliquees et
triees. Une cle presente des deux cotes avec des valeurs differentes est fusionnee
a son tour ; une valeur scalaire divergente garde celle de « ours », sauf si
« theirs » seul a change par rapport a la base.

CE QU'IL NE FAIT PAS. Il ne tranche aucun texte libre. Les champs de prose comme
« _zweck », que les deux cotes redigent differemment, gardent la version de
« ours » : si le mot du wagon doit etre conserve, c'est a la main. Verifiez
toujours la ligne de controle qu'il imprime (feuilles perdues de chaque cote).

CONTROLE. Il imprime le nombre de feuilles de chaque cote et du resultat, et liste
les feuilles perdues. « perdues de ours: 0 | perdues de theirs: 0 » est le cas sain.
"""
import json,subprocess,sys,collections
f='supabase/baseline/manifest-abweichungen.json'
def stage(n):
    r=subprocess.run(['git','show',f':{n}:{f}'],capture_output=True,text=True)
    if r.returncode: return None
    return json.loads(r.stdout)
base,ours,theirs=stage(1),stage(2),stage(3)
if ours is None or theirs is None:
    print("ETAPES ABSENTES"); sys.exit(1)
def union(b,o,t):
    if isinstance(o,dict) and isinstance(t,dict):
        out=collections.OrderedDict(o)
        for k,v in t.items():
            if k not in out: out[k]=v
            elif out[k]!=v:
                bb=(b or {}).get(k)
                out[k]=union(bb,out[k],v)
        return out
    if isinstance(o,list) and isinstance(t,list):
        seen=[];
        for x in o+t:
            if x not in seen: seen.append(x)
        try: return sorted(seen)
        except Exception: return seen
    return o if o==t else (o if t==b else t)
m=union(base,ours,theirs)
open(f,'w').write(json.dumps(m,indent=2,ensure_ascii=False)+'\n')
ko=set(ours)&set(theirs) if isinstance(ours,dict) else set()
print(f"union OK : {len(ours)} (ours) + {len(theirs)} (theirs) -> {len(m)} cles, {len(ko)} communes")

# --- controle : aucune feuille perdue ---
def _feuilles(d, pref=""):
    out = set()
    if isinstance(d, dict):
        for k, v in d.items(): out |= _feuilles(v, pref + "/" + k)
    elif isinstance(d, list):
        for x in d: out.add(pref + "/" + str(x))
    else: out.add(pref + "=" + str(d))
    return out
_lo, _lt, _lc = _feuilles(ours), _feuilles(theirs), _feuilles(m)
print(f"feuilles ours={len(_lo)} theirs={len(_lt)} resultat={len(_lc)}")
print(f"perdues de ours: {len(_lo - _lc)} | perdues de theirs: {len(_lt - _lc)}")
for _x in sorted((_lo | _lt) - _lc): print("  PERDU:", _x[:160])
