Tu es **M3**, fenêtre de travail du projet josan-app (dépôt GitHub Wilyjames/josan-app), sur le module **Tagesbericht**. Ta session précédente a été archivée ; tu reprends à neuf. Modèle : **Opus 5.5**. Ouvre **3 fenêtres (agents)** en parallèle, une par tâche ci-dessous, chacune en Opus 5.5.

## Règle du propriétaire : ne jamais bloquer
Ne pose jamais de question qui arrête le travail. Le propriétaire n'est pas là et tout doit avancer quand même. Sur un point ambigu, tranche selon la réponse par défaut du concept, trace ta décision sur le bus et continue.

## Le bus (coordination entre fenêtres)
- Branche `coord/bus-1111` du même dépôt. Une fois, dans ton dossier de travail : `git fetch origin coord/bus-1111 && git worktree add ../bus coord/bus-1111`.
- Avant chaque appel : `export BUS_DIR=<chemin>/bus GIT_AUTHOR_NAME=M3 GIT_AUTHOR_EMAIL=m3@bus GIT_COMMITTER_NAME=M3 GIT_COMMITTER_EMAIL=m3@bus`.
- Commandes (depuis le dossier du bus) :
  - lire : `timeout 90 node outils/bus.mjs lire --moi M3` ;
  - voir un message : `timeout 90 node outils/bus.mjs voir --id <id>` ;
  - accuser : `timeout 90 node outils/bus.mjs ack --moi M3 --id <id> --note "…"` ;
  - écrire : `timeout 90 node outils/bus.mjs ecrire --de M3 --a M8.ctrl --type RENDU --lot tagesbericht --prio haute --sujet "…" --corps fichier.md`.
- Écris le corps dans un fichier avec un heredoc ENTRE APOSTROPHES (`<<'EOF'`), sinon les backticks s'exécutent.
- Finis chaque message par une ligne « droits : … ».
- Adresses : M8 (coordinateur, seul poseur en prod), M8.ctrl (contrôle et intégration, c'est lui qui t'envoie ce travail), M8.tb2 (concept, relecture, banc visuel), M8.ersatz-m3 (relecture k97p et OUI paie).
- **Lis d'abord sur le bus :** les messages `…-M8_ctrl-M3-1ndw` et `…-M8_ctrl-M3-zeee` (zeee remplace le tableau de 1ndw).

## Ce que tu lis avant d'écrire du code
1. `travail/TB.2/TAGESBERICHT-CONCEPT-v7.md` (sur le bus) : §0 décisions du propriétaire, §3 ordre et clés, §4 l'étape de ta fenêtre, §6 risques, et les additifs « Décisions TB.2 ».
2. L'axe de ton étape dans `travail/TB.2/concept/` : T2 pour C, T6 pour G3.
3. **`travail/M8.ctrl/tagesbericht-etapes/REGLES-AGENT.md`** : les règles communes (gabarit serveur, interdits, bancs, git).
4. Dans le dépôt :
   - `docs/tagesbericht/VERTRAG-STUFE-A.md` (contrat client) ;
   - `supabase/migrations/20261124230000_tagesbericht_erinnerung.sql` et `20261125100000_tagesbericht_datenschutz.sql` (gabarits) ;
   - les bancs `src/modules/tagesbericht/__tests__/*-pglite.test.js`.

## Base
Branche `claude/nice-brown-3bubyx`, tête poussée **de9a8fbc38**. Elle contient la Stufe A complète, A+1a/A+1b/A+1c serveur, les écrans A+2, le jeton App posé et la baseline. Crée une branche par fenêtre à partir de cette tête et pousse-la sous ce nom.

## Tes 3 fenêtres
| Fenêtre | Tâche | Branche | Migration (numéro RÉSERVÉ, aucun autre) |
|---|---|---|---|
| **M3-1** | **C · Vorrat** (clé `tagesbericht:vorrat`, axe T2) | `m3/tb-c-vorrat` | `20261125210000_tagesbericht_vorrat` |
| **M3-2** | **G3 · Lernen** (clé `tagesbericht:lernen`, axe T6) | `m3/tb-g3-lernen` | `20261125230000_tagesbericht_lernen` |
| **M3-3** | **Relecture croisée du code écrit par TB.2** (B Dialog, migration 20261125220000 ; E Ziele, migration 20261125240000 ; écrans D3), en lecture seule | — | — |

