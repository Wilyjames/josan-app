# RAPPORT — LOT J « Geld-Sicht » — a/lot-j-geld-sicht-1111

État : ARRÊTÉ sur ordre. Travail fait et poussé ; train 30 (`a/train-30-assemblage-1111`) fusionné dans la branche.

## Fait
- Migrations 20261111109000 (deux droits semés à parité : `material.miete_geld`, `antraege.vorschuss_betrag_sehen`) et 20261111109100 (interrupteurs `geld_sicht.<teil>`, AUS par défaut). Aucune migration appliquée nulle part.
- F1 Potenzial € en notification, F2 envoi Wirtschaftsbuch/Lohnbuch, F3 prix de state:material, F4 montant du Vorschuss : chacune derrière son interrupteur (potenzial, doku, material, vorschuss). AUS = comportement d'aujourd'hui, aucun droit retiré.
- `material.miete_geld` lu par le client (`rechtOderStandard`), inventaire des rôles et manifeste mis à jour.
- Faute Fuhrpark (perte de montant à l'écriture, material EIN) corrigée, banc rouge→vert.
- Fautes mitteilungen de l'audit groupe 3 (H2–H5) corrigées, banc dédié.
- Bancs : `src/__tests__/lot-j-geld-sicht/` (PGlite 21, client 15, audit g3 10) verts.
- Runbook : `docs/schalter/geld-sicht.md`.

## Vérifié après fusion du train 30
- 390 fichiers de bancs verts sur 392, manifeste 0 écart, eslint 0, build 133 fichiers, invariants de lignes intacts.
- Les 2 rouges sont ceux du train lui-même, hors périmètre, non touchés : `w4-reihenfolge-31-32` (ajouter "20261111101000" à NACH_32) et `rollen-inventar-wache` (koordination/logic.js:1575, `r !== "qm"`).

## Reste
- Rien dans le périmètre du lot.
- POUR LE PROPRIÉTAIRE (rien n'est basculé) : les quatre interrupteurs `geld_sicht.*` (profil par profil dans le runbook) ; Rentabilität du Teamleiter ; saisie des locations par le Fuhrpark.

---

# REPRISE M1.lot-j (11.11, 03:40Z–08:55Z) — ARRÊTÉ sur ordre de relève (SAUVEGARDE §8, 08:46Z)

## Fait dans cette reprise
- **Fusion de la tête du train** `coord/train-ecrans-5 @ac82d59cc9` : commit `7dec30073`. Un seul conflit, `supabase/baseline/manifest-abweichungen.json` (artefact) : côté train (112000, 120000, 121000 sortent de l'attente), puis entrées `ausstehend` des migrations non posées remises. `node scripts/db-manifest.mjs vergleich` : 0 écart, code 0. `dokumentation/repository.js` et `antraege/logic.js` : plus de conflit.
- **Fautes J-D1, J-D2 (A.q-dette, bus 04:07Z)** : commit `0d21b8d03`, dans `20261111109000_geld_sicht_rechte.sql` (non posée).
  - J-D1 : ligne `rechte_katalog` des deux droits, placée AVANT la semence, `on conflict (recht) do update` (la version proposée — en fin de fichier, `do nothing` — n'écrivait rien : le déclencheur `trg_rechte_katalog_nachziehen` fabrique déjà une ligne générique à la semence).
  - J-D2 : `antraege.vorschuss_betrag_sehen` semé depuis les porteurs vivants de `lohn.betraege_lesen`, sans l'Einsatzleitung (G40). Tranché selon PROTOCOLE §7 « aucun droit retiré sans décision ». Semence du dépôt inchangée (administrator, geschaeftsfuehrung, lohn).
  - Banc `src/__tests__/lot-j-geld-sicht/geld-sicht-pglite.test.js` : 2 cas neufs, 2 rouges avant, 23/23 après (code 0). Manifeste : 0 écart. Runbook `docs/schalter/geld-sicht.md` mis à jour.
  - J-D3 : NON faite, rendue à A.q-dette (fichier de `src/lib`, dépend de son PATCH 01).

## Ce que la branche apporte au train (pour A)
- 499+ commits devant `coord/train-ecrans-5`, dont 13 du lot J. Les 487 autres = `ca9c91d7b4` (ancienne candidate du train 30 : 621 fichiers, migrations 101000, 102000, 106000, 106100, 106200, 106300 des lots A, B, F), ABSENTE du train. Contre la candidate `2a8b95bc09` (mesure A.t32, 03:54Z, sur 7dec30073c) : 4 derrière / 12 devant, seul conflit le manifeste.
- Fichiers PROPRES au lot : `src/modules/{antraege/logic.js, dokumentation/repository.js, material/miete.js, mitteilungen/warteschlange.js, statistik/entscheidungen.js}`, `src/lib/geldSicht.js`, `src/lib/__tests__/w4-rechte-listen-gleich-katalog.test.js`, `src/__tests__/lot-j-geld-sicht/*` (3), `src/__tests__/rechte/zurueck-auf-27-10-entscheide-pglite.test.js`, migrations 109000 et 109100, `scripts/rechte/rollen-inventar-bestand.json`, `docs/schalter/geld-sicht.md`, manifeste.

## Interrupteurs
- Les 4 `geld_sicht.*` (material, vorschuss, potenzial, doku) sont AUS par défaut : aucune migration ne pose « ein » ; `geldSichtAn` rend false si la carte est illisible. Parité AUS = avant : banc PGlite du lot, vert.

## Banc entier — INCOMPLET, PAS DE RENDU
- Tranches 1–3 sur `7dec30073` (04:02Z, 04:17Z, 04:30Z), code 1 chacune : 2 842 fichiers, **5 rouges NON rejoués seuls, causes NON établies** :
  - `src/__tests__/w4/r34-kraftstoff-geste-unter-einer-sekunde-pglite.test.js` (4 cas ; borne de temps, machine chargée ?)
  - `src/__tests__/gate-sweep.test.js` (3 cas : `statistikRepository.rechnungZeitraumSetzen` / `…Zuruecksetzen` · CLOSED MONTH : gruen → ohne)
  - `src/__tests__/lauf4/leser-anker-poser.test.js` (⑬ artefact pas régénéré)
  - `src/modules/lohn/__tests__/audit/audit-lohn-rejeu-buildgeld-appelants.test.js` (1 appelant sans lohnZaehlt + befund)
  - `src/modules/verlauf/__tests__/k1676-aktionen-sprechen-sechs-sprachen.test.js` (② `erneut_abgelehnt` sans libellé)
  Aucun de ces fichiers n'est du lot J ; à comparer à la candidate du train 30 avant de les attribuer.
- Tranches 4–6 : lancées 08:47Z, INTERROMPUES à l'arrêt (et sur un arbre mixte : la migration a changé pendant la tranche 4). À relancer en entier sur la tête.
- `npm run build` : NON rejoué.
- Bancs `.rouge` des parcours à rejouer sur la tête (demandés par M1.r15a / M1.r16c), NON joués : 021 `plan-fusion-kastenfelder`, 025 `p025-ein-tage`, 027 `team-einsatzleiter-browser` (cas P027-2), 068 `kosten-tausender`.

## Fautes reçues
- Traitées : J-D1, J-D2 (ci-dessus).
- Refusées et renvoyées (fichiers hors lot, venus du train 30) : P051-F1 (→ M1.r16b pour M1.c-antraege), P068-D3 et P068-D4 (→ M1.r16c pour les propriétaires).
- Non traitées : J-D3 (à A.q-dette) ; rejeu des bancs .rouge P021-F1, P025-F5, P027-2, P068-F1 (messages bus de M1.r15a non accusés : …vw4y, …jpge).

## À signaler (§7)
- Le commit `7dec30073` (poussé) porte une ligne `Co-Authored-By` avec un nom de modèle. Non réécrit (pas de force-push). Les commits suivants n'en portent pas.

## POINT D'ARRÊT
Tête `a/lot-j-geld-sicht-1111` = le commit WIP qui porte ce rapport (au-dessus de `0d21b8d03`). Prochain pas : (1) banc entier 6 tranches sur la tête ; (2) rejouer seuls les rouges et les comparer à la candidate du train 30 ; (3) bancs .rouge des parcours 021/025/027/068 ; (4) `npm run build` ; (5) RENDU au chef et sur le bus.

# REPRISE 2 M1.lot-j (11.11, ~09:55Z–10:15Z) — ARRÊTÉ : TRANSMISSION À M2 (PROTOCOLE §9)

## Fait
- **Fusion de `origin/coord/train-ecrans-5 @fddbebab1e`** (train 30 + express 30b) : commit `3497aac92` (poussé). Conflit `supabase/baseline/manifest-abweichungen.json` seul → côté train + les entrées `ausstehend` du lot (109000, 109100) ; 101000/102000/106000/106100/106300 sortent (posées au train 30). `node scripts/db-manifest.mjs vergleich` : 0 écart, code 0. Après fusion : 15 devant / 0 derrière.
- **Banc d'écriture AUS de 109100 (exigence de A)** : `src/__tests__/lot-j-geld-sicht/geld-sicht-schreiben-aus-pglite.test.js` (neuf). Grille 10 comptes × 2 clés × 4 portes (ligne REST/RLS, app_state_eigen_schreiben, _eintrag, _zeile) × 3 gestes, AVANT vs APRÈS (AUS), puis EIN (aucun montant perdu) et retour AUS (= AVANT).
  - **DÉFAUT TROUVÉ (rouge avant)** : 72 écritures différaient à AUS. La section 4 de 109100 posait `"schreiben": "ganz"` + `ohne` sur la spec de `state:material` dès la pose : la porte `app_state_eigen_schreiben*` s'ouvrait à einsatzleiter, material, fuhrpark, chefin, verwaltung (avant : 42501 « n'a pas de part ») et le message de refus changeait pour teamleiter, qm, lohn.
  - **CORRECTION** (dans 109100, NON posée, fichier du lot — même voie que J-D1 dans 109000) : la règle `schreiben`/`ohne` n'est plus posée à la pose ; `geld_sicht_abgleichen()` la pose quand `geld_sicht.material` = ein et la retire à AUS (`geaendert.material_spec`). En-tête, VERROU et ROLLBACK mis à jour.
  - Bancs adaptés (fichiers du lot) : `geld-sicht-pglite.test.js` (AUS : spec de state:material = celle d'avant ; retour EIN→AUS : les deux specs = avant ; `geaendert` porte `material_spec`) ; `src/__tests__/rechte/zurueck-auf-27-10-entscheide-pglite.test.js` (l'entrée « state:material » ajoutée par Lot J 4 est retirée : la base Dispo n'existe qu'EIN).
  - Résultat : `src/__tests__/lot-j-geld-sicht/` 4 fichiers verts (52 cas) ; avec rechte/, w4-rechte-listen, modules material/antraege/mitteilungen/statistik/dokumentation : 384 fichiers, 3816/3817 — seul rouge `rollen-inventar-wache` ① (`koordination/logic.js:1575 r !== "qm"`, hors lot = le rouge connu, levé au train 31 selon A). db-manifest vergleich 0.
- Bancs .rouge des parcours sur 9002d2057 (avant fusion) : 021 `plan-fusion-kastenfelder` + 025 `p025-ein-tage` : 8/8 verts, code 0. (À rejouer sur la tête fusionnée.)
- Banc entier sur 9002d2057 (tête SANS le train, ne vaut pas pour le RENDU) : t1 code 1 (r34-kraftstoff seul, levé au train 30) ; t2 code 1 (gate-sweep ×3, leser-anker-poser ⑬, audit-lohn-rejeu-buildgeld-appelants) ; t3 interrompue.
  - `audit-lohn-rejeu-buildgeld-appelants` : rouge AUSSI sur la candidate 2a8b95bc09 (`statistik/firmenkosten.js:42`) → pas du lot.
  - `leser-anker-poser` ⑬ : vert sur la candidate, rouge sur le lot : l'artefact de chaîne `docs/AUTOPILOT/VT2609/LAUF-4/ANKER-APP-A-POSER.md` compte 3 715 → 3 725 ancres littérales, 297 → 298 cuites (ancres neuves du lot). Artefact refabriqué par la chaîne au train (non écrit ici, hors fichiers du lot) → le dire à A dans le RENDU.
  - `gate-sweep` : NON comparé.

## RESTE À FAIRE (dans l'ordre)
1. Banc entier 6 tranches sur la TÊTE (celle de ce commit) ; rejouer seuls les rouges ; ne plus compter les rouges levés au train 30 (k1676 erneut_abgelehnt, v10.be-recettes-310, r34-kraftstoff ×2, josan-v2-001 ⑥, sceaux-morts ②, s01-quellen-register) ni rollen-inventar-wache:44 (train 31).
2. Bancs .rouge sur la tête : 021, 025 (rejouer), 027 `team-einsatzleiter-browser` cas P027-2 (a/parcours-027-1111 @5e9f74064b ; reste rouge tant que unterkunft + lib/audit ne sont pas fondues), 068 `kosten-tausender` (a/parcours-068-1111 @7e2708bc3d ; copier aussi `_lauf.js`, `sonde.mjs`, `kosten-tausender.szenario.mjs` ; BANK_TMP vers un dossier de travail). Fichiers copiés dans une worktree de travail, PAS dans la branche.
3. `npm run build`.
4. RENDU à A.file + copie M1.chef-lots : branche, tête, devant/derrière, merge-tree, bancs (dont le banc AUS d'écriture et le défaut 109100 corrigé), migrations 109000/109100 (non posées), artefact ANKER à refabriquer, POINT D'ARRÊT.

## Messages du bus non traités
- `20261111T034901Z-M1_r15a-M1_lot-j-vw4y` (P021-F1) et `20261111T035259Z-M1_r15a-M1_lot-j-jpge` (P025-F5, P027-2) : NON acquittés ; à acquitter avec le résultat des bancs sur la tête.
- csad (A.q-dette) et 28ad (M1.r16c) : déjà acquittés.

## Patchs en attente
Aucun : tout est dans ce commit.

## POINT D'ARRÊT
Tête = ce commit WIP sur `a/lot-j-geld-sicht-1111` (au-dessus de `3497aac92`). Prochain pas : RESTE À FAIRE n°1.

# REPRISE 3 M1.lot-j par M2 (11.11, ~10:10Z–)
- Banc AUS de 109100 sur b0a1c359f1 : VERT. `src/__tests__/lot-j-geld-sicht/` + `rechte/zurueck-auf-27-10-entscheide-pglite.test.js` : 5 fichiers, 62/62, code 0. Égalité stricte AVANT = AUS (aucune tolérance, aucune borne montée).
- Bancs .rouge sur la tête (worktree de travail, fichiers hors branche) : 021 `plan-fusion-kastenfelder` + 025 `p025-ein-tage` : 8/8, code 0. 027 : à rejouer seul (premier essai faussé par manque de mémoire). 068 : à jouer.
- Banc entier : tranches 1–3 en cours ; 4–6, rouges vs fddbebab1e, build : à faire.

## POINT D'ARRÊT
Tête = ce commit WIP. Prochain pas : finir les tranches 1–6, rejouer 027 seul et 068, build, RENDU à A (train 32).
- 10:55Z : premier essai du banc entier (tranches 1–3 en parallèle) arrêté à la limite de 30 min, mémoire saturée → rouges de délai, sans valeur, non comptés. Relance à 10:35Z : 6 tranches l'une après l'autre ; tranche 1 en cours, aucun code encore.
- 11:10Z : tranche 1/6 toujours en cours (pas de code encore).
- Tranche 1/6 : 959 fichiers verts, code 0. Tranche 2 en cours.
- Tranche 2/6 : 957 verts + 1 sauté (958), code 0. Tranche 3 en cours.

# WAGON MIG (train 32) — 11.11 ~12:05Z
- Ordre M2 11:40Z : train 31 en prod @40295b7045 ; fusion de origin/coord/train-ecrans-5 @d39850566f : commit 6694c0ac46, sans conflit (merge-tree propre). Devant 22 / derrière 0.
- Migrations du lot, NON posées : 20261111109000_geld_sicht_rechte, 20261111109100_geld_sicht_schalter (interrupteurs geld_sicht.* AUS à la pose ; sous AUS rien ne change à ce qu'on écrit ni lit). Entrées « ausstehend » 109000/109100 présentes dans manifest-abweichungen.json ; db-manifest vergleich : 0 écart, code 0.
- ATTENTION ordre : des migrations déjà posées ont des numéros plus hauts (309000, 310000, 400000, 400200, 410000, 421000) → 109000/109100 passent hors ordre (db push avec --include-all).
- Bancs PGlite (lot-j-geld-sicht/, rechte/, w4-rechte-listen, modules material/antraege/mitteilungen/statistik/dokumentation) : 386 fichiers, 3824/3824, code 0 — dont le banc d'écriture AUS de 109100 (égalité stricte AVANT = AUS).
- npm run build : code 0.
- Banc entier : tranches 1/6 (959, code 0) et 2/6 (958, code 0) sur 1323dcd7c5 (avant la fusion du train 31) ; 3–6 arrêtées pour le wagon (urgence 12:30Z), à rejouer.
- .rouge : 021 + 025 8/8 verts ; 027 et 068 non joués.
- Artefact ANKER-APP-A-POSER.md à refabriquer par la chaîne (ancres neuves du lot).

## POINT D'ARRÊT
Tête = ce commit. RENDU « MIG 109000 109100 » envoyé à A. Reste : tranches 3–6 sur la tête, .rouge 027/068, acquitter vw4y/jpge.
- Banc entier sur 4ef01c3a88 — tranche 1/6 : 1012 verts, 1 rouge, code 1. Rouge seul : maB3/rev-mab3-1111-tasten (« Belege offen », sélecteur data-a=tkDet) — rouge AUSSI sur la candidate d39850566f (code 1), lot sans diff dans maB3 → pas du lot (rev-mab3 8 vs rev-mab3 6).
- 12:22Z : tranche 2/6 en cours sur 4ef01c3a88.
- Tranche 2/6 sur 4ef01c3a88 : 1012 verts + 1 sauté, code 0.
- 12:38Z : tranche 3/6 en cours.
- Tranche 3/6 sur 4ef01c3a88 : 1013 verts, code 0.
- 12:52Z : tranche 4/6 en cours.
- Tranche 4/6 sur 4ef01c3a88 : 1010 verts, 3 rouges, code 1. Rejoués seuls : r332-spiegel-inkrementell VERT seul (délai sous charge) ; audit-knopf-ohne-grund (4 boutons PapierkorbAnsicht.jsx) et w2-datenschicht (queryKey PapierkorbAnsicht) ROUGES, IDENTIQUES sur la candidate d39850566f → hors lot (papierkorb, train 31).
- Tranche 5/6 sur 4ef01c3a88 : 1010 verts, 3 rouges, code 1. Rejoués seuls : audit-schirm-rendu (papierkorb : mock keepPreviousData ; verwaltung ; sans droits) et josan-v2-001 ⑥ (matrice clé→domaine) ROUGES, IDENTIQUES sur d39850566f → hors lot. v10.loi ③c ROUGE SUR LE LOT SEUL : le document calculé WORTLAUT-ABDECKUNG (docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md) compte la clause 197 à 5 ancres au lieu de 4 (ancre neuve du lot) — artefact refabriqué par la chaîne à la pose (node scripts/v10/loi/wortlaut-abdeckung.mjs), non écrit ici, à signaler à A avec ANKER-APP-A-POSER.md.
- 13:25Z : tranche 6/6 en cours.
- Tranche 6/6 sur 4ef01c3a88 : 1012 verts, code 0.
- BILAN banc entier sur 4ef01c3a88 (train 31 fusionné) : t1 code 1, t2 0, t3 0, t4 1, t5 1, t6 0. Rouges rejoués seuls et comparés à la candidate d39850566f :
  - hors lot, identiques sur la candidate : maB3/rev-mab3-1111-tasten ; audit-knopf-ohne-grund et w2-datenschicht (PapierkorbAnsicht) ; audit-schirm-rendu (papierkorb, verwaltung) ; josan-v2-001 ⑥ ;
  - délai sous charge, vert seul : w4/r332-spiegel-inkrementell ;
  - du lot, artefact de chaîne à refabriquer à la pose : v10.loi ③c (docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md, clause 197 : 4→5 ancres) ; avec ANKER-APP-A-POSER.md.
- Bancs .rouge sur la tête 26085e2a7e (worktree de travail, fichiers hors branche) :
  - 021 plan-fusion-kastenfelder + 025 p025-ein-tage : 8/8, code 0 (P021-F1, P025-F5 levées) ;
  - 027 team-einsatzleiter-browser : 1/9, code 1. P027-2 : plus aucun texte Fahrgemeinschaft (part du lot levée) ; restent Unterkunft (UH/UG, dates ISO) et QM (ME, Maßnahme) → attendus tant que rev-unterkunft et lib/audit ne sont pas fondus. P027-1, -3, -3b, -4, -4b, -5, -6 : Team/chat, hors lot ;
  - 068 kosten-tausender : 1/1, code 0 (P068-F1 levée ; premier essai = build de sonde interrompu, sonde verte à la main puis banc vert).
- Bus : vw4y et jpge acquittés. Non traité : 3x5q (M1.c-projekte, PR-verw-l-02 / S-INDEX-09/10, dokumentation/repository.js) — hors du mandat de reprise, signalé à M2.

## POINT D'ARRÊT
Tête = ce commit. Wagon MIG 109000 109100 rendu à A (…d7bd) ; complément des bancs rendu à A. Lot J fini sauf 3x5q (attente de M2).
