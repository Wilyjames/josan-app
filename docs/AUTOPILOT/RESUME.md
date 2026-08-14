# RESUME — capsule autopilot · réécrite à chaque tick

    phase    P1 (acceptation 60 tests)
    cursorA  45          # 1..35, 37..44 clos · TEST 36 NON CONCLU
    nextN    146         # n133..n145 pris
    tick     TEST 44 CLOS · PASS-JOUÉ + deux défauts corrigés (n144, n145)

## Unité en cours — TEST 45 (Réception partielle)

    spec : awk '/# TEST 45/,/# TEST 46/' <spec60.txt>
    spec60.txt vit dans le scratchpad d'une AUTRE session :
    /c/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/
      04f05188-586d-4b6d-941a-041b071f59b2/scratchpad/spec60.txt
    (si disparu : ré-extraire du .jsonl — plus long message contenant « TEST 60 »)

    LE TERRAIN SE FABRIQUE EN 3 GESTES — chemin établi et rejoué 2× ce tick :
    ① Material → 📷 QR-Verfolgung → 📦 Artikel → carte P-TEST40-Kegel
       → « Ausgeben / Zurücknehmen » → « ➡ Materialausgabe starten »
       → Baustelle T12-B · Empfänger T4-MA-STORNO · Menge 2 · art « direkt »
       → « ✓ Ausgabe verbindlich buchen »   (depot exigerait une PHOTO)
    ② sous-onglet « 📊 Übersicht » → ligne T12-B → « ⇄ Transferieren »
       → Ziel T12-C · Empfänger Alex Nguefack · Grund + « Warum NICHT
         ein Eingeplanter? » (Pflicht, apparaît seule) → « Transferieren »
       → naît en `depot` (n°142) : EN ATTENTE, donc refusable/partiel
    ③ barre latérale → groupe « MITARBEITER-ANSICHT » (REPLIÉ : cliquer
       l'en-tête d'abord) → Alex Nguefack → onglet « Material »
       → carte « ÜBERGABE AM EINSATZORT BESTÄTIGEN »
       → « ◐ Nur teilweise … » ouvre le champ quantité + le calcul du reliquat

    SOLL déjà connu (repository.js:311-345) : mengeErhalten strictement
    entre 0 et gesamt, motif Pflicht, reliquat en mouvement `teilannahme`
    vers le Lager, statut « teilweise erhalten ». À MESURER À L'ÉCRAN.

## À REPRENDRE AUSSI — TEST 36 (non conclu)

Règle correcte (`KraftstoffAnfrage.jsx:221`) : Schicht non confirmée →
blocage + retour étape ①. Jamais ATTEINTE. Action : créer une Schicht NEUVE
(elle naît « offen ») via Wochenplan → « + Schicht », puis vue Mitarbeiter →
Anträge → Kraftstoff. Établir pourquoi la Schicht de T14-MA-C (23.08) n'est
pas proposée — piste `e.wirk.fuel` (hooks.js:181) exclut Storniert/Ausfall.

## Défauts corrigés cette session

    n133 taux hérité invisible          n134 paie sans trace au Verlauf
    n135 « 7.5 » au lieu de « 7,5 »     n136 UUID au lieu du sujet
    n137 ID affiché comme un nom        n138 zéro de paie sans motif
    n139 Tank-Anfrage : un seul doc     n140 repli géo rouvrait la frontière
    n141 statut auto sans « QR · »      n142 transfert sans confirmation
    n143 transfert enfermé dans Bericht n144 un refus s'annonçait « bestaetigt »
    n145 la confirmation nommait une suppression qui n'avait pas lieu

