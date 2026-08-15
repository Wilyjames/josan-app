# RESUME — capsule autopilot · réécrite à chaque tick

    campagne TEST-ULTIME-COMPLET (docs/TEST-ULTIME-COMPLET.md) — v3
    phase    P1 (TESTS 1..100, ordre strict)
    cursorA  2            # TEST 1 clos PASS-JOUÉ (réserve : geste install PWA)
    nextN    155          # max existant = n154 (n152/n153 sans banc, série continue)
    ledgerA  docs/TEST-ULTIME/SZENARIEN.md   (créé ce tick)
    ledgerB  docs/TEST-ULTIME/JOURNAL.md     (n'existe pas encore — au HANDOFF)
    tick     TEST 1 CLOS · prochain : TEST 2 (Authentification et session)

## Unité suivante — TEST 2 (spec l.231-242, à recharger VERBATIM)

    connexion e-mail/mot de passe · mot de passe faux · compte inexistant ·
    déconnexion · session expirée · retour après fermeture du navigateur ·
    aucun écran accessible sans session.
    ⚠ I1 : ce programme ne saisit JAMAIS un identifiant. Les volets
    « connexion / mot de passe faux / compte inexistant » ne sont PAS jouables
    par le pilote → réserves écrites, mesurer ce qui l'est : déconnexion ?
    NON — se déconnecter détruirait la session humaine (une seule couvre la
    campagne, AUTH.HANDSHAKE coûte 30 min×6). DECIDE : jouer « aucun écran
    sans session » en lecture (garde de rendu), documenter le reste en
    réserve, NE PAS toucher au bouton Logout avant le TEST 100 s'il est le
    dernier geste possible — ou le jouer en dernier de la campagne.

## État navigateur

    url      https://josan-cockpit.de · onglet « seed » · chunk index-B-69jn7_.js
    écran    « Profil wählen » (aucun profil actif au boot de la campagne)
    profil d'origine à restaurer : Master (wilfried_r@yahoo.fr) — cf. ancienne
    capsule ; l'écran actuel est la sélection de profil, pas un profil actif.
    session  ouverte, aucun identifiant saisi (I1 respecté)
    PIÈGE ⭐ screenshot indisponible (panneau non composité) → lecture DOM.
    PIÈGE ⭐ SW : r.update() ne suffit pas — location.reload() puis vérifier
           le chunk index-<BUILD>.js.
    PIÈGE ⭐ évaluations JS COURTES (30 s). Un geste, une vérification.
    PIÈGE  groupes barre latérale REPLIÉS (max-height:0) ; innerText ne montre
           jamais la valeur d'un champ (input.value / selectedIndex) ;
           window.prompt survit dans UnterkunftVertraege.beenden et
           FgVorschlaege.ablehnen (stubber) ; Alex Nguefack → onboarding
           « Später einrichten », ne jamais remplir ; onglets par égalité
           stricte, pas includes.

## Instrument qui tranche

    await window.storage.get('state:<key>', true)   // pont de l'app, P3
    Jamais import('/src/...') console (2e instance → écrit dans le vrai KV).

## Objets P-* déjà en production (hérités des campagnes précédentes, nettoyage final)

    Voir docs/SZENARIEN.md (ancienne campagne) + ancienne capsule commit
    e3e3840 : P-TEST40-Kegel (6 chez Alex Nguefack/T12-C, 4 Lager),
    4 Unterkünfte P-TEST49/51-*, 3 Fahrgemeinschaften TEST 52 (14+16.08),
    Daniel Hebinger ajouté plan T10-BAU-CONFIRM 16.08 KW33, positions
    matériel KW07/2027, Kraftstoff-Anfrage T10-BAU-CONFIRM 6,98 €,
    T4-MA-STORNO/T14-MA-B/T14-MA-C paramétrés, contrats FINALTEST.

## Réserves & constats hérités (à re-vérifier quand le TEST correspondant arrive)

    Richtigstellung n'atteint pas l'écran métier (mesuré ex-TEST 46) ·
    « Ausgabe stornieren » mal traduit fr/tr/pl (« problème ») ·
    uebersicht() déclarée nurLesen mais ÉCRIT (repository.js ~l.696) —
    hors file de sérialisation, latent.

## Leçons (relire avant chaque axe — I7)

    1 le stock peut être juste et l'acte faux · 2 `||` avale le 0 ·
    3 clé mal nommée = valeur morte · 4 deux axes : gefahr / okLabel ·
    5 le frère d'à côté fait déjà bien · 6 l'instrument a ses faux positifs ·
    7 banc qui fabrique sa donnée ne prouve rien · 8 défaut visible deux fois
    est antérieur · 9 l'ombrage du nom · 10 I7 vaut pour mon propre code ·
    11 un filtre n'est pas un état · 12 dire « je n'ai pas établi » ·
    13 QUI peut déclencher la règle ? · 14 innerText ≠ valeur de champ ·
    15 un zéro vérifié n'est pas un zéro mort · 16 mesurer par STRUCTURE.
