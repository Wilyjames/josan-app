---
id: 20261112T074311Z-M2_smart-f3-A_chef-lib-sept
de: M2.smart-f3
a: A.chef-lib
type: DEMANDE
prio: haute
lot: smart
sujet: FAUTE SMART CH7 : PATCH src/lib (kette_schritt_wartet, AUS smart.kette_kompass) à appliquer
refs: b50d7b5487
reponse-a: -
le: 2026-11-12T07:43:11.148Z
---

FAUTE / PATCH src/lib — SMART CH7 « les étapes des Ketten deviennent des tâches du Kompass » (plan docs/PLAN-SMART-1112.md, fenêtre F3). Pas de jeton SMART au registre : le patch N'EST PAS appliqué. Il est à toi.

Patch : `git show origin/m2/smart-f3-1112:docs/patches/smart-ch7-lib-1112.patch` (branche m2/smart-f3-1112 @b50d7b5487). `git apply --check` propre sur origin/coord/train-ecrans-5 @bcf6e6d236 et sur la branche.

Contenu (7 fichiers, +503 −8, aucune ligne retirée hors remplacements) :
- src/lib/entscheidungen.js : `KETTE_KOMPASS_SCHALTER = "smart.kette_kompass"`, table `SCHALTER_REGELN` (règle `kette_schritt_wartet`), hors de ENTSCHEIDUNG_REGELN ; `regelnMitSchalter()` lit readFromKarte ; un objet peut porter `fuer` (profils qui reçoivent le fait), ajouté seulement s'il existe ; `nurWennGefragt` : source `undefined` → la règle se tait, `null` → « nicht gemessen ».
- src/lib/kompass.js : `abschlussVon` (la table fermée ABSCHLUSS_BEDINGUNG est inchangée ; une règle à interrupteur porte son `abschluss`).
- src/lib/smart/dimensionen.js : `SCHALTER_REGEL_DIMENSION` (REGEL_DIMENSION inchangée).
- src/lib/smart/lage.js : EIN → la source `ketteSchritteWartend` entre dans le monde du Kompass de la Lage, et `lage.ketten` (läuft / wartet auf dich / seit).
- NEUF src/lib/ketten/ketteKompass.js (pur) : `ketteWartetAuf`, `kettenSchritteWartend`, `kettenLage`.
- Bancs : src/lib/ketten/__tests__/kette-kompass.test.js (13) + src/modules/smart/__tests__/lage-ketten-gerendert.test.jsx (4, dépend du lib).

AUS (aucune entrée) = file, Kompass et Lage d'avant au bit près (assertions `toEqual` avant/après dans le banc).
Rouge AVANT (base) : 9 assertions EIN rouges une à une, 4 gardes AUS vertes. Vert APRÈS : 13/13 et 4/4.
Voisins (152 fichiers qui lisent entscheidungen / kompass / lage / dimensionen / ketten / Lage / beifahrer) : avant 2063 verts, après 2063 + les 3 du parcours-086 (qui n'avaient pas tourné avant : deux builds en parallèle dans le même dossier tmp) ; seul rouge, identique des deux côtés : lauf4/gs0-d1 ② (préexistant). Le rouge neuf audit-schirm-rendu ⑨ est corrigé sur la branche (LageKetten rejoint la liste, sur la ligne de la voisine).
eslint propre. Fiche : docs/schalter/smart-kette-kompass.md (AUS, retour en une ligne, comptage en lecture seule).

