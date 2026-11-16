# A APPLIQUER APRES LA SERIE V1 (ne pas changer d'instrument entre deux passes).
# Ajoute au harnais une garde sur le CONTENU de la carte prod : md5 canonique (cles triees,
# compact) = 8d946037a86e, qui est le contenu du fichier de reference de CTRL (md5 de fichier
# 5aa5ab24732f). Reserve 8k88 de CTRL, obligatoire pour les visuels V1 et V2.
import sys
p = sys.argv[1]
s = open(p, encoding="utf8").read()
anchor = 'const PROD = JSON.parse(fs.readFileSync(new URL(CARTE, import.meta.url), "utf8")).read_from;'
assert anchor in s, "ancre PROD absente de " + p
neu = anchor + '''
// GARDE DE LA CARTE PROD (reserve 8k88 de CTRL) : on epingle le CONTENU, pas la mise en forme du
// fichier. md5 canonique attendu = celui du fichier de reference de CTRL (read-from-prod-20261116T0720Z.json,
// md5 de fichier 5aa5ab24732f). Un run sur une autre carte prod doit MOURIR ici.
{
  const md5c = crypto.createHash("md5").update(JSON.stringify(Object.fromEntries(Object.entries(PROD).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))))).digest("hex").slice(0, 12);
  const attendu = process.env.R38_PROD_MD5 || "8d946037a86e";
  console.error(`[carte-prod] cles=${Object.keys(PROD).length} md5contenu=${md5c}`);
  if (md5c !== attendu) throw new Error(`carte prod : md5 de contenu ${md5c} au lieu de ${attendu} — je ne mesure pas`);
}'''
s = s.replace(anchor, neu, 1)
if 'import crypto from "node:crypto";' not in s:
    s = s.replace('import fs from "node:fs";', 'import fs from "node:fs";\nimport crypto from "node:crypto";', 1)
open(p, "w", encoding="utf8").write(s)
print("garde carte prod posee dans", p.split("/")[-1])
