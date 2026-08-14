# RESUME — capsule autopilot · réécrite à chaque tick

    phase    P1 (acceptation 60 tests)
    cursorA  42          # 1..35, 37..41 clos · TEST 36 NON CONCLU
    nextN    141         # n133..n140 pris
    tick     TEST 42 EN COURS — moitié jouée, à finir en premier

## À REPRENDRE EN PREMIER — TEST 42 (moitié faite)

FAIT : `P-TEST40-Kegel` (M-DAFD86) sorti du lager vers **T12-A**, 4 pièces,
porteur `T4-MA-STORNO`. Stock mesuré : **10/0 → 6 im Lager · 4 draußen**.
Trois clauses déjà couvertes — Einsatztabelle (la Baustelle vient du plan),
stock, responsable.

RESTE : le transfert **T12-A → T12-B**, puis emplacement, Baustelle,
historique, date, heure.

    chemin connu : Material → 📷 QR-Verfolgung → 📦 Artikel →
                   carte P-TEST40-Kegel → « Ausgeben / Zurücknehmen »
    TROUVE : il n'y a PAS de bouton Umbuchen dans Material — grep umbuch
             src/modules/material/ ne rend rien, et c'est normal.
             'umgebucht' est un STATUT posable dans l'Einsatzplanung
             (catalogue MAT_STATUS, lib/woche.js:187). Le transfert A -> B
             se joue donc au WOCHENPLAN, sur la ligne de materiel de la
             Baustelle : changer la Baustelle et poser 'umgebucht'.
    PREMIERE ACTION DE LA REPRISE : au Wochenplan KW 07/2027, la sortie QR
             des 4 Kegel vers T12-A N'APPARAIT PAS dans la vue de la semaine,
             et aucun select de statut materiel n'y est visible. Deux lectures,
             NON TRANCHEES : (a) normal — le materiel se PLANIFIE au plan,
             le QR enregistre les mouvements, deux objets distincts ;
             (b) defaut de synchronisation, et alors la clause « Einsatztabelle »
             du TEST 42 tombe. Trancher : planifier une ligne materiel sur
             T12-A au Wochenplan, puis regarder si la sortie QR s'y rattache.
    piège        : le menu latéral se déploie par-dessus l'écran après
                   certains clics — scroll to top et re-cibler.

## Puis — TEST 36

La règle EXISTE (`KraftstoffAnfrage.jsx:221`) : Schicht non confirmée →
blocage + message + retour étape ①. Je n'ai pas pu l'ATTEINDRE.

    action : créer une Schicht NEUVE (elle naît « offen ») via Wochenplan →
    « + Schicht », puis vue Mitarbeiter → Anträge → Kraftstoff → Neue Anfrage
    → la choisir → « Anfrage senden ». Le blocage doit apparaître.

    à établir : pourquoi la Schicht non confirmée de T14-MA-C (23.08,
    T18-BAU-NACH-KRANK) n'apparaît PAS dans l'assistant. Piste : `e.wirk.fuel`
    (hooks.js:181) exclut Storniert/Ausfall — vérifier son statut réel AVANT
    de conclure.

## Ensuite

    TEST 43  destinataire du matériel. Puis 44..60.

    spec = $SCRATCH/spec60.txt · lire : awk '/# TEST 43/,/# TEST 44/' …
    (si disparu : ré-extraire du .jsonl de session, plus long message
     utilisateur contenant « TEST 60 »)

## Défauts corrigés cette session

    n133  le taux hérité était invisible (placeholder « · »)   → 15/16/17 €/h
    n134  la paie changeait sans trace au Verlauf (8 portes)   → « 1 → 15 »
    n135  « Ist 7.5 h » au lieu de « 7,5 » sur le Stundenzettel
    n136  le journal affichait un UUID au lieu du sujet (38 émissions, 7 fichiers)
    n137  un ID s'affichait comme un nom sur la paie Büro      → ⚠ UNBEKANNT
    n138  un zéro de paie ne disait pas pourquoi il l'était
    n139  une Tank-Anfrage n'acceptait qu'un seul document     → 3 PDF + garde (0/3)
    n140  le repli de géocodage rouvrait la frontière          → REFUSÉ pays FR

