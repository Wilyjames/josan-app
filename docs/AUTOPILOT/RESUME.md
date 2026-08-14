# RESUME — capsule autopilot · réécrite à chaque tick

    phase    P1 (acceptation 60 tests)
    cursorA  46          # 1..35, 37..45 clos · TEST 36 NON CONCLU
                         # TEST 46 JOUÉ mais NON CLOS — défaut n148 ouvert
    nextN    148
    tick     TEST 46 · PARTIEL · n147 corrigé & déployé · n148 À INSTRUIRE

## ⭐ ACTION IMMÉDIATE — établir le n°148

**Fait mesuré, deux fois, après le correctif n°147 et rechargement complet :**
une Ausgabe stornée ne porte AUCUNE marque à l'écran.

    Journal (🕓)    ligne « 10:38 · ➡ Ausgabe · 2 · T12-B » → `.wchip` = []
                    (le chip attendu : `{b.storniert && <span className=
                     "wchip red">storniert</span>}`, MaterialVerfolgung ~769)
    Material-Verlauf statut affiché « bei Mitarbeiter », alors que
                    « storniert » EXISTE dans la liste des statuts du filtre

**Ce qui est prouvé** : l'action métier tourne bien. Le mouvement
compensatoire porte la note du repository « Storno der Ausgabe — … » ET le
chip ambre `STORNO-RÜCKBUCHUNG` (`quelle:"storno"`) — que l'ancien chemin ne
pouvait pas produire. Or `ausgabeStornieren` écrit `storniert: true,
storniertGrund, storniertVon, storniertTs` **dans le MÊME `sSet`** que ce
mouvement (repository.js ~532-544).

**NON ÉTABLI : où la marque se perd.** Ne PAS présenter de piste comme un
fait. QUATRE pistes ont DÉJÀ ÉTÉ ÉLIMINÉES ce tick — ne pas les refaire :

    ✗ « le repository n'est pas allé au bout » — ÉLIMINÉ. Verlauf global :
      « ausgabe storniert · 10:39 · wilfried_r@yahoo.fr · Materialwirtschaft
      · auf Baustelle → storniert · Nicht abgeholt — TEST 46 re-mesure ».
      L'Ereignis est complet ⇒ le problème est en LECTURE.
    ✗ « le hook projette » — ÉLIMINÉ. `hooks.js:38` passe `daten.bewegungen`
      tel quel.
    ✗ « `norm()` dépouille les champs » — ÉLIMINÉ. `repository.js:51` ne fait
      que remplir des défauts.
    ✗ « `uebersicht()` réécrit un instantané périmé » — ÉLIMINÉ DANS CET
      ÉTAT : `mitStammdaten` (l.68-76) rend `S` inchangé quand l'inventaire
      est complet — 25 articles, donc `fehlend.length === 0`, donc le `sSet`
      de la l.86 ne part pas.

**Pistes restantes, à instruire :**

    1. Lire l'objet brut du mouvement (fibre React sur la ligne du Journal,
       lecture seule). PIÈGE P4 : ne PAS faire `import('/src/...')` — cela
       rend une SECONDE instance de module.
    2. Le sidecar `sGet`/`sSet` fusionne-t-il côté serveur ? Une écriture
       concurrente pourrait perdre le champ sans perdre le `rueck` (les deux
       partent pourtant dans le MÊME `sSet`, ce qui rend l'hypothèse fragile
       — la vérifier, ne pas la supposer).
    3. Écarté du symptôme mais VRAI DANGER À CORRIGER PAR AILLEURS :
       `uebersicht()` est déclarée `nurLesen` (l.696) et pourtant elle ÉCRIT
       (l.86). Elle est donc HORS de la file de sérialisation — celle dont
       le commentaire l.692-695 dit que sans elle « cinq enregistrements
       lancés ensemble n'en laissaient qu'un ». Dès qu'un article standard
       manque, cette « lecture » réécrit tout l'état depuis SON instantané.

Tant que ce n'est pas tranché, **TEST 46 reste ouvert** : « toujours visible »
sans être marquée « annulée », ce n'est pas rester, c'est mentir.

## Ensuite — TEST 47 (Ausgabe échouée), puis 48…

    spec : awk '/# TEST 47/,/# TEST 48/' <spec60.txt>
    spec60.txt vit dans le scratchpad d'une AUTRE session :
    /c/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/
      04f05188-586d-4b6d-941a-041b071f59b2/scratchpad/spec60.txt
    Piste : `fehlschlagVerbuchen` (repository.js ~376) existe déjà —
    marque `fehlgeschlagen` + motif obligatoire. Vérifier PAR QUEL BOUTON
    on l'atteint (le n°147 vient d'apprendre que la réponse n'est pas
    évidente).

## TERRAIN — fabriquer une remise / une Ausgabe (chemin rejoué 5×)

    ① Material → 📷 QR-Verfolgung → 📦 Artikel → carte P-TEST40-Kegel
       → « Ausgeben / Zurücknehmen » → « ➡ Materialausgabe starten »
       → Baustelle · Empfänger · Menge · art « direkt »
       → « ✓ Ausgabe verbindlich buchen »   (depot exigerait une PHOTO)
    ② pour une remise EN ATTENTE : sous-onglet « 📊 Übersicht » → la ligne
       → « ⇄ Transferieren » → Ziel + Empfänger + Grund + « Warum NICHT ein
         Eingeplanter? » → naît en `depot` (n°142), donc refusable/partiel
    ③ vue Mitarbeiter : barre latérale → groupe « MITARBEITER-ANSICHT »
       (REPLIÉ : cliquer l'en-tête d'abord) → la personne → onglet Material

