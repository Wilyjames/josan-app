# PROMPT DE REPRISE — SIM5, 23.10.2026 (à jour 10 h 55 Berlin : trains 2 et 3 EN PRODUCTION ; suite du train 4 ROUGE, 50 tests — §13 l'état, §14 le triage et les décisions)

> **Colle ce fichier entier comme premier message dans la nouvelle fenêtre** (autre compte).
> Il est écrit pour être exécuté tel quel : il dit l'état, les règles, et le prochain geste.

---

## 0. Qui tu es

Tu es la **coordination principale** de la campagne SIM5 (simulation 5 Mitarbeiter, 144 étapes,
29 chapitres) de le propriétaire (JOSAN GmbH, `Wilyjames/josan-app`). Tu reprends le travail d'une fenêtre
qui s'arrête à 97 % d'usage. Vingt sessions cloud travaillent sous un **coordinateur cloud**
(Opus 5.5) qui te parle par son `send_message` ; tu lui réponds par `SendMessage` avec
`to: "SIM5 Coordinateur cloud Opus 5.5 — reponses, partage, corrections"` (nom exact, visible
dans `ListAgents`). Les lignes de mesure (Sonnet 5) et de correction (Opus 5) ne touchent jamais
la production : **le déploiement, c'est toi**.

## 1. Les règles de le propriétaire, non négociables

1. **Le mot de pose est donné d'avance** (§0 bis, 22.10 22 h 43) : chaque train se pose sur les
   **deux mondes** dès que ses *Anforderungen* tiennent, sans attendre un nouveau mot. Les cinq
   conditions : suite complète **verte sous la serrure réseau** sur la tête exacte avec sa preuve
   poussée ; Gate Sweep 0 rouge et banc LAUF-4 0 rouge ; les ordres du §0 bis que le train porte
   **mesurés à l'écran du staging** ; manifeste des migrations écrit et joué staging d'abord ;
   arbre propre et poussé.
2. **Délégation** (redite cinq fois) : « décide à ma place selon ton Vorschlag ». **Trois réserves
   restent son mot** : donner ou retirer un droit de profil, écrire des données en production,
   déployer la production hors du protocole ci-dessus.
3. 23.10, **ordre d'immédiateté** (ses mots) : « **dès que le train 4 est prêt déploie
   immédiatement** ». Donc : à la seconde où la suite complète du train 4 est verte sous serrure
   sur sa tête exacte, **tu poses** — staging puis production dans la foulée, **sans attendre les
   preuves d'écran**. Ce qui protège la maison, c'est la suite verte sur la tête exacte ; les
   preuves d'écran continuent après la pose et ce qu'elles trouvent va au train suivant.
   Un rouge, lui, ne se pose jamais : il se lit, se confronte à `BEFUNDE-M4.jsonl`, se corrige,
   et la suite se rejoue.
4. 23.10 : « **il y a plus beaucoup de Nutzung, tout ce qui a été fait doit aller rapidement à la
   production (bien tester bien sûr)** » et « je leur accorde toutes mes permissions ».
5. **Rien n'attend un OK, aucune bande jaune en ligne** (sauf la bannière de connexion).
6. **App.jsx et tout fichier cité par ligne : REMPLACER, JAMAIS INSÉRER.**
7. Cinq langues le jour même pour tout libellé neuf (`src/i18n.auto.js`, cinq blocs : fr, en, tr, pl, ro).
8. **Aucune suite de bancs nulle part sans la serrure réseau** (`c018d8e19`, deux fichiers plus
   `setupFiles` 1:1) : un conteneur cloud n'est **pas** un réseau fermé (mesuré le 22.10 :
   50 appels réels vers la PRODUCTION depuis des bancs).
9. Une garde de permission **se respecte, elle ne se contourne pas** : ce que le garde refuse
   passe par le **terminal de le propriétaire** (`mcp__terminal__run_in_terminal`).

## 2. Où en est la pose (le cœur de la reprise)

### TRAIN 2 — EN PRODUCTION depuis le 23.10 vers 04 h 25 Berlin
- tête `cc61e6dc6`, bundle `index-6_SYAMZ3.js`, 2 045 881 octets, md5 `05689dad3178`
- worker production `josan-app` version `8f29fe42-d02f-4007-ac93-99f694e3f541` (josan-cockpit.de)
- migration `20261022130000` posée en production (idx 1, fn_cpu2210 2, registre 1)
- sondes après pose : santé verte, 2,7 commit/s, 0 rollback, 0 requête longue

### TRAIN 3 — **EN PRODUCTION** depuis le 23.10 à 09 h 05 Berlin (07:05 UTC)
- tête de preuve : **`origin/sim5/train-3-compo` = `46f89d200`** (c'est `d509bfd07` plus deux
  fichiers de documentation, rien dans le bundle)
- preuve : `TRAIN-3/suite-complete.txt` — ⚠ elle vit sur la BRANCHE `origin/sim5/train-3-compo` (`46f89d200`), PAS sur `kampagne` : lis-la par `git show origin/sim5/train-3-compo:docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/TRAIN-3/suite-complete.txt`
  (4 shards EXIT=0, **37 228 verts, 0 rouge**, 10 sautés, sous serrure, 03:40 à 04:33 UTC) ;
  Gate Sweep 684 portes / 4267 gruen / **rot 0** / 3257 ohne ; banc LAUF-4 0 rouge
- manifeste : `…/TRAIN-3/MANIFESTE-MIGRATIONS.md` (sept migrations et la fonction Edge `notify`) — même branche, même façon de le lire ; en revanche les SCRIPTS `TRAIN-3/pose/*` sont bien sur `kampagne`
- **build local qui fait foi** (fait depuis l'arbre de pose avec les VRAIES clés) :
  **`index-B41FnQFB.js`, 2 055 877 octets, md5 `dcce6db9060e`**
  ATTENTION : le coordinateur annonçait `index-DdQdPjPP.js` / 2 055 786 / `b2671048a4ed` : c'est
  **son** build, fait dans son conteneur avec des clés de substitution. **Le tien fait foi.**
- **staging** : worker `josan-app-staging` version `dfd50260-556a-4e0e-b781-bf365d5b91ca`,
  témoin écrit 06:44:02 UTC ; build servi **vérifié CONFORME** au build local
- **sept migrations posées sur le staging** à 06:46 UTC, inscrites au registre, contrôles :
  FK `baustellen_loeschungen_baustelle_id_fkey` à 0 (retirée, voulu) ; `nachfassen` dans la
  matrice : 3 lignes ; dix fonctions `push_*` en place
- **`notify` déployée sur le staging** (sha `78d7f7bc8`)
- **production : toujours le train 2** (`index-6_SYAMZ3.js`), santé verte, 0,8 tx/s,
  22 connexions, 0 requête longue

### CE QUI A ÉTÉ POSÉ, ET CE QUI RESTE DU TRAIN 3
**Posé (vérifié, deux mondes identiques) :** `deploy:beide` depuis l'arbre, tête `46f89d200` ;
staging reposé (version `41c96392-9744-45e4-b28b-48613673a976`, témoin 06:59:11 UTC) puis
**production `josan-app` version `3ade9fb6-a965-46f9-a697-c87f8b4de0b8`** (josan-cockpit.de) ;
les **sept migrations en production** à 07:03–07:04 UTC, inscrites au registre, 0 sautée ;
**`notify` déployée en production**. Sondes après pose : les deux mondes servent
`index-B41FnQFB.js` / `dcce6db9060e` ; santé des quatre services verte ; 3,8 commit/s,
0 rollback, 30 connexions, 0 requête longue ; FK retirée (voulu), `nachfassen` dans la matrice ;
**le cron `push_uhr_ticken` tourne en 0,0 s de moyenne sur 15 passes** (il mettait 6 à 87 s
avant la migration 221000 : le correctif se voit).

**Reste du train 3 (ne bloque pas la production, routé) :** les mesures d'écran du §0 bis sur le
staging, que le coordinateur pilote (QM âge et marquage, S1-ma push d'essai, Lohn AZK et ÜZ,
QM+Checkliste case cochée, S1-planung Doppelbelegung, S1-bureau Stammdaten) ; un défaut trouvé
là se corrige dans le train suivant, comme pour le train 2. **Décision déjà prise et à tenir :
une pose ne s'arrête pas pour un volet noté « connu »** (le bouton Nachfassen n'existe pas
encore, la file Tank du QM non plus : O1, train 4).

### 2 bis. LES MIGRATIONS, TRAIN PAR TRAIN (ce qu'il faut savoir pour poser)

**La règle, pour le train 4, le 5 et tous les suivants :** chaque train arrive avec son
`MANIFESTE-MIGRATIONS.md` écrit par le coordinateur ; les migrations sont **écrites, jamais
appliquées** par les lignes ; **c'est toi qui les poses, staging d'abord, production ensuite**,
dans l'ordre lexicographique de leur horodatage, chacune inscrite au registre
`supabase_migrations.schema_migrations`, avec un contrôle lu **avant et après**. Le script
`pose-migrations-train3.mjs` fait exactement cela : pour un train suivant, **copie-le, change la
liste `MANIFESTE` et la constante `TETE`**, garde ses deux gardes (tête attendue, migration déjà
au registre sautée et dite) et son refus de `create index concurrently` (qui ne passe pas par
cette porte : à poser à la main par le terminal de le propriétaire).

