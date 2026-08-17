PROTOCOL=v6
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 48 — ZUSCHLÄGE, **encore OUVERT**. L'INDEX DES VERDICTS de
  docs/TEST-ULTIME/SZENARIEN.md fait foi (ligne 48 = OUVERT).
STATUS=TICK CLOS, 17.08.2026 — tick d'ADOPTION (le tick précédent avait été
  tué par la limite d'usage après le deploy, avant tout ledger).
LAST_CLOSED=TEST 47. Au TEST 48 : n229 CLOS (PASS-JOUÉ, re-mesuré ce tick).
  n229 : le régime « ÜZ ausbezahlt » privait le compte SANS jamais payer la
  majoration — le Nachweis annonçait « ÜZ 25 % · 5 h · 22,50 € », l'écran de
  paie, le CSV, le DATEV, le PDF ne la connaissaient pas. Autorité unique
  posée `lib/lohn.js#ueberzeitZuschlagFuer`, lue par nachweisMonat +
  berechneLohnMonat + maVerlauf(mois) + legacy LohnMonatView(+DATEV).
  Re-mesuré en prod : 22,50 € aux trois surfaces, ligne DATEV
  `8102;Überzeit (ÜZ);5.00;22.50`, différentiel azk → −22,50 € et Aufbau +45.
NEXT_DEFECT=n230 (déjà mesuré, NON corrigé — voir ci-dessous), puis n231.
LAST_COMMIT=voir git log — commit d'adoption du tick T48-n229
LAST_BUILD=index-DiQc1xYb.js (chunk relu dans le DOM en prod ce tick)
AUTH_STATE=AUTHENTIFIÉ (profil navigateur persistant), Administrator.
  « Profil wählen » = choix de profil, pas une déconnexion. Le serveur
  navigateur a redémarré une fois ce tick (« Browser is already in use » →
  about:blank) : re-naviguer, la session Josan survit, les écritures déjà
  faites étaient persistées.
  ⚠ Verlauf : le vrai champ de recherche est « Suchen (Aktion, Grund,
  Bezug) … », pas « Person … » (piège du 17.08).
OPEN_RESERVES=TEST 11 · TEST 12 · TEST 16 (state:qualis vide) · TEST 23
  (toast 2600 ms) · TEST 24 (matériel jour NON annulé) · TEST 8 · TEST 10 ·
  TEST 15 (FG sans adresse) · TEST 46 (7× urlaub:false pré-trace)
REOPENED_CHAINS=aucune (phase 2 non entamée)
REOPENED_AXES=aucun (phase 3 non entamée)
OPEN_RETESTS=aucun OPEN. T44/T45/T46/T47 revalidés VALID ce tick (rateFor,
  zusatzFuer, kategorienLohn, azkMonat INCHANGÉS ; sol re-joué : Lohn-Monat
  `2× ohne Satz · 15:00 · 0,00 €`, Somme 88,00 €).
STALE_PASSES=aucun.
FLAKY_BLOCKERS=aucun. La capture `t48-e2` du tick tué est BLANCHE (canevas
  défaillant) — refaite ce tick sous `t48-e2b`. Un nom de fichier ne prouve
  rien : ne jamais clore sur une capture non relue.
NEXT_ACTION=corriger **n230** puis clore le TEST 48. n230 : le Stundenzettel
  et le DATEV disent 355,79 €, l'écran de paie/CSV/PDF/Excel disent
  355,78 € — `lib/lohn.js#zuschlaegeFuer` rend des euros NON arrondis ;
  `nachweisMonat` arrondit par ligne puis additionne, `lohnVoll` additionne
  puis arrondit. Poser UN arrondi (au centime, par ligne d'argent — c'est
  ce que paient DATEV et le Stundenzettel), banc n230 UNIT+KETTE, puis
  REJOUER la clause F du TEST 48 : mois clos → photo intacte pendant qu'une
  règle change, écart NOMMÉ (les captures f1/f2 montrent le calcul vivant,
  PAS le bloc Monatsabschluss — la moitié de la preuve manque). Le mois
  d'août est actuellement OUVERT (« 16 OFFEN »).
