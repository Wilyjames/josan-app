# Outil (07.10.2026, SMART v2) : résout par UNION un conflit d'AJOUTS
# concurrents dans un fichier où deux fenêtres ont inséré au même endroit
# (tête de bloc i18n, fin du registre du Wortlaut). Il garde les DEUX côtés ;
# il ne choisit jamais. Ordre : --mine-first met le côté rebasé (le nôtre)
# avant HEAD ; sinon HEAD d'abord.
# Usage : python scripts/smart/konflikt-union.py <fichier> [--mine-first]
import re, sys

p = sys.argv[1]
mine_first = "--mine-first" in sys.argv
s = open(p, encoding="utf-8", newline="").read()
nl = "\r\n" if "\r\n" in s else "\n"
pat = re.compile(r"<<<<<<< [^\n]*\n(.*?)\n=======\n(.*?)\n>>>>>>> [^\n]*\n", re.S)
n = 0
def union(m):
    global n
    n += 1
    head, mine = m.group(1), m.group(2)
    return (mine + "\n" + head + "\n") if mine_first else (head + "\n" + mine + "\n")
s2 = pat.sub(union, s.replace("\r\n", "\n"))
assert "<<<<<<<" not in s2 and ">>>>>>>" not in s2, "marqueurs restants"
open(p, "w", encoding="utf-8", newline="").write(s2.replace("\n", nl) if nl == "\r\n" else s2)
print(f"{p} : {n} conflit(s) réunis")
