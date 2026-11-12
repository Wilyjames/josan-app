# LAUF 4 · LA SUITE DANS LE CLOUD, SUR UN AUTRE COMPTE — on CONTINUE, on ne recommence pas

Écrit le 14.10.2026 au soir par la session de coordination
(`session_016aj3Kdo5b6Lyws9y8k2Y6a`, compte de le propriétaire), sur son ordre :
« le test ne doit pas reprendre sondern continuer où tu t'es arrêté », « sans
changer le fond », « tous les rouges doivent être corrigés », « le maxi
d'agents cloud », « qu'il consomme le moins de tokens », « que les fenêtres
s'auto-compactent », « que tout aille le plus vite possible ».

**CE DOCUMENT NE CHANGE PAS LE FOND.** La méthode, la doctrine, le train, les
lois et les interdits restent ceux de `PROMPT-REPRISE-COORDINATION.md` et du
concept (`docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md`). Rien de ce
qui est posé ne se refait : Drehbuch, tables, bancs, rapports, décisions. Ce
document change SEULEMENT : qui travaille (le tableau des agents), dans quel
ordre (les vagues), et comment on économise les tokens et le temps.

## 1. LE STAND EXACT (redate tout à ton premier `git fetch`)

- Socle `origin/v2-socle` : **train 74** (74 trains posés ; le train 73 est `b49e2f53e`).
- Thermomètre (triplet) : JOUBAR **3 941 / 7 283 = 54,1 %**, socle `407a23bee`,
  `node scripts/v10/lauf4/joubar.mjs`.
- Phases (concept §8) :
  - **A, le socle : FERMÉE.** Suite complète verte au train 61, refaite sur la base du
    train 68 : 31 878 essais, code nu 0.
  - **B, le Drehbuch : OUVERTE.** 7 283 gestes sur 28 jours, 1 669 liens. Porte rouge :
    318 fonctions sans amont, 272 sans aval (`liens.mjs`).
  - **C, le banc : OUVERTE.** Dernier bilan entier (13.10, `BILAN-LAUF-4.md`) : 2 598
    verts sur 5 909 joués (35,7 %). K2 rend les familles d'instruments (2/14 posées),
    puis UN rejeu unique. M4 a rangé les 649 cas DOUBLE CLICK et IDEMPOTENCE :
    326 corrigés dans l'app, 157 de bruit d'instrument, 81 + 30 bloqués sur la forme
    (le propriétaire).
  - **D, l'écran à blanc : OUVERTE.** La table du lecteur de K7 est complète (955 noms).
    Son extraction des trois lots (push 40, `ANKER-APP-A-POSER.md`) : 557 lignes à poser
    ramenées à **108 endroits réels dans 53 fichiers** (4 459 citations). Ce sont ces 108
    endroits que les lots ANC posent, pas 557. Sept composants partagés ; `RueckwegKnopf`
    est une reprise (sortir l'identité de `testId`), pas une pose neuve. CET : 359 portes sans gabarit
    (V 47, IV 135, II 103, III 31, I 38, VI 5).
  - **E, F, G : pas ouvertes.** 0 geste joué à l'écran.
- En attente au moment de l'écriture :
  - `lauf4-k4-reprise` `7ae787d45`, RENDU : le retrait des « sans écran », par citation,
    243 citations exactes. Il fait passer `leser-anker --lots kontrolle --pruefen` à 1,
    parce que l'outil de K7 ne connaît pas encore un `ohne-schirm` consommé (question
    posée à K7). Les deux se posent dans le MÊME train.
  - K2 : famille 3/14 (le covoiturage) posée au train 74 ; la suivante est la 4/14.
  - `w477-kontoid-wert` `187a759ca` : PÉRIMÉE (le socle porte déjà chacun de ses
    correctifs ; ses 5 bancs sont verts sur le socle). Ne la fusionne JAMAIS.
