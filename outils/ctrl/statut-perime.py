#!/usr/bin/env python3
# CTRL : lignes de FILE.md dont la tête (@sha) est ancêtre de la prod mais dont le statut n'est pas final.
# usage : python3 statut-perime.py <FILE.md> <sha_prod> [<depot_git>]
import re, sys, subprocess
f, prod = sys.argv[1], sys.argv[2]; repo = sys.argv[3] if len(sys.argv) > 3 else "."
bad = []
for l in open(f):
    m = re.match(r'^\| (\d+[a-z]?) \|', l)
    if not m or '[info] branche du' in l: continue
    shas = re.findall(r'@([0-9a-f]{10,40})', l)
    if not shas: continue
    if subprocess.run(['git', '-C', repo, 'merge-base', '--is-ancestor', shas[0], prod], capture_output=True).returncode != 0: continue
    if re.search(r'EN PROD|CLOS|CLOSE|FERMÉ|EXCEPT|REMPLAC|ABSORB|NE JAMAIS|INERTE', l, re.I): continue
    bad.append(m.group(1))
print(len(bad)); print(" ".join("n°" + b for b in bad))
