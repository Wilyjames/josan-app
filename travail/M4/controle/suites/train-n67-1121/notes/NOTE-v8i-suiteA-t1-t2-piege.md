# v8i 3208db2310 (arbre 8adc50a7e2) — suite-A, T1 + T2 + piège — relevé M6 03:49Z
Rendu de la session suite-A : 3 passes, arbre imprimé, git status vide, dist reconstruit aux adresses fausses.
- T1 : EXIT 1. 1 fichier en échec, 1142 passés, 6 sautés (1149 fichiers). Tests : 1 échec, 9787 passés.
  Rouge : phasec f1-der-knopf-hing-an-keinem-draht ⑥ (double clic) ; VERT SEUL (7/7). Charge, déjà connu (v8f4, v8g, v8h).
- T2 : EXIT 1. 3 fichiers en échec, 1140 passés, 6 sautés (1149 fichiers). Tests : 1 échec, 9854 passés.
  · lot-b/lotb-kopf-je-fiche-pglite ③ : borne de DURÉE (60,5 ms < 55,2 ms attendu) ; VERT SEUL (3/3). NOUVEAU par rapport à v8h. C'est un banc de mesure : charge.
  · tl-abwesenheiten-schirm, tl-antraege-schirm : gardes de lanceur p015, ROUGES SEULS par conception, couverts par la passe piège.
  · komm-lesen-seite-pglite ③ : VERT (n°443).
- PIÈGE : EXIT 0. 6/6 fichiers, 38/38 tests, 0 tentative sortante.
Aucun rouge réel. Journaux hors bus (/tmp/v8i-tranche-1, /tmp/v8i-tranche-2, /tmp/v8i-piege).

## Verdict CTRL 03:50Z : ACCEPTÉE (piège vert, gardes closes ; f1 ⑥ et p029 = charge ; lotb-kopf ③ CLOS bruit, 563b..3208 vide sur lot-b/, perf-0311/, supabase, package*.json ; komm-lesen ③ vert, n°443 tient)
