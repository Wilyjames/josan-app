# RESUME — capsule autopilot · réécrite à chaque tick

    phase    P1 (acceptation 60 tests)
    cursorA  32          # TEST 1..31 clos dans ledgerA
    axisB    —           # phase 2 pas ouverte
    nextN    138         # n133..n137 pris
    tick     TEST 31 CLOS · PASS après n°137

## Unité en cours

TEST 32 — pas encore ouvert. Lire la spec VERBATIM avant de jouer :
`awk '/# TEST 32/,/# TEST 33/' $SCRATCH/spec60.txt`
(la spec des 60 tests a été extraite du transcript vers
`$SCRATCH/spec60.txt` — si absente, la ré-extraire du .jsonl de session,
c'est le plus long message utilisateur contenant « TEST 60 ».)

## Mesuré sur les unités closes ce cycle (chiffres, pas adjectifs)

    TEST 22  15 / 16 / 17 €/h  (Grundlohn 15 + Zusatz 0/1/2)
    TEST 25  Teilzeit 80 h porté à 85 → menu « Teilzeit 80 h → 85 h »
    TEST 26  StKl 3→5 tracée : « steuerklasse geaendert · 3 → 5 »
    TEST 27  80 h contrat, 7,5 h faites → AZK Abbau −72,5 · davor 0 · danach −72,5
    TEST 28  SZ 50→60 % → Nachweis 82,50 € → 99,00 € ; total 247,50 → 264,00 €
    TEST 29  statusWirkung : Storniert ✗✗✗✗ · Ausfall bezahlt ✓✓✗✗
    TEST 30  circuit Klärung joué : Fall → Frage → Antwort → geklärt → freigegeben
    TEST 31  Fixgehalt 3000 € inchangé à 6 h saisies contre 168 h Soll

## État navigateur

    url      https://josan-cockpit.de   onglet « seed »
    profil   Master / Administrator (wilfried_r@yahoo.fr) — profil D'ORIGINE,
             aucun changement de profil effectué, rien à restaurer
    session  ouverte, aucun identifiant saisi (I1 respecté)

## En vol

    jobs bg      aucun
    non commité  aucun (ledger TEST 31 à committer avec le tick)
    objets test  T4-MA-STORNO (contrat Teilzeit 80 h posé, Grundlohn 15, Zusatz 100 SI +7)
                 T14-MA-B (Büro : Fixgehalt 3000 €, Soll 168 h, 1 journée 6 h validée)
                 T14-MA-C (Grundlohn 15, Zusätze 100:0 150:1 400:2, StKl 5)
                 Baustellen T4-* T11-* T12-* T14-* T18-* T19-*
                 semaines KW32/33/34, KW07-2027, 2028, 2036, 2076
                 4 contrats FINALTEST · 1 Fall Klärung libéré (T4-MA-STORNO)

## Réserves ouvertes (jamais PASS)

    TEST 26  pas de Monatsabschluss : un taux changé rejoue les mois payés.
             Décision métier, pas correction technique.
    TEST 30  la question part au RÔLE (dispo:einsatzleiter), pas à une personne
             choisie. Le test demandait de sélectionner l'Einsatzleiter.
    S-135 / S-136  réserve serveur — ne jamais déclarer PASS.

## Trois derniers commits

    6783fd5  DEFAUT n137 : un identifiant ne se fait plus passer pour un nom
    98821f9  TESTS 28 a 30 : PASS — et le defaut n136, troisieme fois le meme
    efa60f9  TESTS 21 a 27 : PASS — dont trois corrections (n133, n134, n135)

## Leçon du cycle

Trois fois le même défaut en une nuit — n°129, n°134 (1re version), n°136, puis
n°137 : **une donnée rangée dans un champ que personne ne rend, ou un
identifiant présenté comme un nom.** Avant d'écrire une trace, vérifier QUEL
champ l'afficheur lit. Après l'avoir écrite, la relire À L'ÉCRAN.
