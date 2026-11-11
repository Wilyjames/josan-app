# RAPPORT — a/rev-ln-1111 (M1.r26 · revue ln + parcours 032)

## POINT D'ARRÊT (11.11.2026 ~10:50Z — M1.r26) : **FINI**

Poste n°26 rendu (wagon r26 + compléments). Train 30 (origin/coord/train-ecrans-5 @b8f4157fed) FUSIONNÉ par git merge (conflit manifest-abweichungen.json : train 20261111106200 + 306000/306100 gardées) ; tête = le commit qui porte ce texte, 0 derrière ; merge-tree propre. Après fusion : banc large 356 fichiers, 5333 tests, code 0 ; eslint ln code 0 ; db-manifest vergleich 0 écart (25 acceptés). Boîte M1.r26 vide, tout acquitté.

Laissé, avec la raison :
- P092-3 ③, chemin neuf (« ↩ Zeitraum-Zuordnung aufheben » sur une box dont des jours sont geprüft) : `boxStatus` (ln/management.js:402) retombe à « angefordert » parce que `boxZuordnungAufheben` (hooks.js:593) décoche AUSSI les haken LN des jours acceptés un par un → la box dit « Wartet auf den LN » alors que le LN reste. Corriger, c'est changer quels haken LN du plan restent posés (lu par la paie) : PROTOCOLE §5 → derrière un interrupteur AUS, décision de A. Non livré ; le texte de la box dit déjà « Für einen Teil der Tage liegt schon ein geprüfter LN vor » (P092-3 ③ d'avant).
- Remarques mineures mod-ln 4 de 22-ln.md (b) (`aufheben` + `nr` rejoué sur un écran périmé, nom du refuseur d'origine au retour d'un refus) : laissées, sans effet sur données ni paie.
- Sonde d'écran `schirm-032.rouge.mjs` (a/parcours-032-1111, propriétaire du parcours) jouée sur un build de cette tête : ③ VERT ; ① VERT une fois le geste complété (la box choisie porte un LN geprüft → la question P092-3 « Ja, ersetzen » s'ouvre : la sonde doit la confirmer, sinon elle casse en code 2) ; ② ROUGE attendu (fil App.jsx l.5726/6140, part de A).
- CSS 390/820/1440 de l'écran LN (onglets Ohne LN, Nach Tag, Postfach, LN-Dossier, Verlauf) : scrollWidth = clientWidth aux trois largeurs ; les seuls éléments hors cadre sont dans les bandes défilantes voulues (`.ln-bereiche`, `.ln-reiter`, overflow-x:auto).

