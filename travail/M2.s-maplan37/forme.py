# forme.py <arbre> <base-rev> <fichier>... : vérifie la règle s-lib37
# (lignes de la base gardent leur numéro : seulement remplacements 1 pour 1 ; neuf en fin)
import sys, subprocess, difflib
arbre, base = sys.argv[1], sys.argv[2]
ok_tout = True
for f in sys.argv[3:]:
    try:
        a = subprocess.run(["git","-C",arbre,"show",f"{base}:{f}"],capture_output=True,text=True,check=True).stdout.split("\n")
    except subprocess.CalledProcessError:
        print(f"NEUF   {f}"); continue
    b = open(f"{arbre}/{f}").read().split("\n")
    fautes = []
    for tag,i1,i2,j1,j2 in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes():
        if tag == "equal": continue
        if tag == "replace" and i2-i1 == j2-j1: continue
        if tag == "insert" and i1 >= len(a)-1: continue  # ajout en fin
        fautes.append(f"{tag} base l.{i1+1}-{i2} → l.{j1+1}-{j2}")
    if fautes: ok_tout = False; print(f"NON    {f} ({len(a)}→{len(b)}) : " + " ; ".join(fautes[:8]))
    else: print(f"OUI    {f} ({len(a)}→{len(b)})")
sys.exit(0 if ok_tout else 1)