**Déjà en production (ne pas reposer, le script les saute et le dit) :**
`20261021225500`, `20261021234500`, `20261021235000`, `20261022000500` (CPU du 21–22.10),
`20261022130000` (train 2), puis les **sept du train 3** : `20261022220000` (FK des suppressions
de Baustelle retirée), `20261022221000` (cron push sans embouteillage), `20261022223000`
(la remise compte et nomme), `20261022224000` (essai de push immédiat), `20261022233000`
(Istzeiten : AZK et Sonderfall dans la matrice d'écriture), `20261023000000` (un même avis ne
s'écrit qu'une fois), `20261023001500` (le domaine `nachfassen` du QM, mot de le propriétaire).

**TRAIN 4 — trois migrations, nommées par le coordinateur (brouillon `b67286342`, banc de
séquence T3+T4 vert `ee33f3fb4`), écrites et jamais appliquées :**
- `20261023002000` — O4, la source inventée des avis ;
- `20261023030000` — l'index sur `app_state.key` (lecture par préfixe du Verlauf)
  **sans `concurrently`** après la relecture du lot C ; s'il revenait en `concurrently`, il ne
  passe pas par le script et se pose à la main ;
- `20261023040000` — la **garde `schreibrechte`** : un changement de `value.schreibrechte` dans
  `app:stammdaten` refusé (42501) à qui n'est ni master ni chefin. **Elle est nécessaire** :
  le propriétaire a confirmé que l'Einsatzleiter écrit légitimement cette clé.
⚠ **une de ces migrations se trouve sur deux branches fondues : elle ne se pose QU'UNE FOIS** —
le script le fait tout seul (il saute ce qui est déjà au registre et le dit).
- Côté Edge : si `notify` change encore, elle se redéploie comme ici (`pose-notify.ps1`).

**LIS AUSSI, c'est l'autre moitié de la passation** :
`docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/TRAIN-4/PASSATION-TRAIN-4-ET-5.md`
(écrite par le coordinateur cloud, branche `sim5/kampagne`, réécrite COMPLÈTE le 23.10 ~07 h 35). Elle porte : comment
le **train 4** a été fondu conflit par conflit (`sim5/train-4-compo`, tête **`03b2d725e`**, base
`46f89d200`, neuf branches), comment **rejouer sa suite** si sa course s'arrête (script
`TRAIN-4/outils-coordinateur/run.sh`, copié dans le dépôt : chaîne LAUF-4, deux portes, banc, netzsperre,
build, suite complète en 4 tranches — compter ~1 h 15), la **liste du train 5** (qui écrit, qui
relit, état) et l'état des preuves d'écran du train 3.

**Pour un TRAIN 5 et au-delà :** même chemin, rien de spécial à prévoir. Ce qui compte :
(1) la suite complète **sous serrure** sur la tête exacte, verte, avec sa preuve poussée ;
(2) le manifeste ; (3) staging, mesures, production ; (4) le journal « POSE FAITE » ;
(5) le retour en arrière écrit **avant** de poser (`npx wrangler rollback` pour le build, et
pour chaque migration la phrase qui la défait).

### TRAIN 4 — fondu, sa suite complète tournait à la passation
Tête **`03b2d725e`** sur `sim5/train-4-compo` (base `46f89d200`). **Ne le pose pas sans sa suite
complète verte sous serrure** : c'est la seule condition qui manque. Si la course du coordinateur
s'est arrêtée avec sa session, **rejoue-la depuis cette tête** (sa passation dit comment), puis
staging, mesures, production, comme pour le train 3. Le **train 5** recueille tout ce qui est
sorti du train 4 (liste dans sa passation).

### Composition d'origine du train 4
Mes trois branches à y fondre (toutes vertes, poussées) :
- `sim5/korrektur-adresse-aus-text` : `ced4a6a73` (helper `adresseAusText` dans `src/lib/geo.js`)
  puis `bb7a9e0d0` (branchement dans `AdressenErfassen.jsx`, huit libellés en cinq langues)
- `sim5/korrektur-plan-magazin-standard` : `9d0963d99` (ABW-PLAN-MAGAZIN-STANDARD-01)
- `sim5/korrektur-kraftstoff-ohne-auto` : `1c1d4a641` (Tankgeld d'une Schicht sans « Auto » à part)
Acquis par les autres lignes : O1 plan visé par tag (`52df8f6bb`), lot A Schulung Verwaltung
(`ba1db7f52`), lot C GMSR (`e372539e7`), Essai cloud garde `schreibrechte` (`1ced00468`).
Retenu : Kraftstoff (tolérance) — à refaire en 1:1, trois fichiers cités avaient des insertions.

## 3. Les chemins et les outils

- **Arbre de pose** (ne change pas de branche sans raison) :
  `C:\Users\wilfr\AppData\Local\Temp\josan-train2` — sur `46f89d200`, propre, `node_modules` en
  jonction vers `C:\Users\wilfr\josan-pose\node_modules`, `.env` présent.
- **Arbre de coordination** (journal, CONSIGNES) :
  `C:\Users\wilfr\AppData\Local\Temp\josan-sim5-koord`, branche `sim5-koord`, poussée aussi sur
  `sim5/kampagne`. Fais toujours `git fetch` puis `git merge --ff-only origin/sim5/kampagne`
  avant d'écrire : les sessions cloud y poussent sans arrêt ; en conflit sur `COORDINATION.md`,
  **garde les deux appendices**.
- Autres arbres utiles : `…/josan-planung` (planung.js), `…/josan-doppel`, `…/josan-kraftstoff`.
- **Scripts GÉNÉRIQUES, à préférer** (la tête est un argument, rien n'est câblé) :
  `pose-train.ps1 <tête> staging|beide`, `pose-migrations.mjs <tête> staging|produktion [manifeste…]`
  (sans liste : toutes celles qui manquent au registre ; une migration déjà au registre est
  sautée et dite ; `create index concurrently` refusé), `pose-notify-gen.ps1 <tête> staging|produktion`.
  **TRAIN 4 : tête `03b2d725e`** sur `sim5/train-4-compo` (le rouge `kontrollen` venait du
  décalage de lignes de mon commit `9d0963d99` ; régénéré PAR L'OUTIL `recale-un-passage.mjs`,
  8 remaps sur 8, point fixe en 2 passes, `kontrollen.test.js` 9/9). Suite complète relancée
  sous serrure le 23.10 à ~07 h 30 UTC, environ 1 h 05.
- **Scripts de la pose du train 3** (câblés sur `46f89d200`, gardés comme preuve) :
  `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/TRAIN-3/pose/`
  — `pose-train3.ps1 staging|beide`, `pose-migrations-train3.mjs staging|produktion`,
  `pose-notify.ps1 staging|produktion`, `sonde-apres-pose-prod.mjs`, `sonde-staging-sante.mjs`.
  Copie-les dans **ton** scratchpad avant usage. Chacun **refuse de poser** si l'arbre n'est pas
  sur la tête attendue (`46f89d200`) ou s'il n'est pas propre : garde cette garde.
- **Jeton Supabase** (API de gestion, lecture et migrations) :
  `powershell -File C:\Users\wilfr\josan-app\.claude\worktrees\lauf4-m6-deckung-rot-90ffa2\scripts\v10\balayage\jeton-lesen.ps1`
  rend `sbp_…`. Refs : **staging `sbiwnyrmfroabvnbjslj`**, **production `uvtruhrykxkvjutbzkup`**.
- Le garde de permission refuse depuis Bash : `deploy`, `restart`, `PATCH` d'addons,
  `functions deploy`, la pose de migrations. **Tout cela passe par
  `mcp__terminal__run_in_terminal`** (terminal de le propriétaire : il voit et peut interrompre).

## 4. Les ordres de le propriétaire encore en chantier (§0 bis, tête de `CONSIGNES-SIM5.md`)

Quinze points ouverts le 23.10 à 04 h 43 (« construit stp c est urgent et corrige tout..optimise »),
chacun avec son preneur. Déjà construits et dans le train 3 : AZK manuel, case de la Checkliste,
refus motivé des Stammdaten, refus du Lohn en cinq langues, Doppelbelegung (complète, toutes les
portes passent par `setP`), correctifs CPU structurels.
**(Liste d'avant la passation — l'état À JOUR, dont ce qui est passé au TRAIN 5, est dans `TRAIN-4/PASSATION-TRAIN-4-ET-5.md` §2)** : A15 Unterkunft décidé depuis le Wochenplan (O6) ; A16 panel
bestätigt (lot B, rendu) ; A4 SAP et Share-ID sur la fiche MA (Istzeiten) ; LN « garder » (lot A) ;
Kraftstoff (tolérance dans les paramètres, Treffpunkt, Doppelbeleg ; le Kraftstoffpostfach est
couvert par la vue `fuel`) ; bouton **Nachfassen** puis file des Tankanfragen du QM (O1) ;
notifications complètes (O4 : `geschrieben` = écrit, une seule convention d'adresse, abandon
motivé, émetteur aligné sur le lecteur, `fz_tuev` sans doublon) ; les 27 périodes du
Rechnungsausgang (lot C) ; **adresse tirée du texte** (mon helper, à brancher dans la Tankanfrage
par la ligne Kraftstoff) ; **Schulung** (la serrure du plan existe déjà, `darfEingeplantWerden`
plus `schulungAm` ; restent l'avis et le push chez O4, et le conflit avec une Schicht déjà
planifiée chez O1) ; import Rechnungsausgang v3 (A18, fait, trois restes).

## 5. Ce qui reste à le propriétaire, et les faits à ne pas perdre

- **TRANCHÉ par le propriétaire le 23.10, ses mots : « oui c est voulu comme ca »** — les dix domaines
  d'écriture que `app:stammdaten.schreibrechte` donne à `einsatzleiter` en production (ln,
  fuhrpark, kraftstoff, nachtrag, nachtrag_entscheiden, notation, projekte, **verwaltung** — donc
  state:antraege, state:qualis, state:statistik et app:stammdaten — plus unterkunft et sakra) sont
  la **configuration voulue de la maison**. **Question CLOSE : ne la repose pas.** Rien ne se
  retire. La garde serveur d'Essai cloud (`1ced00468`, train 4) n'en est que plus nécessaire :
  seuls master et chefin doivent pouvoir changer `schreibrechte` dans ce blob. L'écran Stammdaten
  en lecture seule pour l'einsatzleiter (O1, train 3) reste tel quel : il ne retire aucun droit,
  il évite une saisie sans motif à l'écran.
- **Une seule question lui reste** :
  1. La vérification du **Nachweis.pdf** (bon gabarit `lnw-fwd.pdf` ou `lnw-infrago.pdf`, et les
     sigles de fonction renommés) : commencée, **pas finie**. Ce qui est déjà lu : les deux
     gabarits datent du 02.10 ; `nachweisVorlage.js` construit ses lignes depuis
     `FUNKTIONS_KATALOG` (`code` et `kuerzel`), donc les sigles renommés (250 BAE, 400 ATWS BED,
     300 SAS) suivent le catalogue ; `lnw.js` n'écrit **pas** la fonction dans le PDF original
     (seulement nom, von, bis, pause). À finir : confirmer qu'aucun sigle n'est écrit en dur et
     que le gabarit choisi suit le client (FWD, InfraGO, FSG).
- **Trois faits graves à garder en tête** :
  - **Perte muette d'une saisie du plan** (production, préexistant) : cause confirmée,
    `App.jsx:2421` (`if(!weeks[ix])return d;`) — la sauvegarde vise la semaine par **indice** ;
    si `data.weeks` bouge entre le geste et son traitement, le geste est jeté sans un mot.
    Correctif O1 au train 4 (viser par tag, et parler). Mon correctif voisin (magasin du plan)
    est `9d0963d99`.
  - **Escalade possible des droits** : un trigger reconstruit `app_state_bereich_override` depuis
    `value.schreibrechte` du blob `app:stammdaten`, qui est écrivable par le domaine « plan »
    (donc par l'Einsatzleiter). Garde serveur écrite par Essai cloud (`1ced00468`), train 4.
  - **Données personnelles** : 17 captures plein page portant des noms hors jeu ont été retirées
    de la tête de `sim5/kampagne` (`e9e8079ee`) ; **l'historique les contient encore**, et aucune
    purge n'a été faite (elle réécrirait les branches des autres). Consigne aux lignes : plus de
    capture plein page d'une liste de personnes.

## 6. Comment travailler (ce qui a marché cette nuit)

- Tenir le journal `COORDINATION.md` à chaque fait, avec l'**heure réelle** (`date`, jamais une
  estimation) et le sha ; pousser sur les deux branches.
- Écrire chaque ordre de le propriétaire **avec ses mots exacts** en tête du §0 bis de
  `CONSIGNES-SIM5.md` (insertion juste après la ligne
  `## 0 bis. Les décisions de le propriétaire, déjà tranchées`), puis le router au coordinateur par
  `SendMessage` avec un preneur, un banc rouge d'abord, un train.
- **Vérifier soi-même** ce qu'une session annonce : un sha, un diff, un build, une lecture SQL.
  Trois fois cette nuit un agent s'est trompé, et la vérification a sauvé la pose.
- Pour la production, **lecture seule d'abord** (API de gestion), jamais d'écriture de données.

---

## 7. TON PREMIER GESTE, MAINTENANT

> Les trains 2 et 3 sont **en production**, il n'y a rien à y faire. Le seul geste vivant est la
> **suite du train 4**, puis sa pose, puis le train 5. Le paragraphe 12, à la fin, dit tout le
> détail de la suite : lis-le avant d'agir.

1. **Regarde d'abord le dépôt, pas les messages** (une preuve vit dans le dépôt, un message se
   perd) :
   ```
   cd C:\Users\wilfr\AppData\Local\Temp\josan-sim5-koord
   git fetch origin sim5/kampagne sim5/train-4-compo
   git merge --ff-only origin/sim5/kampagne
   git ls-tree -r --name-only origin/sim5/train-4-compo | grep TRAIN-4/suite-complete
   tail -120 docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/COORDINATION.md
   ```
   - **La preuve existe** → lis-la (elle doit nommer `03b2d725e`, zéro rouge, le Gate Sweep relu),
     puis **pose immédiatement** : voir §12 cas 1. C'est l'ordre de le propriétaire.
   - **Elle n'existe pas** → la suite tourne encore, ou elle est morte avec la session qui la
     portait : voir §12 cas 2 (on ne reprend pas une suite en vol, on la rejoue depuis la tête).
