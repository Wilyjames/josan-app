# AUTO-RES · passation (15.12.2026, ~02:25Z)

## a. Branche
- `z1/auto-res-1214` @ **61a98e7bcb**, plus le commit de ce fichier. Tout est poussé.
- Rien en local, rien posé, rien allumé par AUTO-RES.

## b. Journal des livraisons
Toutes les livraisons ont été prises par DOK, qui seul pose.

| Quand | Sha livré | Clé | Bancs | Pose |
|---|---|---|---|---|
| 14.12 | lots 1 à 5 Ressourcen (dernier : 2a03aea206) | `autopilot:res_1214` (+ `zwilling:autopilot_1214`, niveau « res ») | pglite PSA (parité sur 200 articles), carte GF 390/1440 | Posé par DOK (POSE 3) ; redéploiement de l'edge netz-vorschlaege à faire par DOK |
| 14.12 soir | **249115b692** (base 46145857ee) | `concept:kette_im_leitstand_1214` (T11) | node + Chromium, UTC et Berlin | Posé par DOK |
| 15.12 | **bec9bc2251** (base 7596edb5c0) | `hotfix:kette_kopf_1215` v1 | 7 node + 4 Chromium | Fusionné par DOK (32e078af07) puis **REMPLACÉ** |
| 15.12 | **db89fed9de** (base 32e078af07) | `hotfix:kette_kopf_1215` v2 | node 8, Chromium 5 ; rouges à la base (7/13) ; AUS identique sur 16 rendus | **Validé** par DOK : dok/kette-zp-1215 @0e676f35de, pose staging → prod → clé en cours |

Détail du lot Ressourcen :
- migration `20261214170100_res_psa_netz.sql` (SECURITY DEFINER, search_path '', inverse en rollback) ;
- lien S110 `src/lib/zwilling/drahtResPsa1214.js` ;
- `autopilotRessourcen/RessourcenKarte.jsx`.
Fiches : `docs/schalter/autopilot-res-1214.md`, `concept-kette-im-leitstand-1214.md`, `hotfix-kette-kopf-1215.md`.
Relevés : `docs/releves/kette-kopf-1215/`, `docs/releves/kette-kopf-1215-zp/`.

**La frise Kette, histoire et retours de la propriétaire**
1. Demande : « remets ma Kette der Stunde ». v1 = 7 cartes au style zsk (StundenKette).
2. Captures de comparaison zsk / zlv / zkp. Ses retours : « la version de kette d'avant était mille fois plus belle » (sur zsk) et « c'est quoi ça ? » (sur zlv). **zsk, zlv et les cartes sont REFUSÉS.**
3. « Où sont les flèches ? » : la v2 reprend la frise ZpKette du Leitstand premium D1 (`premium/Teile.jsx` et `premium/stil.js` **intouchés**).
   - Les pastilles sont celles de `premium/LeitstandPremium.jsx` l.74-90, à l'octet.
   - La perte du passage est écrite sur la flèche, avec le texte de D1.
   - Une pointe → au bout du trait, rouge (`--st-gefahr`) au seul goulot.
   - À 390 : les pastilles seules, la légende et le chiffre du maillon ouvert.
4. Validé par DOK.

**Pièges rencontrés**
- `LeitstandPremium.jsx` fait 236 lignes **épinglées** (kette-reste-1214 : L[192], L[230], L[234]) : compléter des lignes existantes, ne jamais en ajouter, jamais derrière un « // ».
- Le losange ZpKette (tourné de 45°) déborde de 22,6 px ; la pointe doit s'arrêter à 1.42rem du centre, et les bancs comparent des centres, pas des bords hauts.
- La scène de banc doit poser `--jf` (Inter) et `--fs-*` d'`index.html`, sinon serif et tailles absentes.
- Les captures délavées venaient d'animations en cours : attendre `document.getAnimations()`.
- `design.klassen-existieren`, r355 et rejeu-global dépassent leur délai sous charge ; ils passent seuls, rejoués dans les deux fuseaux.
- Une migration nouvelle va dans `src/__tests__/team-t2k/_welt.js` NETZ_ABHAENGIG, sinon les bancs aufbewahrung et dsgvo pglite deviennent rouges.
- Fusions de prod : ETAT-CIBLE.json, manifest-abweichungen.json et vertretung-pglite → vérifier que prod est un sur-ensemble ou garder les deux côtés.
- `rm` avec variables refusé par la garde : chemins littéraux.
- « Std.. » dans le héros : seulement si `hotfix:anzeige_1214` est AUS. Sur la carte prod, elle est « an » : rien à corriger (vérifié par un rendu réel avec la carte prod).

## c. Où je me suis arrêté
- Arrêté après la validation de la v2 par DOK et le dépôt du concept V2 (bus 2c0b5d2dd5, avec l'accord de la propriétaire).
- Pas de commande suivante côté AUTO-RES. La suite appartient à DOK : pose de dok/kette-zp-1215, puis la clé `hotfix:kette_kopf_1215`.

## d. Ce qui reste
- Pose de la frise v2 : DOK.
- Redéploiement de l'edge netz-vorschlaege (groupe « psa ») : DOK ; non vérifiable par LAUF_VERSION (épinglée).
- Corrections 1 à 15 du concept V2 : nouveau compte (prompt `travail/DOK/REPRISE-COORDINATION-1215.md`). Code vérifié par AUTO-RES pour 1 à 4 :
  - vorausblick.js l.24 ;
  - machbarkeit.js l.612-618 et l.580-590 ;
  - q6/wirkung.js l.40-45.
- Maquette du jumeau : à concevoir avec la propriétaire. Elle reflète l'existant à 100 %, sans moteur de faisabilité, sans engagement de service, sans « Même périmètre » séparé, sans simulation d'Auftrag.

## e. Tester vite
```
TZ=UTC npx vitest run src/modules/zwillingRegler/__tests__/kette-kopf-1215.test.jsx src/modules/zwillingRegler/__tests__/kette-kopf-1215-browser.test.js
TZ=Europe/Berlin npx vitest run (mêmes fichiers)
RELEVES=<dossier> … : captures 390/768/1100/1440/1920, clair et sombre, + vergleich/zp-d1-1440.png
Scène : src/modules/zwillingRegler/__tests__/browser/kette-kopf.html?v=premium|d1|alt|zsk|zkp&an=1&offen=3&dark=1
Ressourcen : npx vitest run src/modules/autopilotRessourcen
Build sans prod : env -u VITE_SUPABASE_URL -u VITE_SUPABASE_KEY VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 \
  VITE_SUPABASE_KEY_PRODUKTION=sb_publishable_banc_ohne_prod VITE_SUPABASE_URL_STAGING=http://127.0.0.1:9 \
  VITE_SUPABASE_KEY_STAGING=sb_publishable_banc_ohne_prod npm run build --silent
```
Données de banc inventées. Aucun nom réel, aucun secret.
