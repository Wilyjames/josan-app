# PREUVE-cet-T1 — coord/l4-cet-t24 28d9faa14 (base 39f14f7cc, prod train 24)

Relecteur adverse C.rel-cet, 07.11.2026. RENDU 20261107T080318Z-B_cet-C_rel-cet-3qxo.

## VERDICT : REJETÉ (28d9faa14) — 2 Majeurs, 2 Mineurs.

## Identité et portes
- `git diff 39f14f7cc...28d9faa14 | git patch-id --stable` = `aec9055e8ed8…` : conforme. 23 commits, 35 fichiers, 0 fichier src/, 0 migration.
- `liens.mjs --plan --controle` 0 (base et tête : 7869 gestes, 4845 liens). `refus-motif-leer.mjs` 0. ESLint (outils .mjs touchés) 0.
- Build prod : sans objet (src/ identique octet pour octet à la prod, vérifié `git diff --quiet`).
- Invariants : App.jsx 22520, roles.js 1901, styles.js 21440.
- merge-tree : contre la prod propre. Conflit sur `PORTES-SANS-GABARIT.md` seulement avec coord/refonte-fix-a3, refonte-fix-b3, train21-wip (06.11, pré-train 24, absentes de l'annuaire) : non vivant.
- Bancs : ecran-rezepte, ecran-pruefen, ecran-schritte, ecran-befehle, ecran-p5, ecran-schirmnamen, k16-partage-jouables, banc-jourjeu, ext34 : 9 fichiers, 99 verts, 1 sauté.
- Paquets vague 2 : disjoints (CET 66, S1 75, S2 77, S3 73, + 22 à zéro faute, + 11 par dessein ; intersection vide deux à deux).

## Juge, base contre tête (sonde `sondes/regress.mjs`, catalogue chargé)
| | base 39f14f7cc | tête 28d9faa14 |
|---|---|---|
| catalogue | 250 | 254 |
| jouables | 5337 | 5347 |
| à reprendre | 1400 | 1390 |
Devenus fautifs 0 ; guéris 10 (berichtGelesen ×3, berichtAnlageNachreichen ×3, zuordnungPeriodeSpeichern ×4) ; 6 messages changés = le seul compteur « 250 → 254 familles ».
Ancres (sonde `sondes/ancres.py`) : toutes les ancres des 23 gabarits touchés existent dans src/ de la prod.

## M-1 (Majeur) — régression d'écran invisible au juge
`scripts/v10/lauf4/ecran/rezepte/tor-fuhrparkRepository-kfzKostenSpeichern.json:26-42` (commit 12b6d7ffd, cherry-pick d'un commit du 16.10) vise les cinq champs par `.fp-form > label.lbl:nth-of-type(1..5)` et se justifie : « licite parce que les cinq labels sont rendus SANS condition ». FAUX sur la prod : `src/modules/fuhrpark/components/FuhrparkBereich.jsx:2155-2156` (AUD-D10-308, 04.11.2026) insère, après Bezeichnung, un `<label className="lbl">Gehört zu Ereignis (Panne/Unfall)` dès que le véhicule choisi porte un Ereignis avec des coûts.
Scénario : Drehbuch 2026-12-01 panne N-VT 2606 (2200 €) puis 2026-12-04 « Reparatur nach Panne ». Ou tout geste kfzKostenSpeichern sur un véhicule avec un Ereignis coûteux. Une fois le véhicule choisi (pas 2), le label 4 devient le JosanWahl de l'Ereignis : `label:nth-of-type(4) input.inp` ne trouve rien, et `nth-of-type(5) input[type=date]` tombe dans Betrag. Le pas échoue à l'écran. La base (sélecteurs par libellé) passait.
Mutant M1 (rang 4 → 9, cible inexistante) : le juge reste à 5347. Il ne peut pas voir ce défaut.

## M-2 (Majeur) — le RENDU décrit faux l'état qu'il livre
Le RENDU dit « pruefen=1 (1390 à reprendre, état de base inchangé : aucun gabarit touché) » et « conflits : la base gagne ». Mesuré : 19 gabarits modifiés et 4 neufs, la base est à 1400 et pas 1390, +10 jouables. Le progrès existe (0 devenu fautif), mais il est attribué à la base, donc ni annoncé ni relu. « La base gagne » ne vaut que pour les fichiers en conflit : les autres cherry-picks ont réécrit des gabarits de la prod (ex. kfzKostenSpeichern, postfachArchiv, neuZuordnen, praesenzSetzen, kettenRepository.vorbereiten).

## m-1 (Mineur) — gabarit inerte
`tor-anwesenheit-fahrtStatusMelden.json` : le mutant M5 (porte fausse) donne 0 écart. Les 256 gestes restent écartés par la note du Drehbuch (K9). Ce n'est pas un faux progrès, puisque rien n'est compté, mais il faut le dire au RENDU et adresser la note périmée à K9.

## m-2 (Mineur, instrument, préexistant)
Mutant M3 : retirer le clic qui agit de zuordnungPeriodeSpeichern laisse ses gestes « jouables pour de bon ». Le juge les range parmi les 39 « recette qui ne fait qu'ARRIVER » (porte D). Constat pour K9, non imputable au lot.

## Mutants (6)
M0 témoin 5347/555/1390 · M1 rang→9 : 5347 (survit, M-1) · M2 retirer berichtGelesen : 5344/1393 (tué) · M3 sans clic qui agit : 5347 (survit, m-2) · M4 braucht inexistant : 5344/1393 (tué) · M5 porte fausse fahrtStatus : 5347 (survit, m-1).

## Pour lever
M-1 : borner les champs par leur libellé dans l'ancre du formulaire (`[data-anker="fuhrpark-kfzkosten-erfassen"] label.lbl:has-text("Betrag (€)") input`…), ou demander des ancres de champ au lot ANC. Pas de rang tant qu'un label est conditionnel. M-2 : RENDU corrigé (liste des gabarits touchés, base 5337/1400 → tête 5347/1390).
