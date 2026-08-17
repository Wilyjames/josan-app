PROTOCOL=v6
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 49 — AUSFALLSCHICHT DANS LE LOHN (prochaine unité, non entamée).
  L'INDEX DES VERDICTS de docs/TEST-ULTIME/SZENARIEN.md fait foi (lignes 48/49).
STATUS=TICK CLOS, 17.08.2026 — **TEST 48 CLOS (PASS-JOUÉ)**. n°232 corrigé,
  déployé, re-mesuré dans les CINQ langues ; sol entièrement rendu.
LAST_CLOSED=TEST 48. n229 ✔ n230 ✔ n231 ✔ **n232 ✔** ; les deux clauses jouées.
  n°232 : « Abschluss » lu dans son sens scolaire. Balayage de famille →
  **25 lignes** de src/i18n.auto.js (5 chaînes × 5 langues), pas les 10
  annoncées : les 3 phrases du bloc Monatsabschluss, « offene Punkte … im
  Abschluss vermerkt », et le bouton `🔒 Kontrolle abschließen` de la
  Präsenzkontrolle (« Inspection complète » → « Clore le contrôle », qui nomme
  enfin l'acte de sa confirmation). Valeur attendue prise sur la convention
  DÉJÀ JUSTE de l'app (`Monats-Abschluss je Mitarbeiter` = clôture · closing ·
  kapanış · zamknięcie · închidere), jamais sur le code corrigé.
  Re-mesuré en prod : August clos photo 88,00 € → Std T14-MA-B=18 → vivant
  709,29 €, écart **+621,29 €** nommé dans les 5 langues aux MÊMES chiffres ;
  Somme restée 709,29 € — **un mot ne déplace pas un euro**. Preuve :
  local/n232-remesure-cinq-langues.txt + t48-n232-avant-1..3 / -apres-1..5.
NEXT_DEFECT=n233 (nextN = 233 ; aucun défaut ouvert sans banc).
LAST_COMMIT=voir git log — commit de clôture du n°232 / TEST 48
LAST_BUILD=index-CAnXTKTm.js (déployé et relu dans le DOM ce tick)
AUTH_STATE=AUTHENTIFIÉ (profil navigateur persistant), Administrator.
  ⚠ Pièges : le module Lohn-Monat (Prüfassistent + Monatsabschluss) s'ouvre par
  la latérale **« Lohn (automatisch) »/« Paie automatique »** — l'entrée
  « Lohn-Monat » mène au LEGACY, sans bloc de clôture. `:text-is` échoue là où
  `has-text` passe : préfixer `aside.side div.side-grp-items`. Sélecteur avec
  ö/ü ne matche pas. Std : UN `fill` sur `table.tbl.loehne tbody
  tr:has-text(...)` (l'index nth-child, lui, bouge). Captures jpeg + viewport
  après `scrollIntoView`, tombent à la RACINE → déplacer dans local/ ;
  `browser_take_screenshot` peut rendre TimeoutError : re-tenter, ça passe.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 (FG sans adresse) · 16 (state:qualis
  vide) · 23 (toast 2600 ms) · 24 (matériel jour NON annulé) · 46 (urlaub:false)
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=aucun OPEN (2 lignes RESERVE : TEST 16, TEST 24).
STALE_PASSES=aucun. Revalidation après n232 au PASS-REGISTRY : aucune fonction
  de calcul touchée, montants identiques au tick n231 au centime.
FLAKY_BLOCKERS=aucun. Suite : 490 fichiers / 7614 tests, 1 échec —
  `interaktion.cloche-tous-profils` « Test timed out » — rejoué ISOLÉ 27/27
  verts en 1,97 s. Artefact de charge connu, 3e occurrence, consigné au FLAKY.
NEXT_ACTION=ouvrir le **TEST 49** (Ausfallschicht payées et non payées dans la
  paie). Sol : SZ=50, Std de T14-MA-B VIDE, **août 2026 ROUVERT** (motif tracé),
  Somme 88,00 €, langue **DE**. Objet conservé : P-TEST48-ZUSCHLAG (So 23.08.26).
