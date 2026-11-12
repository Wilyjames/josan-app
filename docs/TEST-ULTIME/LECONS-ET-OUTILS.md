# TEST-ULTIME — LEÇONS, OUTILS, PIÈGES, RÉSERVES

Ce fichier porte la mémoire longue de la campagne. Il a été extrait de
`docs/AUTOPILOT/RESUME.md` le 15.08.2026, quand le contrat v5.4 a imposé un
RESUME de 40 lignes au maximum. **Rien n'a été supprimé** : le RESUME renvoie
ici. À relire avant chaque chaîne et chaque axe (I7).

---

## RÈGLE (le propriétaire, 15.08) — vaut pour TOUT banc

    Deux étages dans le même fichier, sinon le banc ne ferme rien :
    UNIT (le module seul) + KETTE (les vrais voisins importés, une assertion
    qui traverse la frontière dans CHAQUE sens ; mock = I/O seulement).
    Au HANDOFF-1 : rétrofit K0 = tous les bancs n* existants reçoivent leur
    étage KETTE, lot par module, un commit par lot.

---

## Outils qui tranchent

    await window.storage.get('state:<key>', true)   // pont de l'app, P3
    Jamais import('/src/...') console (2e instance → écrit dans le vrai KV).

PONT ⭐ `window.storage.get(k,true)` renvoie `{value,version,da}` — `value` est
une CHAÎNE JSON, donc `JSON.parse(raw.value)`. Clés vues : `state:material`,
`state:conf`, `app:stammdaten` (miroir Stammdaten).

