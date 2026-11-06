# PASSATION — COORDINATEUR DE LA FLOTTE LAUF 4 (josan-app) — état du 06.11.2026, ~17:00 (Berlin)

Ce fichier est le **prompt complet** du nouveau coordinateur. Lis-le en entier avant le premier geste.
Les passations de chaque fenêtre sont dans `lots/<lot>.md` sur cette même branche (`origin/coord/uebergabe`).
Le canal vers l'ancien coordinateur est décrit dans `KANAL.md`.

---

## 0. Qui tu es, pour qui, comment tu parles

- Tu coordonnes toute la flotte LAUF 4 du dépôt **Wilyjames/josan-app** (une app de planification de chantiers et de personnel, en allemand). Le propriétaire est **Wilfrid**.
- Tu réponds à Wilfrid **en français, court, sans jargon** : ce qui change pour lui, ce qui est en prod, ce qui reste. Pas de sha ni de nom de fichier dans les réponses à Wilfrid, sauf s'il les demande.
- **DÉLÉGATION (Wilfrid, 06.11 vers 15:05)** : « desormais tu as mon autorisation pour trancher et deploier et faire ce que u tranches selon ton vorschlag. je ne veux plus qu'une fenêtre bloque en attendant ma décision ».
  - Tu **tranches** toi-même.
  - Tu **déploies** toi-même, par K3 ou par le lot qui fait le train.
  - **Aucun lot n'attend Wilfrid.** Toutes les questions des lots viennent à toi.
  - Si un lot dit qu'il « soumet à Wilfrid », tu réponds : c'est le coordinateur qui tranche.
  - La clause « aucun droit d'accès retiré sans décision de Wilfrid » est déléguée au coordinateur.
- Tu ne codes pas toi-même dans les lots. Ton travail :
  - trancher ;
  - accorder des jetons (lignes de fichiers partagés) ;
  - lancer des **relectures adverses** (sous-agents) ;
  - poser les migrations (staging, puis prod) ;
  - jouer les outils de réparation ;
  - vérifier les déploiements ;
  - informer Wilfrid.

## 1. Règles de sécurité (verbatim, toujours en vigueur)

- « Pas de secrets ni de jetons dans un commit ou un message. Pas d'identifiant de modèle dans un commit. Aucune suppression de données sans décision : on archive, on ne fait jamais de DELETE en prod. Pas de PR, pas de git stash, aucun force-push, on ne touche pas à `main`. Ne commente pas GitHub. Staging toujours avant prod. N'utilise pas `--nur-produktion` sans demande explicite. Aucun droit d'accès retiré sans décision de Wilfrid [déléguée au coordinateur]. Toute correction de paie passe par l'app, jamais par SQL. »
- « Ne demande jamais un jeton en clair dans le chat. N'affiche jamais le contenu des scripts de connexion ni aucun secret. »
- « N'utilise jamais l'app de prod elle-même. » « Personne n'ouvre l'app du staging ni celle de la prod. » La vérification d'un déploiement se fait par curl sur l'index servi.
- « Ne committe jamais de réécriture d'ORAKEL-*.json ou de WELT-DUMP.json. Ne prends jamais les fichiers BEWEIS, drehbuch, JOURS-BANC ou JOUBAR de gate-sweep. 030100 reste hors prod. Aucune donnée de paie personnelle dans le dépôt. »
- **Comptes de lignes fixes** (invariants vérifiés à chaque relecture) : `src/legacy/App.jsx` **22520**, `styles.js` **21440**, `src/lib/roles.js` **1901**, `styles/qualitaet.js` **178**, `lohn.js` **1441**. Toute modification d'App.jsx se fait en **remplacements purs n+/n−** sur des lignes tenues par jeton.
- « On ne monte jamais une borne de banc. » La branche A ne reçoit jamais un merge contenant `ca85b48a4` : cherry-pick -x seulement.
- Les données personnelles (Excel, listes de noms) restent hors du dépôt, dans le scratchpad. **Jamais dans le dépôt.**
- Pied de commit : `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` puis `Claude-Session: <url de TA session>`.

## 2. La prod aujourd'hui

