# RAPPORT — M2.p-verw-f (poste n°48 enrichi, axe F : fonction + CSS) — Verwaltung / Lagerist / Fuhrpark

Branche `m2/p-verw-f-1111`, partie de `2a8b95bc09` (arbre fondu du train 30). Local seulement (build + monde de banc PGlite, Chromium, réseau coupé hors 127.0.0.1 : 0 requête étrangère relevée).

## Fait
- Outils neufs (`scripts/profils-1111/verw-f-*.mjs`) : démon du monde local, session par rôle, mesure CSS, tour, résumé, scénario.
- Tour 1 — ouverture de chaque entrée de menu : 3 rôles × 3 tailles (390 / 820 / 1440) = 9 passes, 66 écrans × 3 tailles. Relevés : `docs/PROFILS-1111/mesures/verw-f-tour-*.json`.
  Résultat : aucun débordement horizontal, aucun élément hors écran, aucune erreur d'app (les seuls 4xx sont des limites du banc : papierkorb `daten->>vorlage`, fonction edge admin-accounts absente).
- Jeu en profondeur (reprise 11.11, fenêtre relancée) : FINI. Argent/paie par rôle et par onglet (verw-f-geld), formulaires vides de tous les écrans (verw-f-leer), scénarios Mietmaterial (390/820/1440) et Fuhrpark (verw-f-miete, verw-f-fz). Aucune faute neuve ; détail et raisons : docs/PROFILS-1111/verw-f.md.
- Mietmaterial vs DECISION M1 : point 1 tenu ; points 2 (Kaution offen/erstattet) et 3 (fin = plan/archive, « nicht mehr im Plan ») pas encore dans l'arbre du train 30 (constat, livraison chez M1.c-material).
- Observation serveur (non prouvée hors banc) : la projection de lecture de app:stammdaten ne retire pas `loehne` ; en prod le blob n'en porte plus (n°370). Dite au chef.

## Écrans joués (ouverture ✔ ; profondeur : voir docs/PROFILS-1111/verw-f.md quand il sera écrit)
| rôle | écrans du menu | 390 | 820 | 1440 |
|---|---|---|---|---|
| Lagerist (`material`) | lage, assistent, monat, plan, quartal, bilanz, postfach, datencenter, material, matverfolgung, showroom, todos, abweichungen, dokumentation, konto (15) | ✔ | ✔ | ✔ |
| Fuhrpark | 25 écrans (dont fzliste, fzzuord, fzprotokoll, fzpostfach, fzfuehrerschein, fzadac, fzwartung, fzereignis, fzfahrten, fzversicherung, fzkosten, fahrgemeinschaft) | ✔ | ✔ | ✔ |
| Verwaltung | 26 écrans (dont dokumente, schulungen, urlaubverw, bestaetigungen, kosten, psakleidung, medizinisch, unterkunft, stamm, antr, abwesenheiten) | ✔ | ✔ | ✔ |

## Fautes
| n° | quoi | propriétaire | message bus | état |
|---|---|---|---|---|
| PR-verw-f-01 | au téléphone, champs de recherche et de saisie sous 16 px (zoom iOS) — `src/styles.js:4388` ne couvre que `.inp` nu | A.u-styles | 20261111T040413Z-M2_p-verw-f-A_u-styles-btmr (copie chef : …040422Z…-dqwz) | ROUTÉE, attend VERDICT. = PR-tl-f-01 (fiche de RÉFÉRENCE chez A.u-styles) = PR-gf-f-01 de M2.p-gf-f (même règle, une seule correction, deux bancs ; dit à A.u-styles). **Train 30 : toujours ROUGE** (banc 8/1 ; au Chromium 152 champs sur 66 écrans) — correctif au train 31 |

## Bancs (codes nus)
- `npx vitest run src/__tests__/profils-1111/verw-f-01-champs-sous-16px-telephone.rouge.test.js` → code 1 (ROUGE VOULU : 8 rouges, 1 témoin vert).

## Notes
- Lien direct / rechargement → `/lage` : décision du 05.11 (`src/lib/startAnsicht.js`), pas une faute. Clic sur une tête de groupe du menu → premier écran qui porte un compte (AUDIT-2 G1, `zentraleZiel`) : voulu.
- Le premier commit de la branche porte une ligne « Co-Authored-By » avec un nom de modèle (ajout automatique) ; retirée dès le commit 2 (PROTOCOLE §7), pas de réécriture d'historique (pas de force-push).