OUTIL ⭐ **COUPER LE RÉSEAU** (v. TEST 8) : pas d'API navigateur ici. On
remplace `window.fetch` (rejet `TypeError: Failed to fetch` sur `/supabase/i`),
on redéfinit `navigator.onLine`, on émet `offline` — et l'inverse pour le
retour. L'app prend son VRAI chemin d'erreur. ⚠ la mise en file arrive 4 à 20 s
APRÈS le clic : mesurer trop tôt fait croire à une perte (ça m'est arrivé).

OUTIL ⭐ langue = `<select>` du bandeau (Dispo) ; la vue Mitarbeiter a le SIEN,
`select.ma-lang`. Traductions : `i18n.auto.js` est GÉNÉRÉ, `i18n.js` le fusionne
PUIS applique un bloc CURÉ — toute correction va dans le curé, sinon la machine
l'écrase.

OUTIL ⭐ vue Mitarbeiter = sidebar master, groupe MITARBEITER-ANSICHT, cliquer
le nom. AUCUNE SORTIE : on en ressort en rechargeant. Employé de test avec de
vraies données : T4-MA-STORNO (KW 33 + KW 07/2027, 9 mouvements matériel,
collègue Dorian Hellmann le dimanche). Onboarding : 62/69 salariés sont encore
en premier lancement (`setupOk` absent) → Annie Begue le montre sans rien
fabriquer.

OUTIL ⭐ lire un blob SANS télécharger : remplacer `URL.createObjectURL`
(`b.text()` → `window.__x`) ET neutraliser `HTMLAnchorElement.click`, puis
cliquer le bouton. Sert au `.ics`, aux CSV, aux PDF.

OUTIL ⭐ bascule de profil = cliquer « Profil wechseln » puis `.pw-tile[i]`
(ordre : 0 master · 1 statistiker · 2 material · 3 lnb · 4 fuhrpark ·
5 kraftstoff · 6 lohn · 7 chefin · 8 teamleiter · 9 einsatzleiter ·
10 unterkunft · 11 fahrgemeinschaft · 12 projektmanager · 13 verwaltung).
Menus = `.side-grp-items button` ; écran actif = celui qui porte `.on`.
~1 s d'attente par geste.

---

## Pièges de l'instrument

    PIÈGE ⭐ screenshot indisponible (panneau non composité) → lecture DOM.
    PIÈGE ⭐ SW : location.reload() puis VÉRIFIER le chunk index-<BUILD>.js.
    PIÈGE ⭐ toast = 2600 ms : un effet de MONTAGE ne peut pas être observé
           après coup (cf. réserve TEST 3). Capturer dans la MÊME évaluation.
    PIÈGE  évaluations JS COURTES (30 s) ; innerText ≠ valeur de champ ;
           window.prompt survit dans UnterkunftVertraege.beenden et
           FgVorschlaege.ablehnen (stubber).

---

## Écran de connexion

Le formulaire de connexion vit sous l'onglet **Disposition** de
`https://josan-cockpit.de` (dit par le propriétaire le 15.08, **CONFIRMÉ à l'écran le
15.08** : un seul `<form>`, un seul champ `input[type=email]`
`autocomplete=username` (placeholder « E-Mail ») et un seul
`input[type=password]` `autocomplete=current-password` (placeholder
« Passwort »), bouton « Anmelden ». L'onglet Disposition porte déjà `jg-tab on`
au chargement). AUTH_BOOTSTRAP A/B est donc satisfait sur ce formulaire.

CORRECTION 16.08 — **l'onglet actif au chargement dépend du profil navigateur.**
Sur un profil navigateur NEUF (sans préférence stockée), la page ouvre sur
**Mitarbeiter** (`jg-tab on`), pas sur Disposition. Le 15.08 c'est un profil
déjà utilisé qui avait mémorisé Disposition. Ce n'est PAS un défaut : c'est une
préférence persistée. **Conséquence pour AUTH_BOOTSTRAP : cliquer explicitement
« Disposition » avant l'étape B**, ne jamais supposer l'onglet actif. Après le
clic : `Mitarbeiter=jg-tab` / `Disposition=jg-tab on`, 1 `<form>`,
1 `input[type=email]` `autocomplete=username`, 1 `input[type=password]`
`autocomplete=current-password` — vérifié à l'écran le 16.08.

---

## PIÈGE OUTIL ⭐ — la liste d'onglets peut mentir (16.08)

`browser_tabs list` annonçait **un seul onglet `about:blank`** pendant que
`browser_navigate` rendait un vrai snapshot de josan-cockpit.de, et
`browser_evaluate` mesurait `location.href === 'about:blank'`. Deux outils, deux
pages : le serveur MCP tenait une poignée de page périmée après le redémarrage
du navigateur. **Navigate seul ne répare pas.** Ce qui répare :
`browser_tabs action=new url=<cible>` — le nouvel onglet réaligne navigate,
evaluate et snapshot sur la MÊME page (vérifié : `host=josan-cockpit.de`,
1 email, 1 password).

RÈGLE : **avant toute mesure, faire dire l'URL par `browser_evaluate`**, pas par
le retour de navigate. Si les deux divergent, ouvrir un onglet neuf. Sans ce
contrôle, on mesure `about:blank` et on écrit « l'écran est vide » — un artefact
d'outil déguisé en défaut applicatif (interdit par le contrat).

---

## PIÈGE OUTIL ⭐⭐ — un port ouvert ne prouve pas un navigateur vivant (17.08)

Worker 6 : **5 appels MCP d'affilée en `TimeoutError: browserBackend.callTool:
Timeout 30000ms exceeded`**, sur 3 outils différents (`browser_tabs` ×4, dont
deux après 45 s et 60 s d'attente, `browser_handle_dialog` ×1 pour écarter la
boîte native bloquante). Pendant ce temps, sonde TCP : **port 8931 OUVERT**.

L'hôte MCP écoutait ; son backend navigateur ne répondait plus. Or la santé du
serveur était jugée par `Test-Port` seul. Donc `ensure-browser-server.ps1`
répondait `READY`, le superviseur ne relançait rien, et **chaque worker suivant
brûlait un tick d'API entier contre un navigateur mort** — la boucle sans
sortie, exactement la famille de la v5.4 (`BLOCKED_DIRTY_WORKTREE` toutes les
900 s). Le worker, lui, ne peut pas se sauver : `ensure-browser-server.ps1`
n'est pas dans `--allowedTools`, et le contrat lui interdit d'abattre le
serveur.

CORRECTIF (ce tick) : le worker qui constate le blocage (**≥ 3 timeouts
consécutifs, sur ≥ 2 outils différents, avec des attentes entre eux**) dépose
`docs/AUTOPILOT/local/BROWSER-WEDGED` et sort en `TRANSIENT_FAILURE` sans
bouger le curseur. `ensure-browser-server.ps1` lit ce drapeau, **force** la
relance de l'arbre dédié (même `user-data-dir`, session retrouvée sur disque),
et n'efface le drapeau **que** lorsque le nouveau serveur écoute — si la
relance échoue, le drapeau reste et le superviseur réessaie toutes les 120 s,
ce qui coûte zéro token au lieu d'un worker toutes les 5 min.

RÈGLE : **une sonde de vitalité mesure la RÉPONSE, pas l'écoute.** Un port
ouvert, un processus vivant, un `HTTP 200` : aucun ne prouve que le service
fait son travail. Et quand seul l'appelant peut voir la panne, c'est à lui de
la NOMMER dans un fichier — pas au superviseur de la deviner. Le seuil de 3
timeouts est là pour qu'un seul appel lent ne coûte jamais la session
navigateur.

---

## AUTH — le vrai blocage était le coffre, pas la permission (16.08)

Le 15.08 j'ai écrit que le worker n'avait pas le droit d'exécuter
`scripts\josan-secret-clipboard.ps1` (« This command requires approval »).
**C'était un diagnostic incomplet.** Le 16.08, mesuré :

1. les règles d'autorisation EXISTENT et fonctionnent — elles vivent dans
   `--allowedTools` du superviseur (`scripts/run-josan-autopilot.ps1` l.304-309),
   sous les TROIS formes de chemin (`scripts\`, `scripts\\`, `scripts/`) ;
2. le refus du 15.08 venait de la **forme de la commande**, pas du droit :
   - bash mange l'antislash simple → powershell reçoit `scriptsjosan-...` ;
   - **guillemeter le chemin** (`-File "scripts/josan-..."`) casse la
     correspondance de préfixe → « requires approval ».
   FORME QUI PASSE, à copier telle quelle, sans guillemets, slash avant :
   `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/josan-secret-clipboard.ps1 -Field Username`
3. le helper s'exécute alors vraiment et dit le VRAI blocage :
   `Credential file missing. Run scripts\setup-josan-credentials.ps1 first.`
   → `%LOCALAPPDATA%\JosanAutopilot\josan-login.credential.xml` **n'a jamais été
   créé**. Le coffre DPAPI est vide depuis le début.

`setup-josan-credentials.ps1` appelle `Get-Credential` : une fenêtre Windows
interactive. **le propriétaire seul peut la remplir** — le contrat m'interdit d'avoir le
mot de passe dans mon contexte, et rien ne se contourne ici.

LEÇON 35 — **« refusé » n'est pas un diagnostic.** Un message de permission
arrête l'enquête trop tôt : j'ai signalé un droit manquant, et le droit était
là. Tant qu'on n'a pas fait s'exécuter la commande, on ne sait pas ce qui
bloque — et on fait attendre le propriétaire sur la mauvaise action.

---

## DETTE i18n ÉCRITE (banc n163 ⑫)

65 titres littéraux encore muets + 46 titres ASSEMBLÉS
(`Nachtrag ${n.nr} genehmigt`…) qu'aucun dictionnaire ne rattrapera — il faut
les découper comme le titre de groupe. Le banc refuse tout NOUVEAU titre muet.

---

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

⚠ I2 — les 69 autres Mitarbeiter sont de VRAIES personnes : ne rien retirer ni
modifier chez elles.

---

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
    TEST 9 : dans les Stammdaten, 24 numéros sur 29 dorment encore au format
    `00…` et 5 au format `49…`. La porte (`waLink`) les rattrape tous, donc
    rien n'est cassé — mais le magasin reste mélangé. Le nettoyer toucherait
    la donnée de personnes réelles : à décider avec le propriétaire, pas seul.

---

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
    40 ⭐ **une mesure trop tôt accuse l'application à la place de l'horloge.**
    17.08, n°234 REVERS : `select.st-sel` ramené à VIDE, relu à l'appel
    SUIVANT — il affichait encore `Ausfallschicht unbezahlt`, et la carte
    encore `AUSFALL · UNBEZAHLT`. Tout était réuni pour écrire « le statut
    refuse de quitter la famille : famille (i), une porte de trop ». C'était
    faux : `setDay` écrit par `mut()`, le trajet passe par le KV, et le
    re-rendu n'était pas revenu. Deux appels plus loin, sans aucun geste :
    `s.value === ""` et la carte repassée `✓ 1/1`. La règle « un geste par
    appel » protège du bloc synchrone ; elle ne protège PAS de l'écriture
    asynchrone. **Avant de nommer un défaut sur une mesure qui contredit
    l'effet attendu, re-mesurer une fois.** Un défaut inventé coûte un
    correctif, un banc, un déploiement — et salit un code qui allait bien.
