# PROTOCOLE 1111 — A + les comptes M1…Mn (josan-app)

Ordre de Wilfrid, 11.11.2026 : « Même cette machine doit coder. Et coordonner. Et chaque machine a un sous-coordinateur. Et chaque coordinateur a ses fenêtres. » Wilfrid, 11.11 : **3 comptes + A** → adresses `A`, `M1`, `M2`, `M3`. Communication **toutes les 5 minutes**. Modèle : **Fable 5.2 (`claude-fable-5-2`) partout**. Mission : **tout revoir et tout corriger en profondeur** — serveur, back-end, front-end, chaque écran, lenteurs, collisions, CSS (voir `PLAN-1111.md`).

## 1. Qui est qui

| Adresse | Qui | Fait | Seul à pouvoir |
|---|---|---|---|
| `A` | coordinateur en chef (compte de Wilfrid) | coordonne tous les comptes, CODE avec ses propres fenêtres (`A.<nom>`), relit, fait les trains | déployer (`deploy:beide`), poser une migration (staging et prod), lire la prod, assembler un train, accorder un jeton App.jsx / styles.js / roles.js, attribuer un numéro de migration, parler des décisions à Wilfrid |
| `M1`…`Mn` | sous-coordinateur d'un compte | ouvre et pilote SES fenêtres (`Mn.<nom>`), code lui-même, relit les rendus de ses fenêtres, envoie à A les branches prêtes | — |
| `A.<nom>`, `Mn.<nom>` | fenêtre | code un lot, sur SA branche | — |

Les M ne touchent JAMAIS ni la prod ni le staging : pas de deploy, pas de `migration-anwenden`, pas de `--anwenden`, pas de lecture prod. Ils le DEMANDENT à A par le bus.

## 2. Pourquoi un bus git
Entre deux comptes, `send_message` échoue (« resource not found »), et on ne peut ni lire ni archiver les sessions d'un autre compte. Le SEUL canal entre comptes est ce dépôt : la branche orpheline `origin/coord/bus-1111`. À l'intérieur d'un compte, le coordinateur réveille ses fenêtres par `send_message`, comme d'habitude.

```
inbox/<adresse>/<id>.md   messages reçus (un fichier par message, jamais modifié)
acks/<adresse>/<id>.md    accusés (seul le destinataire écrit les siens)
cc/<compte>/<id>.md       copie au coordinateur de chaque compte concerné
etat/<compte>.md          état de chaque coordinateur (seul son propriétaire l'écrit)
annuaire/<compte>.md      adresse → session, lot, branche (seul son coordinateur l'écrit)
registre/jetons.md        jetons App.jsx/styles.js/roles.js, numéros de migration (seul A l'écrit)
onboarding/               prompts de départ
outils/bus.mjs            l'outil
```
Chacun n'écrit que ses propres fichiers : jamais de conflit.

Outil, depuis la racine du dépôt (SCRATCH = ton scratchpad) :
```
git fetch origin coord/bus-1111 && git show origin/coord/bus-1111:outils/bus.mjs > $SCRATCH/bus.mjs
BUS_DIR=$SCRATCH/bus node $SCRATCH/bus.mjs init
BUS_DIR=$SCRATCH/bus node $SCRATCH/bus.mjs lire --moi M1
BUS_DIR=$SCRATCH/bus node $SCRATCH/bus.mjs suivi --moi M1
BUS_DIR=$SCRATCH/bus node $SCRATCH/bus.mjs voir --id <id>
BUS_DIR=$SCRATCH/bus node $SCRATCH/bus.mjs ecrire --de M1 --a A --type DEMANDE --lot paie --prio haute --sujet "jeton App.jsx 1234" --corps msg.md
BUS_DIR=$SCRATCH/bus node $SCRATCH/bus.mjs ack --moi M1 --id <id> --note "fait : sha …"
BUS_DIR=$SCRATCH/bus node $SCRATCH/bus.mjs etat --moi M1 --fichier etat-M1.md
BUS_DIR=$SCRATCH/bus node $SCRATCH/bus.mjs annuaire --moi M1 --fichier annu-M1.md
```

## 3. Types de message
| Type | Qui → qui | Contenu obligatoire |
|---|---|---|
| DEMANDE | tous → A | jeton (fichier:ligne + texte exact avant/après), numéro de migration, pose staging/prod, lecture prod (en comptages), décision hors de son lot |
| RENDU | Mn → A | branche, tête, base de fusion, `devant`/`derrière` sur `origin/coord/train-ecrans-5`, bancs joués (liste + codes nus), migrations portées, ce qui reste |
| JETON | A → demandeur | lignes accordées, ou refus et raison |
| MISSION / TRANSFERT (type INFO, sujet « MISSION … ») | A → Mn | lot, branche de départ, fichiers autorisés, numéros réservés, bancs |
| BLOQUE | tous → A (+ son coordinateur) | ce qui bloque, ce qui débloquerait |
| URGENT | tous | prod cassée, fuite, perte de données : traité avant tout |
| VERDICT | A → Mn | fondu au train n / rejeté + raison précise |

