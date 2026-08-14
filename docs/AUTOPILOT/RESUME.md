# RESUME — capsule autopilot · réécrite à chaque tick

    phase    P1 (acceptation 60 tests)
    cursorA  44          # 1..35, 37..43 clos · TEST 36 NON CONCLU
    nextN    144         # n133..n143 pris
    tick     TEST 43 CLOS · PASS (3 cas joués)

## Unité en cours — TEST 44 (Refus du matériel)

    spec : awk '/# TEST 44/,/# TEST 45/' $SCRATCH/spec60.txt
    (si le fichier a disparu : ré-extraire du .jsonl de session — plus long
     message utilisateur contenant « TEST 60 »)

    TERRAIN DÉJÀ EN PLACE, tout est prêt pour ce test :
      · `uebergabeBestaetigen` accepte voll / teilweise / **abgelehnt**,
        motif OBLIGATOIRE pour les deux derniers, reliquat renvoyé au Lager.
      · depuis le n°142, un transfert naît en `uebergabeArt: "depot"` → il
        ATTEND une confirmation, donc il est refusable.
      · 4 `P-TEST40-Kegel` sont sur **T12-C** au nom d'**Alex Nguefack**
        (transfert du TEST 43, non planifié + motif d'écart) → c'est LE cas
        à refuser depuis sa vue Mitarbeiter.
    écran : vue Mitarbeiter d'Alex Nguefack → Material → la carte en attente.

## À REPRENDRE AUSSI — TEST 36 (non conclu)

Règle correcte (`KraftstoffAnfrage.jsx:221`) : Schicht non confirmée →
blocage + message + retour étape ①. Jamais ATTEINTE.

    action : créer une Schicht NEUVE (elle naît « offen ») via Wochenplan →
    « + Schicht », puis vue Mitarbeiter → Anträge → Kraftstoff → Neue Anfrage.
    à établir : pourquoi la Schicht non confirmée de T14-MA-C (23.08) n'est PAS
    proposée dans l'assistant. Piste : `e.wirk.fuel` (hooks.js:181) exclut
    Storniert/Ausfall — vérifier son statut réel AVANT de conclure.

## Défauts corrigés cette session

    n133 taux hérité invisible → 15/16/17 €/h    n134 paie sans trace au Verlauf
    n135 « 7.5 » au lieu de « 7,5 »              n136 UUID au lieu du sujet (38 émissions)
    n137 un ID affiché comme un nom sur la paie  n138 zéro de paie sans motif
    n139 Tank-Anfrage : un seul document         n140 le repli géo rouvrait la frontière
    n141 statut auto sans dire « QR · »          n142 transfert sans confirmation NI notification
    n143 transfert enfermé dans un écran de rapport

## État navigateur

    url      https://josan-cockpit.de · onglet « seed » · chunk index-CdEzriSi.js
    profil   Master / Administrator — profil D'ORIGINE, jamais changé
    session  ouverte, aucun identifiant saisi (I1 respecté)
    PIÈGE    service worker : après deploy → getRegistrations() → r.update() →
             location.reload(true), puis VÉRIFIER le nom du chunk chargé.
    PIÈGE    un toast disparaît avant d'être lu → le capturer dans la MÊME
             évaluation que le clic (boucle de ~3 s), sinon le refus est muet.

## Objets de test en production (nettoyage de fin de campagne)

    P-TEST40-Kegel   article lager, 10 Stück — 6 au Lager, **4 sur T12-C au nom
                     d'Alex Nguefack**, en attente de confirmation (depot)
    ligne plan       1 position matériel `P-TEST40-Kegel` sur T12-A, KW 07/2027
    Kraftstoff       1 Anfrage en attente (T10-BAU-CONFIRM, 6,98 €, 3 PDF) ·
                     1 Rückzahlung « fehlendes Geld » · compte T4-MA-STORNO −6,98 €
    T4-MA-STORNO     Teilzeit 80 h · Grundlohn 15 · Zusatz 100 SI +7 · 4 h bureau ·
                     Schicht T12-A passée STORNIERT
    T14-MA-B         Büro Fixgehalt 3000 € · 6 h validées · Urlaub 24→28.08 ·
                     AUCUN Grundlohn (le cas du n°138)
    T14-MA-C         Grundlohn 15 · Zusätze 100:0 150:1 400:2 · StKl 5
    Baustellen       T4-* T6-* T8-* T10-* T11-* T12-* T14-* T18-* T19-*
    semaines         KW32/33/34/35, KW07-2027, 2028, 2036, 2076
    divers           4 contrats FINALTEST · 1 Fall Klärung libéré ·
                     1 entrée Büro orpheline (maId 22zxqsj, 7,5 h, 135,00 €)

## Réserves ouvertes (jamais PASS)

    T26  pas de Monatsabschluss : un taux changé rejoue les mois payés.
    T30  la question de Klärung part au RÔLE, pas à une personne choisie.
    T32  « Gesamt » absent VOLONTAIREMENT (Wortlaut n°143, BueroTab.jsx:258).
    T35  PASS-MESURE : l'OCR de bout en bout demande une vraie photo.
    T38  PASS-MESURE : l'écran demande une transaction carburant complète.
    T41  PASS-MESURE : attribution/retour/refus/défaut non joués sur le workflow.
    S-135 / S-136  réserve serveur.

## Trois derniers commits

    1491190  TEST 43 (destinataire du materiel) : PASS — les trois cas joues
    cfad640  ledger : TEST 42, les deux defauts trouves par Wilfrid apres le PASS
    d468f5a  DEFAUT n143 : le transfert n est plus enferme dans un ecran de rapport

## Leçons

1. **« not found » ≠ « absent ».** J'ai conclu qu'aucun bouton d'Umbuchung
   n'existait parce que `grep umbuch` ne rendait rien. La fonction s'appelle
   `transferBuchen`. Chercher le CONCEPT, pas le mot.
2. **Vérifier avant d'accuser** — « Gesamt » retiré volontairement (T32), une
   Anfrage légitime (T36), `angekommen` que l'app n'écrit pas (T40).
3. **Ne pas généraliser depuis le début d'une liste** — « les 24 articles à 0 »
   était faux, je n'avais lu que les ATWS.
4. **Ne pas bâcler une extraction JSX.** La première tentative a cassé le
   fichier ; `git checkout` puis reprise méthodique.
5. **Quand le propriétaire ne trouve pas sa fonction, elle est mal placée**
   (n°143) — l'ergonomie est un défaut mesurable, pas une opinion.
