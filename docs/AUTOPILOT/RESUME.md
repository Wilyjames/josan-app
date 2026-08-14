# RESUME — capsule autopilot · réécrite à chaque tick

    phase    P1 (acceptation 60 tests)
    cursorA  47          # 1..35, 37..46 clos · TEST 36 NON CONCLU
    nextN    148         # n133..n147 pris · le « n148 » annoncé N'EXISTE PAS
    tick     TEST 46 CLOS · PASS-JOUÉ après rectification de mon propre n147

## Unité en cours — TEST 47 (Ausgabe échouée)

    spec : awk '/# TEST 47/,/# TEST 48/' <spec60.txt>
    spec60.txt vit dans le scratchpad d'une AUTRE session :
    /c/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/
      04f05188-586d-4b6d-941a-041b071f59b2/scratchpad/spec60.txt
    (si disparu : ré-extraire du .jsonl — plus long message contenant « TEST 60 »)

    PISTE : `fehlschlagVerbuchen` (repository.js ~376) existe déjà — elle
    marque `fehlgeschlagen`, exige un motif, refuse si la remise a DÉJÀ été
    répondue (« Storno statt Fehlschlag nutzen »), et renvoie le matériel.
    ⚠ Le n°147 vient d'enseigner que l'existence d'une fonction juste ne dit
    RIEN de ce que le bouton appelle. **Chercher PAR QUEL BOUTON on l'atteint,
    et vérifier que ce bouton l'appelle vraiment.**

    HYPOTHÈSE ADVERSE à poser : un « échec » peut mentir en effaçant
    l'Ausgabe au lieu de la marquer, ou en la marquant sans rendre le stock,
    ou en visant la mauvaise écriture (c'est arrivé — à moi).

## TERRAIN — chemins rejoués 7×, fiables

    Ausgabe : Material → 📷 QR-Verfolgung → 📦 Artikel → carte P-TEST40-Kegel
      → « Ausgeben / Zurücknehmen » → « ➡ Materialausgabe starten »
      → Baustelle · Empfänger · Menge · art « direkt »
      → « ✓ Ausgabe verbindlich buchen »      (depot exigerait une PHOTO)
    Remise EN ATTENTE : sous-onglet « 📊 Übersicht » → la ligne
      → « ⇄ Transferieren » → Ziel + Empfänger + Grund + « Warum NICHT ein
        Eingeplanter? » → naît en `depot` (n°142) : refusable / partielle
    Vue Mitarbeiter : barre latérale → groupe « MITARBEITER-ANSICHT »
      (REPLIÉ : cliquer l'en-tête d'abord) → la personne → onglet Material
    Profil : bas de barre latérale → « Profil wechseln » (aucun mot de passe)

## ⭐ L'INSTRUMENT QUI A TOUT TRANCHÉ CE TICK

    await window.storage.get('state:material', true)   // LECTURE PURE

    Le pont de l'application elle-même : pas de seconde instance de module,
    donc P4 respecté. Rend { value: <json>, version }. C'est la SOURCE, et
    elle a démenti trois raisonnements successifs. À utiliser dès qu'un écran
    et une attente divergent. Le miroir local existe aussi :
    localStorage['spiegel:state:material'].

    Lire l'objet brut détenu par l'UI (fibre React, lecture seule) :
    partir du <tr>, clé `__reactFiber$…`, remonter `f.return`, parcourir
    `h = f.memoizedState` puis `h.next` ; ATTENTION un `useMemo` stocke
    `[valeur, deps]` — tester aussi `Array.isArray(v) && estCible(v[0])`.

## Défauts corrigés cette session

    n133..n141 (voir ledger)            n142 transfert sans confirmation
    n143 transfert enfermé dans Bericht n144 un refus s'annonçait « bestaetigt »
    n145 la confirmation nommait une suppression qui n'avait pas lieu
    n146 un groupe de notifications s'annonçait avec sa clé machine
    n147 le bouton « Ausgabe stornieren » n'appelait pas le Storno
         + RECTIFICATION : mon correctif visait la mauvaise Ausgabe

## État navigateur

    url      https://josan-cockpit.de · onglet « seed » · chunk index-CoLduu9a.js
    profil   Master (wilfried_r@yahoo.fr, drole master) — D'ORIGINE, RESTAURÉ
    session  ouverte, aucun identifiant saisi (I1 respecté)
    PIÈGE  ⭐ SERVICE WORKER : `r.update()` NE SUFFIT PAS — le chunk chargé
           reste l'ancien. Enchaîner `location.reload()` puis VÉRIFIER le nom
           du chunk. Ça s'est produit deux fois.
    PIÈGE  ⭐ ÉVALUATIONS COURTES. Une chaîne de navigation + boucle de toasts
           a expiré à 30 s deux fois. Découper : un geste, une vérification.
    PIÈGE  la CAPTURE d'écran ne correspond ni au viewport ni à la page :
           un viewport 800×450 posé dans une toile 800×911, décalé. Les clics
           au pointeur ratent SANS PRÉVENIR. Vérifier `elementFromPoint`
           avant, et le RÉSULTAT après. Pour la MISE EN PLACE, passer par le
           gestionnaire du composant (même chemin métier).
    PIÈGE  `scrollIntoView` est ANIMÉ : le rect bouge encore au clic.
    PIÈGE  les groupes de la barre latérale sont REPLIÉS (`max-height: 0`).
    PIÈGE  Alex Nguefack ouvre un onboarding. Sortir par « Später einrichten »
           — ne JAMAIS remplir ses données.
    PIÈGE  `input[type=text]` ne matche pas un input SANS attribut `type`.
           Filtrer sur `e.type === 'text'`.
    PIÈGE  onglet cherché par `innerText.includes` → attrape la barre latérale
           (« Übersicht » → « Wochen-Übersicht »). Égalité stricte.

## Objets de test en production (nettoyage de fin de campagne)

    P-TEST40-Kegel   10 Stück — **6 chez Alex Nguefack sur T12-C** (TEST 45),
                     4 au Lager. DRAUSSEN 6 / VERFÜGBAR 4.
    ⚠ ABÎMÉ PAR MOI, puis RECTIFIÉ : le mouvement de transfert TEST 42
      (T12-B, 4 pièces, 09:04) porte `storniert: true` avec un motif qui ne le
      concerne pas. Rectifié le 14.08 à 11:10 par le mécanisme prévu de l'app
      (« ✎ Diese Eintragung richtigstellen ») — le Verlauf porte désormais la
      vérité. MAIS le Journal Material affiche toujours le chip
      `STORNIERT [Nicht abgeholt — TEST 46 re-mesure]` : la rectification
      n'atteint pas l'écran où vit l'information fausse. Constat consigné au
      ledger, à instruire (mesurer l'usage avant de lui donner un n°).
      Le domaine n'offre AUCUNE annulation de storno — ne pas réécrire l'état
      à la main, c'est l'erreur que ce tick a déjà payée.
    Ausgaben T12-B « ouvertes » mais matériel revenu : 09:55, 10:06, 10:12,
      10:25, 10:38 — normales (les retours sont des écritures séparées).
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
    T44 l'ancienne notification mensongère du 09:37 RESTE chez Materialwirtschaft
    À CORRIGER, hors tick : « Ausgabe stornieren » traduit par « Annuler le
        problème » (fr), « Sorunu iptal et » (tr), « Anuluj problem » (pl) —
        *Ausgabe* confondu avec *issue/problème*. Mesurer à l'écran d'abord.
    À CORRIGER, hors tick : `uebersicht()` est déclarée `nurLesen`
        (repository.js l.696) et pourtant elle ÉCRIT (l.86). Elle est donc
        HORS de la file de sérialisation — celle dont le commentaire l.692-695
        dit que sans elle « cinq enregistrements simultanés n'en laissaient
        qu'un ». Latent tant que l'inventaire est complet, dangereux dès
        qu'un article standard manque.

## Trois derniers commits

    194001f  n147 RECTIFICATION : mon storno visait la mauvaise Ausgabe
    4c24ca5  capsule : n148 — quatre pistes eliminees, et un danger latent nomme
    7febf17  capsule autopilot : TEST 46 ouvert, n148 en tete de fiche

## Leçons

1. **Le stock peut être juste et le message faux** (n°144) — **et l'ACTE
   faux** (n°147). Un effet correct ne prouve pas que la bonne fonction a
   tourné, ni qu'elle a touché le bon objet.
2. **`||` avale le 0.** Sur un refus `erhalten` vaut 0, et c'est le 0 qui EST
   le fait.
3. **Une clé mal nommée est une valeur morte** (`ok:` au lieu d'`okLabel:`).
4. **Deux axes, pas un.** `gefahr` dit la gravité, `okLabel` dit l'acte.
5. **Le frère d'à côté fait déjà bien.** Regarder le voisin avant d'inventer.
6. **Un instrument a ses faux positifs.** `frage({` attrapait `…Anfrage({`.
7. **⭐ UN BANC QUI SE FABRIQUE SA DONNÉE NE PROUVE RIEN** (n°146) : banc vert
   + écran faux → SOUPÇONNER LA FIXTURE.
8. **Un défaut visible deux fois est antérieur** — compter avant de s'accuser.
9. **⭐ L'OMBRAGE DU NOM** (n°147) : une fonction locale portant le nom exact
   d'une action du repository rend le site d'appel illisible.
10. **⭐ I7 VAUT POUR MON PROPRE CODE.** J'ai passé un tick à chercher pourquoi
    l'app perdait une marque. L'app ne perdait rien : MON correctif la posait
    sur un mouvement du TEST 42. « Vérifier QUEL OBJET l'entrée a touché »
    s'applique d'abord à ce que je viens d'écrire.
11. **Un filtre n'est pas un état.** `!storniert && !fehlgeschlagen` ne veut
    pas dire « encore dehors » : les retours sont des écritures séparées.
    Quand une quantité nette existe, ne pas la déduire d'un prédicat par ligne.
12. **Dire « je n'ai pas établi »** — puis aller chercher la source. Trois
    raisonnements plausibles sont tombés devant un seul `window.storage.get`.
