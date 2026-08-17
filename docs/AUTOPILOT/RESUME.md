PROTOCOL=v6
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 47 — AZK (prochain à jouer ; TEST 46 CLOS).
  L'INDEX DES VERDICTS de docs/TEST-ULTIME/SZENARIEN.md fait foi.
STATUS=TICK CLOS, 17.08.2026.
LAST_CLOSED=TEST 46 (PASS-JOUÉ, n226 corrigé/re-mesuré).
  n226 : les écrans de réglage de paie (grille n°104, %-Sätze, Stundensätze,
  Pausen, Konfig — module KonditionenTab ; Zuschlag-Regeln + Feiertage +
  Pausenregel — legacy) écrivaient l'état SANS journal (famille iii, comme
  n134). Corrigé : journal/spur partout, sujet dans `ref`. Re-mesuré build
  Ces0J63c : filtre « absenz » 0 → 2 Einträge sur un geste réel re-joué.
  Constat conservé : 7 surcharges urlaub:false (non-Vollzeit) SANS auteur —
  données réelles antérieures à la trace, PAS touchées (réserve, décision
  métier à Wilfrid : garder ou « Standard » ×7).
NEXT_DEFECT=n227
LAST_COMMIT=voir git log — commit de clôture du tick T46
LAST_BUILD=index-Ces0J63c.js (chunk lu dans le DOM en prod après deploy)
AUTH_STATE=AUTHENTIFIÉ (profil navigateur persistant), Administrator.
  « Profil wählen » = choix de profil, pas une déconnexion. 17.08 : le
  serveur navigateur perd la page (about:blank) SPONTANÉMENT plusieurs fois
  par tick → re-naviguer + attendre 2,5 s + reprendre le profil suffit.
OPEN_RESERVES=TEST 11 · TEST 12 · TEST 16 (state:qualis vide) · TEST 23
  (toast 2600 ms) · TEST 24 (matériel jour NON annulé) · TEST 8 · TEST 10 ·
  TEST 15 (FG sans adresse) · TEST 46 (7× urlaub:false pré-trace : donnée
  réelle, décision métier)
REOPENED_CHAINS=aucune (phase 2 non entamée)
REOPENED_AXES=aucun (phase 3 non entamée)
OPEN_RETESTS=aucun OPEN (2 RESERVE). T43/T44/T45 revalidés VALID au tick
  T46 (moteurs de paie inchangés ; voisin Lohn-Monat sol re-joué : 88,00 €).
STALE_PASSES=aucun.
FLAKY_BLOCKERS=aucun. 3ᵉ occurrence famille charge (12 timeouts + 2
  ASSERTIONS DE DURÉE audit.last-200) — 141/141 verts seuls, liste FAIL
  relue intégralement, FLAKY.md. Un verdict de perf ne se prend JAMAIS sur
  la passe complète.
NEXT_ACTION=jouer TEST 47 (AZK : alimentation, retrait, solde, report —
  cohérent avec les heures réellement travaillées). Lire la section VERBATIM.
  Matériel : vertrag.js#azkMonat/azkKette, Nachweis AZK (Soll/Ist/Abbau/
  Journal), sonde T14-MA-B. ⚠ Observation T46 : le réglage de volume
  s'applique RÉTROACTIVEMENT à toute la chaîne AZK (Vormonat −192 → −222) —
  à juger à cette unité.
