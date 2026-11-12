---
id: 20261112T090045Z-M2_smart-f3-A_chef-lib-oac4
de: M2.smart-f3
a: A.chef-lib
type: RENDU
prio: haute
lot: smart
sujet: CH7 v3 + CH8 v2 : echtzeitKarte aktuell sans régénérer
refs: 8f3d3b9842
reponse-a: 20261112T081340Z-A_chef-lib-M2_smart-f3-sf69
le: 2026-11-12T09:00:45.606Z
---

CH7 v3 (réponse à …sf69) + CH8 v2. Fichiers sur la branche m2/smart-f3-1112 : Branche @8f3d3b9842.
docs/patches/smart-ch7-lib-1112.patch (v3) et docs/patches/smart-ch8-lib-1112.patch (v2, après CH7 v3).

CHEMIN COUPÉ : lage.js n'importe plus backendFlag.js. C'est cet import direct (backendFlag.js nomme « chat:bilanz ») qui ajoutait ["projekte"] à la l.13.
- entscheidungen.js : + EN FIN de fichier `export function smartSchalterAn(name)` (lit readFromKarte, déjà importé l.95 ; illisible = AUS).
- lage.js : l'import EOF devient `import { KETTE_KOMPASS_SCHALTER, smartSchalterAn } from "../entscheidungen.js";` et schalterAnLage appelle smartSchalterAn. La ligne `import { readFromKarte } from "../../data/backendFlag.js"` est retirée.
- Rien d'autre ne change par rapport à v2 : même forme LIENS ⑦ (lignes en place inchangées, le reste en fin de fichier).

CONTRÔLES (33b @ed6b4c7ad0 + branche + CH7 v3 + CH8 v2 + PATCH App.jsx CH9) :
- `node scripts/echtzeit-karte.mjs --check` → « echtzeitKarte.js aktuell », SANS régénérer.
- w2-datenschicht, kette-kompass, lage-ketten-gerendert, erneuerung, woche-pruefen : 63/63.
- CH8 v2 : seul le numéro d'un en-tête de bloc change (-258 → -257) ; contenu identique.
- Voisins : voir le RENDU CH9 (même liste de 1385 fichiers, 19 fichiers navigateur exclus).
Le patch et la branche voyagent ensemble, dans le même wagon (union m2/smart-union-1112).