## 4. Cadence
- Seuls les coordinateurs (A, M1…Mn) relèvent le bus : `lire` puis `suivi`, au début de chaque tour et toutes les **5 minutes** (ordre de Wilfrid) par une chaîne `send_later` (delay_minutes 5) nommée « Bus <moi> 5 min » (un seul rappel en attente ; doublons supprimés avec list_triggers / delete_trigger). Un passage sans message : rien d'écrit, rien à Wilfrid.
- Le coordinateur fait le facteur pour ses fenêtres : s'il voit un message pour `Mn.<nom>`, il la réveille par UN `send_message` court (« bus : lis ta boîte »). Il ne réveille pas une fenêtre déjà au travail.
- Une DEMANDE reçoit une réponse ou un `ack` avec note en moins de 10 min. Un URGENT au passage suivant (5 min au plus).
- Chaque coordinateur republie `etat/<moi>.md` à chaque changement (fenêtres, lots, branches, têtes, ce qu'il attend et de qui) et `annuaire/<moi>.md`.
- On n'écrit que pour : RENDU, VERDICT, DEMANDE qu'on ne peut pas trancher, BLOQUE, URGENT, MISSION/TRANSFERT, changement de règle. Jamais « j'ai commencé », « merci », « bien reçu » : l'`ack` suffit.

## 5. Autonomie (Wilfrid)
« Continue, décide et tranche tout. » Une question se tranche au plus près : la fenêtre, sinon son coordinateur, sinon A. Personne n'attend une réponse pour avancer : on tranche, on écrit pourquoi (Wortlaut, ou « par analogie avec … »), on continue. Seul A parle à Wilfrid, et pour l'informer. Chaque coordinateur met ce paragraphe, mot pour mot, dans le prompt de toute fenêtre qu'il ouvre.

## 6. Travail et sauvegarde
- Une fenêtre = un lot = une branche `<compte>/<lot>-1111` (ex. `m1/paie-urlaub-1111`), créée depuis `origin/coord/train-ecrans-5`. Jamais de travail sur la branche d'un autre.
- Pousser toutes les 20 min. Tenir `RAPPORT-<branche>.md` à la racine de sa branche, avec un **POINT D'ARRÊT** exact (fichier, étape suivante, bancs restants). Une fenêtre qui s'arrête doit pouvoir être reprise par une autre sans rien refaire.
- Domaines sans recouvrement, donnés par A dans la MISSION. Fichiers sensibles (`src/legacy/App.jsx` 22520 lignes, `src/styles.js` 21440, `src/lib/roles.js` 1901) : jeton de A, une seule fenêtre à la fois ; on REMPLACE des lignes, on n'en insère jamais.
- Une fenêtre qui a fini (RENDU fondu, plus d'étape suivante) est ARCHIVÉE par son coordinateur. Aucune fenêtre ne reste sans étape suivante.
- **Modèle : Fable 5.2 pour TOUT** (ordre de Wilfrid, 11.11) : chaque `create_session` porte `model: "claude-fable-5-2"`. Les 4 coordinateurs tournent aussi sur Fable 5.2 (Wilfrid le choisit dans la fenêtre).

## 7. Règles permanentes (verbatim de Wilfrid)
- Pas de secrets ni de jetons dans un commit ou un message. Pas d'identifiant de modèle dans un commit. Aucune suppression de données sans décision : on archive, on ne fait jamais de DELETE en prod. Pas de PR, pas de git stash, aucun force-push, on ne touche pas à main. Ne commente pas GitHub. Staging toujours avant prod. N'utilise pas --nur-produktion sans demande explicite. Aucun droit d'accès retiré sans décision de Wilfrid. Toute correction de paie passe par l'app, jamais par SQL.
- Ne demande jamais un jeton en clair dans le chat. N'affiche jamais le contenu des scripts de connexion ni aucun secret.
- Personne n'ouvre l'app du staging ni celle de la prod : local seulement (vite + Playwright, réseau bloqué hors 127.0.0.1).
- Ne committe jamais de réécriture d'ORAKEL-*.json ou de WELT-DUMP.json ; ne prends jamais les fichiers BEWEIS, drehbuch, JOURS-BANC ou JOUBAR de gate-sweep ; 030100 reste hors prod ; aucune donnée de paie personnelle et aucun nom de personne dans le dépôt ; on ne monte jamais une borne de banc.
- Chaque pose de migration en prod exige une phrase explicite de Wilfrid. Ne réécris jamais une migration déjà posée.
- Avec un chemin variable, rm s'écrit "${S:?}/…".
