# RESUME — capsule autopilot · réécrite à chaque tick

    phase    P1 (acceptation 60 tests)
    cursorA  34          # TEST 1..33 clos dans ledgerA
    axisB    —           # phase 2 pas ouverte
    nextN    139         # n133..n138 pris
    tick     TEST 33 CLOS · PASS après n°138

## Unité en cours

TEST 34 — Tank-Anfrage avec plusieurs PDF. Spec VERBATIM :
upload PDF 1/2/3 · stockage · suppression AVANT envoi · consultation APRÈS
envoi · lien avec la même Anfrage.
Écran : Kraftstoff / Tank-Anfragen. Rien encore joué sur ce test.

    spec = $SCRATCH/spec60.txt  (extraite du .jsonl de session : plus long
           message utilisateur contenant « TEST 60 »)
    lire : awk '/# TEST 34/,/# TEST 35/' $SCRATCH/spec60.txt

Bloc suivant : 34→38 Kraftstoff (PDF, OCR, blocage sans confirmation,
adresses, Belegverlust).

## Mesuré ce cycle (chiffres, pas adjectifs)

    T22  15 / 16 / 17 €/h     T25  80 h → 85 h suivi partout
    T26  StKl 3→5 tracée      T27  AZK Abbau −72,5 · davor 0 · danach −72,5
    T28  SZ 50→60 % : 82,50 → 99,00 € ; total 247,50 → 264,00 €
    T29  Storniert ✗✗✗✗ · Ausfall bezahlt ✓✓✗✗
    T30  circuit Klärung complet, ordre forcé
    T31  Fixgehalt 3000 € inchangé à 6 h contre 168 h de Soll
    T32  même MA : chantier 7,5 h → 247,50 € (22 €/h + SZ) · bureau 4 h →
         60,00 € (= 4 × 15 €, Grundlohn nu). Séparation prouvée.
    T33  112,50 + 52,50 = 165,00 ; SZ 50 % = 82,50 ; total 247,50 €

## État navigateur

    url      https://josan-cockpit.de   onglet « seed »   chunk index-h3fYqMKh.js
    profil   Master / Administrator (wilfried_r@yahoo.fr) — profil D'ORIGINE,
             jamais changé, rien à restaurer
    session  ouverte, aucun identifiant saisi (I1 respecté)
    PIÈGE    le service worker sert l'ancien JS après deploy :
             getRegistrations() → r.update() → location.reload(true), puis
             VÉRIFIER le nom du chunk avant de mesurer.

## En vol

    jobs bg      aucun · non commité  aucun
    objets test  T4-MA-STORNO (Teilzeit 80 h, Grundlohn 15, Zusatz 100 SI +7,
                   4 h de bureau validées le 10.08)
                 T14-MA-B (Büro Fixgehalt 3000 €, Soll 168 h, 6 h validées,
                   5 jours d'Urlaub 24→28.08, AUCUN Grundlohn — c'est le cas du n°138)
                 T14-MA-C (Grundlohn 15, Zusätze 100:0 150:1 400:2, StKl 5)
                 Baustellen T4-* T10-* T11-* T12-* T14-* T18-* T19-*
                 semaines KW32/33/34, KW07-2027, 2028, 2036, 2076
                 4 contrats FINALTEST · 1 Fall Klärung libéré (T4-MA-STORNO)
                 1 entrée Büro orpheline : maId 22zxqsj, 7,5 h, 135,00 €

## Réserves ouvertes (jamais PASS)

    T26  pas de Monatsabschluss : un taux changé rejoue les mois payés.
    T30  la question part au RÔLE, pas à une personne choisie.
    T32  « Gesamt » absent VOLONTAIREMENT (Wortlaut n°143, BueroTab.jsx:258).
         Le test le demande, la décision l'interdit. Arbitrage à Wilfrid.
    S-135 / S-136  réserve serveur — ne jamais déclarer PASS.

## Trois derniers commits

    cb8fac7  DEFAUT n138 : un zero de paie dit desormais pourquoi il est zero
    30f5220  TEST 32 : PASS sur la separation, divergence assumee sur Gesamt
    e4ec732  TEST 31 (Buerolohn) : PASS — le fixe ne suit pas les heures

## Leçons du cycle

1. **Quatre fois le même défaut en une nuit** — n°129, n°134 (1re version),
   n°136, n°137 : une donnée rangée dans un champ que personne ne rend, ou un
   identifiant présenté comme un nom. Vérifier QUEL champ l'afficheur lit,
   AVANT d'écrire ; relire À L'ÉCRAN après.
2. **Lire les quatre lignes au-dessus avant de corriger.** Au TEST 32 j'allais
   réintroduire la colonne « Gesamt » que le Wortlaut n°143 avait fait retirer.
   Le commentaire était juste là. Ne pas corriger était la bonne action.
3. **Le voisin qui parle déjà.** Deux fois (n°133, n°138), la bonne correction
   existait à quelques lignes : le barème affichait son héritage, l'AZK
   expliquait son silence. Chercher d'abord si l'écran sait déjà le faire ailleurs.
