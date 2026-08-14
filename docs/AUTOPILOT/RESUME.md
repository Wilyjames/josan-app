# RESUME — capsule autopilot · réécrite à chaque tick

    phase    P1 (acceptation 60 tests)
    cursorA  46          # 1..35, 37..45 clos · TEST 36 NON CONCLU
    nextN    147         # n133..n146 pris
    tick     TEST 45 CLOS · PASS-JOUÉ + défaut n146 (cloche) corrigé

## Unité en cours — TEST 46 (Annulation Materialausgabe)

    Wortlaut : « Effectue une Ausgabe. Ensuite, avec Material Manager,
    annule-la. Vérifie : matériel réintégré au Lager ; stock corrigé ;
    Ausgabe toujours visible ; date ; heure ; Grund ; utilisateur. »

    ⚠ « avec MATERIAL MANAGER » : le geste doit être joué dans le profil
    **Materialwirtschaft**, PAS en Master. Changement de profil à ANNONCER
    et à RESTAURER (I3) : barre latérale en bas → « Profil wechseln » →
    📦 Materialwirtschaft. Aucun mot de passe (I1 tenu).

    HYPOTHÈSE ADVERSE à poser avant de jouer : un Storno peut mentir de
    deux façons — effacer l'Ausgabe au lieu de la marquer (le Wortlaut
    exige « Ausgabe toujours visible »), ou la marquer sans rendre le
    stock. Vérifier les DEUX, plus les quatre traces (date/heure/Grund/qui).

    TERRAIN — 3 gestes, chemin établi et rejoué 3× :
    ① Material → 📷 QR-Verfolgung → 📦 Artikel → carte P-TEST40-Kegel
       → « Ausgeben / Zurücknehmen » → « ➡ Materialausgabe starten »
       → Baustelle T12-B · Empfänger T4-MA-STORNO · Menge 2 · art « direkt »
       → « ✓ Ausgabe verbindlich buchen »   (depot exigerait une PHOTO)
    ② sous-onglet « 📊 Übersicht » → la ligne → bouton « ✕ Ausgabe stornieren »
       (à côté de « ↩ Zurücknehmen / Details » et « ⇄ Transferieren »)
    ③ relever ensuite : Bestand & Radar, 📊 Übersicht, 🕓 Journal
       (le Journal porte déjà les chips « ⇄ TRANSFER », « TEILWEISE
        ERHALTEN (n) », « storniert » avec titre = Grund + auteur)

## À REPRENDRE AUSSI — TEST 36 (non conclu)

Règle correcte (`KraftstoffAnfrage.jsx:221`) : Schicht non confirmée →
blocage + retour étape ①. Jamais ATTEINTE. Action : créer une Schicht NEUVE
(elle naît « offen ») via Wochenplan → « + Schicht », puis vue Mitarbeiter →
Anträge → Kraftstoff. Établir pourquoi la Schicht de T14-MA-C (23.08) n'est
pas proposée — piste `e.wirk.fuel` (hooks.js:181) exclut Storniert/Ausfall.

## Défauts corrigés cette session

    n133..n141 (voir ledger)            n142 transfert sans confirmation
    n143 transfert enfermé dans Bericht n144 un refus s'annonçait « bestaetigt »
    n145 la confirmation nommait une suppression qui n'avait pas lieu
    n146 un groupe de notifications s'annonçait avec sa clé machine

## État navigateur

    url      https://josan-cockpit.de · onglet « seed » · chunk index-Ctq1CWn6.js
    profil   Master (wilfried_r@yahoo.fr, drole master) — D'ORIGINE, RESTAURÉ
    session  ouverte, aucun identifiant saisi (I1 respecté)
    PIÈGE  la CAPTURE d'écran ne correspond ni au viewport ni à la page :
           un viewport 800×450 posé dans une toile 800×911, décalé. Les clics
           au pointeur ratent leur cible SANS PRÉVENIR. Vérifier par
           `document.elementFromPoint` avant, et le RÉSULTAT après. Pour les
           gestes de MISE EN PLACE, passer par le gestionnaire du composant
           (même chemin métier) ; garder le pointeur pour la MESURE.
    PIÈGE  `scrollIntoView` est ANIMÉ : le rect bouge encore quand le clic part.
    PIÈGE  les groupes de la barre latérale sont REPLIÉS (`max-height: 0`) :
           l'élément est dans le DOM, d'apparence visible, et intouchable.
    PIÈGE  Alex Nguefack ouvre un onboarding (« Willkommen, Alex! »).
           Sortir par « Später einrichten » — ne JAMAIS remplir ses données.
    PIÈGE  un toast disparaît avant d'être lu → le capturer dans la MÊME
           évaluation que le clic (boucle ~3 s).
    PIÈGE  chercher un onglet par `innerText.includes` attrape la barre
           latérale (« Übersicht » → « Wochen-Übersicht »). Égalité stricte.
    PIÈGE  service worker : après deploy → getRegistrations() → r.update()
           → puis VÉRIFIER le nom du chunk chargé.

## Objets de test en production (nettoyage de fin de campagne)

    P-TEST40-Kegel   10 Stück — **6 chez Alex Nguefack sur T12-C**
                     (reliquat du TEST 45), 4 au Lager. DRAUSSEN 6 / VERFÜGBAR 4.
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

    c60b3f8  DEFAUT n146 : un groupe de notifications s annoncait avec sa cle machine
    c22a99a  capsule autopilot : TEST 44 clos, curseur 45...
    9f85559  DEFAUT n145 : la boite de confirmation nommait un acte qui n avait pas lieu

## Leçons

1. **Le stock peut être juste et le message faux.** TEST 44 : quatre relevés
   corrects, et le Lager lisait l'exact contraire du fait.
2. **`||` avale le 0.** Sur un refus, `erhalten` vaut 0 — et c'est le 0 QUI
   EST LE FAIT. Tout repli sur une quantité doit être suspect.
3. **Une clé mal nommée est une valeur morte.** `ok:` au lieu d'`okLabel:`.
4. **Deux axes, pas un.** `gefahr` dit la gravité, `okLabel` dit l'acte.
5. **Le frère d'à côté fait déjà bien.** n144, n145, n146 : chaque fois, la
   bonne pratique était à une ou trois lignes. Regarder le voisin d'abord.
6. **Un instrument a ses faux positifs.** `frage({` attrapait `…Anfrage({`.
7. **⭐ UN BANC QUI SE FABRIQUE SA DONNÉE NE PROUVE RIEN.** Le n°146 a
   survécu des mois parce que son test alimentait `typ: "Tankbeleg fehlt"`
   — une phrase allemande — là où la production n'écrit que des clés
   snake_case. Le format était prouvé, la donnée jamais. Quand un banc est
   vert et l'écran faux, SOUPÇONNER LA FIXTURE.
8. **Un défaut visible deux fois est antérieur.** `kraftstoff_anfrage` à
   côté de `material_uebergabe_abgelehnt` : la preuve immédiate que je
   n'avais rien régressé. Compter les occurrences avant de s'accuser.