Fait à la reprise :
- P032-3 : `LN_REGEL_REITER` RETIRÉE de ln/lnBereiche.js (A.l-p030 : ne pas doubler `reiterFuer` de lib). Aucun adaptateur : rien dans l'app ne lisait la table ln ; la coque lira `reiterFuer` (lib, a/fix-lib-3-1111 @098f7b9c5, pas encore au train). Gardés : `lnZielReiter` et la lecture d'un `lnZiel` sans box dans la vue. Banc p032-3 adapté (ln n'exporte plus de table ; postfach/offen/zeitraum s'ouvrent).
- FAUTE à A.l-p030 : la table lib `ENTSCHEIDUNG_REITER` n'a PAS `ln_korrektur_angefordert` (règle du registre, ziel « ln », src/lib/entscheidungen.js:633) → `reiterFuer` rend null → « Erledigen » sur cette tâche ne bouge rien. Correction proposée : `ln_korrektur_angefordert: "postfach",`.
- F22b : les 5 erreurs sont déjà corrigées (ad7c589cd6 et ce poste) ; `eslint -c <config a/q-f22b-1111> src/modules/ln --quiet` : code 0.
- S-INDEX-23 (basse, M2.s-index) : ln/repository.js `listeAusTabellen` lisait `leistungsnachweise` d'un seul select (PostgREST coupe à 1000 sans erreur) → pages de 1000 sur `order(id)` + `.range`. Banc rev-ln-1111/s-index-23-ln-tabellen-seitenweise.test.js : avant 1000/2345 lignes (code 1), après 2345, 3 pages (code 0). Mock de bugs947/l09/R1-9 étendu (order/range), aucune borne touchée.
- 22-ln.md (b) « à décider » TRANCHÉ : `neuZuordnen` sur un jour cible **abgelehnt** écrasait sa pièce sans corbeille → le déplacement reste permis, la pièce refusée va au `dateiPapierkorb` du rec déplacé (si celui-ci n'en porte pas déjà un) et le Verlauf `ln_neu_zugeordnet` la nomme (`details.zielErsetzt`). Pourquoi : PROTOCOLE §7 « on archive » et doctrine de `dateiLoeschen` (« une pièce qui porte une preuve va à la CORBEILLE »). Ne réduit aucun droit, ne touche aucun calcul de paie : pas d'interrupteur. Banc rev-ln-1111/neu-zuordnen-abgelehnt-zur-corbeille.test.js : avant code 1 (1 rouge / 1 vert), après code 0.
- Banc large + bancs qui lisent `leistungsnachweise` : 355 fichiers, 5326 tests, **code 0**.
- Banc large rejoué EN ENTIER : 341 fichiers, 5137 tests, **code 0**. eslint ln + rev-ln-1111 : code 0. db-manifest vergleich : 0 écart.

## Fait à ce poste

| id | gravité | fichier | avant → après | banc (rouge avant, vert après) |
|---|---|---|---|---|
| fusion train | — | supabase/baseline/manifest-abweichungen.json | conflit avec le train @ac82d59cc9 → résolu : retraits du train + 20261111306000 / 306100 gardées | db-manifest vergleich : 0 écart ; glocke-meldungen-paritaet-pglite + ln-digital-ma-pglite : 51 tests, code 0 |
| P032-2 | MAJEUR | ln/postfach.js (naechsteAktion) | LN accepté sur la tafel restait « Prüfen » (Postfach, Kompass, Lage) → plus de tâche ; un `geprueft` classique sans tafel inchangé | rev-ln-1111/p032-2-postfach-akzeptiert-kein-pruefen.test.js |
| P032-4 (part ln) | MAJEUR | ln/dossier.js (lnTagGedeckt) | ignorait le LN dérivé → couvert si `dokumente` + `sid` donnés ; sans eux, règle d'hier (Mappe d'audit inchangée) | rev-ln-1111/p032-4-ohne-ln-abgeleiteter-ln-deckt.test.js |
| P032-5 | MAJEUR | ln/hooks.js, ln/anfordernEinmal.js (neuf) | double tap « LN anfordern » = demande + relance (`mahnungen: 1`) → une demande ; garde par box, en route + 1000 ms après le retour ; relance voulue plus tard inchangée (be-2409 ⑤, ⑭, ⑮, ⑲ verts) | rev-ln-1111/p032-5-doppeltipp-ln-anfordern.test.jsx |
| P032-1 | mineur | ln/components/LnManagementView.jsx, ln/panelZeigen.js (neuf) | panneau ouvert hors écran au téléphone → amené à l'écran (`block: nearest`) pour les trois gestes | rev-ln-1111/p032-1-panel-kommt-ins-bild.test.js |
| P032-3 (part ln) | mineur | ln/lnBereiche.js, LnManagementView.jsx | `lnZiel` sans box n'ouvrait rien → ouvre l'onglet visé (postfach, zeitraum, dossier, klassisch) et amène le bandeau à l'écran ; table règle → onglet (EN DOUBLE avec lib, voir point 2) | rev-ln-1111/p032-3-band-oeffnet-den-reiter.test.js |

Tranché (PROTOCOLE §5) : P032-5, délai de 1000 ms après le retour de l'envoi — par analogie avec la garde de 60 s des relances (anfrageRepository.js, Gate Sweep ⑦) : un second tap dans la seconde est le même doigt, pas une relance délibérée. Aucun droit ni calcul de paie touché ; rien derrière interrupteur.

## Bancs (codes nus)

- Tête reprise 26d9fa1e88, avant tout changement : 327 fichiers, 4988 tests, **code 0**.
- Bancs P032 avant correction : 5 fichiers rouges, 9 tests rouges / 8 verts, **code 1** (rouge voulu).
- Après correction, banc large (341 fichiers = src/modules/ln + mod-ln-1111 + rev-ln-1111 + bancs qui lisent ln) : **code 1** — 2 fichiers, 4 tests rouges (be-2409 ⑮ ⑲, be-tl-ln-anfordern : ils épinglent `const lnAnfordern = async (box) =>`). Corrigé (la forme est gardée, la garde est posée à l'export du hook), puis rejoués seuls avec les bancs P032 : 7 fichiers, 46 tests, **code 0**. **Le banc large entier n'a pas été rejoué après.**
- eslint `src/modules/ln src/__tests__/rev-ln-1111` : **code 0**.
- Liste du banc large : `find src/modules/ln -name '*.test.*'` + `src/__tests__/mod-ln-1111/*` + `src/__tests__/rev-ln-1111/*` + `grep -rlE "modules/ln/|/ln/(hooks|postfach|dossier|management|repository|logic|rechnung|lnBereiche)|LnManagementView|serveur-rapide" src --include='*.test.*'`, sans `rouge`.

## Migrations

20261111306000_ln_ma_digital_schalter.sql, 20261111306100_ln_ma_digital_admis.sql — inchangées, non posées. Aucune neuve.

## Avant ce poste

Voir docs/REVUE-1111/22-ln.md (corrections P062-*, P012-1, P002-4, D1–D9, P072-*, P092-3, n° 15, D4).
