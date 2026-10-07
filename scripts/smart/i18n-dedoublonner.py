# Outil (07.10.2026, SMART v2) : après une fusion par union de src/i18n.auto.js,
# retire la SECONDE écriture d'une clé dans un bloc de langue et garde la
# première. Il imprime chaque clé retirée et vérifie ensuite qu'elle est
# toujours présente dans ce bloc : un dédoublonnage qui efface la clé au lieu
# du doublon est le défaut d'à côté (mémoire « deux dédoublonnages effacent la
# clé »). Lecture ligne à ligne, la forme que i18n.doublons lit aussi.
import re

p = "src/i18n.auto.js"
s = open(p, encoding="utf-8", newline="").read()
nl = "\r\n" if "\r\n" in s else "\n"
lines = s.replace("\r\n", "\n").split("\n")
RE_LANG = re.compile(r'^\s{2}"([a-z]{2})":\s*\{\s*$')
RE_KEY = re.compile(r'^\s{4}("(?:[^"\\]|\\.)*")\s*:\s*("(?:[^"\\]|\\.)*")\s*,?\s*$')
seen = None
lang = None
out = []
removed = []
for l in lines:
    m = RE_LANG.match(l)
    if m:
        lang = m.group(1)
        seen = set()
        out.append(l)
        continue
    k = RE_KEY.match(l)
    if k and lang:
        key = k.group(1)
        if key in seen:
            removed.append((lang, key))
            continue
        seen.add(key)
    out.append(l)
texte = nl.join(out)
# Vérification : chaque clé retirée est encore écrite une fois dans son bloc.
blocs = {}
cur = None
for l in texte.split(nl):
    m = RE_LANG.match(l)
    if m:
        cur = m.group(1)
        blocs[cur] = set()
        continue
    k = RE_KEY.match(l)
    if k and cur:
        blocs[cur].add(k.group(1))
for lang, key in removed:
    assert key in blocs[lang], f"clé perdue : {lang} {key}"
open(p, "w", encoding="utf-8", newline="").write(texte)
print(f"retirés : {len(removed)}")
for lang, key in removed:
    print("  ", lang, key[:100])
