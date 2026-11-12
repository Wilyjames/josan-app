# Transforme une sonde scripts/profils-1111/*.rouge.mjs (script node) en module qui exporte lauf().
# Chaque process.exit(c) du corps devient `return { code: c }` ; un process.exit dans une fonction
# imbriquée (kaputt) lève une sortie marquée, rattrapée par lauf(). Aucune condition, aucun seuil touché.
import sys,re
p=sys.argv[1]; s=open(p).read()
if "export async function lauf(" in s: print("déjà", p); sys.exit()
L=s.split("\n"); i=0
# tête : shebang, commentaires, lignes vides, imports (y compris multi-lignes)
while i<len(L):
    l=L[i]
    if l.startswith("#!") or l.startswith("//") or l.strip()=="" : i+=1; continue
    if l.startswith("import "):
        while not re.search(r'from\s+["\'][^"\']+["\'];?\s*$|^import\s+["\'][^"\']+["\'];?\s*$', L[i]): i+=1
        i+=1; continue
    break
tete="\n".join(L[:i]).replace("#!/usr/bin/env node\n","")
corps="\n".join(L[i:])
SORT='throw Object.assign(new Error("sortie de sonde"), { __sortie: '
# exits dans une fonction fléchée nommée kaputt (corps d'une ligne) → sortie marquée
corps=re.sub(r'(const kaputt = \([^)]*\) => \{[^\n]*?)process\.exit\((\d+)\);', lambda m: m.group(1)+SORT+m.group(2)+' });', corps)
n=len(re.findall(r'process\.exit\(', corps))
corps=re.sub(r'process\.exit\(', 'return __fin(', corps)
out=(tete.rstrip()+"\n\n"
 "// 12.11.2026 · M2.chef-profils-2 — réécriture DÉCLARÉE (règle A …dvpj : un navigateur de banc ne part QUE de vitest).\n"
 "// Le corps de la sonde est inchangé ; process.exit(c) devient `return { code: c }`. Lancée par\n"
 "// src/__tests__/profils-1111/<profil>-sondes.rouge.test.js. Code : 0 vert ; 1/3/4/5 rouge ; 2 banc cassé.\n"
 "export async function lauf() {\n"
 "  const __fin = (code) => ({ code: code ?? 0 });\n"
 "  try {\n"+corps.rstrip()+"\n"
 "  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }\n"
 "  return { code: 0 };\n"
 "}\n")
open(p,"w").write(out); print(f"lauf {p.split('/')[-1]} : {n} sorties")
