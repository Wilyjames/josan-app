# RESUME — capsule autopilot · réécrite à chaque tick

    phase    P1 (acceptation 60 tests)
    cursorA  52          # 1..35, 37..51 clos · TEST 36 NON CONCLU
    nextN    151
    tick     TEST 52 EN COURS · six champs mesures, synchro Fuhrpark a trancher

## ⭐ Unité EN COURS — TEST 52 · six champs OK, UNE synchro à trancher

    Wortlaut : « … Teste : conducteur ; passagers ; véhicule ; places
    disponibles ; Baustelle ; horaires. Vérifie la synchronisation entre
    Einsatzplanung et Fuhrpark. »

    DÉJÀ MESURÉ ET CONFORME — les six champs :
      Fahrer Daniel Hebinger · Mitfahrer Alex Nguefack (embarqué) ·
      Fahrzeug DA-AB 1070 · Plätze 4 → **3** à l'embarquement ·
      Ziel T10-BAU-CONFIRM · Abfahrt 06:00
    ET la synchro Einsatzplanung → Fahrgemeinschaft est démontrée :
      « 🚫 Schicht findet nicht statt — niemand aus dieser Fahrt ist noch für
        diese Baustelle eingeplant. Fahrt prüfen — automatisch entfernt wird
        nichts. »

    ⭐ CE QUI RESTE, ET POURQUOI JE N'AI PAS CONCLU :
    `Fahrten je Fahrzeug` (Fuhrpark) affiche `DA-AB 1070 (0) — Keine Fahrten`
    alors qu'un covoiturage du jour l'utilise. MAIS cette vue annonce sa
    source : « Rekonstruiert aus dem Einsatzplan (Einsätze „mit Auto") und
    den genehmigten Kraftstoff-Anfragen » — donc des trajets RÉALISÉS. Et mon
    terrain est dégradé : personne n'est planifié sur cette Baustelle.
    Les deux explications rendent la MÊME mesure. P5 : ne pas trancher.

    ACTION EXACTE :
    1. Wochenplan KW 33 (10.08-16.08.26), Baustelle T10-BAU-CONFIRM au
       14.08 : y planifier DEUX Mitarbeiter (Daniel Hebinger + Alex
       Nguefack), cocher « mit Auto » et leur attribuer un véhicule.
    2. Rouvrir Fahrgemeinschaft → 🚗 Fahrten : le drapeau « Schicht findet
       nicht statt » doit DISPARAÎTRE (première mesure différentielle).
    3. Fuhrpark → « Fahrten je Fahrzeug » : le véhicule du covoiturage
       remonte-t-il ? C'est LA question du Wortlaut.

    OBSERVATION DÉJÀ VÉRIFIÉE, PAS UN DÉFAUT : `PLÄTZE` reste vide après le
    choix d'un véhicule parce que le Fuhrpark ne stocke AUCUN nombre de
    places (champs : id, typ, name, notiz, status, tuevBis, verbrauch,
    halterName, hersteller, fahrzeugart, kennzeichen, mitarbeiterId,
    versicherungsnummer). Rien à synchroniser — ce serait une évolution.

## TERRAIN — chemins rejoués 9×, fiables

    Ausgabe : Material → 📷 QR-Verfolgung → 📦 Artikel → carte P-TEST40-Kegel
      → « Ausgeben / Zurücknehmen » → « ➡ Materialausgabe starten »
      → Baustelle · Empfänger · Menge · art « direkt »
      → « ✓ Ausgabe verbindlich buchen »      (depot exigerait une PHOTO)
    Remise EN ATTENTE : sous-onglet « 📊 Übersicht » → la ligne
      → « ⇄ Transferieren » → Ziel + Empfänger + Grund + « Warum NICHT ein
        Eingeplanter? » → naît en `depot` (n°142) : refusable / partielle /
        déclarable fehlgeschlagen
    Vue Mitarbeiter : barre latérale → groupe « MITARBEITER-ANSICHT »
      (REPLIÉ : cliquer l'en-tête d'abord) → la personne → onglet Material
    Profil : bas de barre latérale → « Profil wechseln » (aucun mot de passe)

## ⭐ L'INSTRUMENT QUI TRANCHE

    await window.storage.get('state:material', true)   // LECTURE PURE

    Le pont de l'application : pas de seconde instance de module, P4 respecté.
    Rend { value: <json>, version }. C'est LA SOURCE — elle a démenti trois
    raisonnements successifs au TEST 46. À utiliser dès qu'un écran et une
    attente divergent. Miroir local : localStorage['spiegel:state:material'].

    Fibre React (lecture seule) pour l'objet brut détenu par l'UI : partir du
    <tr>, clé `__reactFiber$…`, remonter `f.return`, parcourir `h.memoizedState`
    puis `h.next` ; ATTENTION un `useMemo` stocke `[valeur, deps]`.

## Défauts corrigés cette session

    n133..n141 (voir ledger)            n142 transfert sans confirmation
    n143 transfert enfermé dans Bericht n144 un refus s'annonçait « bestaetigt »
    n145 la confirmation nommait une suppression qui n'avait pas lieu
    n146 un groupe de notifications s'annonçait avec sa clé machine
    n147 « Ausgabe stornieren » n'appelait pas le Storno (+ ma rectification :
         mon correctif visait la mauvaise Ausgabe)
    n148 l’échec ne pouvait ni se déclarer, ni se voir
    n149 un lit ailleurs s’affichait comme un lit ici
    n150 un loyer compté avant que le contrat n’existe