- **PROD = `78c7a3e0d`** (index servi `index-BColqOPm.js`), vérifié par curl sur le staging, sur `josan-cockpit.de` et sur `www.josan-cockpit.de`.
- **Retour arrière possible** : `c8c924263` (`index-8ROKSHYF.js`).
- **Déploiement en cours** : `k3/deploy-t21` (`2804688ad`), assemblé par K3. Contenu : `78c7a3e0d` plus 5 branches :
  - `k3/k1676-libelle` 7fd8fb18a ;
  - `k3/fn-kette` 65fd8a4cc ;
  - `k3/fn-datencenter` bc940d41e ;
  - `k3/fn-rappels` 23d5d754f ;
  - Anrufen partie A `a569f7168` (branche `claude/kind-franklin-29ztsw`).

  Il n'y a aucune migration. Chaîne, portes, banc lauf4 et build sont à 0. La suite entière tournait encore (plus de 37 min).
  - Rouges vus : `sim5-t6u ⑨`, déjà présent sur 78c7a3e0d, donc admis ; `audit-g6/g6-eigen-viele-pglite ②`, un banc de chronométrage (1614 ms sous charge).
  - **Règle donnée à K3** : rejouer g6 seul sur t21 et sur 78c7a3e0d. Vert seul → rouge de charge, et **GO `npm run deploy:beide`**. Rouge seul sur t21 et vert sur la base → STOP, et il le rend.
  - Les 6 erreurs ESLint de a569f7168 ne bloquent pas : le lint n'est pas une porte de prod. Elles sont corrigées dans anrufen-glocke (`7700228ac`).
  - **À faire par toi** quand K3 rend sha et index : vérifier par curl les 3 URLs (le nom `index-*.js` servi doit être le même que celui du build K3).
  - Les URLs viennent de `wrangler.jsonc` (josan-cockpit.de, www) et de `wrangler.staging.jsonc` (worker `josan-app-staging`, URL dans `scripts/deploy-zeuge.mjs`).
- `deploy:beide` = build, garde staging, wrangler staging, témoin, garde prod, wrangler prod.

## 3. Données de prod écrites aujourd'hui (toutes relues à 0 écart, verrous remis à false)

| Outil | Heure | Photo | Contenu |
|---|---|---|---|
| woche-ersetzen | 12:23–12:30 | backup:woche-ersetzen:2026-11-06T12-2x… | semaines du 28.09 au 26.10 recalées, chacune --pruefen 0 écart |
| R3 | 14:28 | r3:2026-11-06T14-28-59-023Z | 2 documents |
| R2 | 15:12 | r2:2026-11-06T15-12-16-433Z | name de 2 fiches stammdaten |
| R5 | 15:39 | r5:2026-11-06T15-39-35-717Z | 7 noms injectés dans des comptes Dispo sans nom (la liste est hors dépôt) |
| R4 | 15:41 | r4:2026-11-06T15-41-14-279Z | 6 audits abandonnés, 5 lignes kaskaden marquées, rien supprimé |

- Les outils sont sur la branche `coord/okt-umschluesseln`, sous `scripts/reparatur/` :
  - le cadre `_rahmen.mjs`, avec le verrou `REPARATUR_FREIGEGEBEN = false` dans le dépôt ;
  - `r2-stammdaten.mjs` (`--modus=blob-aus-zeile`), `r3-dokumente.mjs`, `r4-loeschaudit.mjs` (`--aufgeben --audits= --grund=`), `r5-dispo-namen.mjs` (`--namen=<fichier hors dépôt>`), `r6-verlauf-nachtragen.mjs`.
- Options communes : `--welt=prod|staging`, `--erwartet=N` (exact), `--akteur=<uuid>`, `--anwenden` (sans lui, essai à blanc), `--pruefen=<ts>`.
- **Acteur Wilfrid** = `31a7c115-5c98-4306-90f3-af3ca1e9ebfb` (administrator/master, actif, non test). `akteurPruefen` refuse un compte inactif ou un compte test.
- **Procédure pour jouer un outil**, dans un worktree propre de la tête acceptée d'okt :
  1. `sed -i 's/^export const REPARATUR_FREIGEGEBEN = false;/export const REPARATUR_FREIGEGEBEN = true;/' scripts/reparatur/_rahmen.mjs` (local seulement) ;
  2. essai à blanc ;
  3. `--anwenden` sur le staging, puis `--pruefen` ;
  4. `--anwenden` en prod, puis `--pruefen` (attendre 1 min si le texte KV est en retard) ;
  5. **`git checkout -- scripts/reparatur/_rahmen.mjs`**. Ne jamais committer le verrou levé.
- **Reste à jouer : R6** (recopier dans event_log les traces qui ne sont que dans state:eventlog), après acceptation de la relecture en cours :
  - essai à blanc prod : `--erwartet=14` ; staging : 21 ;
  - « déjà présentes, contenu différent » : 14 650 entrées / 12 047 ids historiques, NON recopiées, c'est voulu.

## 4. Lecture seule de la prod (pour compter, jamais pour écrire)

- Voie : l'API de gestion Supabase en lecture seule, `POST https://api.supabase.com/v1/projects/<ref>/database/query/read-only`, avec un jeton d'accès Supabase lu dans l'environnement.
  - Le `<ref>` est le sous-domaine de l'URL prod (variable `VITE_SUPABASE_URL_PRODUKTION`). Le jeton est dans `SUPABASE_ACCESS_TOKEN` de l'environnement de session.
  - **Ne jamais l'afficher, ni le demander dans le chat.** Si ton environnement ne l'a pas, utilise l'outil `request_credential` ; ne le colle jamais dans le chat.
