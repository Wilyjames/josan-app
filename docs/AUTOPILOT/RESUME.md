# RESUME — capsule autopilot · réécrite à chaque tick

    phase    P1 (acceptation 60 tests)
    cursorA  39          # 1..35, 37, 38 clos · TEST 36 NON CONCLU
    nextN    141         # n133..n140 pris
    tick     TEST 38 CLOS · PASS-MESURE (écran non joué)

## À REPRENDRE EN PREMIER — TEST 36

La règle EXISTE (`KraftstoffAnfrage.jsx:221`) : Schicht non confirmée →
blocage + message + retour étape ①. Je n'ai pas pu l'ATTEINDRE.

    action exacte : créer une Schicht NEUVE pour un MA de test (elle naît
    « offen »), depuis Wochenplan → « + Schicht », puis vue Mitarbeiter →
    Anträge → Kraftstoff → Neue Anfrage → la choisir → aller jusqu'à
    « Anfrage senden ». Le blocage doit apparaître.

    à établir aussi : pourquoi la Schicht non confirmée de T14-MA-C
    (23.08, T18-BAU-NACH-KRANK) n'apparaît PAS dans l'assistant
    (« Keine anstehende Schicht gefunden »). Piste : `e.wirk.fuel`
    (hooks.js:181) exclut Storniert/Ausfall — vérifier le statut réel de
    cette Schicht AVANT de conclure.

## Ensuite

    TEST 39  argent à rembourser : avance carburant, puis Schicht passée en
             statut « non exécutée » → remboursement demandé, montant ouvert,
             statut, et argent manquant si non remboursé. Un Belegverlust ne
             suit PAS cette logique (déjà vérifié au TEST 38 : erzeugtSchuld
             est false). Point d'entrée : `vorschussFehlend`
             (repository.js:505) — « Fehlendes Geld bucht NUR der
             Kraftstoff-Manager ».
    TEST 40  14 statuts de matériel, chaque changement visible immédiatement.
    TEST 41  QR scan. Puis 42..60.

    spec = $SCRATCH/spec60.txt · lire : awk '/# TEST 39/,/# TEST 40/' …
    (si le fichier a disparu : ré-extraire du .jsonl de session, c'est le plus
     long message utilisateur contenant « TEST 60 »)

## Défauts trouvés et corrigés cette session

    n133  le taux hérité était invisible (placeholder « · »)      → 15/16/17 €/h
    n134  la paie changeait sans trace au Verlauf (8 portes)      → « 1 → 15 »
    n135  « Ist 7.5 h » au lieu de « 7,5 » sur le Stundenzettel
    n136  le journal affichait un UUID au lieu du sujet (38 émissions, 7 fichiers)
    n137  un ID s'affichait comme un nom sur la paie Büro         → ⚠ UNBEKANNT
    n138  un zéro de paie ne disait pas pourquoi il était zéro
    n139  une Tank-Anfrage n'acceptait qu'un seul document        → 3 PDF + garde (0/3)
    n140  le repli de geocodage rouvrait la frontiere (Paris, Zurich) → REFUSE pays FR

## État navigateur

    url      https://josan-cockpit.de   onglet « seed »
    profil   Master / Administrator — profil D'ORIGINE, jamais changé
    session  ouverte, aucun identifiant saisi (I1 respecté)
    PIÈGE    service worker : après deploy, getRegistrations() → r.update() →
             location.reload(true), puis VÉRIFIER le nom du chunk.

## Objets de test en production (à nettoyer en fin de campagne)

    Anfragen Kraftstoff  2 en attente de Freigabe, T4-MA-STORNO, 6,98 € chacune
                         (T10-BAU-CONFIRM et T12-A), avec 3 PDF TEST34-beleg-*
    T4-MA-STORNO         Teilzeit 80 h · Grundlohn 15 · Zusatz 100 SI +7 ·
                         4 h de bureau validées le 10.08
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
    T38  PASS-MESURE : l'écran demande une transaction carburant complète
         (Anfrage → Freigabe → Auszahlung → Beleg).
    S-135 / S-136  réserve serveur.

## Trois derniers commits

    9297b35  TEST 38 (Belegverlust) : PASS-MESURE
    c10043e  capsule : doublon retire, derniers commits a jour
    e19e3e2  DEFAUT n140 : le repli de geocodage rouvrait la frontiere

## Leçons

1. **Vérifier AVANT d'accuser.** Au TEST 36, l'Anfrage passait sur une Schicht
   que je croyais non confirmée. Le Wochenplan disait « ✓ 1/1 ». Aucun défaut.
2. **Lire les quatre lignes au-dessus.** Au TEST 32 j'allais réintroduire la
   colonne « Gesamt » que le Wortlaut n°143 avait fait retirer.
3. **Le voisin qui parle déjà.** n°133 et n°138 : la bonne correction existait
   à quelques lignes (le barème affichait son héritage, l'AZK expliquait son
   silence). Chercher si l'écran sait déjà le faire ailleurs.
4. **Quatre fois le même défaut en une nuit** (n°129, n°134 v1, n°136, n°137) :
   une donnée rangée dans un champ que personne ne rend, ou un identifiant
   présenté comme un nom. Vérifier QUEL champ l'afficheur lit.
