# E78 / regle jy8p de M4 : la sonde ne doit plus recopier le texte d'ecran dans la mesure.
# Les ecrans Personal et MA portent des prenoms (banniere anniversaire, listes de noms) et ce
# champ en recopiait jusqu'a 1500 caracteres. On remplace la lecture par une longueur + une
# empreinte, qui detectent tout changement de texte sans en reconstituer un mot. Le texte entier
# n'est lu que si l'ecran le demande (texteLesen: true) : aucun ecran a noms ne le demandera.
import sys
p = sys.argv[1]
s = open(p, encoding="utf8").read()
old = '  r.texte = r.wurzel ? await page.evaluate((w) => ((document.querySelector(w) || {}).innerText || "").replace(/\\s+/g, " ").trim().slice(0, 1500), s.wurzel) : null;'
assert old in s, "ancre texte absente de " + p
neu = '''  // E78 (regle jy8p) : plus de recopie du texte d'ecran. Longueur + empreinte = on voit qu'un
  // texte a change, sans qu'aucun nom entre dans la mesure. Lecture entiere seulement sur
  // demande explicite de l'ecran (texteLesen), jamais sur un ecran qui porte des noms.
  r.texte = null; r.texteLang = null; r.texteMd5 = null;
  if (r.wurzel) {
    const brut = await page.evaluate((w) => ((document.querySelector(w) || {}).innerText || "").replace(/\\s+/g, " ").trim(), s.wurzel);
    r.texteLang = brut.length;
    r.texteMd5 = crypto.createHash("md5").update(brut).digest("hex").slice(0, 12);
    if (s.texteLesen === true) r.texte = brut.slice(0, 1500);
  }'''
s = s.replace(old, neu, 1)
if 'import crypto from "node:crypto";' not in s:
    s = s.replace('import fs from "node:fs";', 'import fs from "node:fs";\nimport crypto from "node:crypto";', 1)
open(p, "w", encoding="utf8").write(s)
print("sonde texte corrigee dans", p.split("/")[-1])