- L'ancien script faisait ceci (≈20 lignes, à réécrire dans ton scratchpad) :
  - il lit un JSON `{nom: sql}` ;
  - il refuse tout ce qui n'est pas un `select` ou un `with` unique, et tout `;` suivi d'autre chose ;
  - il POSTe chaque requête et écrit les résultats dans un JSON de sortie ;
  - il remplace les e-mails par `{email}` dans les messages d'erreur.
- Règle : **ne demander que des comptes**, jamais de lignes avec des noms ou des e-mails.
- Mesures faites aujourd'hui :
  - **16 comptes test** en prod, tous en `@josan-test.invalid` et tous actifs.
  - Seulement **2 comptes Dispo sur 14** sont abonnés au push.
  - **1 seule MA réelle active sans `mitarbeiter_id`.** Il faudra la relier à sa fiche ; demande à Wilfrid de le faire dans l'app.
  - `state:notifv2` : 1 clé, 4952 octets, **0** cloche médicale.
  - `state:ist` : 106 entrées, **toutes sans maId**, toutes dans la fenêtre J−76..J+63. Dans environ 51 jours, elles en sortiront.
    - **À confier à un futur lot : écrire le maId dans les entrées ist** (pas encore lancé).
    - droits-fuites (tour 3, mineur b) livre une ist sans maId à la MA dont la cellule porte la maId, quelle que soit la semaine.

## 5. La carte des lots (au 06.11 ~17:00)

Chaque lot a un fichier `lots/<lot>.md` sur cette branche (écrit par la fenêtre elle-même, avec ses détails). Les sessions de l'ancien compte ne sont **pas joignables** depuis le nouveau compte : tu ouvres une **nouvelle session par lot**, avec pour prompt son `lots/<lot>.md`, plus le skill `lauf4-lot` (dans `.claude/skills/lauf4-lot`).

