# RESUME — capsule autopilot · réécrite à chaque tick

    campagne TEST-ULTIME v4 : contrat = docs/PROMPT-TEST-ULTIME-V4.md
    (TESTS 1..100 → chaînes K0..K12 → axes A1..A15 → matrice pleine)
    phase    P1 (TESTS 1..100, ordre strict)
    cursorA  3            # TEST 1 et TEST 2 CLOS (n°155 corrigé, déployé)
    nextN    156          # n155 posé ce jour (deux étages UNIT+KETTE)
    ledgerA  docs/TEST-ULTIME/SZENARIEN.md
    ledgerK  docs/TEST-ULTIME/KETTEN.md      (au HANDOFF-1, avec la matrice)
    ledgerB  docs/TEST-ULTIME/JOURNAL.md     (au HANDOFF-2)
    ketten   docs/TEST-ULTIME-KETTEN.md      (K1..K12 écrites, + règle matrice)
    tick     TEST 2 CLOS · prochain : TEST 3 (Profils et permissions,
             spec l.246-259 — les 14 profils Dispo un à un)

## RÈGLE NOUVELLE (Wilfrid, 15.08) — vaut pour TOUT banc désormais

    Deux étages dans le même fichier, sinon le banc ne ferme rien :
    UNIT (le module seul) + KETTE (les vrais voisins importés, une assertion
    qui traverse la frontière dans CHAQUE sens ; mock = I/O seulement).
    Au HANDOFF-1 : rétrofit K0 = tous les bancs n* existants reçoivent leur
    étage KETTE, lot par module, un commit par lot.

## État navigateur

    url      https://josan-cockpit.de · onglet « seed » seul
    chunk    index-D-CfatLs.js (déployé ce tick, vérifié à l'écran)
    écran    cockpit du VRAI compte master (josan_drole:wilfried_r@yahoo.fr
             posé dans sessionStorage de l'onglet seed — le remettre sur
             « Profil wählen » n'est PAS nécessaire : c'est l'écran de
             travail normal du compte ; le profil actif est le sien)
    session  wilfried_r@yahoo.fr · refresh ok · AUCUN identifiant saisi (I1)
    PIÈGE ⭐ screenshot indisponible (panneau non composité) → lecture DOM.
    PIÈGE ⭐ SW : location.reload() puis VÉRIFIER le chunk index-<BUILD>.js.
    PIÈGE ⭐ évaluations JS COURTES (30 s) ; barrière de sécurité de l'outil :
           un geste bloqué (manipulation de jeton, REST brut avec en-têtes)
           devient RESERVE écrite, jamais un contournement.
    PIÈGE  innerText ≠ valeur de champ ; groupes sidebar repliés ;
           window.prompt survit dans UnterkunftVertraege.beenden et
           FgVorschlaege.ablehnen (stubber) ; onglets par égalité stricte.

## Instrument qui tranche

    await window.storage.get('state:<key>', true)   // pont de l'app, P3
    Jamais import('/src/...') console (2e instance → écrit dans le vrai KV).

## Objets P-* en production (nettoyage final)

    Hérités : docs/SZENARIEN.md + commit e3e3840 (P-TEST40-Kegel, 4 Unterkünfte
    P-TEST49/51-*, 3 Fahrgemeinschaften TEST 52, plan T10-BAU-CONFIRM 16.08,
    positions matériel KW07/2027, Kraftstoff-Anfrage 6,98 €, T4-MA-STORNO /
    T14-MA-B / T14-MA-C, contrats FINALTEST). Ce tick : rien laissé
    (P-TEST2-session-backup jamais créée — geste bloqué, vérifié absent).

## Réserves & constats hérités

    TEST 2 : cf. ledger A (identifiants I1 · logout en dernier geste de
    campagne · expiration non jouable) · Richtigstellung n'atteint pas
    l'écran métier · « Ausgabe stornieren » mal traduit fr/tr/pl ·
    uebersicht() déclarée nurLesen mais ÉCRIT (repository.js ~l.696).

## Leçons (relire avant chaque chaîne et chaque axe — I7)

    1 le stock peut être juste et l'acte faux · 2 `||` avale le 0 ·
    3 clé mal nommée = valeur morte · 4 deux axes : gefahr / okLabel ·
    5 le frère d'à côté fait déjà bien · 6 l'instrument a ses faux positifs ·
    7 banc qui fabrique sa donnée ne prouve rien · 8 défaut visible deux fois
    est antérieur · 9 l'ombrage du nom · 10 I7 vaut pour mon propre code ·
    11 un filtre n'est pas un état · 12 dire « je n'ai pas établi » ·
    13 QUI peut déclencher la règle ? · 14 innerText ≠ valeur de champ ·
    15 un zéro vérifié n'est pas un zéro mort · 16 mesurer par STRUCTURE,
    commentaires RETIRÉS d'abord · 17 un banc unitaire est aveugle ENTRE
    les modules — deux étages, toujours.
