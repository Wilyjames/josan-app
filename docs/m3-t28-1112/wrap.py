#!/usr/bin/env python3
"""wrap.py FILE IMPORT_EXTRA QUELLE LINE[,LINE...]
Enveloppe le <div className="empty"...> qui commence à LINE dans <LeerOderFehlerSchalter quelle={QUELLE}>.
Ajoute l'import en fin de la DERNIÈRE ligne d'import (aucune ligne ajoutée). IMPORT_EXTRA : imports
supplémentaires (texte) collés au même endroit, ou '-'."""
import sys, re, os
f, extra, quelle, lines = sys.argv[1], sys.argv[2], sys.argv[3], [int(x) for x in sys.argv[4].split(",")]
src = open(f).read().split("\n")
rel = os.path.relpath("src/modules/gemeinsam/FehlerZustand.jsx", os.path.dirname(f))
if not rel.startswith("."): rel = "./" + rel
for ln in sorted(lines, reverse=True):
    i = ln - 1
    row = src[i]
    m = re.search(r'<div className=\{?"empty', row)
    assert m, (f, ln, row)
    # find matching close: count <div / </div> from m.start()
    depth = 0; j = i; pos = m.start(); end = None
    while j < len(src):
        s = src[j]; k = pos if j == i else 0
        for t in re.finditer(r'<div\b[^>]*?(/?)>|</div>', s[k:]):
            tok = t.group(0)
            if tok.startswith("</"): depth -= 1
            elif tok.endswith("/>"): pass
            else: depth += 1
            if depth == 0: end = (j, k + t.end()); break
        if end: break
        j += 1
    assert end, (f, ln)
    ej, ec = end
    src[ej] = src[ej][:ec] + "</LeerOderFehlerSchalter>" + src[ej][ec:]
    row = src[i]
    src[i] = row[:m.start()] + "<LeerOderFehlerSchalter quelle={" + quelle + "}>" + row[m.start():]
txt = "\n".join(src)
if "LeerOderFehlerSchalter }" not in txt.split("export")[0] and 'import { LeerOderFehlerSchalter }' not in txt:
    lines2 = txt.split("\n")
    last = max(n for n, l in enumerate(lines2[:400]) if re.match(r'^import .*from "[^"]+";\s*$', l) and "//" not in l and "/*" not in l)
    add = ' import { LeerOderFehlerSchalter } from "' + rel + '";'
    if extra != "-": add += " " + extra
    add += "   // T28 (12.11) : la panne n'est pas « rien »"
    lines2[last] = lines2[last] + add
    txt = "\n".join(lines2)
open(f, "w").write(txt)
print("ok", f, lines)
