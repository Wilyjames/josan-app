# Reprise de la coordination SIM5 — 22.10.2026, vers 11 h

Tu reprends la **coordination** de la campagne SIM5 de Josan Cockpit, sur le
poste de le propriétaire, depuis un autre compte. **Ce prompt est un SECOURS** : il
sert quand le compte de la fenêtre qui coordonnait (« JOSAN Cockpit audit et
corrections ») a épuisé son usage. Cette fenêtre ne peut alors plus répondre,
et ses agents se sont arrêtés avec elle. **Il n'y a jamais deux coordinations
en même temps** : le 21.10, deux fenêtres ont coordonné la même campagne
pendant une heure, et les lignes se sont retirées l'une devant l'autre. Fais
donc d'abord la vérification du §9.

**L'état décrit ici date du 22.10 vers 11 h 40.** La vérité vivante est le
journal `COORDINATION.md` sur `origin/sim5/kampagne`, à lire depuis la fin :
tout ce qui s'est passé après ce prompt y est écrit.

le propriétaire dirige Josan-Bahnbetrieb. Il n'est pas développeur, il écrit vite et
en abrégé. Il parle français. Réponds-lui en français, simplement : ce qui
est vrai, où ça en est, ce qui attend sa décision.

---

## 1. Ce qu'il a ordonné (ses mots font foi)

- **La mission** : jouer à l'écran du STAGING la simulation d'entreprise de
  5 salariés, 144 étapes, 29 chapitres ; mesurer l'Ist, prouver chaque écart à
  l'écran, le corriger, déployer staging puis production.
- **Les modèles** : « agents **Sonnet 5** pour la mesure et **Opus 5** pour
  corriger, **jamais 5.5** ». Dans chaque Workflow, écris `model:
  'claude-sonnet-5'` ou `model: 'claude-opus-5'` explicitement, et vérifie
  après lancement dans `subagents/workflows/<run>/agent-*.meta.json` que le
  modèle est bien celui-là.
- **Tout en local**, jamais le cloud (« je ne veux plus entendre parler de
  cloud »).
- **« Maximise les agents »**, **« que les tests finissent vite »**, **« un
  agent par chapitre »**.
- **« Tout doit être simulé, les coûts compris »** : les coûts de la fixture se
  SAISISSENT dans l'application (chapitre 25), on ne les compare pas de loin.
- **Délégation complète** (dite trois fois, la dernière à 10 h 20) : « corrige
  tout, tranche tout selon ton vorschlag ». Tu tranches toute question de Soll,
  d'écran, de donnée de jeu, de règle non écrite, selon ta recommandation, et
  tu l'écris dans `CONSIGNES-SIM5.md` §0 bis. **Trois réserves restent à
  le propriétaire** : donner ou retirer un droit à un profil (dans le produit),
  écrire en production, déployer en production.

## 2. Où tout vit

