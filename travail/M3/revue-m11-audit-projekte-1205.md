# Revue indépendante M40-RV — m11/audit-projekte-1205 @94468d83fc (05.12, 13:20Z)

Relectrice : M40-RV. Je n'ai écrit aucun de ces lots. Je n'ai rien posé et n'ai touché ni main ni la prod. Je n'ai lu aucune donnée de paie.
Tête relue : **94468d83fc**, sur la base prod c64e02ad4e (train20), merge sans conflit. Rapport : inbox/M3/20261205T1214Z-M11-pret.md.
La fusion dans le train22 (e3873c04c0) est relue dans `revue-m3-train22-1205.md`.

## VERDICT : **GO** (une remarque R-M11-1, non bloquante)

## 1. Preuve 137 — GO
- **A.** 94468d83fc contient c64e02ad4e, par le merge 94468d83fc. Aucun rebase.
- **B.** Le delta c64e02ad4e..94468d83fc compte 11 fichiers, les seuls du lot. Aucun d'eux n'est dans le delta de train21. Dans le train22, ils sont repris à l'identique (voir la revue du train22).
- **C.** Aucune migration, aucune fonction SQL, aucune clé neuve.

## 2. Intouchables — GO
- Fichiers non touchés : App.jsx, styles.js, roles.js, AuthGate.jsx, lohn.js, qualitaet.js.
- `styles/modulPremium.js` (feuille partagée) gagne +2 règles `.mat-miete-leiste{padding-inline-end:…}`, pour D7. C'est une décision de M3 (message de 13:02Z).
- `gemeinsam/ZentraleKopf.jsx` : +1 garde, pour D3, aussi décidée par M3.

## 3. Lot, point par point — GO
- **D1** (`projektFormat.js`) : un champ verrouillé (`:disabled`, `[readonly]`) se lit maintenant comme tel : fond du grund, encre atténuée, bord en tirets.
  - La règle est limitée à `.shell .rf-qm-projekte` et aux cartes de M11.
  - Le crayon « Ist (h) » est caché par `:has()` seulement quand tous les champs Ist sont verrouillés.
- **Infobulle** : le `title` « Editierbar … » ne s'affiche que si `darfProjekt` est vrai. Les mots sont inchangés.
- **D3** : `ZentraleKopf` ne rend plus de ModulKopf quand l'entête modèle est AN, ce qui est le cas en prod (`ui:entete_modell_1123`). Si l'entête modèle est AUS, rien ne change.
  - Effet en prod, dès la pose : le ModulKopf « Ressort » disparaît des 5 écrans Dokumentation, Fuhrpark, **Lohn**, Controlling et Personal. Le contenu de ces écrans ne change pas.
- **D7** : la barre Mietmaterial garde à droite la place de la bulle de l'assistant (56 px, ou 48 px sur téléphone).
- **D4** (`statistik/mieteNichtGemessen.js` et Rentabilität) : c'est un **avertissement affiché, et seulement cela**.
  - Il s'affiche si `geld_sicht.material` est EIN, si le profil n'a pas `material.miete_geld`, et s'il existe au moins une ligne de location dans le cache `["material","inventar"]`. C'est la même clé que le module Material (useC2Quellen, baustellenQr, VerlustMaMelden).
  - Aucun montant n'est lu ni calculé, et `sammler.js` n'est pas touché ; le banc le vérifie.
  - La lecture du cache est protégée (`materialAusCache`) : elle tombe sur `undefined` plutôt que sur une erreur.
  - Aucune donnée de paie n'est lue, et le calcul de la marge ne change pas.
- **Correctif 7ad252b644 (audit-schirm-rendu) et alignement du banc D4** : **l'alignement ne masque rien.**
  - Seule l'expression régulière du source change : `queryClient.getQueryData(["material","inventar"])` devient `materialAusCache(queryClient)`. Elle exige toujours l'avertissement `warn-gross` `role="alert"` `data-testid="renta-ohne-miete"`.
  - L'assertion « sammler.js ne connaît pas mieteNichtGemessen » est gardée.
  - Un cas est **ajouté** : la clé lue est exactement `["material","inventar"]`, et un client sans `getQueryData`, `null` ou `undefined` rend `undefined`.
  - Aucune assertion n'est retirée. audit-schirm-rendu passe 573/573.

## 4. Bancs rejoués par moi sur 94468d83fc (worktree séparé, un fichier à la fois, --maxWorkers=1, UTC puis TZ=Europe/Berlin) — GO
- Sélection : **189 fichiers**. Ce sont tous les bancs qui citent ZentraleKopf/zentraleKopf, StatistikBereich, RentabilitaetTab, mieteNichtGemessen, modulPremium, projektFormat, mat-miete/MaterialMiete, ProjekteBereich ou audit-schirm-rendu, plus les bancs du delta.
- Résultat : **189/189 verts en UTC et 189/189 verts à Berlin**.
  - audit-schirm-rendu 573/573, zentrale-kopf-entete-1205 8/8, miete-leiste-assistent-browser 4/4, projekt-lesend-browser 3/3, miete-nicht-gemessen 5/5.
- `kontrollen --pruefen` sort à 0, le manifeste a **0 écart**, en UTC et à Berlin.
- Build avec les VITE_SUPABASE_* factices : 140 assets, distPruefen 0, aucun hôte réel dans dist/. dist/ n'est pas commité.

## 5. Captures — GO (voir R-M11-1)
- Dossier `travail/M11/audit-projekte-1205/` : avant/après pour Projekte, Machbarkeit, Postfach et Rentab, profils lnb et pm. `d3-d4-d7/{avant,apres}` couvre doku, fuhrpark, personal, rentab et miete. Tout est en 390/1280, clair et sombre, sous la carte exacte de 08:01Z.
- Relues par moi : `apres-miete-1280-hell`, où « + Mietmaterial erfassen » est dégagé de la bulle « J ». `apres-rentab-390-hell` est une page pleine (23 284 px) ; l'avertissement est prouvé par son banc.
- Les changements de carte depuis 08:01Z (zurueck_garde, ressort_zwilling, glocke_lot2) ne touchent pas ces écrans. C'est l'arbitrage de M3 de 11:27Z (R2), toujours valable.
- **R-M11-1** : D3 retire aussi le ModulKopf de l'écran **Lohn** (`LohnBereich.jsx:2764`), mais aucune capture ne couvre cet écran.
  - Le changement est de même nature que pour les 4 autres écrans. Il est prouvé par zentrale-kopf-entete-1205 8/8, et le contenu du Lohn ne change pas.
  - Je n'ai pas fait de capture moi-même, pour ne pas ouvrir un écran de paie. À toi de juger si une capture, en démo et sans donnée réelle, est nécessaire.

## SHA
tête 94468d83fc · base c64e02ad4e · 98ece8b7e5 (D1) · 4aef31a119 (D3, D7) · aa77814913 (infobulle) · 28dc862046 (D4) · 7ad252b644 (correctif)
