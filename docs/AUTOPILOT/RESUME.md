PROTOCOL=v6
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 48 — ZUSCHLÄGE, **encore OUVERT**, mais plus sur la clause F.
  L'INDEX DES VERDICTS de docs/TEST-ULTIME/SZENARIEN.md fait foi (ligne 48).
STATUS=TICK CLOS, 17.08.2026 — clause F JOUÉE et PROUVÉE ; deux défauts neufs
  nommés (n231, n232) ; sol entièrement rendu et re-mesuré.
LAST_CLOSED=TEST 47. Au TEST 48 : n229 ✔ n230 ✔ ; **clause F prouvée** par un
  différentiel A→B→A' pris SUR LE BLOC MONATSABSCHLUSS (c'était l'erreur des
  captures f1/f2). A : août clos, photo 709,29 € = vivant. B : Konditionen
  SZ 50 %→100 % → photo **709,29 € INTACTE**, vivant 759,91 €, écart NOMMÉ
  (+50,62 €). A' : SZ remis à 50 → vivant 709,29 €, « ✓ Unverändert seit dem
  Abschluss », alerte éteinte — donc l'alerte n'est pas un verrou, ET le taux
  est prouvé restauré par reconstruction du chiffre, pas par affirmation.
NEXT_DEFECT=n233 (nextN = 233 ; n231 et n232 sont OUVERTS, sans banc).
  **n231** — famille (ii) : dans l'état B (mois CLOS), les DEUX portes
  d'export sortent 759,91 € contre une photo à 709,29 €, sans nommer ni la
  clôture ni l'écart (DATEV `8101;…;101.25` · CSV `"Summe";…;759.91`).
  `logic.js` (csvMonat l.536, datevZeilen l.572, csvDatev l.609) ne lit jamais
  l'état de clôture. La règle n'est pas inventée : l'app l'écrit elle-même —
  « Beim Schließen wird ein Stand festgehalten — danach ist jede Abweichung
  sichtbar statt unbemerkt. » Preuve : local/n231-exports-mois-clos-759-91.txt
  **n232** — « Abschluss » traduit en diplôme/graduation dans les 5 langues,
  sur la phrase même qui alerte. 10 lignes de src/i18n.auto.js (1656/1658 ·
  6053/6055 · 10446/10448 · 14847/14849 · 19217/19219). Borné à 2 chaînes.
LAST_COMMIT=voir git log — commit de clôture de la clause F
LAST_BUILD=index-wQqmnooE.js (aucun code touché ce tick : rien à redéployer)
AUTH_STATE=AUTHENTIFIÉ (profil navigateur persistant), Administrator.
  ⚠ Pièges confirmés ce tick : un sélecteur contenant ö/ü (`:text-is("Stunden‐
  löhne")`) ne matche PAS — passer par `:has-text("Stundenl")`. Le champ Std
  se remplit en UN `fill` : `pressSequentially` a été collapsé par React en
  « 1 » au lieu de « 18 ». Les captures PNG plein écran expirent à 5 s → jpeg,
  viewport, APRÈS `scrollIntoView` du bloc visé. Un clic d'onglet peut rendre
  TimeoutError « waiting for scheduled navigations » alors que le clic A eu
  lieu : mesurer avant de re-cliquer.
OPEN_RESERVES=TEST 11 · TEST 12 · TEST 16 (state:qualis vide) · TEST 23
  (toast 2600 ms) · TEST 24 (matériel jour NON annulé) · TEST 8 · TEST 10 ·
  TEST 15 (FG sans adresse) · TEST 46 (7× urlaub:false pré-trace)
REOPENED_CHAINS=aucune (phase 2 non entamée)
REOPENED_AXES=aucun (phase 3 non entamée)
OPEN_RETESTS=aucun OPEN.
STALE_PASSES=aucun (aucun code touché ce tick).
FLAKY_BLOCKERS=aucun. L'état B a été rejoué DEUX fois (écran puis exports) :
  mêmes chiffres au centime — la mesure n'est pas un aléa.
NEXT_ACTION=corriger **n231** puis **n232**, puis clore le TEST 48. Le sol est
  rendu : SZ=50, Std de T14-MA-B VIDE, **août 2026 ROUVERT** (motif tracé au
  Verlauf), Somme du mois 88,00 €. Rejouer la clause F après correctif exige
  de re-clore août — le chemin réversible existe (« Monat wieder öffnen »).
  ⚠ n231 touche MONEY et SINGLE_SOURCE (INVARIANTS.md : brèche ouverte, MONEY
  repassé PARTIAL) et rouvrira la charnière du TEST 53.