## TRAIN 30 EN PROD @b8f4157fed — fondu, tout rejoué (11.11, reprise sous l'adresse M2.p-verw-f)
`git merge origin/coord/train-ecrans-5` (jamais rebase). Build refait. **Aucune faute neuve.**

**Le banc rouge, rejoué.** `npx vitest run src/__tests__/profils-1111/verw-f-01-champs-sous-16px-telephone.rouge.test.js`
→ code **1** : **8 rouges, 1 témoin vert**, inchangé (15, 14, 13,33 et 12 px mesurés). Le correctif est au train 31
(`a/u-styles-1111` @8f516434de) : rouge attendu aujourd'hui.

**JUGÉ AU CHROMIUM**, parce qu'un banc statique ne lit pas `:is()` / `:not(#…)` (note de A.u-styles) —
`verw-f-tour.mjs <rôle> 390` sur les 3 rôles, 66 écrans :
| rôle | écrans | champs < 16 px | écrans touchés | débordement | hors écran | erreurs d'app |
|---|---|---|---|---|---|---|
| Lagerist (`material`) | 15 | 11 | 7 | 0 | 0 | 0 |
| Fuhrpark | 25 | 31 | 17 | 0 | 0 | 0 |
| Verwaltung | 26 | 110 (dont 82 sur stamm) | 19 | 0 | 0 | 0 |
| **total** | **66** | **152** | **43** | **0** | **0** | **0** |
PR-verw-f-01 est donc confirmée au Chromium sur l'arbre du train 30. Les seuls 4xx restent les deux **limites du banc**,
inchangées et relues : `400 GET papierkorb … vorlage:daten->>vorlage` (`P0001 Bezeichner: daten->>vorlage`, le double ne connaît
pas cette projection) et `404 POST /functions/v1/admin-accounts` (pas de fonction Edge au banc). Relevés :
`docs/PROFILS-1111/mesures/verw-f-t30-tour-*.json`.

**Les deux scénarios rejoués, verts.**
- `verw-f-miete.mjs material 1440` : vide → « Speichern » inactif + « Die Bezeichnung des Mietmaterials fehlt » ; valide → écrit
  (`PATCH state:material` 200), la liste montre l'entrée, elle **survit au rechargement** ; « Rückgabe bestätigen » → 200,
  « Rückgabe bestätigt », compteur 0 offen · 1 zurückgegeben, Buchhaltung 1 Vorgang · 142,00 €. CSS du formulaire : 0 débordement.
- `verw-f-fz.mjs 390` : vide → « Kennzeichen ist Pflicht », rien d'écrit ; Verbrauch 0 → « Verbrauch muss größer 0 sein » ;
  valide → « ✓ Fahrzeug gespeichert » (201) ; doublon en minuscules → « Kennzeichen bereits vergeben », rien d'écrit ;
  survit au rechargement (7,5 l/100 km). La saisie illisible « abc » rendue par `ZahlFeld` reste **voulue** (AUD-D10-301, déjà tranché).

## Ce que le POINT D'ARRÊT laissait à faire — fait
**1. Formulaires vides des écrans communs** (`verw-f-leer.mjs verwaltung 1440 plan,quartal,bilanz,postfach,datencenter,abweichungen`) :
- `abweichungen` : « Abweichung erfassen » ouvre ; avec un formulaire vide le bouton « Erfassen » est **gris**, rien n'est écrit,
  rien n'est faussement confirmé — c'est le bon comportement.