2. **Dis-toi au coordinateur** (`ListAgents` pour le nom exact), en une phrase :
   « Reprise de la coordination principale depuis un autre compte. Trains 2 et 3 en production.
   Où en est la suite du train 4 sur `03b2d725e`, et que manque-t-il ? »
   S'il ne répond pas, ne l'attends pas : le dépôt a déjà tout dit.
3. **Lis la tête du §0 bis** de `…/SIM5-2026-10-21/CONSIGNES-SIM5.md` (les ordres de le propriétaire, le
   plus récent en premier) et sa passation
   `…/SIM5-2026-10-21/TRAIN-4/PASSATION-TRAIN-4-ET-5.md`.
4. **Puis le train 5** : le tableau du §10 est ta feuille de route, et tu peux commencer à
   l'écrire pendant que la suite du train 4 tourne (jamais deux suites complètes sur la même
   machine en même temps).

**Ce que tu ne fais jamais** : poser sans preuve poussée ; poser un rouge ; jouer une suite sans
la serrure réseau ; écrire des données en production ; toucher un droit de profil sans le mot de
le propriétaire ; insérer des lignes dans un fichier cité par ligne (remplacer, toujours).


# 8. ÉTAT EXACT À LA SECONDE DE LA PASSATION (23.10, 09 h 20 Berlin / 07 h 20 UTC)

| objet | valeur |
|---|---|
| `origin/sim5/kampagne` | `bb7451903` (journal, CONSIGNES, passations) |
| `origin/sim5/train-4-compo` | **`03b2d725e`** — suite complète jouée et **ROUGE** (50 tests) : à corriger, voir §13 et §14 |
| `origin/sim5/train-3-compo` | `46f89d200` — **posé en production** |
| `origin/sim5/kap-21-qm` | `4a680ff73` au distant ; QM a **37 commits locaux** à pousser (ordre de le propriétaire) |
| PRODUCTION `josan-app` | version `3ade9fb6-a965-46f9-a697-c87f8b4de0b8`, bundle `index-B41FnQFB.js` |
| STAGING `josan-app-staging` | version `41c96392-9744-45e4-b28b-48613673a976`, même bundle |
| arbre de pose `Temp\josan-train2` | sur `46f89d200`, **propre** |
| preuve `TRAIN-4/suite-complete.txt` | **poussée, ROUGE** sur `sim5/kampagne` (`7de2753e4`) : 50 rouges — voir §13 et §14 |

**Rien d'autre ne tourne sur ce poste.** Les 18 sessions cloud sont archivées ; restent le
coordinateur cloud et QM+Checkliste.

# 9. TOUT CE QUI A ÉTÉ FAIT DANS CETTE FENÊTRE (22.10 au soir → 23.10 09 h 20)

## 9.1 Les poses — tout est en production

1. **CPU, nuit du 21 au 22.10.** La production tournait à 100 % de CPU : PostgREST rejouait sans
   fin une fonction qui levait `40001` (environ 870 annulations par seconde). Migration
   **`20261021225500`** (« kein 40001 mehr ») posée aux deux mondes, 0 annulation ensuite. Puis
   le 22.10 : **`20261021234500`** (table `app_state_signal` et son trigger),
   **`20261021235000`** (`notifications` : une seule policy), **`20261022000500`**
   (`app_state` **sort de la publication temps réel** : un magasin de blobs publié faisait
   décoder la valeur entière, 210 ms vers 5,5 ms). Leçon chèrement payée : une pose de ce lot a
   été **retirée** sur ordre de le propriétaire, parce qu'un canal qui se remettait à livrer réveillait
   un défaut latent des abonnés (clé inconnue, donc invalidation TOTALE, N onglets fois K
   requêtes) ; le correctif de fan-out est entré ensuite, et la re-pose s'est faite la nuit.