- Décisions prises le 14.10 au soir, à tenir :
  ① K2 : UN SEUL rejeu, à la fin de ses familles, instrument figé. Sa branche est hors
    trains pendant la course.
  ② Les deux portes de Bericht (`berichtAnlageEntfernen`, `berichtAnlageNachreichen`)
    se lèvent par `data-id={b.id}` sur les rangées de Berichte
    (`TeamleiterBereich.jsx:307`, `GfCockpit.jsx:909`), sur la même ligne, sans
    décaler de ligne. Pas de `titel` chez K4.
  ③ Le retrait des « sans écran » se fait PAR CITATION, dans le seul lot `kontrolle`.
  ④ Forme K16 de toute ancre neuve : `data-anker` stable, l'identité à côté
    (`data-anker="antrag" data-id={a.id}`), jamais cuite dans le nom.
  ⑤ La kontrolle de `berichtAnlageNachreichen` juge la pièce ajoutée, pas le `dateiId`.
    À l'écran, le passage se joue et la pièce se relit par son nom. Le RÜCKWEG vise
    l'id que l'écran a fabriqué, relu après le geste. L'IDEMPOTENCE « même dateiId »
    reste au banc, par dessein.

## 2. LA RÈGLE NEUVE DE LE PROPRIÉTAIRE : TOUS LES ROUGES SE CORRIGENT