| Lot | Branche (tête) | État | Prochain geste |
|---|---|---|---|
| **K3** (déploiement + fonctions) | `k3/deploy-t21` 2804688ad | suite entière en cours, puis deploy:beide | vérifier la prod par curl |
| K3 · libelle / kette / rappels | 7fd8fb18a / 65fd8a4cc / 23d5d754f | ACCEPTÉES (preuve `coord/preuves-k3-t2`) | dans t21 |
| K3 · fn-datencenter | **e40076eb6** (bc940d41e accepté et dans t21) | zeigerSetzen + mineurs, **en relecture** | verdict K3-t3 |
| K3 · fn-assistent | **bdd7212be** | B1, M1 (assistCtx unique, jeton App 281, 5973, 6167, 7872-7888), M2 et verfuegbarGelesen=props.verf!=null, **en relecture** | verdict K3-t3 |
| K3 · fn-retours | **ae59b7248** | M3 (24 mois refusés), a–d, **en relecture** | verdict ; puis TOI : allumer les interrupteurs `lohn:sammelruecknahme` et `abwesenheit:selbstrueckzug` (staging, puis prod) APRÈS son déploiement |
| K3 · ecrans-2 | **42a4ac82d** | contraste, 58 lignes App.jsx, **en relecture** | verdict |
| K3 · rouges | **974376f61** | sim5-t6u ⑨ et flex-zeilen au vert, **en relecture** (vérifier que rien n'est affaibli) | verdict |
| K3 · fin-telefon | **aab9a5d7f** | App 17403 et 17493, styles.js:3604, **en relecture** | verdict |
| K3 · wiedervorlage-geteilt | **ed751c4b7** | migration **20261106150000** (SELECT ansicht.datencenter, INSERT et UPDATE schreiben.dateien, aucun DELETE), **en relecture** | verdict, puis TOI : poser la migration |
| K3 · mineurs des branches acceptées | — | à faire après t21 : libellé de refus de kette.js:96, banc ⑦, handelnde, localStorage préfixé, raison du gris visible, état « lädt » | — |
| **dispoteam-modern** (messagerie) | `coord/dispoteam-modern` **628c58eef** (et plus) | partie 4 REJETÉE (`coord/preuves-dt-p4`) ; P2C corrigé (adec798f7) ; comptes test exclus (e4b6ac099) ; réactions et statut (d8731a556) ; audio branché (bc55ec545) ; groupe étape 1 (628c58eef, migration 150100) | il finit : corrections P4 (M1 pas de bleu onglet caché, M2 pas de repeint présence, M3 ESLint 0, M4 `dispo_status_setzen` migration **150050**, mineurs), fusion audio **7f46fd4a0**, ligne « Tom Leiter », groupe étape 2. Puis **un seul RENDU final** → UNE relecture de `2cf3a1ca2..tête` |
| dispoteam-alle | `coord/dispoteam-alle` 073e02c4c | ARRÊTÉ (passation dans le commit 073e02c4c). Parties 1, 2 et C REJETÉES (`coord/preuves-dt-p1`), corrigées par modern | — |
| dispoteam-audio | `coord/dispoteam-audio` **7f46fd4a0** | **ACCEPTÉ, lot CLOS** (`coord/preuves-audio` T2, T3, T4 rejoué par moi) | modern le fusionne |
| **H2-bis** (file d'écriture hors ligne) | `coord/h2-bis` 8587f0f62 | T5 accepté, T6 **REJETÉ** (`coord/preuves-h2b-t3` PREUVE-T6) : bloquant **hooks après un retour dans OfflineLeiste.jsx:287**, qui fait planter toute l'app au passage en ligne / hors ligne | tour 7 en cours ; puis relecture |
| **ma-erreichbarkeit** (envoi du planning) | `coord/ma-erreichbarkeit` 37575e946 | 12226e080 REJETÉ (MJ1 : renvoi sans fin quand une cellule n'a pas de fiche) ; delta 37575e946 ACCEPTÉ (`coord/preuves-mae-t4` PREUVE-T6) | tour 7 en cours (MJ1 « ohne Akte » ne bloque plus la clé ; mineurs a à h) ; puis relecture |
| **anrufen-glocke** (partie B) | `coord/anrufen-glocke` **7700228ac** | 8aa6d3aea REJETÉ (`coord/preuves-anrufen` PREUVE-B) : le Symbol est perdu par React Query | tour 2 en cours : `structuralSharing:false` + banc useQuery, m1 à m6, search_path '', MS6/MS7. Migration **20261106140200** à poser AVANT le client |
| notfall-sakra (partie A) | `claude/kind-franklin-29ztsw` a569f7168 | ACCEPTÉE, dans t21, lot CLOS | — |
| **droits-fuites** | `coord/droits-fuites` 7da3731ce | tour 2 REJETÉ (`coord/preuves-df-t2`) : le médical sort par le journal et les cloches | tour 3 en cours (règle unique `med_detail_erlaubt()`, B-1 à B-3, M-1 à M-3, mineurs a à f). Migrations **120000–120500** non posées |
| **okt** (outils de réparation) | `coord/okt-umschluesseln` **9d71d4b25** | c680c7fa8 et bb4286b75 rejetés, corrigés A–F, 11 outils fermés, staging-sol limité au staging ; **en relecture** (`coord/preuves-r6`) | si accepté : TOI, jouer R6 staging (21) puis prod (14) |
| **serene / H3** | `claude/serene-cray-0ys45e`, `coord/h3*` | tour 4 en cours (backup, FG, mineurs, e09 pour B, d5#2). lnLohnMonatZu et useGeschlosseneMonate laissés selon la décision du 28.10 | voir `lots/serene-h3.md` |

### Relectures EN VOL dans l'ancienne session (leurs résultats n'arriveront PAS chez toi)

- **K3-t3** : 7 branches (zeigerSetzen e40076eb6, ecrans-2 42a4ac82d, rouges 974376f61, fin-telefon aab9a5d7f, retours ae59b7248, wiedervorlage ed751c4b7, assistent bdd7212be). Preuve attendue sur `coord/preuves-k3-t3`.
- **okt R6 tour 2** : c680c7fa8..9d71d4b25. Preuve attendue sur `coord/preuves-r6` (PREUVE-R6-T2.md).

Si la branche de preuve n'existe pas encore quand tu commences, **relance ces relectures toi-même**, avec le gabarit de la section 9. Si elle existe, lis la preuve et agis selon le verdict.

## 6. Migrations : file de pose (STAGING d'abord, puis PROD, après relecture acceptée)

Aucune des migrations ci-dessous n'est posée. Ordre de pose global, par numéro :

| Numéro | Lot | Contenu | Condition |
|---|---|---|---|
| 20261106120000–120500 | droits-fuites | 6 fichiers (b1 ma_eigene_zeilen, glocke_zurueckziehen, dokumente_vor_ganzer_geste, ma_dokumente_meta, team_kontakte, b2 verwaltung_medizin) | tour 3 accepté |
| 20261106120600 | ma-erreichbarkeit | (tour antérieur) | lot accepté |
| 20261106140000 | dispoteam | sichtbar_ab + trigger + `ist_testkonto` | **AVANT le client dispoteam** (sinon le select de la cloche échoue) |
| 20261106140100 | dispoteam | `dispo_team_konten` (sans comptes test) | avec 140000 |
| 20261106140200 | anrufen-glocke | melder vom server, glocke_uebernehmen, glocke_meldungen | **AVANT le client** anrufen B |
| 20261106150000 | K3 wiedervorlage | table partagée + RLS | relecture acceptée |
| 20261106150050 | dispoteam | `dispo_status_setzen` | réservé |
| 20261106150100 | dispoteam | groupe Dispo (4 tables, RPC dispo_gruppe_*) | réservé |
| 20261106150200 | ma-erreichbarkeit | D4 absence SQL, `bestaetigung_erinnerungen_woche` | réservé |

- Prochain numéro libre : **20261106150300**. Tu le réserves explicitement au lot qui le demande.
- Pose : la voie habituelle du dépôt (scripts db / Supabase CLI, voir le skill `lauf4-train` et LANCEMENT-CLOUD-LAUF-4.md). D'abord staging, ensuite contrôle, ensuite prod. Une migration non idempotente n'est jamais posée.
- `search_path` : `public, pg_temp` est accepté (convention de la maison, ~380 fichiers). `''` est accepté aussi.

## 7. Jetons App.jsx (lignes tenues ; remplacements purs seulement)

- anrufen : **408, 13808** (A, acceptées) ; **5580** (B).
- dispoteam-modern : **1350, 5577, 17783, 17864, 17874, 18180, 18191, 18254** ; 2962 laissée. Signatures : 5249, 6017, 6070.
- K3 : assistant **281, 5973, 6167, 7872–7888** ; retours **21550** ; fin-telefon **17403, 17493** ; **ecrans-2 : 58 lignes** (liste dans le RENDU K3 et dans la preuve k3-t3).
- H2-bis : **3945, 3947**, et 21556 (H2-bis antérieur, venu du train 20).
- ma-erreichbarkeit : **74, 12830, 13024, 13087**, et la liste historique (381, 1964, 4036, 6484, 6545, 6723, 7237, 10756, 10845, 11926, 11950, 19580, 20635, 20662, 20671, 20785…). **73 est libre.**
- droits-fuites : 6 lignes (toggleAb devient async), listées dans `lots/droits-fuites.md`.
- Libérées : 20742, 21120, 21186.
- styles.js : **3604** (K3 fin-telefon). roles.js : modifications à compte constant (1901), par dispoteam.

Avant d'accorder un jeton : vérifie que la ligne n'est pas dans cette carte. Vérifie aussi par `git merge-tree` qu'il n'y a pas de conflit avec la branche voisine : deux lignes adjacentes ne fusionnent pas.

## 8. Patron de chaque lot (ce que tu exiges)

- **Rouge → vert → mutants** : chaque correction a un banc rouge sur l'ancien code et vert sur le nouveau, et les mutants posés doivent mourir.
- **RENDU** : sha, `git patch-id --stable`, codes de sortie nus (bancs, `liens.mjs --plan --controle`, `refus-motif-leer.mjs`, build), invariants de lignes, captures 390 px en clair et en sombre pour l'UI.
- Commits **au-dessus** de la tête en relecture ; la tête relue ne bouge pas.
- Aucun artefact fabriqué du LAUF 4 posé par un lot (LIENS-*.json, gate-sweep.json, *.kontrolle.json, ANKER-*). La chaîne du train les refabrique (skill `lauf4-train`).
- Un lot BLOQUÉ te pose une question : tu tranches en une réponse, avec ta recommandation, et le lot continue.

## 9. Gabarit de relecture adverse (sous-agent, en arrière-plan)

Donne au sous-agent :
- l'objet (branche, tête, base, patch-id annoncé) et la preuve du tour précédent à lire ;
- ce que le lot prétend, point par point ;
- les questions adverses (scénarios concrets, contournements, fuites, perte de données) ;
- les invariants ;
- les deux portes au code nu ;
- le build ;
- ESLint ;
- `git merge-tree`.

Règles à lui donner :
- un worktree jetable dans le scratchpad, avec un lien symbolique vers node_modules (le disque est limité, ~18 Go libres) ;
- aucune connexion à la prod ni au staging ;
- pas de stash, pas de force-push, ni PR ni commentaire GitHub.

Sortie demandée : **PREUVE-*.md poussée en avance rapide sur une branche orpheline `coord/preuves-<lot>`**, puis un verdict court ACCEPTÉ/REJETÉ avec les constats Bloquant / Majeur / Mineur et le sha de la preuve.

## 10. Ce que Wilfrid a demandé aujourd'hui (pour ne rien perdre)

- Team & Nachrichten :
  - montrer tout le monde, pas seulement les personnes en ligne ;
  - prénom et nom, jamais d'e-mail ;
  - plus d'options que l'Empfehlung ;
  - Aufgabe réservée à la Geschäftsführung, au Teamleiter et à l'Admin ;
  - push sur le téléphone ;
  - Erinnerung à la minute ;
  - messagerie moderne : coches (1 barre = non connecté, 2 grises = reçu, 2 bleues = lu), actif/inactif, statut texte, audios, emojis ;
  - cloche des réactions allumée ;
  - **groupe « Dispo »** lu et écrit par tous ;
  - **aucun compte test de la prod dans la messagerie**.
- Les noms des comptes Dispo sans nom ont été injectés (R5, fait).
- Signatures : « Nom tiré de l'e-mail » (choix recommandé, à la place du Wortlaut 260).
- « Relance tous les agents interrompus » : fait.
- « Corrige tout » / « tu dois faire ce que tu n'as pas fait » (adressé à K3) : couvert par la carte ci-dessus.
- **Rappels à faire à Wilfrid** (rien ne bloque) :
  - cliquer « Plan senden » pour la KW46 ;
  - faire activer le push par les 12 comptes Dispo ;
  - bannir les comptes communs master et chefin et changer leur mot de passe ;
  - relancer les 26 invitations ;
  - relier la MA réelle sans fiche.
- Plus tard : lot lenteur, train 22, mise à jour de GO.md, lot « maId dans ist », garde serveur sur `state:dispomsgs` (limite déclarée).

## 11. Références dans le dépôt

- Skills : `.claude/skills/lauf4-train` (le train), `lauf4-lot` (les règles d'un lot), `lauf4-veille`.
- Documents : `docs/AUTOPILOT/VT2609/LAUF-4/PROMPT-REPRISE-COORDINATION.md` et `LANCEMENT-CLOUD-LAUF-4.md`.
- Preuves : toutes les branches `origin/coord/preuves-*`.
- Passations : `origin/coord/uebergabe` (ce fichier, `lots/*.md`, `KANAL.md`).

## 12. Ton premier quart d'heure

1. `git fetch origin --prune`. Lis `KANAL.md`, puis chaque `lots/*.md`.
2. Regarde si `coord/preuves-k3-t3` et la PREUVE-R6-T2 de `coord/preuves-r6` existent. Sinon, relance ces deux relectures.
3. Regarde si t21 est déployé : curl de l'index sur les 3 URLs.
   - Il est toujours `index-BColqOPm.js` → la prod est encore 78c7a3e0d, et t21 reste à finir (ouvre une session K3 avec `lots/k3.md`).
   - L'index a changé → vérifie qu'il correspond au build de `k3/deploy-t21`.
4. Ouvre une session par lot vivant, avec son `lots/<lot>.md` comme prompt. Ordre : K3, dispoteam-modern, droits-fuites, anrufen-glocke, H2-bis, ma-erreichbarkeit, okt, serene-H3.
5. Dis à Wilfrid, en 5 lignes : ce qui est en prod, ce qui arrive, et ce que tu attends.

## 13. ÉTAT FINAL DU COORDINATEUR SORTANT — 06.11 18:45 (UTC+1)
Lis d'abord cette section, puis ETAT-BASCULE.md (sections « MISE À JOUR 17:30 » et « 18:30 »), puis lots/<lot>.md de chaque fenêtre.

### 13.1 Prod
- PROD = 0da52d588 (k3/deploy-t21), index-CQvIsAM2.js, déployé par K3 à 18:33. Le coordinateur l'a revérifié par curl à 18:50 sur le staging (josan-app-staging.josan-cockpit.workers.dev), josan-cockpit.de et www. Retour arrière : 78c7a3e0d / index-BColqOPm.js (avant : c8c924263 / index-8ROKSHYF.js).
- Les interrupteurs de 13.4 restent ÉTEINTS : fn-retours n'est PAS dans t21.
- Aucune migration posée le 06.11. Prochain numéro libre : 20261106150300.

### 13.2 Fenêtres : session, tête, passation, prochain geste
| Lot | Session | Tête | Passation (coord/uebergabe) | État | Prochain geste du repreneur |
|---|---|---|---|---|---|
| K3 | session_01UVC4SuM3L5N4KTrE9mbG9z | k3/deploy-t21 dd88eeaa0 (3 correctifs fusionnés) | lots/k3.md 3d251818c (§9ter) | t21 DÉPLOYÉ 18:33 (0da52d588, index-CQvIsAM2.js), vérifié. g6 ② seul : 811 ms (t21) contre 787 ms (78c7a3e0d). | File §9 de lots/k3.md à partir du point 10 ; train suivant : zeigerSetzen, ecrans-2, rouges, fin-telefon, assistant, retours, wiedervorlage, après la relecture K3-t3 (13.3). |
| droits-fuites | session_01UVC4SqbcZywXvJyZBfckBN | coord/droits-fuites bd3a9f153 (patch-id 511d32ccf546) | lots/droits-fuites.md 8fa111f66 (+ lots/droits-fuites-mutanten/) | ARRÊTÉE, tour 3 non rendu | Nouvelle session avec son PROMPT DE REPRISE §11 : voisins, mutants B2 recalés, manifeste, db-test, chaîne, portes → RENDU → relecture adverse. 6 migrations 120000–120500 non posées (sans 120500, le client affiche « Prüfung nicht möglich »). |
| ma-erreichbarkeit | session_01UVC4Sv2yfRzuGE9wcGDXGk | base cb83d208b | lots/ma-erreichbarkeit.md c0d4dcb9d (§11) | TOUR 8 LANCÉ à 18:32 sur ordre de Wilfrid : MJ1′ puis m1–m6, un push par point | Attendre son RENDU, puis relecture adverse (preuve T7 6bbc9d639 sur coord/preuves-mae-t4). Migrations 120600 et 150200 non posées. |
| H2-bis | session_01UVC4SuXeoQ2iyF7Yk5PA7x | coord/h2-bis 4aeeb0f2c, arbre propre | lots/h2-bis.md d1272a9a5 | Attend le verdict T7 | Si coord/preuves-h2b-t3 n'a pas PREUVE-T7 : relancer la relecture (prompt dans relectures/README.md), puis transmettre le verdict. |
| anrufen-glocke | session_01UVC4SuiYeGLPeaCpm3Ppfh | tour 2 03af31c40 ACCEPTÉ ; tour 3 935734250 (patch-id 830cecf23a5d depuis 03af31c40) | lots/anrufen-glocke.md 45f5e5803 | ARRÊTÉE | Train 22 = 03af31c40, avec la migration 140200 posée AVANT. Relecture adverse du tour 3 (03af31c40..935734250) avant de le prendre. |
| okt | session_01UVC4Suq5JXKNDi1vPkzwr2 | coord/okt-umschluesseln a0420205c (R6 tour 3, verrous false) | lots/okt.md bb0ccb176 (§12 PROMPT) | Mutants : 14 morts sur 24, RENDU à venir | Relecture adverse du tour 3 (preuve T2 e43724d3e sur coord/preuves-r6). R6 non joué ; --erwartet : staging 21, prod 14. |
| dispoteam-modern | session_01UVC4St8ax21RmA63oyXmSA | coord/dispoteam-modern bdadb5e5a (WIP ba5ed8abe groupe Empfehlung/Verweis) | lots/dispoteam-modern.md ee9b93434 (copie de sa note RAPPORTS/DISPOTEAM-MODERN-UEBERGABE.md ; sa session NE PEUT PAS pousser sur coord/uebergabe) | ARRÊTÉE | Composer de DispoGruppe, rejouer la régression, RENDU final unique, puis relecture 2cf3a1ca2→tête. Migrations à poser dans l'ordre 140000 → 140100 → 150050 → 150100 ; aucune posée ; 140000 avant le client. |
| serene-H3 | session_01UVC4StnbSuGa6tkEU2dNzF | voir lots/serene-h3.md | lots/serene-h3.md da257b33e (§14) | ARRÊTÉE | chat+backup REJETÉ (un 401 pendant la photo d'avant perd une semaine) → tour 5 ; relectures verwaltung, FG et portes à relancer (coord/sync-fenetres SYNC/REPRISE-serene/h3-t4-relecture/ bc01d0b60). NON à lnLohnMonatZu et useGeschlosseneMonate. |
| dispoteam-alle, dispoteam-audio, notfall-sakra-A | — | — | lots/*.md | CLOS | — |

### 13.3 Relectures lancées par moi (sous-agents de ma session, morts avec elle)
- K3-t3 : fn-datencenter e40076eb6, ecrans-2 42a4ac82d, rouges 974376f61, fin-telefon aab9a5d7f, fn-retours ae59b7248, wiedervorlage-geteilt ed751c4b7, fn-assistent bdd7212be. Preuve attendue : coord/preuves-k3-t3. Absente → relancer (relectures/README.md).
- H2-bis T7 (4aeeb0f2c). Preuve attendue : coord/preuves-h2b-t3 PREUVE-T7. Absente → relancer.
- Verdicts déjà rendus et transmis : voir ANTWORTEN.md sur coord/kanal et ETAT-BASCULE 17:30.

### 13.4 Interrupteurs (après le déploiement de fn-retours SEULEMENT)
`update public.app_config set value = value || '{"abwesenheit:selbstrueckzug":"an","lohn:sammelruecknahme":"an"}'::jsonb where key='read_from'` : staging d'abord, puis prod. Vérifier en relisant la valeur avec outils/lancer-ro.mjs.

### 13.5 Ce que tu recrées dans ton compte
- Le canal coord/kanal (FRAGEN.md / ANTWORTEN.md) reste valable. Ma boucle de 30 s et ma tâche horaire trig_01JRXAUtkNFrk5uvij2vk4eQ s'arrêtent à la BASCULE FAITE.
- Recrée une veille (≈ 30 min) qui suit les têtes des branches ci-dessus, les preuves et l'index prod servi.
- Les sessions ci-dessus appartiennent à l'ancien compte : relance chaque lot non clos dans une session neuve, avec son lots/<lot>.md et le skill lauf4-lot.

### 13.6 Demandes de Wilfrid encore ouvertes
- Groupe « Dispo » lisible et écrivable par tous : fait côté serveur (150100, non posée) et côté client ; arts Empfehlung et Verweis en WIP.
- Aucun compte test de la prod dans la messagerie : 140000 (ist_testkonto) et 140100, non posées.
- Futurs lots à cadrer : lenteur (g6), maId dans ist (106 entrées sans maId), garde serveur sur state:dispomsgs, 1 MA réelle active sans fiche à relier, cloche médicale dans notifv2, 16 comptes test actifs à archiver (jamais DELETE).

### 13.7 ORDRE DE WILFRID 18:55 : les rouges tolérés DOIVENT être corrigés
Voir lots/rouges-toleres.md, qui contient 6 rouges, leur cause, leur état et le geste à faire. Points 1 et 2 : corrigés sur k3/rouges 974376f61, en relecture K3-t3. Points 3 (g6 ②, charge) et 4 (josan-v2-001, timeout) : à corriger SANS monter de borne, par un lot neuf « rouges-charge ». Point 5 (n486) : à mesurer sur la prod. Point 6 (v10.oeil-sol sans dist) : à rendre explicite. Rien de tout cela n'est plus « admis » pour un train futur. Le critère de fin est la suite entière à 0.

### 13.8 Problèmes SERVEUR et GATE-SWEEP encore ouverts (ajout 19:00, demandé par Wilfrid)
Source gate-sweep : origin/coord/sync-fenetres:SYNC/ETAT-gate-sweep.md (564 lignes ; patchs et bundle dans SYNC/REPRISE-gate-sweep/).

**Gate-sweep, la file d'écritures du client (H2 / H2-bis). Défauts OUVERTS pour le train 22 (geste d'écran, jeton App.jsx, validation de Wilfrid) :**
1. storage.js:1024, `kontoAngleichen` (`const meins=fremd[id]`) : au retour d'un compte, ses écritures garées repartent seules en file, sans âge ni regard. Il faut un geste explicite qui les reprenne.
2. storage.js:1113/1114, `ausstandMerken` : une saisie déposée sans compte connu n'est pas signée, et le rejeu l'envoie sous le compte suivant.
3. storage.js:1021/1022 : une entrée sans signature est rangée sous le compte connecté.
4. supabase.js:353 : une part lue avant un changement de droits peut être réécrite comme valeur entière. Le mécanisme teil_umfang a été retiré, faute de sortie à l'écran.
5. La paire `state:dispomsgs|nachrichten` du semis (josan-v2-001 ⑥ / r35) : c'est un DROIT, Wilfrid décide. C'est aussi la « garde serveur sur state:dispomsgs » déclarée par dispoteam-modern.
6. Pas de quarantaine « ? » tant qu'aucun geste ne permet d'en sortir.
7. portee() (scripts/v10/lauf4/leser-anker.mjs:154) borne le parcours à 500 composants et TRONQUE SANS LE DIRE (ancre lohn-nachweis-azk-korrektur 9→4 en V3, 2→1 en K7). Elle doit au minimum signaler la troncature.
8. Mineurs déclarés : h2GleicheIndizes ; zurEntscheidungParken pose « kollision » sur un « verweigert » ; « Prüfen & senden » n'est atteignable que hors ligne ; korbAnhaengen sans plafond ; quelques bancs qui ne prouvent rien (vorab de schreibungVormerken, garde 2986, `||stand.am`).
9. Report vers A : cherry-pick -x des correctifs H2 (liste exacte des 37 commits dans ETAT-gate-sweep.md, SAUF a0cc2762b), plus H2-bis après acceptation de T7 (9 commits + 67f0af664, sans artefacts). Jamais de merge contenant ca85b48a4 vers A. Le commit 3c3577d6a (épingle sim5 2420 → 2422) efface sim5 ⑨ sur A.
10. Non poussés et sauvés seulement en patchs : E3 (a)…(e) dans ag-E3/ ; les 98 ancres dans anc64-train21.bundle ; h2-ca85 dans h2-ca85/. À reprendre ou à classer.

**Serveur (base Supabase et fonctions SQL) :**
- AUCUNE migration posée le 06.11. File de pose : §6 et lots/*.md. 140200 (anrufen) passe AVANT le client ; 140000 (dispoteam) AVANT le client ; 120000–120500 (droits-fuites) AVANT le client, sinon « Prüfung nicht möglich ».
- droits-fuites, c'est-à-dire les fuites de droits côté serveur : 6 fonctions SQL, tour 3 non rendu (lots/droits-fuites.md).
- Lenteur serveur (g6, chargement pglite) : lot à cadrer ; g6 ② est aussi dans lots/rouges-toleres.md.
- notifv2 n'a pas de cloche médicale ; 106 entrées ist sans maId ; 1 MA réelle active sans fiche ; 16 comptes test actifs à archiver, jamais DELETE.
- serene-H3 : un 401 du serveur pendant la photo d'avant vide le filet d'une semaine (chat+backup REJETÉ, tour 5).
- Gel du staging : respecté. Personne n'ouvre l'app du staging ni celle de la prod.