## État navigateur

    url      https://josan-cockpit.de · onglet « seed » · chunk index-ycruFfRt.js
    profil   Master (wilfried_r@yahoo.fr, drole master) — D'ORIGINE, RESTAURÉ
    session  ouverte, aucun identifiant saisi (I1 respecté)
    PIÈGE  la CAPTURE d'écran ne correspond ni au viewport ni à la page :
           un viewport 800×450 posé dans une toile 800×911, décalé. Les clics
           au pointeur ratent leur cible sans prévenir. TOUJOURS vérifier par
           `document.elementFromPoint` avant, et le RÉSULTAT après.
    PIÈGE  `scrollIntoView` est ANIMÉ : le rect mesuré bouge encore quand le
           clic part. Mesurer, re-mesurer, et n'agir que si c'est stable.
    PIÈGE  les groupes de la barre latérale sont REPLIÉS (`max-height: 0`) :
           l'élément est dans le DOM, visible en apparence, et intouchable.
    PIÈGE  Alex Nguefack ouvre un onboarding (« Willkommen, Alex! »).
           Sortir par « Später einrichten » — ne JAMAIS remplir ses données.
    PIÈGE  un toast disparaît avant d'être lu → le capturer dans la MÊME
           évaluation que le clic (boucle ~3 s), sinon le refus est muet.
    PIÈGE  service worker : après deploy → getRegistrations() → r.update()
           → puis VÉRIFIER le nom du chunk chargé.

## Objets de test en production (nettoyage de fin de campagne)

    P-TEST40-Kegel   article lager, 10 Stück — TOUS AU LAGER, 0 dehors
                     (3 sorties + 3 refus joués ; traces au Verlauf/Journal)
    ligne plan       1 position matériel P-TEST40-Kegel sur T12-A, KW 07/2027
    ligne vide       1 position matériel VIDE ouverte sur T12-A (KW07/2027)
                     par un clic « + Material » — à vérifier/supprimer
    Kraftstoff       1 Anfrage en attente (T10-BAU-CONFIRM, 6,98 €, 3 PDF) ·
                     1 Rückzahlung · compte T4-MA-STORNO −6,98 €
    T4-MA-STORNO     Teilzeit 80 h · Grundlohn 15 · 4 h bureau · Schicht STORNIERT
    T14-MA-B         Büro Fixgehalt 3000 € · Urlaub 24→28.08 · AUCUN Grundlohn
    T14-MA-C         Grundlohn 15 · Zusätze 100:0 150:1 400:2 · StKl 5
    Baustellen       T4-* T6-* T8-* T10-* T11-* T12-* T14-* T18-* T19-*
    semaines         KW32/33/34/35, KW07-2027, 2028, 2036, 2076
    divers           4 contrats FINALTEST · 1 Fall Klärung libéré ·
                     1 entrée Büro orpheline (maId 22zxqsj, 7,5 h, 135,00 €)

## Réserves ouvertes (jamais PASS)

    T26 pas de Monatsabschluss    T30 Klärung part au RÔLE, pas à une personne
    T32 « Gesamt » absent VOLONTAIREMENT (Wortlaut n°143)
    T35/T38/T41 PASS-MESURE seulement    S-135 / S-136 réserve serveur
    T44 l'ancienne notification mensongère du 09:37 RESTE dans la liste du
        Materialwirtschaft — un correctif ne réécrit pas les notifs déjà émises

## Trois derniers commits

    9f85559  DEFAUT n145 : la boite de confirmation nommait un acte...
    9bd141b  DEFAUT n144 : un refus de materiel s annoncait comme une confirmation
    de85616  capsule autopilot : curseur 44, terrain pret pour le TEST 44

## Leçons

1. **Le stock peut être juste et le message faux.** TEST 44 : quatre relevés
   de stock corrects, et le Lager lisait l'exact contraire du fait. Mesurer
   ce que la base ENREGISTRE ne dit rien de ce qu'un humain LIT.
2. **`||` avale le 0.** Sur un refus, `erhalten` vaut 0 — et c'est le 0 QUI
   EST LE FAIT. Tout repli sur une quantité doit être suspect.
3. **Une clé mal nommée est une valeur morte.** `ok:` au lieu d'`okLabel:` —
   le bon libellé écrit dans le fichier, jamais arrivé à l'écran (n°145).
4. **Deux axes, pas un.** `gefahr` dit la gravité, `okLabel` dit l'acte. Les
   confondre fait annoncer des suppressions imaginaires.
5. **Le frère d'à côté fait déjà bien.** n°144 comme n°145 avaient leur bonne
   pratique à trois lignes de distance. Avant d'inventer, regarder le voisin.
6. **Un instrument a ses faux positifs.** Mon balayage `frage({` attrapait
   `KraftstoffAnfrage({`. Vérifier l'instrument avant d'accuser le code.