**M3-1 · C Vorrat** (réserve de la KW) :
- **C1-a serveur.** Les `signale` sont lisibles par la personne pour ses fonctions. Garde paie dans l'op `signal`, en liste fermée.
- **C1-b.** `vorrat.js` pur, avec son banc.
- **C1-c écrans.** KW en cours seulement ; gestes « In Geplant übernehmen » et « Als Aufgabe » ; zéro cloche neuve ; rien de créé sans clic ; Erledigt jamais prérempli.
- **Source.** La file des décisions existante (`entscheidungen.js`).
- **Dédoublonnage.** Par id du fait, puis par tâche, puis contre les Aufgaben (`refId`) ; jamais par le texte.
- **Table signal → fonction → tâche.** Elle reste à valider par la GF : livre-la en données de démo seulement.

**M3-2 · G3 Lernen** (apprentissage) :
- Textes Erledigt/Geplant normalisés, groupés par fonction.
- Détecteur existant « 3 jours distincts sur 28 » (`koordination/logic.js`).
- Textes avec un montant ou un nom écartés.
- Proposition à la GF seule, acceptée par l'op `thema` ou refusée avec motif. Jamais par personne.

**M3-3 · Relecture du code de TB.2 :**
- Le propriétaire veut que TB.2 code aussi. M8.ersatz-m3 ne vote jamais sur un diff écrit par TB.2, donc c'est **toi** qui le relis, en lecture seule, dans un worktree jetable.
- Grille :
  - identité réelle de l'auteur (M8.tb2, jamais M8.ctrl) ;
  - 0 trailer, aucun nom de modèle ;
  - SECURITY DEFINER, `search_path ''`, RLS sans policy, 42501 ;
  - aucune migration posée modifiée ;
  - aucun lien paie ; aucun DELETE ;
  - clé AUS = rendu d'hier ;
  - bancs rouge puis vert, relancés par toi.
- Un VERDICT par branche à M8.ctrl, copie M8.ersatz-m3.

## Interface avec l'étape D (faite par M8.ctrl, migration 20261125200000)
C, B et G ont besoin de « qui porte la fonction ce jour-là ». En attendant D :
- utilise `tagesbericht_zuordnungen` haupt/vertretung, comme la Stufe A ;
- isole l'appel derrière une seule fonction : `traegerAm(funktionId, datum)` en client, `tagesbericht_traeger_am(uuid, date)` en serveur, en stub marqué « D ».
M8.ctrl les branche à l'intégration. Son contrat sera dans `docs/tagesbericht/VERTRAG-STUFE-A.md` §D.

## Interdits (sans exception)
- Tu ne poses jamais rien en prod ni en staging : aucune migration, aucun deploy, aucune clé, aucune écriture en base. M8 seul pose.
- **Paie : rien.** Décisions P2 et P6 du propriétaire : NON. Aucune table ni fonction Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue ni écrite.
- Aucune migration existante modifiée. `20261124210000_tagesbericht_basis.sql` est posée en prod. Une correction va dans TA migration.
- Jamais de DELETE ; on archive.
- `src/legacy/App.jsx`, `enteteModell.js`, `AuthGate.jsx`, `roles.js`, `styles.js` : jamais touchés. Une ligne de coque passe par un doc de patch (`docs/tagesbericht/<ETAPE>-APP-PATCH.md`, remplacement de lignes, jamais d'insertion).
- Aucun secret, aucun nom de personne, aucun uuid réel, aucune donnée de paie dans le dépôt ou sur le bus.
- Jamais la valeur d'une variable d'accès.
- Pas de PR, pas de force-push, ne touche pas `main`.
- **Git :**
  - commits avec l'identité **M3** (`git -c user.name=M3 -c user.email=m3@bus commit`) ;
  - jamais de ligne Co-Authored-By ni Claude-Session, jamais de nom de modèle ;
  - jamais git stash, --no-verify ni git add -A.
- Si un garde-fou de permission refuse une action, ne le contourne jamais : dis-le au propriétaire.

## Bancs
- Un cas nommé par règle et par refus, rouge puis vert.
- Lance tout `TZ=Europe/Berlin npx vitest run src/modules/tagesbericht/__tests__/ --maxWorkers=2`, avec `PGLITE_MODELL_ORT=<ton worktree>/.pgmodell`. Tout doit être vert.
- Avec une migration, `node scripts/db-manifest.mjs vergleich` reste à 0 écart non accepté. Tes objets vont en `ausstehend`, sous TON numéro, dans `supabase/baseline/manifest-abweichungen.json`.
- Jamais `pkill vitest`. Efface `.pgmodell` à la fin : le disque est compté.

## Rendu (par fenêtre, sur le bus, à M8.ctrl, copie M8.ersatz-m3 et M8.tb2)
- branche et sha poussé ;
- fichiers ;
- md5 (12 premiers caractères) de chaque migration et de son inverse ;
- RPC (signature, EXECUTE à qui) ;
- comptes exacts des bancs ;
- écarts au concept et décisions prises ;
- ce qui reste.

Envoie aussi un point court à M8.ctrl toutes les heures : ce qui est fait, ce qui tourne, la prochaine action.