## État navigateur

    url      https://josan-cockpit.de · onglet « seed » · chunk index-BD3k69HU.js
    profil   Master (wilfried_r@yahoo.fr, drole master) — D'ORIGINE
    session  ouverte, aucun identifiant saisi (I1 respecté)
    PIÈGE  ⭐ SERVICE WORKER : `r.update()` NE SUFFIT PAS — enchaîner
           `location.reload()` puis VÉRIFIER le nom du chunk chargé.
    PIÈGE  ⭐ ÉVALUATIONS COURTES : une chaîne navigation + boucle de toasts a
           expiré à 30 s deux fois. Un geste, une vérification.
    PIÈGE  la CAPTURE d'écran ne correspond ni au viewport ni à la page :
           viewport 800×450 posé dans une toile 800×911, décalé. Les clics au
           pointeur ratent SANS PRÉVENIR. Vérifier `elementFromPoint` avant et
           le RÉSULTAT après ; pour la MISE EN PLACE, passer par le
           gestionnaire du composant (même chemin métier).
    PIÈGE  `scrollIntoView` est ANIMÉ : le rect bouge encore au clic.
    PIÈGE  les groupes de la barre latérale sont REPLIÉS (`max-height: 0`).
    PIÈGE  Alex Nguefack ouvre un onboarding → « Später einrichten ».
           Ne JAMAIS remplir ses données.
    PIÈGE  `input[type=text]` ne matche pas un input SANS attribut `type` :
           filtrer sur `e.type === 'text'`.
    PIÈGE  onglet cherché par `innerText.includes` → attrape la barre latérale
           (« Übersicht » → « Wochen-Übersicht »). Égalité stricte.