- `plan` et `postfach` (pour ce rôle, l'entrée « plan » ouvre `/postfach`) : le seul ouvreur est
  « ＋ Papier-Leistungsnachweis erfassen », et il ouvre **une ligne de dépôt de fichier** (`input[type=file]` + un champ de texte),
  **sans bouton d'enregistrement** : il n'y a pas de geste « valider à vide » à mesurer ici. Vérifié à la main au Chromium
  (`verw-f-dom.mjs`) : le bouton fait bien quelque chose (8 champs apparaissent) — donc **pas une faute**, une limite de la sonde.
- `quartal`, `bilanz`, `datencenter` : aucun formulaire de saisie pour ce rôle. Relevé : `mesures/verw-f-t30-leer-commun.json`.

**2. Saisie du Lagerist** — outil neuf `scripts/profils-1111/verw-f-lager.mjs` (vide · invalide · valide, base relue avant/après) :
| écran | vide | invalide | valide |
|---|---|---|---|
| Lager & Bestand (`+ Artikel`) | refusé, « Name ist Pflicht », **0 écriture** | refusé, idem, **0 écriture** | écrit : `PATCH app_state?key=eq.state:material` → **200**, « 2 Treffer » |
| QR-Verfolgung & Verlauf | aucun formulaire (écran de scan) | — | — |
**Aucune faute.** Relevé : `mesures/verw-f-t30-lager.json`.
Deux défauts de **ma propre sonde**, corrigés en passant : elle prenait « ⚖️ Lager-Abgleich » (un rapprochement) pour le
formulaire au lieu de « + Artikel », et elle lisait les requêtes sous un mauvais nom de champ (`verw-f-lib` les range en
`{ m, p, st }`), ce qui faisait lire « rien écrit » là où un `PATCH … 200` était bien parti.

Trouvées 1 · routée 1 · corrigée 0 · restante 1 · fautes neuves au train 30 : **0**.

## POINT D'ARRÊT — **passage 1 fini, attend le train suivant**
Train 30 fondu, banc rouge et deux scénarios rejoués, jugement au Chromium fait, et les deux restes du passage 1 traités
(formulaires vides des écrans communs ; saisie du Lagerist). **0 faute neuve au train 30**, 1 faute routée qui attend son VERDICT
(PR-verw-f-01 = PR-tl-f-01 = PR-gf-f-01 : une seule correction, trois bancs).
Reste pour un passage 2 : `unterkunft` et `kraftstoff` hors menu de ces trois rôles ; les onglets internes de `datencenter` en
saisie. Au prochain « TRAIN n en prod » : `git merge` (jamais rebase), rejouer le banc `.rouge`, `verw-f-tour` aux 3 rôles,
`verw-f-miete`, `verw-f-fz`, `verw-f-lager`.
Rien de poussé n'est réécrit. Aucun geste staging ni prod. Monde de banc local seulement.

## Règle anti-doublon (chef, 04:12Z)
Une règle de styles.js, d'App.jsx ou de src/lib est GLOBALE. Avant tout RENDU vers un fichier partagé : `bus.mjs suivi --moi M2 --n 200 | grep <mot>` ; déjà signalée par une fenêtre M2 → pas de fiche, je note « = n° existant ». Déjà connues : champs < 16 px = PR-tl-f-01 ; texte en slate2 (dont « Datum wählen », contraste 2,64) = PR-tl-f-02.

## Rejeu au TRAIN 31 en prod (@05b3aff10f) — par le chef M2.chef-profils, 11:46Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 9 passed (9)

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:50Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 9 passed (9)

## Rejeu au TRAIN 32a en prod (@3ec56f5625) — par le chef M2.chef-profils, 14:27Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 9 passed (9)

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:37Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 9 passed (9)

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:07Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 9 passed (9)

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@50b269f5a7) — par le chef M2.chef-profils, 15:40Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 9 passed (9)

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@dcf2597a06) — par le chef M2.chef-profils, 16:21Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 9 passed (9)

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@ce9a01c266) — par le chef M2.chef-profils, 18:23Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 9 passed (9)

## Rejeu au TRAIN 32b EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:58Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 9 passed (9)

## Rejeu au TRAIN 32c EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:23Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 9 passed (9)

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@5e8e53fdf1) — par le chef M2.chef-profils, 19:59Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 9 passed (9)

## Rejeu au EXPRESS 32h EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@9a67ffc849) — par le chef M2.chef-profils, 21:06Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 9 passed (9)

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@9a67ffc849) — par le chef M2.chef-profils, 21:10Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 9 passed (9)

## Rejeu au EXPRESS 32i EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:34Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 9 passed (9)

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@cb69b5f7e8) — par le chef M2.chef-profils, 22:23Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 9 passed (9)

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@34e8932e3e) — par le chef M2.chef-profils, 22:48Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 9 passed (9)

## Rejeu au EXPRESS 32p EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:10Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 9 passed (9)

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 23:58Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 9 passed (9)

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:14Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 9 passed (9)