## État navigateur

    url      https://josan-cockpit.de   onglet « seed »
    profil   Master / Administrator — profil D'ORIGINE, jamais changé
    session  ouverte, aucun identifiant saisi (I1 respecté)
    PIÈGE    service worker : après deploy, getRegistrations() → r.update() →
             location.reload(true), puis VÉRIFIER le nom du chunk chargé.

## Objets de test en production (nettoyage de fin de campagne)

    P-TEST40-Kegel       article lager, 10 Stück, Mindest 3 — dont 4 SORTIES
                         sur T12-A au nom de T4-MA-STORNO, a rentrer
    Kraftstoff           1 Anfrage en attente (T10-BAU-CONFIRM, 6,98 €, 3 PDF
                         TEST34-beleg-*) · 1 Rückzahlung erledigte en
                         « fehlendes Geld » 6,98 € · compte T4-MA-STORNO à −6,98 €
    T4-MA-STORNO         Teilzeit 80 h · Grundlohn 15 · Zusatz 100 SI +7 ·
                         4 h de bureau validées · Schicht T12-A passée STORNIERT
    T14-MA-B             Büro Fixgehalt 3000 € · Soll 168 h · 6 h validées ·
                         Urlaub 24→28.08 · AUCUN Grundlohn (le cas du n°138)
    T14-MA-C             Grundlohn 15 · Zusätze 100:0 150:1 400:2 · StKl 5
    Baustellen           T4-* T6-* T8-* T10-* T11-* T12-* T14-* T18-* T19-*
    semaines             KW32/33/34/35, KW07-2027, 2028, 2036, 2076
    divers               4 contrats FINALTEST · 1 Fall Klärung libéré ·
                         1 entrée Büro orpheline (maId 22zxqsj, 7,5 h, 135,00 €)

## Réserves ouvertes (jamais PASS)

    T26  pas de Monatsabschluss : un taux changé rejoue les mois déjà payés.
    T30  la question de Klärung part au RÔLE, pas à une personne choisie.
    T32  « Gesamt » absent VOLONTAIREMENT (Wortlaut n°143, BueroTab.jsx:258).
    T35  PASS-MESURE : l'OCR de bout en bout demande une vraie photo de Beleg.
    T38  PASS-MESURE : l'écran demande une transaction carburant complète.
    T41  PASS-MESURE : attribution/transfert/retour/refus/défaut non joués.
    S-135 / S-136  réserve serveur.

## Trois derniers commits

    21224bd  TEST 42 : premiere moitie jouee — sortie vers Baustelle A
    1ab1fd6  capsule autopilot : curseur 42
    64e3814  TEST 40 : PASS — preuve ecran, et deux rectifications

## Leçons

1. **Vérifier AVANT d'accuser.** Trois fois cette nuit : la colonne « Gesamt »
   retirée volontairement (T32), une Anfrage légitime que je croyais fautive
   (T36, le Wochenplan disait « ✓ 1/1 »), et `angekommen`/`angenommen` que
   l'app n'écrit pas sous ces noms (T40).
2. **Lire ce que l'app ÉCRIT, pas ce que le test nomme.** Les noms de la spec
   ne sont pas ceux du code.
3. **Ne pas généraliser depuis le début d'une liste.** J'ai écrit « les 24
   articles sont à 0 » en n'ayant lu que les ATWS. C'était faux.
4. **Le voisin qui parle déjà.** n°133 et n°138 : la bonne correction existait
   à quelques lignes.
5. **Quatre fois le même défaut** (n°129, n°134 v1, n°136, n°137) : une donnée
   rangée dans un champ que personne ne rend. Vérifier QUEL champ est lu.