## Objets de test en production (nettoyage de fin de campagne)

    P-TEST40-Kegel   10 Stück — **6 chez Alex Nguefack sur T12-C** (TEST 45),
                     4 au Lager. DRAUSSEN 6 / VERFÜGBAR 4.
    ⚠ RECTIFIÉ, PAS EFFACÉ : le transfert TEST 42 (T12-B, 4 pièces, 09:04)
      porte un `storniert` dont le motif ne le concerne pas — mon erreur du
      TEST 46. Rectifié le 14.08 11:10 via « ✎ Diese Eintragung
      richtigstellen » ; le Verlauf porte la vérité, mais le Journal Material
      affiche toujours le chip trompeur. CONSTAT OUVERT (voir ci-dessous).
    Ausgaben T12-B « ouvertes » mais matériel revenu : 09:55, 10:06, 10:12,
      10:25, 10:38, 10:59 — normales (les retours sont des écritures séparées).
    TEST 48 : Schicht T12-C du **Mi 17.02.27** (KW07/2027) laissée en
      `Storniert`, avec sa position matériel `P-TEST40-Kegel · 3` — les deux
      sont les pièces du test, à nettoyer en fin de campagne.
    TESTS 49-51 — QUATRE Unterkünfte, à nettoyer en fin de campagne :
      P-TEST49-Unterkunft          T12-C · 4 pl · 900 € · 2027-02→2027-03 ·
                                   Belegung T4-MA-STORNO · 1 paiement 900 €
      P-TEST51-LEER-OHNE-BAUSTELLE (aucune) · 4 pl · 800 € · 2026-08→2026-12
      P-TEST51-FRIST-NAH           T12-B · 2 pl · 500 € · 2026-06→2026-09-15
      P-TEST51-TEILBELEGT          T12-D-APRES · 4 pl · 1000 € ·
                                   2026-08→2026-12 · Belegung T14-MA-B
    TEST 52 : 1 Fahrgemeinschaft du 14.08.2026 — T10-BAU-CONFIRM, 06:00,
      Fahrer Daniel Hebinger, Fahrzeug DA-AB 1070, Mitfahrer Alex Nguefack.
      Elle porte le drapeau « Schicht findet nicht statt ». À nettoyer.
    ligne plan       1 position matériel P-TEST40-Kegel sur T12-A, KW 07/2027
    ligne vide       1 position matériel VIDE ouverte sur T12-A (KW07/2027)
    Kraftstoff       1 Anfrage en attente (T10-BAU-CONFIRM, 6,98 €, 3 PDF) ·
                     1 Rückzahlung · compte T4-MA-STORNO −6,98 €
    T4-MA-STORNO     Teilzeit 80 h · Grundlohn 15 · 4 h bureau · Schicht STORNIERT
    T14-MA-B         Büro Fixgehalt 3000 € · Urlaub 24→28.08 · AUCUN Grundlohn
    T14-MA-C         Grundlohn 15 · Zusätze 100:0 150:1 400:2 · StKl 5
    Baustellen       T4-* T6-* T8-* T10-* T11-* T12-* T14-* T18-* T19-*
    semaines         KW32/33/34/35, KW07-2027, 2028, 2036, 2076
    divers           4 contrats FINALTEST · 1 Fall Klärung libéré ·
                     1 entrée Büro orpheline (maId 22zxqsj, 7,5 h, 135,00 €)

## Réserves & constats ouverts

    T26 pas de Monatsabschluss    T30 Klärung part au RÔLE, pas à une personne
    T32 « Gesamt » absent VOLONTAIREMENT (Wortlaut n°143)
    T35/T38/T41 PASS-MESURE seulement    S-135 / S-136 réserve serveur
    T44 l'ancienne notification mensongère du 09:37 RESTE chez Materialwirtschaft
    CONSTAT — une Richtigstellung n'atteint pas l'écran métier qui affiche la
        valeur démentie (mesuré au TEST 46). Même famille que n144/n146.
        Mesurer d'abord COMBIEN d'écrans sont concernés avant de lui donner
        un numéro de défaut.
    À CORRIGER, hors tick : « Ausgabe stornieren » traduit par « Annuler le
        problème » (fr), « Sorunu iptal et » (tr), « Anuluj problem » (pl) —
        *Ausgabe* confondu avec *issue/problème*. Mesurer à l'écran d'abord.
    À CORRIGER, hors tick : `uebersicht()` est déclarée `nurLesen`
        (repository.js l.696) et pourtant elle ÉCRIT (l.86) — donc HORS de la
        file de sérialisation, celle dont le commentaire l.692-695 dit que
        sans elle « cinq enregistrements simultanés n'en laissaient qu'un ».
        Latent tant que l'inventaire est complet.

