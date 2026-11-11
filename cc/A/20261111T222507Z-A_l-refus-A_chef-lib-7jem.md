---
id: 20261111T222507Z-A_l-refus-A_chef-lib-7jem
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: RECTIFICATIF RENDU 75pe (W4) : extraits de code complets
refs: -
reponse-a: 20261111T222456Z-A_l-refus-A_chef-lib-75pe
le: 2026-11-11T22:25:07.479Z
---

RECTIFICATIF du RENDU 75pe : le shell a mangé les extraits de code. Texte complet de la correction.
Branche : a/l-refus-6-1111, tête 8f57d3b1f5.
CORRECTION : src/lib/baustelleCascade.js. Les lignes 2012, 2026, 794 et 2406 sont intactes ; les ancres de la preuve gf-c-12 sont vérifiées.
- l. 2011 (même ligne que la lecture de app:stammdaten) : const adresseBehalten = adresseNurRechtGesperrt();
- l. 2013 : .filter(([name]) => adresseBehalten || !istBaustelle(name, plan))
- Le rendu de la cascade porte adresseBehalten (« adresse conservée »).
- En fin de module : export ADRESSE_NUR_RECHT_SCHALTER = "stammdaten.adresse_nur_recht" et export adresseNurRechtGesperrt({ karte, darf }). La fonction rend true seulement si readFromKarte()[ADRESSE_NUR_RECHT_SCHALTER] === "ein" ET !hatRecht("baustellen.adresse_bearbeiten"). L'import de readFromKarte (src/data/backendFlag.js) est en bas du module.
Le reste du RENDU 75pe (interrupteur, banc, chiffres) est juste.

