PROTOCOL=v6
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 48 — ZUSCHLÄGE (prochain à jouer ; TEST 47 CLOS).
  L'INDEX DES VERDICTS de docs/TEST-ULTIME/SZENARIEN.md fait foi.
STATUS=TICK CLOS, 17.08.2026.
LAST_CLOSED=TEST 47 (PASS-JOUÉ, n227+n228 corrigés/re-mesurés).
  n227 : le compte AZK bougeait sur des mois SANS saisie humaine (Feiertage
  auto-générés : −192 h fantômes) et le journal ne parcourait pas les mêmes
  mois que la chaîne (panneau −192→−224,5 vs journal 0→−32,5). Autorité
  unique posée dans nachweisMonat (azk `nichtGefuehrt`), 4 lecteurs alignés.
  n228 : vider le champ Vormonat écrivait un 0 MANUEL sans retour possible ;
  désormais champ vidé au blur = mémo détruit + « wieder automatisch
  (Kette) » tracé ; un 0 tapé reste un 0 voulu. Re-mesuré différentiel
  A→B→A sur build Ct3T4wQJ. DÉCISION : rétroactivité du volume sur mois
  NON clos = design assumé (l'écran l'annonce) — verrou à juger au TEST 53.
NEXT_DEFECT=n229
LAST_COMMIT=voir git log — commit de clôture du tick T47
LAST_BUILD=index-Ct3T4wQJ.js (chunk lu dans le DOM en prod après deploy)
AUTH_STATE=AUTHENTIFIÉ (profil navigateur persistant), Administrator.
  « Profil wählen » = choix de profil, pas une déconnexion. Le serveur
  navigateur perd parfois la page (about:blank) → re-naviguer + 2,5 s.
  ⚠ Verlauf : le champ « Person … » N'est PAS la recherche — le vrai champ
  est « Suchen (Aktion, Grund, Bezug) … » (piège du 17.08).
OPEN_RESERVES=TEST 11 · TEST 12 · TEST 16 (state:qualis vide) · TEST 23
  (toast 2600 ms) · TEST 24 (matériel jour NON annulé) · TEST 8 · TEST 10 ·
  TEST 15 (FG sans adresse) · TEST 46 (7× urlaub:false pré-trace : donnée
  réelle, décision métier à Wilfrid)
REOPENED_CHAINS=aucune (phase 2 non entamée)
REOPENED_AXES=aucun (phase 3 non entamée)
OPEN_RETESTS=aucun OPEN. T45/T46 revalidés VALID au tick T47 (azkMonat et
  les moteurs d'argent INCHANGÉS ; voisins re-joués : Nachweis sol +
  Lohn-Monat 88,00 €). ⚠ chiffres Vormonat du ledger T46 (−192/−222)
  PÉRIMÉS par n227 — les Soll/Ist/Abbau du mois tenu restent exacts.
STALE_PASSES=aucun.
FLAKY_BLOCKERS=aucun. 4ᵉ occurrence famille charge (1 timeout kollision-cas
  sous 486 fichiers, 7/7 vert seul) — FLAKY.md.
NEXT_ACTION=jouer TEST 48 (ZUSCHLÄGE : nuit, dimanche, férié, cumuls — et
  « une règle modifiée ne réécrit PAS les mois clos »). Lire VERBATIM.
  Matériel : zuschlaegeFuer, ZuschlagConfig (règles+feiertage, tracé n226),
  module abschluss (schnappschuss/Abweichung) pour la clause « mois clos ».
