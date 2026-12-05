# Revue indépendante M40-RV — train22 : m3/train22-1205 @e3873c04c0 (05.12, 13:23Z)

Relectrice : M40-RV. Je n'ai écrit aucun de ces lots. Je n'ai rien posé et n'ai touché ni main ni la prod. Je n'ai lu aucune donnée de paie.
Tête relue : **e3873c04c0**. Base : prod du journal **2a6dfe85c4** (train21).
Contenu :
- M13 train 2 @d619e69c81 : GO code, bancs et visuel, `revue-m13-assistent-train-1205.md` ;
- M11 @94468d83fc : GO, `revue-m11-audit-projekte-1205.md` ;
- fichiers du lot 29-bis : accord explicite de M3 à 12:44Z (front seul, la migration n'est pas rejouée).

## VERDICT : **GO**

## 1. Preuve 137 — GO
- **A.** e3873c04c0 contient 2a6dfe85c4. Merges seulement : 3dc871f006, d619e69c81, cb5b89d266. Aucun n'a de résolution manuelle (`diff-tree --cc` vide).
- **B.** Delta 2a6dfe85c4..e3873c04c0 : **32 fichiers** (M3 en annonçait 30) :
  - 8 fichiers d'assistent-format ;
  - 11 fichiers du lot 29-bis ;
  - 11 fichiers de M11 ;
  - 2 fichiers LIENS.
  - Les 11 fichiers de M11 sont identiques ligne à ligne à leur diff c64e02ad4e..94468d83fc. Aucun recouvrement entre M11 et M13.
- **C.** La seule fonction SQL est celle du 29-bis, `netz_steuerung_zurueck`. Le fichier donne e005ec497e0cd1521ac189a520fd88ac, égal au corps posé à 11:33Z (journal). **Le train22 ne rejoue pas 20261205101100** : il pose le front seul.

## 2. Intouchables — GO
- Fichiers non touchés : App.jsx, styles.js, roles.js, AuthGate.jsx, lohn.js.
- `qualitaet.js` : +2 lignes pour `ASSISTENT_MODUL_CSS`, acceptées comme R1.
- `modulPremium.js` (D7) et `ZentraleKopf.jsx` (D3) relèvent des décisions de M3.

## 3. Régénération lauf4 (e3873c04c0) — GO
- Elle ne touche que 2 fichiers (LIENS-LAUF-4 et LIENS-PLAN, 4 lignes).
- J'ai rejoué la chaîne complète sur e3873c04c0 (liens.mjs, --plan, leser-anker-poser, TZ Berlin) : elle ne change que les dates `erzeugtAm`. La régénération est donc complète.

## 4. Bancs de croisement rejoués par moi sur e3873c04c0 (un fichier à la fois, --maxWorkers=1, UTC puis Berlin) — GO
- **19/19 verts en UTC et 19/19 verts à Berlin** :
  - audit-schirm-rendu, hf8-zentrale-kopf-kompakt, t32-zentrale-kopf, t32-fuhrpark-kopf, zentrale-kopf-entete-1205 ;
  - miete-leiste-assistent-browser, projekt-lesend-browser, miete-nicht-gemessen ;
  - assistent-format-browser, smart-c-katalog, contrastes-coordinateur, ui-bilanz, tagesbericht/styles ;
  - vorwarnen-lage-browser, tb-ersatz ;
  - netz-echt-alles, netz-zurueck-garde, netz-zurueck-garde-bis, vertretung.
- `kontrollen --pruefen` sort à 0, le manifeste a **0 écart**, en UTC et à Berlin.
- Build factice : 140 assets, distPruefen 0, aucun hôte réel dans dist/.
- Bancs complets des lots, rejoués sur leurs têtes : M11 189/189 ×2 ; M13 train 2, 72/72 ×2 sur dd12576d28, puis le jeu ciblé ×2 sur d619e69c81.

## 5. Visuel — GO
- M13 : captures-train2 sur d619e69c81, carte 1373 fed99c3e6076. Mesures : `.ja-briefing` en grande vue à 0.12px (= .01em), `none` ; 0 capitale, 0 ModulKopf, 0 débordement.
- M11 : captures sous la carte de 08:01Z, conformes. Une remarque R-M11-1 reste ouverte : l'écran Lohn, touché par D3, n'a pas de capture. C'est non bloquant, à toi de juger.

## Écrans changés dès la pose
- Josan-Assistent : casse normale, icônes au trait, catalogue replié.
- 5 écrans Zentrale sans ModulKopf : Dokumentation, Fuhrpark, Lohn, Controlling, Personal.
- Projekte : champs verrouillés lisibles comme tels, pour lnb et pm.
- Mietmaterial : la barre ne passe plus sous la bulle de l'assistant.
- Rentabilität : avertissement « Mietmaterial nicht gemessen » pour un profil sans `material.miete_geld`.
- Aucune clé neuve.

## SHA
train22 e3873c04c0 · cb5b89d266 · M13 d619e69c81 (04ae7c44c9, 3dc871f006) · M11 94468d83fc · 29-bis 6edf9df64a · prod 2a6dfe85c4
