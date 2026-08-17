PROTOCOL=v6
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 48 — ZUSCHLÄGE, **encore OUVERT** sur sa SEULE clause F.
  L'INDEX DES VERDICTS de docs/TEST-ULTIME/SZENARIEN.md fait foi (ligne 48).
STATUS=TICK CLOS, 17.08.2026 — n230 corrigé, déployé et re-mesuré en prod.
LAST_CLOSED=TEST 47. Au TEST 48 : n229 CLOS + **n230 CLOS** (PASS-JOUÉ).
  n230 : le Stundenzettel/DATEV disaient 355,79 € là où l'écran de paie, le
  CSV, le PDF et l'Excel disaient 355,78 €. Cause : DEUX arrondis pour UN
  fait — le Nachweis arrondissait chaque ligne de Lohnart puis additionnait,
  les portes de paie additionnaient l'exact puis arrondissaient. Décision :
  la ligne d'argent est la ligne de Lohnart DU MOIS, arrondie UNE fois au
  centime (`lib/lohn.js#geldLinie`) ; un total n'est que la somme de ses
  lignes déjà arrondies. Second volet trouvé EN re-mesurant et corrigé dans
  le même acte : un total AFFICHÉ est la somme de ce que sa ligne affiche
  (`einsatzAnzeigeTotal`) — la ligne dépliée disait 198,28 € sous ses propres
  puces 12,66 + 50,63. Re-mesuré : **621,29 € au Nachweis = à l'écran = au
  CSV = somme des Lohnarten DATEV (270.00+288.00+12.66+50.63)**.
NEXT_DEFECT=n231 (aucun défaut ouvert ; nextN = 231).
LAST_COMMIT=voir git log — commit de clôture n230
LAST_BUILD=index-wQqmnooE.js (chunk relu dans le DOM ; le service worker
  servait encore ClcR357r — purger `caches` puis recharger, sinon on mesure
  l'ancien code en croyant mesurer le neuf)
AUTH_STATE=AUTHENTIFIÉ (profil navigateur persistant), Administrator.
  ⚠ Pièges de navigation confirmés ce tick : `button:has-text("Nachweis")`
  attrape d'abord « Leistungsnachweise » dans la barre latérale — utiliser
  `button:text-is(...)`. Le dépliage d'une ligne Lohn-Monat se clique sur la
  DERNIÈRE cellule (`td:last-child`), ce n'est pas un bouton.
  Les captures PNG plein écran expirent à 5 s : passer en `jpeg`.
OPEN_RESERVES=TEST 11 · TEST 12 · TEST 16 (state:qualis vide) · TEST 23
  (toast 2600 ms) · TEST 24 (matériel jour NON annulé) · TEST 8 · TEST 10 ·
  TEST 15 (FG sans adresse) · TEST 46 (7× urlaub:false pré-trace)
REOPENED_CHAINS=aucune (phase 2 non entamée)
REOPENED_AXES=aucun (phase 3 non entamée)
OPEN_RETESTS=aucun OPEN. T44/T45/T46/T47 + n229 revalidés VALID ce tick
  (rateFor, zusatzFuer, kategorienLohn, azkMonat, ueberzeitZuschlagFuer
  INCHANGÉS — n230 ne change ni un taux ni une heure, seulement le NIVEAU
  d'arrondi). Voisin latéral re-joué : T4-MA-STORNO 88,00 € inchangé.
STALE_PASSES=aucun.
FLAKY_BLOCKERS=aucun. 5e occurrence de la famille « timeout sous charge »
  consignée au FLAKY.md, avec sa preuve différentielle : 5 passes complètes
  du MÊME code → 10, 0, 6, 2, 0 échecs, tous `timed out in 5000ms`, et un
  ENSEMBLE DE FICHIERS QUI CHANGE À CHAQUE PASSE. Sous-cas à retenir : un
  `vi.waitFor` qui expire s'affiche « expected [] to have length 1 » — lire
  la liste FAIL en entier avant de conclure à une régression.
NEXT_ACTION=jouer la **clause F du TEST 48** et clore le test : clore août,
  changer un taux de Zuschlag, prouver que la photo du mois CLOS reste à
  621,29 € pendant que le calcul vivant bouge, et que l'écart est NOMMÉ —
  la preuve doit montrer le bloc **Monatsabschluss**, pas le calcul vivant
  (l'erreur des captures f1/f2). ⚠ AVANT/APRÈS : la sonde est ENCORE EN
  PLACE — `T14-MA-B` porte `Std = 18` (écran Stundenlöhne, 1re colonne).
  Sol à restaurer en fin de clause F : Std vidé → `2× ohne Satz · 15:00 ·
  0,00 €` et Somme du mois 88,00 €.