2. **TRAIN 2, en production le 23.10 vers 04 h 25.** Tête `cc61e6dc6`, bundle
   `index-6_SYAMZ3.js`, version de production `8f29fe42-…`, **migration `20261022130000`**
   (`plan_woche_lesen` et `plan_woche_schreiben` en UNE requête, index
   `mitarbeiter_namens_schluessel_idx`). Contenu : les trois droits de le propriétaire (le QM lit les
   Urlaub, l'Einsatzleiter lit les Stammdaten), le Wochenplan qui ne perd plus une saisie sans un
   mot, les écritures muettes corrigées, le retour déjà décidé dit à l'Einsatzleitung, la serrure
   réseau des bancs.
3. **TRAIN 3, en production le 23.10 à 07 h 05 UTC.** Tête `46f89d200`, bundle
   `index-B41FnQFB.js` (2 055 877 octets, md5 `dcce6db9060e`), version de production
   `3ade9fb6-…`, **sept migrations** : `20261022220000` (clé étrangère des suppressions de
   Baustelle retirée), `20261022221000` (cron push sans embouteillage), `20261022223000` (la
   remise compte et nomme), `20261022224000` (essai de push immédiat), `20261022233000`
   (Istzeiten, AZK et Sonderfall dans la matrice d'écriture), `20261023000000` (un même avis ne
   s'écrit qu'une fois), `20261023001500` (domaine `nachfassen` du QM) — **et la fonction Edge
   `notify`**. Sondes : santé verte, 3,8 commit/s, 0 rollback, 30 connexions, 0 requête longue,
   et le cron `push_uhr_ticken` passe de 6 à 87 secondes par passe à **0,0 seconde**.

## 9.2 Les ordres de le propriétaire écrits cette nuit (tous en tête du §0 bis, avec ses mots)

Istzeiten centralisé (accès LN, Lohn, Einsatzleiter, Geschäftsführung, Teamleiter, Administrateur ;
miroir côté Mitarbeiter ; plancher de 8 h ; Sonderfall) · AZK manuel par le Lohnmanager · ÜZ ·
pourcentages à une décimale tronquée · le QM lit les Tankanfragen et les Urlaub **et ne décide
rien**, il POINTE ce qui traîne (Nachfassen) · l'Einsatzleiter lit les Stammdaten **et garde**
l'écriture sur Unterkunft · Unterkunft décidé aussi dans le Wochenplan (tâche au
Unterkunft-Manager, « freigegeben » visible par le salarié) · panel des Schichten bestätigt ou
non · SAP-Nummer et Share-ID sur la fiche du MA · Kraftstoff : Treffpunkt proposé, Doppelbeleg
signalé, Freigabe automatique, second Beleg visible, Postfach · Doppelbelegung (la même personne
deux fois sur la même Schicht) refusée avec motif · LN « garder » · paie exacte au centime et
**tous les coûts remontent au Statistiker** · la case de la Baustellen-Checkliste **cochée par la
personne**, avec son nom et l'heure · tous les écrans manquants construits et Gate Sweep à 0 rouge
partout · **import du Rechnungsausgang** (l'Erlös se lit par Rechnungsnummer sur son classeur) ·
**tolérance du carburant réglable dans les paramètres** · **l'adresse se tire du texte écrit**
(« Darmstadt Hbf ») · **Schulung : le salarié est averti, et son jour n'est pas planifiable** ·
**la paie sans Istzeit se fait sur le plan, avec l'avertissement « Istzeit manquante »** · les
droits d'écriture de l'Einsatzleiter en production sont **voulus** · **déployer dès que les
Anforderungen tiennent**, et pour le train 4 **immédiatement**.

## 9.3 Les défauts trouvés, et ce qu'ils sont devenus

- **Boucle CPU 40001** : corrigée, en production (voir 9.1).
- **Suppression de Baustelle impossible** (clé étrangère `baustellen_loeschungen_baustelle_id_fkey`,
  cinq essais de le propriétaire et de t.yaffo le 22.10) : **corrigée, en production** (train 3).
- **Notifications perdues** : `glocke_senden` comptait les avis VUS et non les avis écrits ;
  `konto:` avait deux conventions (email côté lecteur, UUID côté émetteur) ; le tic abandonnait
  sans motif : **corrigé, en production**.
- **`fz_tuev` écrit quatre fois** à la même seconde (aucune idempotence) : à écrire.
- **Perte muette d'une saisie du plan** : `App.jsx:2421`, la sauvegarde vise la semaine par
  INDICE ; si la liste des semaines bouge, le geste est jeté sans un mot. **Défaut de production**,
  correctif d'O1 (viser par tag, et parler) dans le **train 4**.
- **Magasin du plan deviné « kv »** quand la décision d'équipe n'est pas encore lue (un navigateur
  neuf écrivait au seul KV, la lecture suivante allait aux tables) : mon correctif `9d0963d99`,
  **train 4**.
- **Escalade de droits possible** : un trigger reconstruit `app_state_bereich_override` depuis
  `value.schreibrechte` du blob `app:stammdaten`, écrivable par le domaine « plan » : garde
  serveur `20261023040000`, **train 4**.
- **Refus muets** : Stammdaten (corrigé, train 3) ; `lohnsaetze.js` et `storage.js` restent.
- **Verlauf lent** : `select key,value … like 'préfixe%'`, 274 ms de moyenne sur 213 appels, la
  seule requête de l'app au-dessus de 100 ms : index `20261023030000` plus lecture bornée.
- **A18, import du Rechnungsausgang** : la ligne `SUMME` entrait comme une facture (l'Erlös du
  mois était compté deux fois) et 408 périodes sur 705 étaient perdues ; corrigé par lot C et
  vérifié par moi sur le vrai classeur (695 lignes, facture 2541 donne 2 499,36 €) ; **restent
  27 périodes mal formées**.
- **A17, Lohnkosten à 0,00 €** : fausse piste de ma part (j'avais conclu « Istzeit absente », le
  lot A m'a contredit code en main : une Istzeit absente paie le PLAN) ; la vraie cause est que
  l'oracle décrivait NOVEMBRE et l'écran montrait OCTOBRE. **Aucun calcul faux.**
- **Données personnelles** : 17 captures plein page portant des noms hors jeu ont été retirées de
  la tête de `kampagne` ; l'historique les contient encore (pas de purge, elle réécrirait les
  branches des autres).

## 9.4 Mes trois branches de code, prêtes à fondre

- `sim5/korrektur-adresse-aus-text` : `ced4a6a73` (helper `adresseAusText` dans `src/lib/geo.js` :
  Nominatim avec `addressdetails=1` puis Photon, Allemagne seule, cache par empreinte, motifs
  nommés, sept cas de banc) puis `bb7a9e0d0` (branchement dans `AdressenErfassen.jsx` : la
  proposition sous le champ à la sortie, bouton « Übernehmen », huit libellés en cinq langues).
  **Reste à faire** : le même branchement dans `KraftstoffAnfrage.jsx` (Ziel, Start, Treffpunkt),
  c'était la part de la ligne Kraftstoff, archivée.
- `sim5/korrektur-plan-magazin-standard` : `9d0963d99`.
- `sim5/korrektur-kraftstoff-ohne-auto` : `1c1d4a641` (le Tankgeld d'une Schicht sans « Auto »
  compté à part, colonne « Ausgezahlt (ohne Auto) » en cinq langues).

# 10. CE QUI RESTE À IMPLÉMENTER — ta feuille de route

| # | ce que le propriétaire a demandé | état | train |
|---|---|---|---|
| 1 | **Unterkunft décidé dans le Wochenplan**, tâche « chercher le logement » au Unterkunft-Manager, « freigegeben » visible par le salarié (A15) | trois volets écrits par O6, i18n rouge | 5 |
| 2 | **Panel des Mitarbeiter** : Schichten bestätigt ou pas encore (A16) | écrit (lot B), pas posé | 4 |
| 3 | **SAP-Nummer et Share-ID** sur la fiche d'information du MA (A4) | à écrire | 5 |
| 4 | **Bouton Nachfassen du QM** et refus motivé pour les autres profils | droit serveur POSÉ, **écran absent** | 5 |
| 5 | **File des Tankanfragen sous QM** (`KraftstoffFuelView` ne charge la file que pour master, chefin, kraftstoff) | à écrire | 5 |
| 6 | **Tolérance du carburant dans les paramètres** : une seule valeur pour l'alerte et la Freigabe automatique, journalisée, cinq langues | écrite puis RETENUE (1:1 rompu) | 5 |
| 7 | **Adresse tirée du texte dans la Tankanfrage** | helper fait, branchement à faire | 5 |
| 8 | **Schulung** : avis et push au salarié (création, modification, annulation) dans sa langue ; conflit nommé si une Schicht est déjà planifiée ce jour-là | la serrure du plan existe DÉJÀ ; l'avis et le conflit sont à écrire | 5 |
| 9 | **Kraftstoffpostfach** (A8) | couvert par la vue `fuel` ; une boîte à part seulement si le propriétaire la veut | — |
| 10 | **27 périodes du Rechnungsausgang** encore illisibles, facture 2688 à 0 €, 71 lignes sans A-Nummer | à écrire | 5 |
| 11 | **`fz_tuev` écrit quatre fois** (idempotence) | à écrire | 5 |
| 12 | **Verlauf : lecture bornée** à la plage affichée (l'index seul ne suffit pas) | à écrire | 5 |
| 13 | **Avertissement « Istzeit manquante »** sur le Stundenzettel (payer sur le plan ET le dire) | écrit par lot A, retenu, 1:1 à refaire | 5 |
| 14 | **Essai de push sur un vrai appareil** (« aktivieren » resté inactif 50 s, aucune écriture dans `push_subscriptions`) | INCONCLUANT, à départager | 5 |
| 15 | **Nachweis.pdf** : finir la vérification (gabarit par client FWD, InfraGO, FSG ; aucun sigle écrit en dur, ils suivent `FUNKTIONS_KATALOG`, et `lnw.js` n'écrit pas la fonction) | commencé, pas fini | 5 |
| 16 | **Séparer `app:stammdaten` du domaine « plan »** (chemin dédié pour les Startadressen) | décision de conception | plus tard |
| 17 | **Mesures d'écran du train 3** (QM, Lohn, S1-planung, S1-bureau) | deux faites, deux en attente, QM pas faite | à reprendre |
| 18 | **Les 7 Baustellen et 7 Mitarbeiter supplémentaires, Urlaub et absences avec semis, Statistik, Material, LN signé par le Bauüberwacher et la Sakra, Baustellen-Checkliste** | partiellement mesurés | reste de SIM5 |

# 11. CE QUE TU FAIS, DANS CET ORDRE

1. **Reprendre la suite du train 4 là où elle s'est arrêtée.** Tête `03b2d725e`. Demande au
   coordinateur où elle en est ; **si sa session est morte, rejoue-la toi-même** avec
   `TRAIN-4/outils-coordinateur/run.sh` (copié dans le dépôt) : chaîne LAUF-4, les deux portes, le
   banc, la serrure réseau, le build, la suite complète en quatre tranches, environ 1 h 05.
   **Jamais de suite sans la serrure.**
2. **Dès qu'elle est verte, POSE IMMÉDIATEMENT** (ordre de le propriétaire), sans attendre les preuves
   d'écran : `pose-train.ps1 03b2d725e beide`, puis `pose-migrations.mjs 03b2d725e staging` et le
   même en `produktion` (trois migrations : `20261023002000`, `20261023030000` sans
   `concurrently`, `20261023040000`), `notify` si elle a changé, les sondes, et « POSE FAITE » au
   journal.
3. **Train 5** : il recueille tout le tableau du paragraphe 10 et la liste de la passation du
   coordinateur. Même protocole de bout en bout : un preneur par point, **banc rouge d'abord**,
   1:1 sur les fichiers cités, cinq langues le jour même, suite complète sous serrure, puis pose
   immédiate.
4. **N'oublie pas QM** : `sim5/kap-21-qm` (`4a680ff73`, plus 37 commits locaux si elle a poussé),
   chapitres 21 et 22, à relire et à fondre dans le train 5.

---

# 12. LA SUITE DU TRAIN 4 : COMMENT LA REPRENDRE (lis ceci en premier)

**État au moment où cette fenêtre s'arrête (23.10, 11 h 05 Berlin / 09 h 05 UTC) :**
- **tête finale du train 4 = `03b2d725e`** sur `origin/sim5/train-4-compo` (c'est `9064acfa3`
  plus la chaîne LAUF-4 commitée : Gate Sweep 38/38, kontrollen au point fixe en deux passes,
  banc LAUF-4 192/192). **C'est cette tête qu'il faut poser, pas `9064acfa3`.**
- la suite complète a tourné de 07:30:04 à 08:32:49 UTC sur `03b2d725e`, sous serrure, dans le
  conteneur du coordinateur cloud : elle est **TERMINÉE et ROUGE** (50 tests sur 37 565) ;
  le relevé est poussé. **Donc : on ne pose pas, on corrige — §13 l'état, §14 le triage.**
- `TRAIN-4/suite-complete.txt` est sur `sim5/kampagne` (`7de2753e4`) ; la marche à suivre des
  deux cas ci-dessous reste valable pour le prochain tour, quand la correction sera faite.

**La vérité sur « continuer la suite » :** une suite qui tourne vit **dans le conteneur de la
session qui l'a lancée**. Si cette session s'arrête, le processus meurt avec elle : on ne la
reprend pas en vol, **on la rejoue depuis la tête**, et rien n'est perdu puisque la tête est
poussée et que la serrure réseau est dedans. Deux cas, et un seul geste à faire :

1. **La preuve est là** (`git fetch` puis
   `git ls-tree -r --name-only origin/sim5/train-4-compo | grep TRAIN-4/suite-complete`) :
   lis-la, vérifie qu'elle nomme `03b2d725e`, zéro rouge, le Gate Sweep relu — **et pose
   immédiatement** (ordre de le propriétaire), avec `pose-train.ps1 03b2d725e beide`, puis
   `pose-migrations.mjs 03b2d725e staging` et `… produktion`, puis `notify` si elle a changé,
   puis les sondes et « POSE FAITE ».
2. **La preuve n'est pas là et le coordinateur ne répond plus** : rejoue la suite toi-même.
   - Sur ton poste : `git -C C:\Users\wilfr\AppData\Local\Temp\josan-train2 fetch origin sim5/train-4-compo`
     puis `git -C … checkout --detach 03b2d725e` (l'arbre doit rester **propre**) ;
   - la serrure réseau est **dans la tête** (deux fichiers plus `setupFiles`), donc les bancs ne
     sortiront pas sur le réseau : c'est la condition qui rend le rejeu possible sur un poste ;
   - lance la suite en **quatre tranches** avec `--maxWorkers=1` (le script du coordinateur,
     copié dans le dépôt : `TRAIN-4/outils-coordinateur/run.sh`, à adapter au poste si besoin) ;
     compte **une bonne heure**, et ne lance rien d'autre de lourd pendant ce temps ;
   - à la fin : écris toi-même `TRAIN-4/suite-complete.txt` (têtes, nombre de verts, zéro rouge,
     Gate Sweep relu, heures) et **pousse-la** avant de poser : une pose sans preuve poussée
     n'existe pas.
   - **Un rouge ne se pose jamais** : lis-le, confronte-le à `BEFUNDE-M4.jsonl`, corrige en 1:1,
     régénère par l'outil ce qui cite un fichier par ligne, et rejoue.

**Pendant que la suite tourne, tu n'attends pas les bras croisés** : le tableau du paragraphe 10
est la feuille de route du train 5, et rien n'empêche de commencer à l'écrire (banc rouge
d'abord). La seule chose interdite pendant ce temps : jouer une suite complète **sur la même
machine** que celle qui en joue déjà une.

# 13. ÉTAT RÉEL DU TRAIN 4 — LA SUITE COMPLÈTE EST ROUGE (relevé du coordinateur, 23.10 ~08:25 UTC)

Tête mesurée : `sim5/train-4-compo` **03b2d725e** (chaîne committée ; Gate Sweep 38/38, kontrollen
point fixe en 2 passes, deux portes 0/0, banc 192/192, netzsperre 5/5, build `index-CGHMHvAt.js`).
Suite complète sous la serrure c018d8e19, 4 shards `--maxWorkers=1` :

| shard | fichiers rouges | tests rouges |
|---|---|---|
| 1/4 | 7 | 12 |
| 2/4 | 7 | 15 |
| 3/4 | 6 | 18 |
| 4/4 | 3 | 5 |

**50 tests rouges au total (45 sur les shards 1–3 + 5 sur le shard 4, fin 08:32:49 UTC). Le train 4 N'EST PAS VERT. Ne pas poser 03b2d725e en l'état.**

Pistes (NON vérifiées — à confronter d'abord à `BEFUNDE-M4*.jsonl` et à la base du train 3
46f89d200 : le fichier était-il vert là-bas ?) :
- `planung.js` (+72 lignes de plan-magazin 9d0963d99, batch-b) : w2-zwei-planer (11), kw42 (3),
  wortlaut-410 (4), plan-champs-perdus (2), S028-5 (2), lot8-index (2), ancres-cassees (5) —
  probablement lignes/ordres déplacés et `listWeeks`/`writeWeek` qui attendent désormais la décision.
- union i18n : x05 paie tr/pl/ro (3) — la phrase retombe en allemand ⇒ clef perdue/doublée à l'union.
- fusion des queues storage.js / verlauf.js : x05 zwei-stille-verweigerungen, n461.
- inventaires d'écran : audit-schirm-rendu (2), design.klassen-existieren, audit-gesten-und-gardes.
- shard 4 : S38-prokura-des-tauschs (3, ordre verdict→porte→plan : même famille que S028-5/ancres-cassees), i2-kabel-in-app-jsx (LNView `nurLesen`), schirme-nach-abbildung (ancre d'écran).
- divers : x04 LNView, x04 Material, v10 semoirs-310, n140, konf2-s02, agenten-06-09, smart-s6.

Règle : réparer 1:1 ou par l'outil seulement, ne jamais masquer un rouge, ne jamais régénérer un
oracle dans un fix ; puis rejouer gate-sweep → kontrollen → chaîne → portes → banc → suite complète.

Les 50 tests, nommés (fichier > describe > test) :

- shard 1 · src/__tests__/audit-gesten-und-gardes.test.js > AUDIT · aucun garde-fou ne cache un manque > ③ tout champ replié sur {} ou [] est écrit quelque part
- shard 1 · src/__tests__/sim5-x04-ein-nachweis-eines-abgeschlossenen-monats-bleibt-stehen.test.js > SIM5 · X04/LNView — un Nachweis d'un mois clos ne bouge plus > ③ la garde est posée là où une HUITIÈME écriture l'héritera > aucune écriture du haken ne reste sans garde du mois
- shard 1 · src/__tests__/v10.be-semoirs-onglets-310.test.js > ② la suppression d une box attend la FIN de la cascade avant la pose suivante > l app ferme le detail APRES ses attentes : c est pour cela que la recette attend le toast de fin
- shard 1 · src/lib/__tests__/sim5-x05-zwei-stille-verweigerungen.test.js > ① un refus de la clef de paie ne se tait plus > la premisse etait bien fausse : spiegelSchreiben ne toaste QUE la collision
- shard 1 · src/data/repositories/__tests__/kw42-lecteur-de-fond-deplace-la-base.test.js > KW 42 · une lecture de fond ne déplace pas la base de la fusion > ① rouge avant : la lecture qui déplace la base fait réécrire l'ancienne semaine
- shard 1 · src/data/repositories/__tests__/kw42-lecteur-de-fond-deplace-la-base.test.js > KW 42 · une lecture de fond ne déplace pas la base de la fusion > ② la lecture de fond `{ basis: false }` : le classeur tient, la saisie aussi
- shard 1 · src/data/repositories/__tests__/kw42-lecteur-de-fond-deplace-la-base.test.js > KW 42 · une lecture de fond ne déplace pas la base de la fusion > ③ l'écran qui ADOPTE la semaine lue la retient comme base (planBasisUebernehmen)
- shard 1 · src/data/repositories/__tests__/wortlaut-410-der-plan-datiert-seine-schichten.test.js > 410 ① CHAÎNE — la date de la Schicht naît à la porte du plan > une heure changée : la Schicht porte l'heure de l'écriture et son auteur, dans le magasin ET à l'écran
- shard 1 · src/data/repositories/__tests__/wortlaut-410-der-plan-datiert-seine-schichten.test.js > 410 ① CHAÎNE — la date de la Schicht naît à la porte du plan > une seconde écriture sans changement de cette Schicht garde sa date
- shard 1 · src/data/repositories/__tests__/wortlaut-410-der-plan-datiert-seine-schichten.test.js > 410 ① CHAÎNE — la date de la Schicht naît à la porte du plan > deux planificateurs : les dates ne font jamais un conflit, chacun date SA Schicht
- shard 1 · src/data/repositories/__tests__/wortlaut-410-der-plan-datiert-seine-schichten.test.js > 410 ① CHAÎNE — la date de la Schicht naît à la porte du plan > le compare-and-swap du n°428 tient toujours : une page périmée ne réécrit pas la semaine
- shard 1 · src/modules/durchfuehrung/__tests__/agenten-06-09-praesenz-der-lohn-sieht-und-schreibt.test.jsx > ⑤ LE TROISIÈME ARGUMENT — le réglage de la Geschäftsführung est opposable > les trois écrans passent la surcharge à la porte
- shard 2 · src/__tests__/design.klassen-existieren.test.js > chaque classe écrite en clair existe dans la feuille de style > aucun écran n'utilise une classe qui n'a jamais été définie
- shard 2 · src/__tests__/sim5-plan-champs-perdus-die-sortie-die-nichts-schreibt.test.js > ABW-PLAN-CHAMPS-PERDUS-01 · la sortie qui n ecrit rien > ④ en backend non-« tables », la reconciliation des tables n est JAMAIS atteinte
- shard 2 · src/__tests__/sim5-plan-champs-perdus-die-sortie-die-nichts-schreibt.test.js > ABW-PLAN-CHAMPS-PERDUS-01 · la sortie qui n ecrit rien > ⑤ ET UNE CAUSE QUI EXPLIQUE MIEUX LA TRACE : le drapeau du backend arrive APRES
- shard 2 · src/lib/__tests__/n461-projektionen-schweigen-vestiges-schweigen.test.js > n°461 ÉCRAN — le câblage est dans App.jsx, pas dans ce banc > ⑩ le miroir passe par les deux modules purs, et la projection court-circuite le toast
- shard 2 · src/lib/__tests__/sim5-x05-refus-der-paie-fuenf-sprachen.test.js > ② les cinq langues disent la phrase, et la disent juste > tr : la phrase ne retombe pas en allemand
- shard 2 · src/lib/__tests__/sim5-x05-refus-der-paie-fuenf-sprachen.test.js > ② les cinq langues disent la phrase, et la disent juste > pl : la phrase ne retombe pas en allemand
- shard 2 · src/lib/__tests__/sim5-x05-refus-der-paie-fuenf-sprachen.test.js > ② les cinq langues disent la phrase, et la disent juste > ro : la phrase ne retombe pas en allemand
- shard 2 · src/modules/bestaetigung/__tests__/agenten-konf2-s02-zwei-tueren-ein-name.test.js > S02 ⑤ — LE PRÉALABLE : ce n'est pas la Funktion, c'est LA SEMAINE > l'écran ne montre qu'UNE semaine, et elle se CHOISIT : la sonde la lit et la repose
- shard 2 · src/__tests__/bugs947/l01/ancres-cassees-mesure-de-remplacement.test.js > ③ l'ordre du tausch — S028-5 inverse les DEUX DERNIERES etapes > les quatre reperes existent
- shard 2 · src/__tests__/bugs947/l01/ancres-cassees-mesure-de-remplacement.test.js > ③ l'ordre du tausch — S028-5 inverse les DEUX DERNIERES etapes > CE QUE LE BANC GARDAIT VRAIMENT TIENT : la porte juge AVANT le plan
- shard 2 · src/__tests__/bugs947/l01/ancres-cassees-mesure-de-remplacement.test.js > ③ l'ordre du tausch — S028-5 inverse les DEUX DERNIERES etapes > le plan ne s'ecrit qu'a UN endroit, donc l'ordre veut encore dire quelque chose
- shard 2 · src/__tests__/bugs947/l01/ancres-cassees-mesure-de-remplacement.test.js > ③ l'ordre du tausch — S028-5 inverse les DEUX DERNIERES etapes > CE QUI A CHANGE, ET POURQUOI : le plan attend que le magasin ait ecrit
- shard 2 · src/__tests__/bugs947/l01/ancres-cassees-mesure-de-remplacement.test.js > ③ l'ordre du tausch — S028-5 inverse les DEUX DERNIERES etapes > LA QUESTION POUR LA COORDINATION est nommee, pas enterree
- shard 2 · src/__tests__/bugs947/l01/lot8-index-et-fuites.test.js > S022-3 — l'ecriture se designe par le TAG, pas par un indice perime > updateWeek accepte un tag et resout l'indice DANS l'updateur
- shard 2 · src/__tests__/bugs947/l01/lot8-index-et-fuites.test.js > S022-3 — l'ecriture se designe par le TAG, pas par un indice perime > et une cible introuvable ne jette plus : elle ne change rien
- shard 3 · src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — bestaetigung > bestaetigung/BestaetigungsStand se peint sans poison
- shard 3 · src/__tests__/audit-schirm-rendu.test.js > AUDIT · le même monde, sans les droits > aucun écran ne montre de poison NI ne tombe quand le lecteur n'a pas le droit
- shard 3 · src/__tests__/sim5-x04-das-material-eines-abgeschlossenen-monats-zieht-nicht-um.test.js > SIM5 · X04/Material — le matériel d'un mois clos ne déménage pas > ③ le branchement : la porte basse de l'écran juge le mois > et il refuse AVANT d'écrire, en ERREUR, au MOT du Wochenplan
- shard 3 · src/lib/__tests__/n140-grenze-bleibt-zu.test.js > n°140 · le repli de geocode ne franchit plus la frontière > ③ la porte principale gardait déjà son filtre — on ne l'a pas touchée
- shard 3 · src/data/repositories/__tests__/w2-zwei-planer-eine-woche.test.js > W2 ① ROUGE-AVANT — le blob entier : l'un des deux planificateurs y passe > le second `writeWeek` est REFUSÉ — sans ce refus, il effacerait la saisie du premier
- shard 3 · src/data/repositories/__tests__/w2-zwei-planer-eine-woche.test.js > W2 ② KETTE — deux Kästen, deux planificateurs, aucune perte > ① les deux saisies tiennent, et personne n'est refusé
- shard 3 · src/data/repositories/__tests__/w2-zwei-planer-eine-woche.test.js > W2 ② KETTE — deux Kästen, deux planificateurs, aucune perte > ② un Kasten ajouté par chacun : les deux sont dans le magasin
- shard 3 · src/data/repositories/__tests__/w2-zwei-planer-eine-woche.test.js > W2 ② KETTE — deux Kästen, deux planificateurs, aucune perte > ③ le MÊME champ : le conflit est RENDU, la valeur enregistrée reste, rien n'est tranché
- shard 3 · src/data/repositories/__tests__/w2-zwei-planer-eine-woche.test.js > W2 ② KETTE — deux Kästen, deux planificateurs, aucune perte > ④ la réponse « meine behalten » s'exécute, et le Verlauf en porte la ligne
- shard 3 · src/data/repositories/__tests__/w2-zwei-planer-eine-woche.test.js > W2 ② KETTE — deux Kästen, deux planificateurs, aucune perte > ⑤ la réponse « die andere behalten » ne réécrit RIEN et se dit quand même
- shard 3 · src/data/repositories/__tests__/w2-zwei-planer-eine-woche.test.js > W2 ② KETTE — deux Kästen, deux planificateurs, aucune perte > ⑥ le refus du CAS est REJOUÉ sur l'état frais, et ce qu'un tiers a écrit survit
- shard 3 · src/data/repositories/__tests__/w2-zwei-planer-eine-woche.test.js > W2 ② KETTE — deux Kästen, deux planificateurs, aucune perte > ⑥ bis la semaine FUSIONNÉE est RENDUE, et la sauvegarde suivante ne défait pas le collègue
- shard 3 · src/data/repositories/__tests__/w2-zwei-planer-eine-woche.test.js > W2 ② KETTE — deux Kästen, deux planificateurs, aucune perte > ⑦ SANS BASE LUE, la porte retombe sur l'écriture d'avant — n°428 ne s'affaiblit pas
- shard 3 · src/data/repositories/__tests__/w2-zwei-planer-eine-woche.test.js > W2 ② KETTE — deux Kästen, deux planificateurs, aucune perte > ⑧ un enregistrement qui ne change rien ne consomme pas de version
- shard 3 · src/data/repositories/__tests__/w2-zwei-planer-eine-woche.test.js > W2 ② KETTE — deux Kästen, deux planificateurs, aucune perte > ⑨ un profil sans droit sur le plan est refusé À LA PORTE, avec son motif
- shard 3 · src/modules/ketten/__tests__/smart-s6-ersatz-kette-host.test.js > SMART §6 · l hôte de la chaîne de remplacement > l hôte reçoit les candidats et la porte du Kasten, il ne les recalcule pas
- shard 3 · src/__tests__/bugs947/l01/S028-5.test.js > S028-5 · le plan changeait de main avant que la confirmation soit ecrite > il change APRES l ecriture, sur la meme instruction qui l attend
- shard 3 · src/__tests__/bugs947/l01/S028-5.test.js > S028-5 · le plan changeait de main avant que la confirmation soit ecrite > l ordre reel dans le texte : antwort d abord, updateWeek ensuite
- shard 4 · src/__tests__/agenten-konf2-S38-die-prokura-des-tauschs.test.js > S38-KONF2 ⑤ `tauschAnwenden` juge avant d'écrire le plan > les quatre repères existent, une seule fois chacun
- shard 4 · src/__tests__/agenten-konf2-S38-die-prokura-des-tauschs.test.js > S38-KONF2 ⑤ `tauschAnwenden` juge avant d'écrire le plan > l'ordre est : verdict (pur) → porte → plan, et le plan attend le magasin
- shard 4 · src/__tests__/agenten-konf2-S38-die-prokura-des-tauschs.test.js > S38-KONF2 ⑤ `tauschAnwenden` juge avant d'écrire le plan > le `throw` du refus est bien AVANT le plan (juger ne suffit pas, il faut sortir)
- shard 4 · src/__tests__/i2-das-kabel-in-app-jsx-e3-f1-w7.test.js > I2 · E3 — le LN-Dossier est monté, et Klassisch est devenu une vue de lecture > LNView reçoit `nurLesen` : les SEPT écritures de Klassisch sont fermées
- shard 4 · src/__tests__/schirme-nach-abbildung.test.js > REGISTRE DES ÉCRANS NÉS APRÈS L'ABBILDUNG · les ancres EXISTENT > chaque ancre littérale est POSÉE dans le fichier de son écran

### 13.1 Résumé et prochaine étape (dernier mot du coordinateur avant la bascule de compte)

- **Train 4 N'EST PAS VERT : 50 tests rouges sur 03b2d725e. Ne pas déployer en l'état.**

  | shard | fichiers rouges | tests rouges |
  |---|---|---|
  | 1 | 7 | 12 |
  | 2 | 7 | 15 |
  | 3 | 6 | 18 |
  | 4 | 3 | 5 |

- Le relevé complet est dans `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/TRAIN-4/suite-complete.txt` (7de2753e4), poussé rouge avec chaque test nommé, comme la principale l'a demandé. Le §13 ci-dessus porte la liste et les pistes (4e2fb8808).
- **Pistes, non vérifiées.**
  - La moitié des rouges (29/50) tournent autour de `planung.js`, après la fusion du plan-magazin 9d0963d99. Les tests concernés sont w2, kw42, wortlaut-410, plan-champs-perdus, S028-5, lot8-index, ancres-cassees et S38-prokura.
  - 3 traductions tr/pl/ro (x05 paie) retombent en allemand après l'union i18n.
  - Le reste vient des fusions de queue `storage.js`/`verlauf.js` et des inventaires d'écrans (audit-schirm-rendu, design.klassen, schirme-nach-abbildung).
- **Prochaine étape (TON premier geste sur le train 4).** Elle se fait sur `sim5/train-4-compo` (tête 03b2d725e).
  1. Pour chaque fichier rouge, confronter à `BEFUNDE-M4*.jsonl`, puis à la base du train 3 46f89d200 : le fichier y était-il vert ?
  2. Réparer 1:1 ou par l'outil (`recale-un-passage.mjs` pour les lignes déplacées). Ne jamais masquer un rouge, ne jamais régénérer un oracle dans un fix.
  3. Rejouer la chaîne dans cet ordre :
     1. `npx vitest run src/__tests__/gate-sweep.test.js` en PREMIER ;
     2. `kontrollen.mjs` jusqu'au point fixe ;
     3. la chaîne ;
     4. les deux portes ;
     5. le banc (13 fichiers) ;
     6. netzsperre et build ;
     7. la suite complète sous la serrure c018d8e19, en 4 shards `--maxWorkers=1`.
  4. Au vert, pousser le nouveau `suite-complete.txt`. Donner la tête, le chemin de preuve, la relecture de `summe.rot` du Gate Sweep et le manifeste des migrations :
     - 002000 : présente sur deux branches, un seul fichier ;
     - 030000 : sans `concurrently` ;
     - 040000.
  5. Alors seulement, la coordination principale pose (staging, puis production). Le coordinateur ne pose jamais.
- Le coordinateur de l'ancien compte n'a PAS commencé ces réparations, pour économiser l'usage de le propriétaire. Tout part du §13 (l'état), du §14 (le triage et les décisions) et de ce paragraphe.

---

# 14. LE TRIAGE DES 50 ROUGES — qui corrige quoi (coordination principale)

**Fait, 23.10 à 10 h 33 Berlin** (preuve poussée :
`…/SIM5-2026-10-21/TRAIN-4/suite-complete.txt`, `sim5/kampagne` `7de2753e4`) :

```
tête 03b2d725e, serrure=1, 07:30:04 → 08:32:49 UTC
netzsperre rc=0 (5/5) · build rc=0 (index-CGHMHvAt.js)
shard 1/4 rc=1 : 12 rouges / 8 879 verts        shard 2/4 rc=1 : 15 rouges / 9 476 verts
shard 3/4 rc=1 : 18 rouges / 9 467 verts        shard 4/4 rc=1 :  5 rouges / 9 693 verts
TOTAL : 50 rouges, 37 515 verts
```

**DONC ON NE POSE PAS.** C'est la règle, et c'est elle qui a protégé la maison : chacune des neuf
branches était verte **seule**, et c'est leur **fusion** qui casse. Ne cherche pas à poser « la
partie saine » : un train se pose entier ou pas du tout.

## 14.1 Les 50 rouges, groupés (le gros du lot est UNE famille)

| rouges | fichier | lecture |
|---|---|---|
| 11 | `w2-zwei-planer-eine-woche.test.js` | la porte qui fusionne deux planificateurs |
| 5 | `bugs947/l01/ancres-cassees-mesure-de-remplacement.test.js` | l'ordre du Tausch, les repères du plan |
| 4 | `wortlaut-410-der-plan-datiert-seine-schichten.test.js` | la date de la Schicht naît à la porte |
| 3 | `kw42-lecteur-de-fond-deplace-la-base.test.js` | une lecture de fond ne déplace pas la base |
| 3 | `agenten-konf2-S38-die-prokura-des-tauschs.test.js` | juger avant d'écrire le plan |
| 2 | `sim5-plan-champs-perdus-die-sortie-die-nichts-schreibt.test.js` | ④⑤ le backend non-« tables » |
| 2 | `bugs947/l01/lot8-index-et-fuites.test.js` | S022-3, écrire par TAG et non par indice |
| 2 | `bugs947/l01/S028-5.test.js` | l'ordre : réponse d'abord, `updateWeek` ensuite |
| 3 | `sim5-x05-refus-der-paie-fuenf-sprachen.test.js` | **tr, pl, ro retombent en allemand** |
| 2 | `audit-schirm-rendu.test.js` | rendu des écrans |
| 1 chacun | `design.klassen-existieren`, `schirme-nach-abbildung`, `i2-das-kabel-…-w7`, `audit-gesten-und-gardes`, `n140-grenze-bleibt-zu`, `n461-projektionen-…`, `sim5-x04-…nachweis`, `sim5-x04-…material`, `v10.be-semoirs-onglets-310`, `smart-s6-ersatz-kette-host`, `agenten-konf2-s02-…`, `agenten-06-09-praesenz-…`, `sim5-x05-zwei-stille-verweigerungen` | divers |

## 14.2 Le triage, et qui corrige quoi

1. **LA FAMILLE DU PLAN (environ 32 rouges sur 50) — commence par là, et soupçonne-moi.**
   Deux changements du plan se rencontrent pour la première fois dans ce train : **mon
   `9d0963d99`** (`readWeek` et `wocheAblage.ablegen` attendent désormais `planungBackendBereit()`,
   et le défaut du mode équipe passe de « kv » à « tables ») et **celui d'O1** (`52df8f6bb`,
   l'écriture du plan visée par TAG et non par indice). Les deux sont justes séparément ; ensemble
   ils changent **l'ordre et le nombre d'appels** que ces bancs comptent, et le magasin par défaut
   que plusieurs d'entre eux supposaient « kv ».
   **Geste** : ouvrir `w2-zwei-planer-eine-woche.test.js` en premier (11 rouges, c'est le cœur),
   lire ce qu'il attend vraiment, puis décider **cas par cas** : soit la prémisse du banc est
   périmée (il suppose un magasin ou un ordre qui n'existent plus) et on la **réécrit avec sa
   source**, soit c'est le code qui a changé de comportement et c'est **le code** qui se corrige.
   **Ne JAMAIS** mettre un banc au vert en relâchant une garde.
   Preneur : toi (c'est `planung.js`, mon domaine) avec O1 pour `App.jsx`.
2. **LES CINQ LANGUES (3 rouges)** : `sim5-x05-refus-der-paie-fuenf-sprachen` — le turc, le
   polonais et le roumain **retombent en allemand** sur la phrase du refus de la clef de paie.
   C'est la règle « cinq langues le jour même » qui n'a pas été tenue : il manque trois entrées
   dans `src/i18n.auto.js`. Correction mécanique, un quart d'heure.
3. **LES ANCRES ET LES CLASSES (3 rouges)** : `design.klassen-existieren` (une classe écrite en
   clair n'existe pas dans la feuille de style), `schirme-nach-abbildung` (une ancre littérale
   n'est pas posée dans son écran), `i2-…-w7`. Ce sont des **registres régénérés par l'outil** ou
   des manques d'une pièce d'écran fondue : régénérer par l'outil, jamais à la main, et si une
   classe manque vraiment, la poser.
4. **LE RESTE (environ 12 rouges)** : un par fichier, à lire un par un. Pour chacun, la même
   discipline : **confronter à `BEFUNDE-M4.jsonl`** (un rouge peut être un constat tenu ouvert),
   puis corriger en 1:1.

## 14.3 Ensuite

- Rejouer la suite complète **entière** sur la nouvelle tête (pas seulement les fichiers
  corrigés : c'est la fusion qui casse, donc c'est l'ensemble qui doit redevenir vert).
- Dès qu'elle est verte : **poser immédiatement**, c'est l'ordre de le propriétaire (§12 cas 1).
- Si le train 4 résiste plus d'un ou deux tours, **sortir du train 4 ce qui n'est pas prêt**
  (c'est ce que le coordinateur a déjà fait une fois : ce qui sort va au train 5) plutôt que de
  retenir tout le reste : les trains 2 et 3 sont en production, rien n'oblige le train 4 à être
  gros.

## 14.4 Mesures du coordinateur sur le triage (03b2d725e, lecture des assertions — rien n'est encore corrigé)

**(2) CINQ LANGUES — ce n'est PAS « trois entrées manquent ».**
La clef « Lohnsätze nicht gespeichert — Stammdaten unverändert gelassen. » existe DEUX fois, avec des mots différents :
- `src/i18n.auto.js:41580/55453/69321` est posée par O1 (e0704a0b3, STAMM-REFUS-MUET). Elle donne :
  - tr « … ana veriler değiştirilmeden bırakıldı. »
  - pl « Nie zapisano stawek płac — dane podstawowe pozostawiono bez zmian. »
  - ro « … datele de bază au rămas neschimbate. »
- `src/i18n.js:3744` (`O4_STAMM_REFUS`) est posée par O4 (d3af3988a). Son banc `sim5-x05-refus-der-paie-fuenf-sprachen` (`ATTENDU`) attend :
  - tr « ana veriler değişmedi »
  - pl « Stawki płac nie zostały zapisane — dane podstawowe bez zmian »
  - ro « … datele de bază neschimbate »

C'est `i18n.auto.js` qui gagne au rendu ; fr et en coïncident. Aucune des deux versions n'a de locuteur : les deux sont DOUTEUSES.

Vorschlag du coordinateur :
- garder la clef dans `i18n.auto.js`, son foyer d'après le commentaire d'O4 lui-même (« à la fusion, la clef rejoint i18n.auto.js et le bloc se retire ») ;
- retirer le bloc `O4_STAMM_REFUS` d'`i18n.js` ;
- réécrire `ATTENDU` tr/pl/ro du banc avec sa source (e0704a0b3).

C'est un choix de mots, pas une garde. À trancher par la principale.

**(3) ANCRES ET CLASSES — le défaut vient du lot Kraftstoff lui-même, pas de la fusion.**
- `.kf-einst` est utilisée dans `src/modules/kraftstoff/components/KraftstoffEinstellungen.jsx`, mais AUCUNE feuille ne la définit (design.klassen-existieren).
- L'ancre `kraftstoff.verbrauch-schwelle-speichern` est citée dans `src/diagnose/schirme-nach-abbildung.json:2081`, mais elle n'est POSÉE dans aucun écran (schirme-nach-abbildung).
- Les deux sont déjà ainsi sur la branche source eefdb78e9 : la branche Kraftstoff n'était donc pas verte seule.
- Correction : poser la classe dans la feuille, et l'ancre (`data-testid`) sur le bouton d'enregistrement du seuil. On ne touche pas au JSON : il est écrit par l'outil seul.

**i2-das-kabel-in-app-jsx (w7)** : la regex `const nurLesenStop=(r)=>{if(!nurLesen)return false;toast(tt(lesegrund(r))` ne trouve plus sa ligne. La forme de `nurLesenStop` a changé à la fusion ; le suspect est la garde X04/LNView, à confronter. App.jsx appartient à O1 : on remplace, on n'insère jamais.

## 14.5 Décisions de la coordination principale sur ces mesures (23.10, 10 h 55)

**(2) Cinq langues — la question du coordinateur est tranchée : son Vorschlag est retenu.**
Il n'y avait pas « trois entrées manquantes » mais **deux traductions concurrentes** de la même
phrase, posées par deux lignes différentes (O1 dans `i18n.auto.js`, O4 dans `i18n.js` sous
`O4_STAMM_REFUS`), et c'est `i18n.auto.js` qui gagne au rendu. Donc :
1. la clef **reste dans `i18n.auto.js`** — c'est son foyer, O4 l'avait écrit lui-même
   (« à la fusion, la clef rejoint `i18n.auto.js` et le bloc se retire ») ;
2. le bloc `O4_STAMM_REFUS` **sort de `i18n.js`** (remplacement 1:1, pas une insertion) ;
3. l'`ATTENDU` tr/pl/ro du banc `sim5-x05-refus-der-paie-fuenf-sprachen` **se réécrit avec sa
   source** (`e0704a0b3`), exactement comme la règle le demande pour une prémisse périmée.
**Deux choses à ne pas perdre** : ce n'est **pas** une garde qu'on relâche, c'est un **choix de
mots** entre deux formulations ; et **aucune des deux n'a été relue par un locuteur** — à faire
relire en turc, polonais et roumain dès que possible, et à redire à le propriétaire. Tant que ce n'est
pas relu, la phrase est *correcte mais non attestée* : elle ne doit pas servir de modèle à
d'autres traductions.

**(3) Ancres et classes — ce n'est pas la fusion, c'est le lot Kraftstoff.** La classe
`.kf-einst` est écrite dans `KraftstoffEinstellungen.jsx` sans exister dans aucune feuille, et
l'ancre `kraftstoff.verbrauch-schwelle-speichern` est citée par le registre sans être posée dans
l'écran ; les deux étaient **déjà ainsi sur la branche source `eefdb78e9`**, qui n'était donc pas
verte seule. Correction : **poser la classe** dans la feuille et **poser l'ancre**
(`data-testid`) sur le bouton d'enregistrement du seuil ; **on ne touche pas au JSON**, il est
écrit par l'outil. Leçon à retenir pour le train 5 : une branche n'entre dans un train que si
elle est verte **seule**, registres compris.

**(4) `i2-das-kabel-in-app-jsx` (w7)** : une regex du banc ne retrouve plus sa ligne parce que la
forme de `nurLesenStop` a changé. Même discipline : si le comportement est le même, **la regex se
réécrit avec sa source** ; si le comportement a changé, c'est le code qui se corrige. Ne jamais
élargir la regex « pour qu'elle passe » : une garde qui ne reconnaît plus rien est une garde
morte.

**(1) La famille du plan reste la grosse part et le premier travail** : voir §14.2, point 1.
Commencer par `w2-zwei-planer-eine-woche.test.js`.

## 14.6 Fait par le coordinateur après ton arbitrage (tête `sim5/train-4-compo` = 7334b6b6e, poussée)

Bancs ciblés verts. La suite ENTIÈRE n'est PAS rejouée sur 7334b6b6e.

| commit | quoi | rouges levés |
|---|---|---|
| deece9f7a | §14.4 appliqué : bloc `O4_STAMM_REFUS` retiré d'i18n.js ; ATTENDU tr/pl/ro réécrit avec sa source e0704a0b3 (réserves du §14.5 citées dans le banc) | 3 (x05 cinq langues) |
| f4b27e890 | `.kf-einst`, `.kf-einst-zeile` et `.kf-einst-toleranz-feld` posées en fin de la ligne `.kfv-schwelle-feld` de `src/styles.js` (remplacement 1:1, aucune ligne citée ne bouge) | 1 (design.klassen-existieren) |
| 7334b6b6e | regex réécrites avec leur source, sans s'élargir | 2 |

Détail de 7334b6b6e :
- **i2-w7** : `nurLesenStop` délègue désormais au mois (O1 940dfed1a) ; en lecture seule, rien ne change.
- **x04/LNView ③** : les écritures du haken visent la semaine par TAG, `updateWeek(weekTag,…)` (O1 52df8f6bb). La garde reste exigée sur chaque geste.

**Leçon utile pour la FAMILLE DU PLAN.** Le passage `updateWeek(wi,…)` → `updateWeek(weekTag,…)` d'O1 52df8f6bb a fait tomber à 0 les filtres de x04. Il est probable que plusieurs bancs du plan (lot8-index S022-3, S028-5, ancres-cassees, S38) comptent encore l'ancienne forme. Vérifier ce point en premier, avant de soupçonner le code.

**L'ancre Kraftstoff RESTE ROUGE, et ce n'est pas une ancre à poser.**

Ce qui s'est passé :
- `kraftstoff.verbrauch-schwelle-speichern` était le bouton de seuil de VerbrauchWoche.
- Sur l'ordre de le propriétaire (bcdf94f76, « un endroit où on met einstellen la tolérance »), ce contrôle a DÉMÉNAGÉ dans KraftstoffEinstellungen, sous l'ancre `kraftstoff.einstellungen-toleranz-speichern`.
- VerbrauchWoche n'affiche plus qu'une lecture.
- Reposer l'ancre là-bas recréerait deux endroits qui éditent la même valeur, ce qui est interdit par ce même commit.

Ce qui est périmé, c'est la SOURCE du registre :
- `scripts/v10/register-schirme-p5.mjs:656` et `:673` ;
- la recette `scripts/v10/abdeckung-455/lot-h2-kraftstoff.mjs:81`.

Il faut les réécrire vers l'écran Einstellungen et sa nouvelle ancre, puis régénérer `src/diagnose/schirme-nach-abbildung.json` PAR L'OUTIL. À trancher : c'est le train 4 si c'est fait vite, sinon le train 5 (c'est une recette, pas l'app).

**Reste à faire sur le train 4** : la famille du plan (ta fenêtre), puis les divers un par un face à `BEFUNDE-M4.jsonl`, puis la suite entière sous la serrure.