## Trois derniers commits

    905b633  TEST 52 : six champs mesures, une synchro que je ne peux pas encore trancher
    c488bd3  capsule autopilot : TEST 51 clos, curseur 52, TEST 52 arme
    786e58d  DEFAUT n150 : un loyer compte avant que le contrat n existe

## Leçons

1. **Le stock peut être juste et le message faux** (n°144) — **et l'ACTE
   faux** (n°147). Un effet correct ne prouve ni que la bonne fonction a
   tourné, ni qu'elle a touché le bon objet.
2. **`||` avale le 0.** Sur un refus `erhalten` vaut 0, et c'est le 0 qui EST
   le fait.
3. **Une clé mal nommée est une valeur morte** (`ok:` au lieu d'`okLabel:`).
4. **Deux axes, pas un.** `gefahr` dit la gravité, `okLabel` dit l'acte.
5. **Le frère d'à côté fait déjà bien.** Regarder le voisin avant d'inventer.
6. **Un instrument a ses faux positifs** — `frage({` attrapait `…Anfrage({`.
7. **⭐ UN BANC QUI SE FABRIQUE SA DONNÉE NE PROUVE RIEN** (n°146) : banc vert
   + écran faux → SOUPÇONNER LA FIXTURE.
8. **Un défaut visible deux fois est antérieur** — compter avant de s'accuser.
9. **⭐ L'OMBRAGE DU NOM** (n°147) : une fonction locale portant le nom exact
   d'une action du repository rend le site d'appel illisible.
10. **⭐ I7 VAUT POUR MON PROPRE CODE.** J'ai passé un tick à chercher pourquoi
    l'app perdait une marque : elle ne perdait rien, MON correctif la posait
    sur un mouvement du TEST 42.
11. **Un filtre n'est pas un état.** `!storniert && !fehlgeschlagen` ne veut
    pas dire « encore dehors » — les retours sont des écritures séparées.
    C'est la MÊME erreur qui a failli gonfler le stock au n°148 (la borne
    `depot` l'a arrêtée). Quand une quantité nette existe, ne jamais la
    déduire d'un prédicat par ligne.
12. **Dire « je n'ai pas établi »** — puis aller chercher la SOURCE.
13. **⭐ AVANT DE CORRIGER, DEMANDER : QUI PEUT DÉCLENCHER CETTE RÈGLE ?**
    Trois défauts d'affilée (n°147, n°148 ×2) étaient des règles justes,
    testées, et hors de portée de la personne que le Wortlaut désigne.
14. **⭐ `innerText` NE MONTRE JAMAIS LA VALEUR D'UN CHAMP.** Trois faux
    positifs dans le seul TEST 49 : des dates « vides » qui étaient dans des
    `input[type=date]`, un « zéro symbole maison » sur une carte repliée, et
    une ligne qui rendait toutes les options d'un `select`. Dans cette app les
    valeurs vivent dans des champs : lire `input.value` /
    `select.selectedIndex`, et DÉPLIER avant de compter.
15. **Un zéro vérifié n'est pas un zéro mort.** `0/4 BELEGT` et `FRIST IM
    BLICK 0` étaient tous deux corrects — le premier parce que la période
    court en 2027, le second parce qu'il compte des contrats formels. Avant
    d'appeler un compteur cassé, lire ce qu'il compte.
16. **Un banc qui punit l'explication pousse à ne plus expliquer.** Le n°148
    a cassé quand j'ai commenté le code qu'il protège : ses fenêtres se
    mesuraient en caractères. Mesurer par STRUCTURE, jamais par distance.