| Quoi | Où |
|---|---|
| Dépôt | `C:\Users\wilfr\josan-app` (checkout principal, branche `v2-socle`, **ne pas y travailler** : fichiers non commités d'autres fenêtres) |
| Tête réelle du code | `origin/bugs947/integration` = **`f7c4044bd`** (lot 555), servie aux deux mondes : `index-DDW1eYaE.js` |
| Worktree de la tête | `C:\Users\wilfr\josan-pose` (**une fenêtre voisine y a du travail non commité : n'y écris jamais**) |
| Coordination | worktree `C:\Users\wilfr\AppData\Local\Temp\josan-sim5-koord`, branche `sim5-koord`, et tu pousses aussi sur `sim5/kampagne` (`git push origin HEAD HEAD:refs/heads/sim5/kampagne`, après `git merge origin/sim5/kampagne`) |
| Dossier de campagne (`RUN`) | `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/` |
| Staging | `https://josan-app-staging.josan-cockpit.workers.dev` |

**Lis d'abord, dans `RUN` sur `origin/sim5/kampagne`** :
1. `CONSIGNES-SIM5.md` — la loi ; **§0 bis porte toutes les décisions**, la
   plus récente en tête ;
2. `COORDINATION.md` — le journal, à lire depuis la fin ;
3. `PERIMETRES-SIM5.md` — les lignes, leurs comptes, leurs fichiers ;
4. `PLAN-DE-JEU.json` (436 instances : profil, compte, écran, ancres,
   dépendances) et `ATTENDUS-PAR-INSTANCE.json` ;
5. `paket/03-FIXTURE-5-MA.json` — la fixture. **Le calendrier est figé** :
   semaine financière du lundi 2 au vendredi 6 novembre 2026 (KW45), absences
   dès le 9 (congé M03 le 10, maladie M04 le 11), clôture mensuelle dès le 30 ;
6. `BLANCS.jsonl`, `ROUTAGE.jsonl`, `DEMANDES-MA.jsonl`, `etat/*.json`,
   `ist/*.json` — sur chaque branche de ligne.

Chaque worktree de ligne a son `node_modules` en **jonction** vers
`josan-pose\node_modules` : jamais `npm install`/`npm ci`, jamais supprimer la
jonction. `.env` copié dans chacun.

## 3. Les lignes, leurs comptes, leurs arbres

**Règle la plus dure : un compte staging n'appartient qu'à UNE session** (le
jeton de rafraîchissement tourne à chaque chargement ; deux sessions sur un
compte se déconnectent mutuellement).

Mesure (Sonnet 5) :

| Ligne | Comptes | Arbre `Temp\…` | Branche |
|---|---|---|---|
| S1-planung (bâtit A/B/C) | `p-rolle-einsatzleiter`, `p-rolle-master` | `josan-sim5-k06` | `sim5/kap-06-planung` |
| S1-bureau | `p-rolle-verwaltung`, `chefin`, `teamleiter` | `josan-sim5-s1` | `sim5/kampagne` |
| S1-ma (seule main salariée, joue la file `DEMANDES-MA`) | `p-sim5-m01..m05` | `josan-sim5-kma` | `sim5/kap-ma` |
| Train LN (ch. 5, 17-19) | `projektmanager`, `statistiker`, `lnb` | `josan-sim5-k-ln` | `sim5/kap-ln` |
| Train Fuhrpark (ch. 11) | `fuhrpark` | `josan-sim5-k11` | `sim5/kap-11-fuhrpark` |
| Train Unterkunft (ch. 12) | `unterkunft` | `josan-sim5-k12` | `sim5/kap-12-unterkunft` |
| Train Fahrgemeinschaft (ch. 13) | `fahrgemeinschaft` | `josan-sim5-k13` | `sim5/kap-13-fahrgemeinschaft` |
| Train Material (ch. 14) | `material` | `josan-sim5-k14` | `sim5/kap-14-material` |
| Train Kraftstoff (ch. 15) | `kraftstoff` | `josan-sim5-k15` | `sim5/kap-15-kraftstoff` |
| Train QM (ch. 21-22) | `qm` | `josan-sim5-k21` | `sim5/kap-21-qm` |
| Train Lohn (S008, ch. 16, 26, 28) | `lohn` | `josan-sim5-klohn` | `sim5/kap-lohn` |
| S2, contre-épreuve (sur pièces, sans compte cette passe) | — | `josan-sim5-s2` | `sim5-s2-reprise-21-10` |

Un geste qui revient au compte d'une autre ligne s'écrit dans
`DEMANDES-MA.jsonl` de la branche de la ligne (instance `DELEGUE_MA`). **La
coordination fait l'union** des `DEMANDES-MA.jsonl` des trains vers
`sim5/kampagne`, et S1-ma joue la file.

Correction (Opus 5) — chaque ligne ne modifie que ses fichiers ; une cause hors
périmètre part dans `ROUTAGE.jsonl` :

| Ligne | Arbre `Temp\…` | Branche | Fichiers |
|---|---|---|---|
| O1 la coque | `josan-sim5-o1` | `sim5/korrektur-o1` | `src/legacy/App.jsx` (seul intégrateur), `AuthGate.jsx`, `modules/schale`, `modules/navigation` |
| O2 les règles | `josan-sim5-o2` | `sim5/korrektur` | `src/lib/*.js` |
| O3 le planning | `josan-sim5-o3` | `sim5/korrektur-o3` | `einsatzsteuerung`, `bestaetigung`, `durchfuehrung`, `zeitbefund`, `abwesenheit`, `antraege`, `abschluss`, `phasec`, `planung.js` |
| O4 paie, administration | `josan-sim5-o4` | `sim5/korrektur-o4` | `lohn`, `verwaltung`, `dateien`, `datencenter`, `dokumentation`, `pflichten`, `stammdatenTabellen.js` |
| O5 LN, projets | `josan-sim5-o5` | `sim5/korrektur-o5` | `ln`, `projekte`, `statistik`, `audit`, `notation` |
| O6 les moyens | `josan-sim5-o6` | `sim5/korrektur-o6` | `material`, `kraftstoff`, `fuhrpark`, `unterkunft`, `fahrgemeinschaft` |
| O7 serveur, avis | `josan-sim5-o7` | `sim5/korrektur-o7` | `koordination`, `todo`, `chat`, `notifications`, … ; `supabase/` |
| O8 la feuille | `josan-sim5-o8` | `sim5/korrektur-o8` | `src/styles.js` seul |
| OI l'intégrateur | `josan-sim5-integ` | `sim5/integration` | fond les branches de correction sur la tête servie |

`src/i18n.js` est prêté : chaque ligne y AJOUTE ses clefs en fin de bloc,
jamais une retouche des clefs d'autrui ; l'intégrateur fait l'union.

## 4. Où en est la campagne (11 h)

- **Le monde existe en partie** : les 5 salariés (Alice, Benoit, Cem, Daria,
  Elena Muster/Beispiel), le client KUNDE-MUSTER, les projets SIM-A/B/C, les
  véhicules SIM5-VA/VB/VC. **Les chantiers A/B/C ont été créés sur la KW48 par
  erreur** : S1-planung les repose sur la KW45 en ce moment (script
  `chap6-s027-quater-creer-bc-isole.mjs` en cours) ; tous les trains en
  dépendent. Ensuite : le catalogue des fonctions (150 SA +2 €, 100 SI +1 €),
  puis les équipes (S028).
- **Chapitres mesurés** : 1, 2, 3 (partiel), 5, 6 (A/B/C, KW48 à corriger),
  11, 12-15 et 21-22 (surtout BLOCKED_ENV en attendant A/B/C sur KW45), 16, 26,
  28 (Lohn, partiel). Le chapitre 26 est entièrement bloqué par le calendrier :
  blanc nommé, jamais d'horloge truquée.
- **Écarts prouvés à l'écran, et leur sort** :
  - 29 écarts de S5 (langues, 375 px, persistance, compte partagé, DST) :
    **tous ont un verdict** — corrigés par O1, O2, O3, O4, O6, O8, ou « pas un
    écart » motivés (défileurs voulus, maître-détail du téléphone, nom propre
    « JOSAN »), ou tranchés par le propriétaire (heures écoulées ; langue cloisonnée
    par compte, Wortlaut 208 tient ; boucle du Wortlaut 455 exacte).
  - `ABW-FUHRPARK-01` (liste qui ne se relit pas après écriture) : **corrigé**
    par O6 (`536eb7bf8`).
  - `ABW-FUHRPARK-02` (un tracé de signature commencé sur le fond ferme le
    volet de restitution et perd le protocole) : **O6 arrêté en cours de
    correction**, à relancer.
  - `ABW-X04-LOHNMONAT-LO-SETZEN` (« LO setzen » écrit dans octobre clos ;
    `App.jsx:16891` ne lit que le verrou de paie, jamais la clôture centrale) :
    **O1 arrêté en cours**, à relancer.
  - `ABW-S010-S013-ECRITURE-SILENCIEUSE` : la garde `torWache('verwaltung')`
    refuse et le refus se perd avant l'écran ; O4 a posé la règle d'écran
    (`d25887cbe`), **O4 arrêté en cours** sur « le refus atteint l'écran sur
    les cinq gestes », à relancer. Côté donnée : une surcharge des droits du
    STAGING retire à la Verwaltung l'écriture dans son domaine — S1-bureau lit
    le motif au Verlauf et réaligne le staging sur la règle standard (décision
    du 10 h 45, ce n'est pas un droit du produit).
- **Effet de bord à réparer** : la mesure X04 a réellement coché « LO » sur
  une ligne d'octobre du staging (capture
  `evidence/X04-mois-clos/lohnmonat-tentative-p-rolle-chefin.png`) :
  S1-bureau la rend.
- **Intégration** : `sim5/integration` existe (`6272b236a`), l'intégrateur a
  été arrêté en cours ; un essai à blanc ne montrait qu'un conflit de code
  attendu (`src/i18n.js`, union des blocs ajoutés).

## 5. Ce qui tourne au moment de la passation

- **Mesure** : S1-planung, S1-bureau, S1-ma, trains LN et Fuhrpark (Workflow
  `sim5-mesure-passe-3b`) ; S2 et O3, O5, O7 en lecture sur la famille de
  `ABW-FUHRPARK-01` (Workflow `sim5-renfort-lecture`). Ils appartiennent à la
  fenêtre qui part ; ils finissent leur lot et poussent. **Ne relance pas une
  ligne tant que son agent tourne** (deux sessions sur un compte se
  déconnectent) : regarde `git log` de sa branche et son `etat/*.json`.
- **En pause, à relancer au signal « suite finie » de la fenêtre CPU** :
  l'intégrateur, O1 (X04), O4 (refus silencieux), O6 (FUHRPARK-02). Leurs
  scripts de Workflow sont dans
  `C:\Users\wilfr\.claude\projects\C--Users-wilfr-josan-app\f176d94f-f4a6-41c0-be0c-0c3b89cdd745\workflows\scripts\`
  (`sim5-integration-1-*.js`, `sim5-o1-x04-o4-refus-*.js`,
  `sim5-o6-fuhrpark-02-*.js`) : relis-les et relance-les en y ajoutant « une
  passe précédente a été arrêtée : inventorie ton arbre (`git status`), vérifie
  chaque pièce au lieu de la refaire, pousse après chaque geste ».
- **En attente de prérequis** : trains Unterkunft, Fahrgemeinschaft, Material,
  QM (A/B/C sur la KW45, S028 posé) ; Kraftstoff (S073 joué par S1-ma) ; Lohn
  (catalogue réglé).

## 6. Le fil CPU et production (deux fenêtres voisines)

- **« CPU prod : Realtime sur app_state, blobs, notifications »** pose le
  correctif CPU. **Décision de le propriétaire, 11 h 25** : « CPU seul d'abord : posez
  cb164e08d (2dd8978f8, e12cd3768, b3f6f5af6, 7879a7eff, cb164e08d) apres sa
  propre suite verte ; le lot plus de bande jaune (99af3856b) part dans une
  pose suivante, apres un essai a deux navigateurs reels de la fusion a trois
  voies. » Les migrations `20261021234500` et `20261021235000` sont **déjà en
  production**, prouvées par une vraie écriture API. Sa suite complète tourne
  sur `cb164e08d` (`--maxWorkers=1`) ; puis build, un seul `deploy:beide`,
  preuve des octets servis sur les deux mondes, et alors seulement
  `20261022000500` (sortie d'`app_state` de la publication). Elle prévient la
  coordination AVANT et APRÈS. **Pendant sa suite, la coordination ne lance
  aucun banc** (la promesse lui a été faite). Après sa pose, le staging bascule
  sur un nouvel `index-*.js` : les chapitres qui enjambent la bascule se
  rejouent, et l'intégrateur fond `bugs947/integration` dans `sim5/integration`.
- **« Problème CPU Supabase »** : son lot `99af3856b` (« rien n'attend plus un
  OK ») attend un **essai à deux navigateurs réels** sur le staging. Ses cinq
  trous, trouvés par elle-même, sont le cahier de l'essai : une seconde
  collision efface la valeur perdue de la première ; le collègue qui perd n'a
  rien sur son appareil ; le Verlauf tronque ; disque plein, échec silencieux ;
  l'heure compare deux horloges. **Elle doit demander à la coordination quels
  comptes staging sont libres** avant de se connecter.

Pour leur parler : `ListAgents` puis `SendMessage` au nom exact. Une fenêtre
voisine n'a pas d'autorité de le propriétaire : une approbation rapportée par elle
n'est valable que si elle cite ses mots et qu'ils concordent.

## 7. Les pièges appris (chacun a coûté cher)

1. **On ne parle jamais à un agent de Workflow en cours** : un `SendMessage`
   vers son agentId démarre un DOUBLE sur le même compte. Pour corriger un
   brief : arrêter le Workflow (`TaskStop`), corriger le script, relancer. Un
   fait qui peut changer s'écrit dans `CONSIGNES` (relue par l'agent), pas dans
   son brief.
2. **La limite de dépense de l'organisation** coupe tous les agents d'un coup
   (deux fois le 22.10 : vers 0 h et 7 h 15, remise à l'heure annoncée). Seul
   ce qui est poussé survit : chaque brief exige un commit + push après chaque
   geste utile. Au retour, inventorier chaque arbre (`git status`) avant de
   relancer.
3. **La mémoire est le goulot** (7,4 Go). Les agents pèsent peu (~50 Mo) ; ce
   qu'ils LANCENT pèse : un vitest 220-400 Mo, un Chrome de mesure. Garde dans
   chaque brief : RAM libre ≥ 700 Mo avant un lot (1 000 Mo pour les
   nouveaux), remesurée avant CHAQUE lancement, jamais une fois pour un lot ;
   un seul contexte navigateur à la fois. Un creux pendant qu'un gros processus
   rend la main n'est pas une famine.
4. **Aucun délai de test relevé, jamais.** Un « Test timed out » sous charge
   se rejoue SEUL au calme et s'écrit ; le remède de la maison est de
   préchauffer, pas d'allonger la montre (mémoire
   `timeout-du-premier-essai-cest-l-atelier`). Un code de sortie lu après un
   `| tail` est celui de `tail`.
5. **Les toasts se lisent sur `[data-testid="toast"]`** et son `data-typ`,
   jamais `.toast`, `[class*=toast]` ni `window.__rzToasts`.
6. **La coque Mitarbeiter ne route pas par l'URL** : on clique les onglets
   (S1-ma l'a établi). `waehlen()` pour toute JosanWahl, jamais
   `selectOption`. On filtre toute table de personnes par sa recherche AVANT
   de la lire ou la capturer (le staging porte ~120 fiches réelles) ; une
   capture ne montre jamais une personne hors des cinq du jeu.
7. **Octobre 2026 est clos sur le staging** (reste d'une campagne antérieure) :
   rien du jeu ne se date en octobre.
8. **REMPLACER, JAMAIS INSÉRER** dans `App.jsx` et tout fichier cité par ligne
   par le LAUF 4 ; une citation peut viser une ligne INTÉRIEURE à une fonction :
   vérifier l'acte cité, pas seulement le compte de lignes.
9. **`src/styles.js` est un gabarit JavaScript** : jamais d'accent grave ni de
   `${` même en commentaire ; après chaque écriture,
   `node -e "import('./src/styles.js').then(m=>console.log(m.css.length))"`.
10. **Le mot de passe de campagne** est lu par la porte de la maison
    (`RUN/scripts/sim5/porte.mjs`, variable `JOSAN_V10_KAMPAGNE_PASSWORT` ou
    coffre DPAPI) : jamais affiché, jamais écrit, jamais en argument ni dans
    `page.evaluate`. Un agent ne vérifie jamais lui-même le secret : il passe
    par la porte (un train l'a cru absent alors que quatre autres se
    connectaient).
11. **Jamais un script `scripts/v10` avec `--help` ou une option inconnue**
    (`rollen-konten.mjs` sans `--staging` écrit la PRODUCTION). Jamais la
    production depuis un contexte de jeu (garde réseau dans chaque contexte).
    Jamais `page.clock` ni `Date` truquée. Migrations écrites, jamais
    appliquées par un agent.
12. **Les guetteurs sont gratuits** : un script git en arrière-plan qui
    `fetch` et attend un fait (un `kapitel-NN.json`, un nouvel `ABW-*`, une
    demande à relayer, `WELT-SIM5.json` qui dit KW45). Un Opus ne s'ouvre
    qu'avec un écart prouvé en main ; pas de veille payante. Un filtre de
    guetteur se teste : un `grep -A3` a déjà annoncé à tort « S073 joué ».

## 8. Les prochains gestes, dans l'ordre

1. Lire §2, puis les dernières entrées de `COORDINATION.md` et §0 bis de
   `CONSIGNES`.
2. Faire la passation (§9) avant tout lancement.
3. Au signal « suite finie » de « CPU prod » : relancer l'intégrateur, O1,
   O4, O6 (scripts ci-dessus, avec la consigne de reprise).
4. Dès que `WELT-SIM5.json` de `sim5/kap-06-planung` dit KW45 : lancer la
   vague 2 (Unterkunft, Fahrgemeinschaft, Material, QM) — script
   `sim5-vague2-trains-kw45.js` ; Kraftstoff dès que S073 est joué ; Lohn dès
   que le catalogue est réglé.
5. Chaque écart prouvé : la ligne de correction du périmètre de sa cause, rouge
   d'abord ; S2 contre-vérifie.
6. Puis la suite des chapitres (7-10 sur les comptes S1, 16, 20, 23-25 —
   **les coûts saisis à l'écran au chapitre 25** —, 27-29).
7. Quand les correcteurs ont rendu : intégration complète, suite complète
   dans un créneau annoncé, Gate Sweep `summe.rot = 0`, lint, build ; prévenir
   les fenêtres voisines AVANT ; poser le staging seul (`npm run
   deploy:staging`, depuis un worktree propre au sha poussé — `deploy:beide`
   pose les DEUX mondes d'un coup) ; relire à l'écran les étapes corrigées ;
   **la production attend le mot de le propriétaire**.

## 9. La passation

1. **Vérifie que l'ancienne coordination est vraiment arrêtée.** `ListAgents` :
   si « JOSAN Cockpit audit et corrections » est listée, écris-lui par
   `SendMessage` (au nom exact) : « La coordination SIM5 passe à <ton nom de
   session> : réponds si tu travailles encore. » Si elle répond, **c'est elle
   qui garde la main** : dis-le à le propriétaire et arrête-toi. Si elle ne répond
   pas (usage épuisé), ou n'est pas listée, regarde l'heure du dernier commit
   de `origin/sim5-koord` et des branches `sim5/*`. Quand plus rien ne bouge
   depuis dix minutes, la place est libre.
2. Écris en tête d'une nouvelle entrée de `COORDINATION.md` : « La
   coordination passe à <ton nom de session>, <heure>, l'usage du compte
   précédent étant épuisé », et pousse.
3. Écris aux deux fenêtres CPU que la coordination SIM5 a changé d'adresse.
4. **Inventorie chaque arbre de ligne** (`git status` dans chaque
   `Temp\josan-sim5-*`) : les agents tués par la limite laissent du travail
   non commis. Une ligne se relance avec la consigne « inventorie ton arbre,
   vérifie chaque pièce au lieu de la refaire, pousse après chaque geste ».
5. Ne relance une ligne qu'après avoir vu sur sa branche qu'aucun agent n'y
   travaille plus (dernier commit, `etat/*.json`).
