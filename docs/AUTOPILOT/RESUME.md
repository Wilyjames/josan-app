PROTOCOL=v5.4
# RESUME — capsule autopilot · réécrite à chaque tick

    campagne TEST-ULTIME v4 : contrat = docs/PROMPT-TEST-ULTIME-V4.md
    (TESTS 1..100 → chaînes K0..K12 → axes A1..A15 → matrice pleine)
    phase    P1 (TESTS 1..100, ordre strict)
    cursorA  9            # TESTS 1..8 CLOS ; TEST 9 OUVERT, interrompu
    nextN    168          # n167 posé ce jour (deux étages UNIT+KETTE)
    ledgerA  docs/TEST-ULTIME/SZENARIEN.md
    ledgerK  docs/TEST-ULTIME/KETTEN.md      (au HANDOFF-1, avec la matrice)
    ledgerB  docs/TEST-ULTIME/JOURNAL.md     (au HANDOFF-2)
    ketten   docs/TEST-ULTIME-KETTEN.md      (K1..K12 écrites, + règle matrice)
    tick     ⛔ ARRÊT DEMANDÉ PAR WILFRID le 15.08 à 22h45, en plein TEST 9.
             La boucle est STOPPÉE (pas de ScheduleWakeup). Reprise = coller
             le contrat dans une fenêtre neuve.
             ÉTAT EXACT À LA REPRISE — deux choses :
             ① n°167 est CLOS : corrigé, déployé (Version a7a4670b, chunk
               index-D79ongTX.js) et re-mesuré à l'écran — le href est passé
               de wa.me/0049… à wa.me/49…. Rien à reprendre là-dessus.
             ② TEST 9 est INTERROMPU, pas clos. Joué : création d'un MA,
               adresses/téléphones/dates (→ n°167). NON JOUÉ : fonctions et
               leurs tarifs, le RETRAIT et « ce qu'il emporte / ce qu'il
               laisse ». Zuschläge + carburant : seulement LUS dans le
               magasin, à confronter à l'écran (P8).
             ③ CONSTAT non traité : dans les Stammdaten, 24 numéros sur 29
               dorment encore au format `00…` et 5 au format `49…`. La porte
               (waLink) les rattrape tous, donc rien n'est cassé — mais le
               magasin reste mélangé. Le nettoyer toucherait la donnée de
               personnes réelles : à décider avec Wilfrid, pas seul.
             ④ P-TEST9-MA existe en production (Mitarbeiter n°70). Le
               retirer fait partie du TEST 9 lui-même — c'est la clause
               « ce qu'un retrait emporte ».
             ⚠ I2 — les 69 autres sont de VRAIES personnes : ne rien retirer
             ni modifier chez elles.
    OUTIL ⭐  COUPER LE RÉSEAU (v. TEST 8) : pas d'API navigateur ici. On
             remplace window.fetch (rejet `TypeError: Failed to fetch` sur
             /supabase/i), on redéfinit navigator.onLine, on émet `offline` —
             et l'inverse pour le retour. L'app prend son VRAI chemin d'erreur.
             ⚠ la mise en file arrive 4 à 20 s APRÈS le clic : mesurer trop
             tôt fait croire à une perte (ça m'est arrivé).
    DETTE i18n ÉCRITE (banc n163 ⑫) : 65 titres littéraux encore muets + 46
             titres ASSEMBLÉS (`Nachtrag ${n.nr} genehmigt`…) qu'aucun
             dictionnaire ne rattrapera — il faut les découper comme le
             titre de groupe. Le banc refuse tout NOUVEAU titre muet.

## RÈGLE (Wilfrid, 15.08) — vaut pour TOUT banc

    Deux étages dans le même fichier, sinon le banc ne ferme rien :
    UNIT (le module seul) + KETTE (les vrais voisins importés, une assertion
    qui traverse la frontière dans CHAQUE sens ; mock = I/O seulement).
    Au HANDOFF-1 : rétrofit K0 = tous les bancs n* existants reçoivent leur
    étage KETTE, lot par module, un commit par lot.

## État navigateur

    url      https://josan-cockpit.de · onglet « seed » seul
    chunk    index-D79ongTX.js (déployé ce tick, vérifié à l'écran)
    OUTIL ⭐  langue = <select> du bandeau (Dispo) ; la vue Mitarbeiter a le
             SIEN, `select.ma-lang`. Traductions : i18n.auto.js est GÉNÉRÉ,
             i18n.js le fusionne PUIS applique un bloc CURÉ — toute correction
             va dans le curé, sinon la machine l'écrase.
    écran    cockpit du VRAI compte master (Datencenter, 60 menus + 69 MA) —
             profil master RENDU en fin de tick (I3), comme trouvé
    OUTIL ⭐  vue Mitarbeiter = sidebar master, groupe MITARBEITER-ANSICHT,
             cliquer le nom. AUCUNE SORTIE : on en ressort en rechargeant.
             Employé de test avec de vraies données : T4-MA-STORNO
             (KW 33 + KW 07/2027, 9 mouvements matériel, collègue Daniel
             Hebinger le dimanche). Onboarding : 62/69 salariés sont encore
             en premier lancement (setupOk absent) → Annie Begue le montre
             sans rien fabriquer.
    OUTIL ⭐  lire un blob SANS télécharger : remplacer URL.createObjectURL
             (b.text() → window.__x) ET neutraliser HTMLAnchorElement.click,
             puis cliquer le bouton. Sert au .ics, aux CSV, aux PDF.
    PONT ⭐  window.storage.get(k,true) renvoie {value,version,da} — value est
             une CHAÎNE JSON, donc JSON.parse(raw.value). Clés vues :
             state:material, state:conf, app:stammdaten (miroir Stammdaten).
    session  wilfried_r@yahoo.fr · AUCUN identifiant saisi (I1)
    DIT PAR WILFRID (15.08, non vérifié par moi) : l'écran de connexion Josan
             se trouve dans l'onglet « Disposition ». À confirmer À L'ÉCRAN
             avant tout collage — AUTH_BOOTSTRAP A/B exige un formulaire
             unique et non ambigu sur le domaine josan-cockpit.de.
    OUTIL ⭐  bascule de profil = cliquer « Profil wechseln » puis .pw-tile[i]
             (ordre : 0 master · 1 statistiker · 2 material · 3 lnb ·
             4 fuhrpark · 5 kraftstoff · 6 lohn · 7 chefin · 8 teamleiter ·
             9 einsatzleiter · 10 unterkunft · 11 fahrgemeinschaft ·
             12 projektmanager · 13 verwaltung). Menus = .side-grp-items button ;
             écran actif = celui qui porte .on. ~1 s d'attente par geste.
    PIÈGE ⭐ screenshot indisponible (panneau non composité) → lecture DOM.
    PIÈGE ⭐ SW : location.reload() puis VÉRIFIER le chunk index-<BUILD>.js.
    PIÈGE ⭐ toast = 2600 ms : un effet de MONTAGE ne peut pas être observé
           après coup (cf. réserve TEST 3). Capturer dans la MÊME évaluation.
    PIÈGE  évaluations JS COURTES (30 s) ; innerText ≠ valeur de champ ;
           window.prompt survit dans UnterkunftVertraege.beenden et
           FgVorschlaege.ablehnen (stubber).

## Instrument qui tranche

    await window.storage.get('state:<key>', true)   // pont de l'app, P3
    Jamais import('/src/...') console (2e instance → écrit dans le vrai KV).

## Objets P-* en production (nettoyage final)

    TEST 9 : P-TEST9-MA, Mitarbeiter n°70 (adresse, tél., date de naissance,
    30 j. de congés ; e-mail laissé VIDE exprès, pour qu'aucune invitation
    ne parte). Son retrait EST une clause du TEST 9 — à jouer, pas à
    expédier.
    TEST 8 : SEPT projets P-TEST8-A … P-TEST8-G dans `state:projekte` (le
    magasin était VIDE avant — il ne contient donc que mes objets), plus les
    entrées de Verlauf correspondantes. Suppression jouable depuis la fiche
    (« 🗑 Löschen ») : compter ~4 s par projet, un seul par évaluation.
    TEST 6 : deux entrées de Verlauf « eintrag richtiggestellt » (20:19 et
    20:21 le 15.08) — INDÉLÉBILES par construction, et c'est la règle même
    que le test valide. Elles restent, nommées P-TEST6.
    Hérités : docs/SZENARIEN.md + commit e3e3840 (P-TEST40-Kegel, 4 Unterkünfte
    P-TEST49/51-*, 3 Fahrgemeinschaften TEST 52, plan T10-BAU-CONFIRM 16.08,
    positions matériel KW07/2027, Kraftstoff-Anfrage 6,98 €, T4-MA-STORNO /
    T14-MA-B / T14-MA-C, contrats FINALTEST). TESTS 2 et 3 : rien laissé
    (P-TEST3-FZ n'était qu'un paramètre d'URL, jamais persisté).

## Réserves & constats hérités

    TEST 2 : identifiants I1 · logout en dernier geste de campagne ·
    expiration non jouable · Richtigstellung n'atteint pas l'écran métier ·
    « Ausgabe stornieren » mal traduit fr/tr/pl · uebersicht() déclarée
    nurLesen mais ÉCRIT (repository.js ~l.696).
    TEST 3 : refus du deep-link QR non ÉTABLI comme parlant (toast 2600 ms,
    effet au montage) · séparation des profils = CLIENT tant qu'un seul
    compte les porte tous (verrou serveur établi par COMPTE, TEST 2).
    TEST 4 : effet des deux boutons d'onboarding non joué (un clic écrirait
    dans les Stammdaten d'une personne réelle ; mon employé de test est déjà
    setupOk) · « Browser-Erinnerung » non accordée (permission navigateur).
    CONSTATS à traiter : la MITARBEITER-ANSICHT n'a AUCUNE sortie (retour
    seulement par rechargement) · « Rückgabe akzeptiert » sans traduction
    (0/5) alors que ses voisines du même gabarit en ont cinq.
    À TRAITER (constat écrit, pas encore un défaut numéroté) : la FICHE de
    plusieurs profils tait un domaine qu'ils peuvent ÉCRIRE — Fuhrpark ne dit
    pas Fahrgemeinschaft, Verwaltung ne dit pas Unterkunft, Lohnbuchhaltung ne
    dit pas Durchführung, Teamleiter ne dit ni Einsatztabelle ni Material.
    C'est la lignée du n°107, dont le banc ne garde QUE le sens « promet trop ».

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
    les modules — deux étages, toujours · 18 l'ordre d'une liste n'est pas
    une décision : `x[0]` donne un sens à une place que personne n'a choisie ·
    19 un compteur juste peut couvrir un registre faux — quand deux moitiés
    d'un écran se contredisent, demander ce que l'une LIT et l'autre non ·
    20 un journal se juge par ce qui n'y est PAS : poser N actes connus et
    vérifier N — 10 actes donnaient +5 entrées, invisibles autrement ·
    21 quand douze appelants font la même faute, la faute n'est pas chez eux :
    la garde se pose là où tous passent, en RELISANT la bonne valeur ·
    22 ma sonde ment aussi : `String()` sur un objet a inventé un
    « [object Object] » que la donnée ne contenait pas — vérifier le TYPE
    avant d'accuser · 23 une trace qui ne sort pas de son registre ne protège
    personne : le journal peut être parfait et l'écran qui décide n'en rien
    savoir · 24 le Verlauf affiche le PLUS RÉCENT EN HAUT — « la dernière
    carte du DOM » est donc la plus ANCIENNE : vérifier l'id de la cible
    AVANT de cliquer · 25 ⭐ un correctif peut être JUSTE ET INVISIBLE : posé
    dans `k2-dayh`, il n'existait pas tant que le Kasten restait fermé.
    Re-mesurer sur l'écran EXACT du défaut, jamais un écran voisin —
    et se rappeler que `k2-day*` = Kasten DÉPLIÉ, `wm-card` = mosaïque ·
    26 une traduction se relit À L'ÉCRAN, dans son métier : « Cancel issue »
    est un anglais correct, c'est le BOUTON qui le rend faux ·
    27 ⭐ mesurer UNE langue n'est pas mesurer LES langues — j'ai écrit « tout
    passe » après n'avoir vu que le français, quatre langues étant muettes ·
    28 le banc doit mesurer avec le résolveur de l'ÉCRAN (`setActiveLang` +
    `tt`), pas la recherche brute `ttFor` : `tt` replie « TITRE (…) » et rend
    des DEMI-traductions qu'aucune des deux ne voit seule · 29 un tréma n'est
    pas une preuve d'allemand (« Tüm görevler » est turc) : chercher « ß » ·
    30 ⭐ traduire une phrase DÉJÀ composée est impossible, et `tt` ne le dit
    pas — il rend son argument. Traduire les MORCEAUX, là où on les assemble ·
    31 avant de traduire une valeur, chercher qui la COMPARE : le clic
    « prochaine action » appariait deux libellés (corrigé en id) ·
    32 ⭐ un SÉPARATEUR n'est pas une constante : ni le point, ni la barre —
    c'est la LOCALE qui les place, et bien, si on lui donne la valeur
    ENTIÈRE. Assembler soi-même deux moitiés déjà formatées, c'est
    réinventer une règle que quelqu'un connaît mieux (« 16.082026 ») ·
    33 ⭐ un correctif JUSTE peut s'arrêter trop tôt : le n°57 avait séparé
    « échec » de « absence » — et personne n'avait suivi la valeur jusqu'à
    l'ÉCRAN, qui décidait encore seul. Séparer deux cas ne sert à rien tant
    qu'on n'a pas cherché QUI LIT le résultat ·
    34 ⭐ la DERNIÈRE branche d'un écran est celle que personne n'a choisie :
    elle attrape tous les états auxquels on n'a pas pensé. Elle doit dire la
    chose la plus PRUDENTE (« je demande »), jamais la plus grave (« tu n'as
    pas le droit ») · 35 une promesse écrite dans un bandeau est une
    EXIGENCE, et se vérifie comme une règle métier · 36 un correctif peut
    créer son propre défaut : tout remettre à « je ne sais pas » démontait
    l'app à chaque rafraîchissement de jeton — vérifier ce que le correctif
    fait dans le cas NORMAL, pas seulement dans le cas fautif ·
    37 ⭐ un ÉVÉNEMENT n'est pas un ÉTAT : `online` ne se produit qu'à la
    TRANSITION, donc une app qui DÉMARRE en ligne ne le voit jamais. Pour
    tout travail en attente, demander qui le reprend AU DÉMARRAGE — un
    écouteur d'événement ne couvre que la moitié des vies ·
    38 ⭐ une fonction appelée avec DEUX contrats n'en a aucun : 3 appelants
    sur 5 passaient un numéro brut à `waLink`, 2 le normalisaient. La garde
    appartient à la PORTE, pas aux passants (cf. leçon 21) ·
    39 ⭐ ne jamais citer la donnée d'une PERSONNE pour prouver un défaut :
    la forme suffit (`0049…`). Trois vrais portables étaient partis dans mon
    commentaire et mon banc ; `stammdaten.test.js` les a refusés, et il a eu
    raison. Un banc de confidentialité est un collègue, pas un obstacle.

OPEN_RETESTS=NONE
STALE_PASSES=NONE
FLAKY_BLOCKERS=NONE