Aucun rouge ne reste « connu » au-delà du train suivant. Chaque rouge a UN propriétaire,
écrit dans `LAUF-4/FILE-DES-ROUGES.md` (tenue par l'Assistante 2), et une correction.
Jamais un chiffre remonté : on corrige la cause.

| Rouge | Classe | Propriétaire | Correction |
|---|---|---|---|
| `liens.mjs` sort 1 : la sentinelle figée attend 502 portes, le code en a 513 | instrument | K1 | Recompte indépendant, les 11 portes nées depuis nommées une par une, sentinelle et `liens.test.js` mis à la mesure, avec motif daté. |
| `ecran/leseplan.mjs` sort 1 : 2 lectures sans porte, 18 sans compte | Drehbuch / écran | K9 | Chaque lecture reçoit sa porte et son compte, ou sa ligne d'exclusion motivée. |
| `leser-anker --lots kontrolle --pruefen` = 1 après le retrait de K4 | instrument | K7 | L'outil range `ohne-schirm` consommé comme porté ; les 37 citations d'`objekt` sont reclassées. |
| Gestes FAIL du banc, classe A (défaut d'app) | app | M4 trie (fichier:ligne), D1, D2, D3 corrigent | Banc rouge, puis correction, puis vert. |
| Gestes FAIL, classe C (bruit d'instrument, ex. `checkinBuchen` sans sa clef, 157 cas) | instrument | K2 | Adaptateur dans `aufrufer.mjs`. Ce n'est jamais un progrès de l'app. |
| Classes I et M (outil, monde sans l'objet) | banc / monde | K2 et K3 | L'objet est mis dans le monde ou dans l'outil. |
| Oracle : 3 soirs fermés sur 28 | oracle | K3 | 28 sur 28. |
| La phrase orpheline « Es ist noch nichts angehakt. » | app | D2 | La retirer du dictionnaire, dans les 5 langues. |

Une porte de phase n'est verte qu'à ZÉRO rouge ouvert dans son périmètre.

## 3. LES AGENTS : une coordinatrice, deux assistantes, des lots

Modèles (clause 548, inchangée) : `claude-opus-5` ou `claude-sonnet-5`, JAMAIS 5.5.
Vérifie le modèle de chaque session par `get_session` (`session_context.model`).

**Opus 5 là où une erreur passe sans bruit** : direction, contrôle, banc, oracle, code
de l'app, exécuteur, classement des écarts. **Sonnet 5 partout ailleurs.**

| Agent | Modèle | Branche (la seule où il écrit) | Mission | Fini quand |
|---|---|---|---|---|
| **COORD**, la coordinatrice | Opus 5 | `v2-socle` (seule poseuse) | Le train (§5) dès qu'un RENDU est vérifié par A2. Elle écrit `FILE-DES-ETAPES.md` : l'étape suivante de chaque lot. Elle lance les vagues. Seule voix vers le propriétaire : une question à la fois, avec sa recommandation. Jamais la production. | Les critères du §11 du concept. |
| **A1**, assistante répartition et veille | Sonnet 5 | `l4c-a1` (seulement `ETAT-CLOUD.md`) | Toutes les 30 min (`send_later`) : branches en avance, `list_sessions` (état et `context_usage`). Elle remet à chaque fenêtre au repos son étape de `FILE-DES-ETAPES.md`, recycle les fenêtres trop pleines (§4) et tient la jauge d'usage (§4). Une ligne par lot dans `ETAT-CLOUD.md`. | Elle ne fusionne rien et ne tranche rien sur le fond. |
| **A2**, assistante contrôle d'avant-fonte | Opus 5 | `l4c-a2` (`FILE-DES-ROUGES.md`, `RAPPORTS/A2.md`) | Pour chaque RENDU : `merge-tree` sur le socle frais, bancs du lot, affirmations contre mesure. Elle rend « BON POUR TRAIN » ou « EXCLU + motif » à COORD. Suite complète aux jalons seulement (avant une demande de déploiement, à chaque porte de phase, tous les 5 trains). Elle classe chaque rouge (A, B, C, I, M) et lui donne un propriétaire. | Toujours active tant que des lots livrent. |
| **K1**, les liens | Opus 5 | `l4c-k1` | La sentinelle 502/513 (§2), puis la porte B : chaque fonction sans amont ou sans aval reçoit son lien ou son geste, ou une ligne motivée dans `EXCLUSIONS-PHASE-B.md`, que le propriétaire signera. | `liens.mjs` à 0, la porte B à 0 ouvert. |
| **K2**, le banc | Opus 5 | `l4c-k2` | Les familles 3 à 14 des 47 portes (la suivante : `fahrgemeinschaft/repository.js`), le bruit C (`checkinBuchen`), puis LE rejeu unique des 28 jours. Il annonce le départ et l'arrivée. | Banc à 100 % (porte C). |
| **K3**, l'oracle | Opus 5 | `l4c-k3` | Fermer l'oracle chaque soir : 28 sur 28. | Oracle fermé 28/28. |
| **K4**, les kontrollen | Sonnet 5 | `l4c-k4` | Après la pose de `7ae787d45` : son groupe II et la suite de sa page `TABLEAU/K4.md`. Seul écrivain de `kontrollen.mjs` et des `*.kontrolle.json`. | `kontrollen.mjs` 0 faute, sa file vide. |
| **K7**, les lecteurs | Sonnet 5 | `l4c-k7` | Le `--pruefen` du §2 ; l'extraction des 557 poses par fichier source pour les TROIS lots (les composants partagés `RueckwegKnopf` et `RevisionKnopf` en tête) ; les 2 trous d'inventaire (`hoch474-wochenplan-reihe` et `-woche`). | Les trois `--pruefen` à 0, l'extraction livrée. |
| **M4**, le juge et le tri | Opus 5 | `l4c-m4` | Tout geste FAIL du banc devient : défaut d'app (porte, `fichier:ligne`) inscrit à `FILE-DES-DEFAUTS.md`, ou bruit d'instrument, ou défaut du Drehbuch. | Zéro FAIL non rangé. |
| **D1**, défauts d'app : plan, Schicht, Kraftstoff, notifications | Opus 5 | `l4c-d1` | Corriger `FILE-DES-DEFAUTS.md` dans son domaine : banc rouge, puis vert. | Sa part de la file vide. |
| **D2**, défauts d'app : Lohn, Finanzen, Büro, LN, i18n | Opus 5 | `l4c-d2` | Idem dans son domaine, plus la phrase orpheline. | Idem. |
| **D3**, défauts d'app : Koordination, Verwaltung, Material, Fuhrpark, Unterkunft | Opus 5 | `l4c-d3` | Idem dans son domaine. | Idem. |
| **D-IDEM**, le patron d'idempotence | Opus 5 | `l4c-didem` | Les 12 portes, dont 4 portent de l'argent (`kfzKostenSpeichern` 600 € au lieu de 300), et `bueroRepository.eintragen` (8 h au lieu de 4). APRÈS la décision de forme de le propriétaire (recommandation : (a), un `clientRequestId` par envoi, le second ignoré). Avant elle : seulement les bancs rouges. | 12 + 1 portes vertes. |
| **ANC1, ANC2, ANC3**, les ancres d'app | Opus 5 | `l4c-anc1`, `l4c-anc2`, `l4c-anc3` | Poser l'extraction de K7, en lots de FICHIERS DISJOINTS que COORD attribue. ANC1 commence par le `data-id` des rangées de Berichte (décision ②). Forme K16. | 557 / 557 posées. |
| **CET**, le catalogue des gabarits | Opus 5 | `l4c-cet` | Seule écrivaine du catalogue (`LOTS.md`). Elle attribue les portes sans gabarit par paquets disjoints à CET-S1 à S3 et relit leurs gabarits. | 359 portes : gabarit ou motif. |
| **CET-S1, S2, S3**, producteurs de gabarits | Sonnet 5 | `l4c-cets1`, `l4c-cets2`, `l4c-cets3` | Les gabarits des paquets que CET leur donne. | Leur paquet rendu. |
| **K9**, l'exécuteur d'écran | Opus 5 | `l4c-k9` | Le rouge `leseplan` (§2), la porte D (zéro recette sans geste), puis le premier jour entier à blanc dès que le staging est joignable. | Porte D verte. |
| **E1**, le J0 relu | Sonnet 5 | `l4c-e1` | Phase E, en lecture seule sur le staging. | Le staging égale le banc au J0. |
| **F-COND**, la conductrice des jours | Sonnet 5 | `l4c-fcond` | Phase F : un jour à la fois, sur la copie figée. | 21 + 7 jours fermés. |
| **F-CLASS**, la classeuse des écarts | Opus 5 | `l4c-fclass` | Elle classe chaque écart du comparateur ; le jour ne ferme qu'à zéro ouvert. | Idem. |
| **K12**, les registres | Opus 5 | `l4c-k12` | Gate Sweep et Seitenabdeckung avec leurs colonnes banc et écran (phase G). | Critères du §11. |
| **K13**, le bilan | Sonnet 5 | `l4c-k13` | Le bilan, `BEFUNDE`, `KAMPAGNE` (phase G). | Bilan rendu. |

**Deux lots n'écrivent jamais le même fichier.** `src/legacy/App.jsx` se prend par JETON,
que COORD donne à un seul lot à la fois ; le lot le rend à son RENDU.

**LES VAGUES** (26 agents au total ; au plus 16 actifs en même temps) :
- **Vague 1, tout de suite** : COORD, A1, A2, K1, K2, K3, K4, K7, M4, D1, CET, ANC1.
  Soit 12.
- **Vague 2**, dès que l'usage le permet (§4) : D2, D3, CET-S1 à S3 (dès que CET a
  attribué), ANC2 et ANC3 (dès l'extraction de K7), D-IDEM (dès la décision de le propriétaire).
- **Vague 3**, quand la porte D est verte ET que le staging est joignable (§6) : E1, puis
  F-COND et F-CLASS. K9 reste.
- **Vague 4**, la fin : K12, K13. Les lots finis s'arrêtent.

## 4. L'ÉCONOMIE : le moins de tokens, le plus vite

0. **Ce que le dépôt porte déjà, pour chaque session** (`.claude/` sur `v2-socle`) :
   - le hook de démarrage `.claude/hooks/session-start.sh` : en session cloud, `npm ci`
     seulement si les dépendances manquent (17 s mesurées), `TZ=Europe/Berlin` posé pour
     toute la session ;
   - `.claude/settings.json` : ce hook, `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=50` (compaction
     à mi-contexte) et une courte liste d'autorisations en lecture seule ;
   - trois skills du projet, à charger au lieu de relire les longs documents :
     `lauf4-train` (la coordinatrice), `lauf4-lot` (chaque lot), `lauf4-veille`
     (l'assistante 1).
1. **Une fenêtre au repos ne coûte rien. Une fenêtre pleine coûte à chaque tour.** Le
   coût vient des longs contextes relus à chaque message.
   - Compaction automatique à mi-contexte, par le réglage du dépôt (point 0) ; la même
     variable peut aussi se poser dans l'environnement du cloud.
   - RECYCLAGE : au-delà de **300 000 tokens** (`context_usage.used_tokens` de
     `get_session`), la fenêtre pousse, écrit sa ligne d'état et dit « RECYCLE <lot>
     <tête> » à A1. A1 l'archive et la recrée neuve avec le brief d'une ligne (§7). Une
     fenêtre neuve qui lit sa page coûte moins qu'une vieille qui relit tout.
2. **Pas de sous-agents** (Agent, Workflow) dans les lots. Pas de boucle d'attente, pas
   de `sleep`. Un message entrant réveille une fenêtre au repos. Seules COORD et A1 ont un
   battement, toutes les 30 min, par `send_later`.
3. **Des sorties courtes** :
   - `commande > log 2>&1; echo EXIT=$?`, puis `tail -n 15 log`. Le verdict se lit au
     CODE DE SORTIE NU, jamais à travers un tube.
   - Ne jamais afficher un JSON fabriqué entier (LIENS, JOUBAR, PROFIL-TAGE, tables) :
     `node -e` ou `grep -c`.
   - Lire un fichier par plages (offset et limit), chercher (grep) avant de lire.
4. **Des bancs ciblés** : un lot joue SES bancs ; COORD joue le banc du train (§5) ; la
   suite complète (31 878 essais) seulement par A2, aux jalons.
5. **Des messages de 12 lignes au plus** : un RENDU porte la tête, ce qui est livré, le
   code de sortie nu des bancs et la question s'il y en a une. Pas d'accusé de réception.
   L'état vit dans `TABLEAU/<LOT>.md` sur la branche du lot, pas dans les messages.
6. **La jauge d'usage, lue par A1 avant chaque vague** : `rate_limit_info` de
   `get_session`.
   - `allowed` : la vague part.
   - `allowed_warning` : pas de vague neuve ; les lots en cours finissent.
   - `rejected` : chaque lot finit son étape, pousse, s'arrête. COORD garde la main.
7. **Pas de travail inventé** : un lot fini écrit RENDU et s'arrête. A1 l'archive si
   `FILE-DES-ETAPES.md` n'a rien pour lui.
8. **La vitesse** : des lots parallèles sur des fichiers disjoints. Un train dès qu'un
   RENDU est vérifié par A2, pas sur une horloge fixe. A2 vérifie avant : le train de
   COORD reste mécanique.

## 5. LE TRAIN (inchangé sur le fond : `PROMPT-REPRISE-COORDINATION.md`, « LE TRAIN »)

1. `git fetch origin --prune`, puis `for-each-ref` trié par date. Juge chaque branche sur
   ce qu'elle porte.
2. Ne fusionne que ce qu'A2 a dit « BON POUR TRAIN ».
   - Conflits d'artefacts fabriqués et de `kontrollen.mjs` : côté socle
     (`checkout --ours`), puis on refabrique.
   - Conflit de CODE : `merge --abort`, branche EXCLUE, avec motif.
3. Si `src/` bouge : `recale-un-passage.mjs`, UN passage par (fichier, base). Vérifie
   aussi à la main le registre `INVARIANTEN-LAUF-4.json`.
4. LA CHAÎNE, une fois :
   - `kontrollen.mjs`, `liens.mjs`, `liens.mjs --plan`, `--tabellen`, `--ancres` ;
   - `profil-tage.mjs`, `joubar.mjs`, `ecran/leseplan.mjs` ;
   - `leser-anker.mjs --tabelle`, `--lots v3 --tabelle`, `--lots kontrolle --tabelle` ;
   - `leser-anker-poser.mjs`.
5. LES DEUX PORTES, lues EN CLAIR : `liens.mjs --plan --controle`, puis
   `refus-motif-leer.mjs`.
6. LE BANC, au CODE DE SORTIE NU : `src/__tests__/lauf4/` `ecran-schirmnamen`,
   `kontrollen`, `kontrollen-motif`, `liens`, `ecran-befehle`, `invarianten-register`,
   `code-anker-register`, `leser-anker`, `leser-anker-tragen`, `leser-anker-uebertragen`,
   plus `src/__tests__/gate-sweep.test.js` et les bancs des lots fusionnés.
7. `npm run build` si `src/` a bougé.
8. Push `HEAD:v2-socle` seulement si les deux portes ET le banc sont à 0. Le message porte
   le JOUBAR en triplet et la liste des rouges qui restent, avec leur propriétaire.

## 6. CE QUI EST À LA MAIN DE LE PROPRIÉTAIRE (COORD le lui demande une fois, avec recommandation)

1. **La production** : le guichet, sur son ordre seul (`npm run deploy:beide` depuis son
   PC). COORD prépare une note de déploiement par lot d'app vert.
2. **La forme de l'idempotence** (D-IDEM) : la recommandation est (a), un
   `clientRequestId` par envoi.
3. **Les phases E et F dans le cloud** (concept §12, décision 9). Le mot de passe de
   campagne est celui, partagé, des comptes de test du STAGING : les 14 comptes de rôle
   `p-rolle-*` et les 15 Mitarbeiter `p-vt2609-m01` à `m15`. Il est rangé sur le PC de
   le propriétaire, dans le coffre DPAPI `%USERPROFILE%\JosanV10\rollen-konten.credential.xml`
   (`scripts/v10/oeil/vt2609-profile.mjs`, `geheimnisLesen`). Si ce coffre manque, on
   pose un mot de passe neuf à ces comptes du staging, jamais à la production. Il faut :
   - dans l'environnement cloud, l'accès réseau Custom avec `cdn.sheetjs.com`,
     `*.supabase.co` et `*.workers.dev` ;
   - le secret de staging `JOSAN_V10_KAMPAGNE_PASSWORT`, que lui seul range.
   Sans eux, A à D avancent, mais E et F attendent.

   ⚠ **CORRIGÉ LE 15.10.2026 — LA PORTE NE DEMANDE AUCUNE VARIABLE SUPABASE, ET
   CELLE QU'ON RÉCLAMAIT N'EXISTE PAS.** Des fenêtres ont réclamé pendant des
   heures `SUPABASE_URL_STAGING` et `SUPABASE_ACCESS_TOKEN` comme condition
   d'ouverture d'E et F. Mesuré par l'établi du cloud, vérifié par la
   coordination :
   - **`SUPABASE_URL_STAGING` n'existe nulle part.** Le nom réel est
     **`VITE_SUPABASE_URL_STAGING`**, et elle **EST** posée (40 caractères).
     Une porte qui nomme une variable inexistante ne peut **jamais** s'ouvrir.
   - **Aucun outil du LAUF 4 ne lit de variable Supabase, sous aucun nom** :
     `grep -rniE 'supabase' scripts/v10/lauf4/ | grep -iE 'process\.env'` rend
     **zéro ligne**. `SUPABASE_ACCESS_TOKEN` n'est lu que par
     `scripts/v10/balayage/sql-mondes.mjs` (hors LAUF 4), dont la cascade de
     trois (variable, `~/.supabase/access-token`, pont Credential Manager)
     marche sans variable sur le PC de le propriétaire.
   **Donc il n'y a RIEN à poser pour le LAUF 4 de ce côté.** Les vraies
   conditions d'E et F sont : le mot de passe de campagne, le staging qui
   répond, et la machine de le propriétaire — rien d'autre. Toute relance sur une
   variable Supabase est sans objet, et se répond par ce paragraphe.
4. Signer `EXCLUSIONS-PHASE-B.md`, et toute pose sur la liste de la porte 6.

## 7. LE BRIEF D'UN LOT (COORD et A1 l'envoient tel quel à `create_session`)

Paramètres :
- `source_url` : `https://github.com/Wilyjames/josan-app`
- `source_revision` : `v2-socle`
- `outcome_branch` : la branche du tableau
- `model` : celui du tableau
- `clone_depth` : 400
- `tags` : `["lauf4","lauf4:<LOT>"]`
- `permission_mode` : `auto` (jamais `plan`)

Le prompt :

> Tu es <LOT> du LAUF 4 (josan-app), modèle <MODÈLE>. Tu CONTINUES, tu ne recommences
> pas. Charge d'abord le skill `lauf4-lot`. Lis ensuite `docs/AUTOPILOT/VT2609/LAUF-4/LANCEMENT-CLOUD-LAUF-4.md` (§2, §4 et ta
> ligne du §3), puis ta page `TABLEAU/<LOT>.md` et ton rapport `RAPPORTS/<LOT>*.md` sur le
> socle ou sur ton ancienne branche `<ANCIENNE>`. Reprends à leur dernière ligne d'état.
> Base : `origin/v2-socle` à `<HASH lu à l'instant>`. Tu n'écris que sur `<BRANCHE>`.
> Ta mission : <MISSION>. Fini quand : <CRITÈRE>. `npm ci` avec `TZ=Europe/Berlin`. Tu
> livres des SOURCES (les artefacts naissent à la pose), ta ligne d'état à chaque push, et
> un message de 12 lignes au plus à la coordinatrice (session `<ID COORD>`) : « RENDU
> <tête> », ou « BLOQUÉ » avec la question exacte, ou « RECYCLE » au-delà de 300 000
> tokens. Interdits : la production, `v2-socle`, le mot de passe de campagne, les fichiers
> d'un autre lot, les sous-agents.

## 8. LE PREMIER TOUR DE COORD, dans l'ordre

1. `get_session` (sans id) : ton modèle est Opus 5 ; note ton id de session. Avant chaque
   train, charge le skill `lauf4-train` ; l'assistante 1 charge `lauf4-veille` à chaque
   battement.
2. `git fetch` ; redate le §1 ; lis `FILE-DES-ETAPES.md` s'il existe, sinon écris-le
   depuis le §3.
3. Lance la vague 1 (les briefs du §7), puis le premier train dès le premier « BON POUR
   TRAIN » d'A2. Le premier candidat : K4 `7ae787d45` avec la correction de K7 du §2.
4. Une seule question à le propriétaire, s'il en faut une. Puis le battement toutes les 30 min
   (`send_later`), et tu ne tournes que sur un évènement ou sur ce battement.