## Défauts corrigés cette session

    n133..n141 (voir ledger)            n142 transfert sans confirmation
    n143 transfert enfermé dans Bericht n144 un refus s'annonçait « bestaetigt »
    n145 la confirmation nommait une suppression qui n'avait pas lieu
    n146 un groupe de notifications s'annonçait avec sa clé machine
    n147 le bouton « Ausgabe stornieren » n'appelait pas le Storno

## État navigateur

    url      https://josan-cockpit.de · onglet « seed » · chunk index-fqmOlsow.js
    profil   Master (wilfried_r@yahoo.fr, drole master) — D'ORIGINE, RESTAURÉ
    session  ouverte, aucun identifiant saisi (I1 respecté)
    PIÈGE  ⭐ SERVICE WORKER : `r.update()` NE SUFFIT PAS — le chunk chargé
           reste l'ancien. Faire ensuite `location.reload()` puis VÉRIFIER
           le nom du chunk. Ça s'est produit ce tick.
    PIÈGE  la CAPTURE d'écran ne correspond ni au viewport ni à la page :
           un viewport 800×450 posé dans une toile 800×911, décalé. Les clics
           au pointeur ratent SANS PRÉVENIR. Vérifier `elementFromPoint`
           avant, et le RÉSULTAT après. Pour les gestes de MISE EN PLACE,
           passer par le gestionnaire du composant (même chemin métier).
    PIÈGE  `scrollIntoView` est ANIMÉ : le rect bouge encore au moment du clic.
    PIÈGE  les groupes de la barre latérale sont REPLIÉS (`max-height: 0`).
    PIÈGE  Alex Nguefack ouvre un onboarding. Sortir par « Später einrichten »
           — ne JAMAIS remplir ses données.
    PIÈGE  un toast disparaît avant lecture → le capturer dans la MÊME
           évaluation que le clic. Mais garder les boucles COURTES : une
           boucle de 12×300 ms a fait expirer l'outil à 30 s ce tick.
    PIÈGE  `input[type=text]` ne matche pas un input SANS attribut `type`.
           Filtrer sur `e.type === 'text'` à la place.
    PIÈGE  chercher un onglet par `innerText.includes` attrape la barre
           latérale (« Übersicht » → « Wochen-Übersicht »). Égalité stricte.

## Objets de test en production (nettoyage de fin de campagne)

    P-TEST40-Kegel   10 Stück — **6 chez Alex Nguefack sur T12-C**, 4 au Lager.
                     DRAUSSEN 6 / VERFÜGBAR 4.
    ⚠ deux Ausgaben « fantômes » sur T12-B (10:25 et 10:38, 2 pièces chacune) :
      annulées, stock rendu, mais NON marquées `storniert` dans les données
      visibles. Ce sont les pièces à conviction du n°148 — NE PAS nettoyer
      avant de l'avoir instruit.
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

## Réserves ouvertes (jamais PASS)

    T26 pas de Monatsabschluss    T30 Klärung part au RÔLE, pas à une personne
    T32 « Gesamt » absent VOLONTAIREMENT (Wortlaut n°143)
    T35/T38/T41 PASS-MESURE seulement    S-135 / S-136 réserve serveur
    T44 l'ancienne notification mensongère du 09:37 RESTE dans la liste du
        Materialwirtschaft — un correctif ne réécrit pas les notifs émises
    T46 OUVERT — voir n°148 en tête de fiche
    À CORRIGER : « Ausgabe stornieren » traduit par « Annuler le problème »
        (fr), « Sorunu iptal et » (tr), « Anuluj problem » (pl) — *Ausgabe*
        confondu avec *issue/problème*. Mesurer à l'écran puis corriger.

## Trois derniers commits

    b8eca12  DEFAUT n147 : le bouton Ausgabe stornieren n appelait pas le Storno
    611d8ca  capsule autopilot : TEST 45 clos, curseur 46...
    c60b3f8  DEFAUT n146 : un groupe de notifications s annoncait avec sa cle machine

## Leçons

1. **Le stock peut être juste et le message faux** (n°144) — et **le stock
   peut être juste et l'ACTE faux** (n°147). Un effet correct ne prouve pas
   que la bonne fonction a tourné.
2. **`||` avale le 0.** Sur un refus `erhalten` vaut 0, et c'est le 0 qui EST
   le fait.
3. **Une clé mal nommée est une valeur morte** (`ok:` au lieu d'`okLabel:`).
4. **Deux axes, pas un.** `gefahr` dit la gravité, `okLabel` dit l'acte.
5. **Le frère d'à côté fait déjà bien.** n144, n145, n146 : la bonne pratique
   était à une ou trois lignes. Regarder le voisin avant d'inventer.
6. **Un instrument a ses faux positifs.** `frage({` attrapait `…Anfrage({`.
7. **⭐ UN BANC QUI SE FABRIQUE SA DONNÉE NE PROUVE RIEN** (n°146) : son test
   alimentait `typ: "Tankbeleg fehlt"` là où la production n'écrit que des
   clés snake_case. Banc vert + écran faux → SOUPÇONNER LA FIXTURE.
8. **Un défaut visible deux fois est antérieur.** `kraftstoff_anfrage` à côté
   de `material_uebergabe_abgelehnt` : preuve immédiate d'aucune régression.
9. **⭐ L'OMBRAGE DU NOM** (n°147) : une fonction locale portant le nom exact
   d'une action du repository rend le site d'appel illisible — il a l'air
   juste. Vérifier QUI est appelé, pas ce qui est écrit.
10. **Dire « je n'ai pas établi ».** Le n°148 est mesuré et inexpliqué. Une
    piste plausible écrite comme un fait aurait clos le TEST 46 sur du vide.
