PROTOCOL=v5.4
# RESUME â€” capsule autopilot Â· rÃ©Ã©crite Ã  chaque tick

    campagne TEST-ULTIME v4 : contrat = docs/PROMPT-TEST-ULTIME-V4.md
    (TESTS 1..100 â†’ chaÃ®nes K0..K12 â†’ axes A1..A15 â†’ matrice pleine)
    phase    P1 (TESTS 1..100, ordre strict)
    cursorA  9            # TESTS 1..8 CLOS ; TEST 9 OUVERT, interrompu
    nextN    168          # n167 posÃ© ce jour (deux Ã©tages UNIT+KETTE)
    ledgerA  docs/TEST-ULTIME/SZENARIEN.md
    ledgerK  docs/TEST-ULTIME/KETTEN.md      (au HANDOFF-1, avec la matrice)
    ledgerB  docs/TEST-ULTIME/JOURNAL.md     (au HANDOFF-2)
    ketten   docs/TEST-ULTIME-KETTEN.md      (K1..K12 Ã©crites, + rÃ¨gle matrice)
    tick     â›” ARRÃŠT DEMANDÃ‰ PAR WILFRID le 15.08 Ã  22h45, en plein TEST 9.
             La boucle est STOPPÃ‰E (pas de ScheduleWakeup). Reprise = coller
             le contrat dans une fenÃªtre neuve.
             Ã‰TAT EXACT Ã€ LA REPRISE â€” deux choses :
             â‘  nÂ°167 est CLOS : corrigÃ©, dÃ©ployÃ© (Version a7a4670b, chunk
               index-D79ongTX.js) et re-mesurÃ© Ã  l'Ã©cran â€” le href est passÃ©
               de wa.me/0049â€¦ Ã  wa.me/49â€¦. Rien Ã  reprendre lÃ -dessus.
             â‘¡ TEST 9 est INTERROMPU, pas clos. JouÃ© : crÃ©ation d'un MA,
               adresses/tÃ©lÃ©phones/dates (â†’ nÂ°167). NON JOUÃ‰ : fonctions et
               leurs tarifs, le RETRAIT et Â« ce qu'il emporte / ce qu'il
               laisse Â». ZuschlÃ¤ge + carburant : seulement LUS dans le
               magasin, Ã  confronter Ã  l'Ã©cran (P8).
             â‘¢ CONSTAT non traitÃ© : dans les Stammdaten, 24 numÃ©ros sur 29
               dorment encore au format `00â€¦` et 5 au format `49â€¦`. La porte
               (waLink) les rattrape tous, donc rien n'est cassÃ© â€” mais le
               magasin reste mÃ©langÃ©. Le nettoyer toucherait la donnÃ©e de
               personnes rÃ©elles : Ã  dÃ©cider avec Wilfrid, pas seul.
             â‘£ P-TEST9-MA existe en production (Mitarbeiter nÂ°70). Le
               retirer fait partie du TEST 9 lui-mÃªme â€” c'est la clause
               Â« ce qu'un retrait emporte Â».
             âš  I2 â€” les 69 autres sont de VRAIES personnes : ne rien retirer
             ni modifier chez elles.
    OUTIL â­  COUPER LE RÃ‰SEAU (v. TEST 8) : pas d'API navigateur ici. On
             remplace window.fetch (rejet `TypeError: Failed to fetch` sur
             /supabase/i), on redÃ©finit navigator.onLine, on Ã©met `offline` â€”
             et l'inverse pour le retour. L'app prend son VRAI chemin d'erreur.
             âš  la mise en file arrive 4 Ã  20 s APRÃˆS le clic : mesurer trop
             tÃ´t fait croire Ã  une perte (Ã§a m'est arrivÃ©).
    DETTE i18n Ã‰CRITE (banc n163 â‘«) : 65 titres littÃ©raux encore muets + 46
             titres ASSEMBLÃ‰S (`Nachtrag ${n.nr} genehmigt`â€¦) qu'aucun
             dictionnaire ne rattrapera â€” il faut les dÃ©couper comme le
             titre de groupe. Le banc refuse tout NOUVEAU titre muet.

## RÃˆGLE (Wilfrid, 15.08) â€” vaut pour TOUT banc

    Deux Ã©tages dans le mÃªme fichier, sinon le banc ne ferme rien :
    UNIT (le module seul) + KETTE (les vrais voisins importÃ©s, une assertion
    qui traverse la frontiÃ¨re dans CHAQUE sens ; mock = I/O seulement).
    Au HANDOFF-1 : rÃ©trofit K0 = tous les bancs n* existants reÃ§oivent leur
    Ã©tage KETTE, lot par module, un commit par lot.

## Ã‰tat navigateur

    url      https://josan-cockpit.de Â· onglet Â« seed Â» seul
    chunk    index-D79ongTX.js (dÃ©ployÃ© ce tick, vÃ©rifiÃ© Ã  l'Ã©cran)
    OUTIL â­  langue = <select> du bandeau (Dispo) ; la vue Mitarbeiter a le
             SIEN, `select.ma-lang`. Traductions : i18n.auto.js est GÃ‰NÃ‰RÃ‰,
             i18n.js le fusionne PUIS applique un bloc CURÃ‰ â€” toute correction
             va dans le curÃ©, sinon la machine l'Ã©crase.
    Ã©cran    cockpit du VRAI compte master (Datencenter, 60 menus + 69 MA) â€”
             profil master RENDU en fin de tick (I3), comme trouvÃ©
    OUTIL â­  vue Mitarbeiter = sidebar master, groupe MITARBEITER-ANSICHT,
             cliquer le nom. AUCUNE SORTIE : on en ressort en rechargeant.
             EmployÃ© de test avec de vraies donnÃ©es : T4-MA-STORNO
             (KW 33 + KW 07/2027, 9 mouvements matÃ©riel, collÃ¨gue Daniel
             Hebinger le dimanche). Onboarding : 62/69 salariÃ©s sont encore
             en premier lancement (setupOk absent) â†’ Annie Begue le montre
             sans rien fabriquer.
    OUTIL â­  lire un blob SANS tÃ©lÃ©charger : remplacer URL.createObjectURL
             (b.text() â†’ window.__x) ET neutraliser HTMLAnchorElement.click,
             puis cliquer le bouton. Sert au .ics, aux CSV, aux PDF.
    PONT â­  window.storage.get(k,true) renvoie {value,version,da} â€” value est
             une CHAÃŽNE JSON, donc JSON.parse(raw.value). ClÃ©s vues :
             state:material, state:conf, app:stammdaten (miroir Stammdaten).
    session  wilfried_r@yahoo.fr Â· AUCUN identifiant saisi (I1)
    OUTIL â­  bascule de profil = cliquer Â« Profil wechseln Â» puis .pw-tile[i]
             (ordre : 0 master Â· 1 statistiker Â· 2 material Â· 3 lnb Â·
             4 fuhrpark Â· 5 kraftstoff Â· 6 lohn Â· 7 chefin Â· 8 teamleiter Â·
             9 einsatzleiter Â· 10 unterkunft Â· 11 fahrgemeinschaft Â·
             12 projektmanager Â· 13 verwaltung). Menus = .side-grp-items button ;
             Ã©cran actif = celui qui porte .on. ~1 s d'attente par geste.
    PIÃˆGE â­ screenshot indisponible (panneau non compositÃ©) â†’ lecture DOM.
    PIÃˆGE â­ SW : location.reload() puis VÃ‰RIFIER le chunk index-<BUILD>.js.
    PIÃˆGE â­ toast = 2600 ms : un effet de MONTAGE ne peut pas Ãªtre observÃ©
           aprÃ¨s coup (cf. rÃ©serve TEST 3). Capturer dans la MÃŠME Ã©valuation.
    PIÃˆGE  Ã©valuations JS COURTES (30 s) ; innerText â‰  valeur de champ ;
           window.prompt survit dans UnterkunftVertraege.beenden et
           FgVorschlaege.ablehnen (stubber).

## Instrument qui tranche

    await window.storage.get('state:<key>', true)   // pont de l'app, P3
    Jamais import('/src/...') console (2e instance â†’ Ã©crit dans le vrai KV).

## Objets P-* en production (nettoyage final)

    TEST 9 : P-TEST9-MA, Mitarbeiter nÂ°70 (adresse, tÃ©l., date de naissance,
    30 j. de congÃ©s ; e-mail laissÃ© VIDE exprÃ¨s, pour qu'aucune invitation
    ne parte). Son retrait EST une clause du TEST 9 â€” Ã  jouer, pas Ã 
    expÃ©dier.
    TEST 8 : SEPT projets P-TEST8-A â€¦ P-TEST8-G dans `state:projekte` (le
    magasin Ã©tait VIDE avant â€” il ne contient donc que mes objets), plus les
    entrÃ©es de Verlauf correspondantes. Suppression jouable depuis la fiche
    (Â« ðŸ—‘ LÃ¶schen Â») : compter ~4 s par projet, un seul par Ã©valuation.
    TEST 6 : deux entrÃ©es de Verlauf Â« eintrag richtiggestellt Â» (20:19 et
    20:21 le 15.08) â€” INDÃ‰LÃ‰BILES par construction, et c'est la rÃ¨gle mÃªme
    que le test valide. Elles restent, nommÃ©es P-TEST6.
    HÃ©ritÃ©s : docs/SZENARIEN.md + commit e3e3840 (P-TEST40-Kegel, 4 UnterkÃ¼nfte
    P-TEST49/51-*, 3 Fahrgemeinschaften TEST 52, plan T10-BAU-CONFIRM 16.08,
    positions matÃ©riel KW07/2027, Kraftstoff-Anfrage 6,98 â‚¬, T4-MA-STORNO /
    T14-MA-B / T14-MA-C, contrats FINALTEST). TESTS 2 et 3 : rien laissÃ©
    (P-TEST3-FZ n'Ã©tait qu'un paramÃ¨tre d'URL, jamais persistÃ©).

## RÃ©serves & constats hÃ©ritÃ©s

    TEST 2 : identifiants I1 Â· logout en dernier geste de campagne Â·
    expiration non jouable Â· Richtigstellung n'atteint pas l'Ã©cran mÃ©tier Â·
    Â« Ausgabe stornieren Â» mal traduit fr/tr/pl Â· uebersicht() dÃ©clarÃ©e
    nurLesen mais Ã‰CRIT (repository.js ~l.696).
    TEST 3 : refus du deep-link QR non Ã‰TABLI comme parlant (toast 2600 ms,
    effet au montage) Â· sÃ©paration des profils = CLIENT tant qu'un seul
    compte les porte tous (verrou serveur Ã©tabli par COMPTE, TEST 2).
    TEST 4 : effet des deux boutons d'onboarding non jouÃ© (un clic Ã©crirait
    dans les Stammdaten d'une personne rÃ©elle ; mon employÃ© de test est dÃ©jÃ 
    setupOk) Â· Â« Browser-Erinnerung Â» non accordÃ©e (permission navigateur).
    CONSTATS Ã  traiter : la MITARBEITER-ANSICHT n'a AUCUNE sortie (retour
    seulement par rechargement) Â· Â« RÃ¼ckgabe akzeptiert Â» sans traduction
    (0/5) alors que ses voisines du mÃªme gabarit en ont cinq.
    Ã€ TRAITER (constat Ã©crit, pas encore un dÃ©faut numÃ©rotÃ©) : la FICHE de
    plusieurs profils tait un domaine qu'ils peuvent Ã‰CRIRE â€” Fuhrpark ne dit
    pas Fahrgemeinschaft, Verwaltung ne dit pas Unterkunft, Lohnbuchhaltung ne
    dit pas DurchfÃ¼hrung, Teamleiter ne dit ni Einsatztabelle ni Material.
    C'est la lignÃ©e du nÂ°107, dont le banc ne garde QUE le sens Â« promet trop Â».

## LeÃ§ons (relire avant chaque chaÃ®ne et chaque axe â€” I7)

    1 le stock peut Ãªtre juste et l'acte faux Â· 2 `||` avale le 0 Â·
    3 clÃ© mal nommÃ©e = valeur morte Â· 4 deux axes : gefahr / okLabel Â·
    5 le frÃ¨re d'Ã  cÃ´tÃ© fait dÃ©jÃ  bien Â· 6 l'instrument a ses faux positifs Â·
    7 banc qui fabrique sa donnÃ©e ne prouve rien Â· 8 dÃ©faut visible deux fois
    est antÃ©rieur Â· 9 l'ombrage du nom Â· 10 I7 vaut pour mon propre code Â·
    11 un filtre n'est pas un Ã©tat Â· 12 dire Â« je n'ai pas Ã©tabli Â» Â·
    13 QUI peut dÃ©clencher la rÃ¨gle ? Â· 14 innerText â‰  valeur de champ Â·
    15 un zÃ©ro vÃ©rifiÃ© n'est pas un zÃ©ro mort Â· 16 mesurer par STRUCTURE,
    commentaires RETIRÃ‰S d'abord Â· 17 un banc unitaire est aveugle ENTRE
    les modules â€” deux Ã©tages, toujours Â· 18 l'ordre d'une liste n'est pas
    une dÃ©cision : `x[0]` donne un sens Ã  une place que personne n'a choisie Â·
    19 un compteur juste peut couvrir un registre faux â€” quand deux moitiÃ©s
    d'un Ã©cran se contredisent, demander ce que l'une LIT et l'autre non Â·
    20 un journal se juge par ce qui n'y est PAS : poser N actes connus et
    vÃ©rifier N â€” 10 actes donnaient +5 entrÃ©es, invisibles autrement Â·
    21 quand douze appelants font la mÃªme faute, la faute n'est pas chez eux :
    la garde se pose lÃ  oÃ¹ tous passent, en RELISANT la bonne valeur Â·
    22 ma sonde ment aussi : `String()` sur un objet a inventÃ© un
    Â« [object Object] Â» que la donnÃ©e ne contenait pas â€” vÃ©rifier le TYPE
    avant d'accuser Â· 23 une trace qui ne sort pas de son registre ne protÃ¨ge
    personne : le journal peut Ãªtre parfait et l'Ã©cran qui dÃ©cide n'en rien
    savoir Â· 24 le Verlauf affiche le PLUS RÃ‰CENT EN HAUT â€” Â« la derniÃ¨re
    carte du DOM Â» est donc la plus ANCIENNE : vÃ©rifier l'id de la cible
    AVANT de cliquer Â· 25 â­ un correctif peut Ãªtre JUSTE ET INVISIBLE : posÃ©
    dans `k2-dayh`, il n'existait pas tant que le Kasten restait fermÃ©.
    Re-mesurer sur l'Ã©cran EXACT du dÃ©faut, jamais un Ã©cran voisin â€”
    et se rappeler que `k2-day*` = Kasten DÃ‰PLIÃ‰, `wm-card` = mosaÃ¯que Â·
    26 une traduction se relit Ã€ L'Ã‰CRAN, dans son mÃ©tier : Â« Cancel issue Â»
    est un anglais correct, c'est le BOUTON qui le rend faux Â·
    27 â­ mesurer UNE langue n'est pas mesurer LES langues â€” j'ai Ã©crit Â« tout
    passe Â» aprÃ¨s n'avoir vu que le franÃ§ais, quatre langues Ã©tant muettes Â·
    28 le banc doit mesurer avec le rÃ©solveur de l'Ã‰CRAN (`setActiveLang` +
    `tt`), pas la recherche brute `ttFor` : `tt` replie Â« TITRE (â€¦) Â» et rend
    des DEMI-traductions qu'aucune des deux ne voit seule Â· 29 un trÃ©ma n'est
    pas une preuve d'allemand (Â« TÃ¼m gÃ¶revler Â» est turc) : chercher Â« ÃŸ Â» Â·
    30 â­ traduire une phrase DÃ‰JÃ€ composÃ©e est impossible, et `tt` ne le dit
    pas â€” il rend son argument. Traduire les MORCEAUX, lÃ  oÃ¹ on les assemble Â·
    31 avant de traduire une valeur, chercher qui la COMPARE : le clic
    Â« prochaine action Â» appariait deux libellÃ©s (corrigÃ© en id) Â·
    32 â­ un SÃ‰PARATEUR n'est pas une constante : ni le point, ni la barre â€”
    c'est la LOCALE qui les place, et bien, si on lui donne la valeur
    ENTIÃˆRE. Assembler soi-mÃªme deux moitiÃ©s dÃ©jÃ  formatÃ©es, c'est
    rÃ©inventer une rÃ¨gle que quelqu'un connaÃ®t mieux (Â« 16.082026 Â») Â·
    33 â­ un correctif JUSTE peut s'arrÃªter trop tÃ´t : le nÂ°57 avait sÃ©parÃ©
    Â« Ã©chec Â» de Â« absence Â» â€” et personne n'avait suivi la valeur jusqu'Ã 
    l'Ã‰CRAN, qui dÃ©cidait encore seul. SÃ©parer deux cas ne sert Ã  rien tant
    qu'on n'a pas cherchÃ© QUI LIT le rÃ©sultat Â·
    34 â­ la DERNIÃˆRE branche d'un Ã©cran est celle que personne n'a choisie :
    elle attrape tous les Ã©tats auxquels on n'a pas pensÃ©. Elle doit dire la
    chose la plus PRUDENTE (Â« je demande Â»), jamais la plus grave (Â« tu n'as
    pas le droit Â») Â· 35 une promesse Ã©crite dans un bandeau est une
    EXIGENCE, et se vÃ©rifie comme une rÃ¨gle mÃ©tier Â· 36 un correctif peut
    crÃ©er son propre dÃ©faut : tout remettre Ã  Â« je ne sais pas Â» dÃ©montait
    l'app Ã  chaque rafraÃ®chissement de jeton â€” vÃ©rifier ce que le correctif
    fait dans le cas NORMAL, pas seulement dans le cas fautif Â·
    37 â­ un Ã‰VÃ‰NEMENT n'est pas un Ã‰TAT : `online` ne se produit qu'Ã  la
    TRANSITION, donc une app qui DÃ‰MARRE en ligne ne le voit jamais. Pour
    tout travail en attente, demander qui le reprend AU DÃ‰MARRAGE â€” un
    Ã©couteur d'Ã©vÃ©nement ne couvre que la moitiÃ© des vies Â·
    38 â­ une fonction appelÃ©e avec DEUX contrats n'en a aucun : 3 appelants
    sur 5 passaient un numÃ©ro brut Ã  `waLink`, 2 le normalisaient. La garde
    appartient Ã  la PORTE, pas aux passants (cf. leÃ§on 21) Â·
    39 â­ ne jamais citer la donnÃ©e d'une PERSONNE pour prouver un dÃ©faut :
    la forme suffit (`0049â€¦`). Trois vrais portables Ã©taient partis dans mon
    commentaire et mon banc ; `stammdaten.test.js` les a refusÃ©s, et il a eu
    raison. Un banc de confidentialitÃ© est un collÃ¨gue, pas un obstacle.

OPEN_RETESTS=NONE
STALE_PASSES=NONE
FLAKY_BLOCKERS=NONE


