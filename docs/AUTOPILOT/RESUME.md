PROTOCOL=v6
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 46 — VERTRAGSART ET LOHNSTEUER (prochain à jouer ; TEST 45 CLOS).
  L'INDEX DES VERDICTS de docs/TEST-ULTIME/SZENARIEN.md fait foi.
STATUS=TICK CLOS, 17.08.2026.
LAST_CLOSED=TEST 45 (PASS-JOUÉ, n223+n224+n225 tous corrigés/re-mesurés).
  n225 : les surfaces VERLAUF sommaient les seuls Einsätze — corrigé via
  nachweis.js#kategorienVerlauf (découverte des mois, SEUL pont) →
  maVerlauf (periodenKey sur k.datum) → écran/CSV/PDF + legacy maWochen +
  printLohnabrechnung (balayage famille). Re-mesuré build ChI6apXO :
  Verlauf = Lohn-Monat = 855,00 € au centime, Woche/Monat même Somme
  (1863,00), sol rendu (88,00 €, Vertrag/Std vides). buildGeld PAS touché
  (DÉCISION : marge par chantier = autre fait, cf. DATA-LINEAGE).
NEXT_DEFECT=n226
LAST_COMMIT=voir git log — commit de clôture du tick T45-D (n225)
LAST_BUILD=index-ChI6apXO.js (chunk lu dans le DOM en prod après deploy)
AUTH_STATE=AUTHENTIFIÉ (profil navigateur persistant), Administrator.
  Piège : « Profil wählen » = choix de profil, pas une déconnexion.
  17.08 : serveur navigateur relancé en cours de tick (onglet about:blank)
  → re-naviguer + reprendre le profil suffit, cookies sur disque.
OPEN_RESERVES=TEST 11 · TEST 12 · TEST 16 (state:qualis vide) · TEST 23
  (toast 2600 ms) · TEST 24 (matériel jour NON annulé) · TEST 8 · TEST 10 ·
  TEST 15 (FG sans adresse) · TEST 45 (URLAUB décoché des 7 contrats
  non-Vollzeit : pré-existant, constaté, pas touché)
REOPENED_CHAINS=aucune (phase 2 non entamée)
REOPENED_AXES=aucun (phase 3 non entamée)
OPEN_RETESTS=aucun OPEN (2 RESERVE). T43/T44/n224 revalidés VALID au tick
  T45-D (rateFor/berechneLohnMonat inchangés ; voisin Lohn-Monat re-joué
  aux deux états — PASS-REGISTRY).
STALE_PASSES=aucun.
FLAKY_BLOCKERS=aucun. (2ᵉ occurrence timeouts sous charge, AUTRES fichiers,
  même famille EXPLIQUÉE — 105/105 verts seuls, liste FAIL relue, FLAKY.md.)
NEXT_ACTION=jouer TEST 46 (Vertragsart et Lohnsteuer : chaque type de
  contrat · temps partiel et heures contractuelles · classe d'imposition ·
  effet sur le net). Lire la section VERBATIM dans TEST-ULTIME-COMPLET.md.
  Matériel utile déjà en place : grille n°104, vertrag.js, Steuerklasse
  (n°102, colonne DATEV/CSV), sonde T14-MA-B réutilisable (Stundenlöhne).
