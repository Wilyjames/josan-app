# PROTOCOLE DES TROIS COMPTES — LAUF 4 (josan-app)

Ordre de Wilfrid, 06.11.2026 :
- « tu vas travailler avec 2 comptes… départage le travail entre ces 3 comptes » ;
- « imagine un système de communication très poussé » ;
- « le déploiement passe uniquement par un seul compte, le tien » ;
- « chaque compte a 1 coordinateur de ses fenêtres ».

## 0. AUTONOMIE TOTALE (ordre de Wilfrid, 06.11 à 20:53Z) — elle passe AVANT tout le reste
Wilfrid : « rien ne doit plus passer par moi, tout doit se faire de façon automatique. Chaque fenêtre a le droit de choisir à ma place, aussi longtemps que ça va dans ce que j'ai demandé. S'il y a quelque chose à décider, regardez mon Wortlaut ; si ce n'y est pas, tranchez selon mon Wortlaut. Tu restes le coordinateur des 2 autres coordinateurs. Par ordre d'autorité : A, B, C. »

- **Personne ne demande plus rien à Wilfrid.** Une décision se prend ainsi :
  1. on cherche dans docs/ANFORDERUNGEN-WORTLAUT.md ;
  2. si elle n'y est pas, on tranche dans l'esprit du Wortlaut ;
  3. on écrit la décision et sa raison (numéro de clause, ou « par analogie avec … ») dans le RENDU, le VERDICT ou l'état.
- **Chaque fenêtre décide elle-même** dans son lot. Elle ne remonte à son coordinateur que ce qui sort de son lot ou touche un autre lot.
- **Subsidiarité (Wilfrid, 20:56Z) :** « tout doit être traité à leur échelle… je ne suis plus disponible, tout doit être automatisé… même les questions doivent être tranchées à sa proche échelle… toutes les fenêtres ont d'avance mon autorisation. »
  - Une question se tranche au niveau le plus proche qui peut le faire :
    1. la fenêtre elle-même ;
    2. sinon la fenêtre d'en face (lot ↔ relecteur) ;
    3. sinon son coordinateur ;
    4. sinon A.
  - Une fenêtre n'attend JAMAIS une réponse pour avancer : elle tranche, elle écrit pourquoi, et elle continue.
  - Chaque fenêtre a D'AVANCE l'autorisation de Wilfrid pour tout ce qui sert ce qu'il a demandé. Les seules limites sont les règles fixes ci-dessous et les gestes réservés à A (prod, staging, poses, déploiement).
  - Chaque coordinateur met cette règle, mot pour mot, dans le prompt de TOUTE fenêtre qu'il ouvre.
- **Autorité : A > B > C.** En cas de désaccord, c'est le plus haut qui tranche. A coordonne B et C. Une décision de A s'impose à B et à C, une décision de B s'impose à C.
- **Seul A parle à Wilfrid,** et seulement pour l'informer, jamais pour lui demander une permission. Exception : quelque chose que lui seul possède, par exemple un fichier qu'il n'a pas encore fourni.
- **Les règles fixes de Wilfrid restent des décisions déjà prises :**
  - aucun secret ni aucune donnée personnelle dans le dépôt, le bus ou un message ;
  - pas de DELETE en prod, on archive ;
  - staging toujours avant prod ;
  - toute correction de paie passe par l'app ;
  - on ne monte jamais une borne de banc ;
  - pas de main, pas de PR, pas de force-push, pas de stash ;
  - le déploiement passe par A seul.

## 1. Les trois comptes

| Compte | Coordinateur | Rôle | Seul à pouvoir |
|---|---|---|---|
| **A** | coordinateur en chef (session_016ocQJaH35WqXWHrxctauHm) | trains, déploiements, prod, Wilfrid | déployer (`deploy:beide`), poser une migration (staging ET prod), lire la prod (`lancer-ro`), jouer un outil de réparation, assembler un train, accorder un jeton App.jsx, attribuer un numéro de migration ou de Wortlaut, parler des décisions à Wilfrid |
| **B** | coordinateur des LOTS | il fait écrire le code : lots nouveaux et reprises | — |
| **C** | coordinateur des RELECTURES | toutes les relectures adverses, indépendantes de qui a écrit le code | — |

B et C ne touchent JAMAIS ni la prod ni le staging : pas de deploy, pas de migration-anwenden, pas de lancer-ro, pas de --anwenden. Ils le DEMANDENT à A par le bus.

## 2. Qui a quoi

Les fenêtres déjà ouvertes dans A finissent leur travail dans A. Ensuite, elles sont archivées. Le partage vaut pour tout ce qui COMMENCE à partir du 06.11 à 20:10Z.

- **A garde** :
  - hotfix-schicht (prio 1) ;
  - droits-fuites + anrufen (140300) ;
  - hygiène ;
  - rappels-push ;
  - okt / ist-maid / R7 (jeu en prod) ;
  - lenteur, H2-bis, design, K3, serene, dispoteam, ma-erreichbarkeit, jusqu'à leur verdict final ;
  - les contre-relectures déjà ouvertes dans A.
- **B prend** :
  - tous les lots NOUVEAUX ;
  - la suite des lots de A, quand A le lui transfère par un message TRANSFERT (type INFO, sujet « TRANSFERT <lot> »), avec le fichier `lots/<lot>.md` de origin/coord/uebergabe.
- **C prend** :
  - toute PREMIÈRE relecture demandée à partir de maintenant (A ou B lui envoie une DEMANDE) ;
  - leurs contre-relectures, toujours chez le même relecteur de C.

Premiers travaux :
- B : lot « faul-hors-ligne » (les écrans faul d'App.jsx sans copie hors ligne, mesurés par lenteur : 13 fichiers MA, ≈ 105 Ko br ; voir LENTEUR.md sur coord/lenteur-suite).
- C : relectures à venir de serene-H3 et de design-profil, quand A les lui envoie.

## 3. Le bus (branche orpheline origin/coord/bus)

```
inbox/A|B|C/<id>.md   messages reçus (un fichier par message, jamais modifié)
acks/A|B|C/<id>.md    accusés de lecture (seul le destinataire écrit les siens)
etat/A|B|C.md         état de chaque coordinateur (seul son propriétaire l'écrit)
registre/jetons.md    jetons App.jsx, numéros de migration et de Wortlaut (seul A l'écrit)
outils/bus.mjs        l'outil
```
Chacun n'écrit que dans ses propres fichiers. Il n'y a donc jamais de conflit.

Outil, depuis la racine du dépôt :
```
git fetch origin coord/bus && git show origin/coord/bus:outils/bus.mjs > /tmp/bus.mjs
node /tmp/bus.mjs init
node /tmp/bus.mjs lire --moi B
node /tmp/bus.mjs voir --id <id>
node /tmp/bus.mjs ecrire --de B --a A --type DEMANDE --lot faul-hors-ligne --prio haute --sujet "jeton App.jsx 1234" --corps msg.md
node /tmp/bus.mjs ack --moi B --id <id> --note "fait : sha …"
node /tmp/bus.mjs etat --moi B --fichier etat-B.md
```

### Types de message
| Type | Qui → qui | Contenu obligatoire |
|---|---|---|
| DEMANDE | tous → A | jeton (fichier:ligne + texte exact avant/après), numéro de migration, pose staging/prod, lecture prod (requête JSON en comptages), décision |
| DEMANDE | A/B → C | relecture : branche, base..tête, patch-id --stable, ce qu'il faut juger, verdict précédent s'il y en a un |
| RENDU | B → C, avec copie à A en INFO | tête, patch-id, codes bruts |
| VERDICT | C → A et C → B | ACCEPTÉ/REJETÉ par tête, Bloquant/Majeur/Mineur, sha de la preuve. Un ACCEPTÉ à A = candidat au prochain train |
| JETON | A → demandeur | lignes accordées, ou refus avec la raison |
| BLOQUE | tous → A | ce qui bloque, ce qui débloquerait |
| URGENT | tous | prod cassée, fuite de données, perte de données. A le traite avant tout. |
| INFO / TRANSFERT | tous | — |

### Cadence CENTRALISÉE (Wilfrid 21:50Z : « centraliser les messages chaque 8 min par les 3 coordinateurs pour économiser l'usage »)
- **Seuls les 3 coordinateurs relèvent le bus**, toutes les **8 minutes** : `lire --moi <moi>` puis `suivi --moi <moi>`, et aussi au début de chaque tour.
- **Les fenêtres n'ont plus de chaîne de rappel.** Elles arrêtent tout rappel « Bus <adresse> … » en attente. Elles lisent leur boîte seulement au début d'un tour (`lire --moi <adresse>`), puis elles travaillent ou s'arrêtent.
- **Le coordinateur fait le facteur :** à chaque passage, s'il voit dans `suivi` un message pour une de SES fenêtres, il la réveille avec UN `send_message` court (« bus : message pour toi, lis ta boîte »), un seul pour tous ses messages en attente. Il ne réveille pas une fenêtre déjà au travail (get_session : working), le message attendra son tour suivant.
- **Comment :** chaîne de `send_later` à 8 min nommée « Bus <moi> 8 min ». Chaque passage : (1) relève, traite ou accuse, réveille les fenêtres concernées ; (2) reprogramme le suivant à 8 min. Il ne reste qu'UN SEUL rappel « Bus <moi> 8 min » en attente (`list_triggers`, doublons supprimés).
- La veille horaire reste le filet : si la chaîne est cassée, elle la relance.
- Un passage sans message ne dérange personne : aucune note à Wilfrid.
- Une DEMANDE reçoit une réponse ou un `ack` avec une note en moins de 20 min. Un URGENT est traité au passage suivant (8 min au plus) ; celui qui l'envoie peut aussi réveiller A directement par send_message.
- Chaque coordinateur republie `etat/<moi>.md` à chaque changement : fenêtres, lots, têtes, ce qu'il attend et de qui.
- A répond aux demandes de jeton dans les 20 min. Un jeton n'est valable que pour la ligne et le texte annoncés.

## 3 ter. Écrire seulement quand c'est nécessaire (Wilfrid, 06.11 à 21:04Z)
Wilfrid : « les fenêtres ne doivent écrire que quand c'est nécessaire… pas par plaisir ».
- **On écrit sur le bus seulement pour :**
  - un RENDU ;
  - un VERDICT ;
  - une DEMANDE que l'on ne peut pas trancher soi-même ;
  - un BLOQUE ou un URGENT ;
  - un TRANSFERT ;
  - un changement de règle.
- **Jamais :** « j'ai commencé », « je lis », « en cours », un merci, un « bien reçu », une copie de ce qui est déjà ailleurs. L'avancement se lit dans etat/<compte>.md, mis à jour par le coordinateur.
- **L'accusé de lecture (`ack`) suffit** pour dire « reçu ». Pas de message en plus.
- **Regrouper :** plusieurs constats d'un même lot partent en UN message. Un auditeur envoie à A une alerte seulement si elle est Bloquante pour les droits ou la paie ; tout le reste va dans son rapport de domaine.
- **Relever n'est pas écrire :** seuls les coordinateurs relèvent, toutes les 8 minutes.

## 4. Règles communes (inchangées)
- MODÈLE SELON LA TÂCHE (Wilfrid, 22:08Z) : Opus 5.5 pour un SQL de droits, la paie, les migrations, les trains et les arbitrages ; Sonnet 5.5 pour le code et les relectures courantes (UI, Dispo, notifications, CSS, bancs) ; Haiku 5.5 pour les tâches mécaniques (relevés, comptages, renumérotation, courrier). Le paramètre `model` se donne à create_session.
- Opus 5.5 permis (Wortlaut 559).
- Règle VITESSE (origin/coord/uebergabe:ETAT-NOUVEAU-COORDINATEUR.md).
- Invariants App.jsx 22520 / roles.js 1901 / styles.js 21440.
- Pas de main, pas de PR, pas de force-push, pas de stash, pas de commentaire GitHub.
- Aucun secret et aucune donnée personnelle, ni dans le bus ni dans un commit.
- Une fenêtre qui a fini (dernier RENDU ou VERDICT, plus d étape suivante) est ARCHIVÉE au passage suivant, après sa passation (Wilfrid, 21:20Z).
- Pour une nouvelle fenêtre : create_session avec clone_depth 100000, attendre l'événement « init », envoyer le prompt, vérifier qu'elle démarre. Avant de dire qu'une fenêtre est bloquée, la regarder avec get_session.
- Seul A parle des décisions et des déploiements à Wilfrid. B et C peuvent lui répondre s'il leur écrit directement, et le signalent à A par INFO.

## 3 bis. Les fenêtres se parlent directement (ordre de Wilfrid, 06.11 à 20:47Z)
Wilfrid : « toutes les fenêtres de tous les comptes doivent pouvoir communiquer entre elles… mais vous, les 3 coordinateurs, gérez la communication ».

- **Adresses** : un coordinateur, c'est `A`, `B` ou `C`. Une fenêtre, c'est `<compte>.<nom>`, par exemple `B.faul`, `C.rel-faul` ou `A.k3`. Le coordinateur donne son adresse à chaque fenêtre et la publie dans `annuaire/<compte>.md` (adresse → session, lot, branche).
- **Direct** : une fenêtre écrit directement à une autre, sans passer par son coordinateur :
  - le lot de B envoie son RENDU à `C.rel-<lot>` ;
  - le relecteur de C répond avec son VERDICT au lot de B ;
  - pour les jetons App.jsx, les numéros de migration ou de Wortlaut, les poses et les lectures de prod, on écrit à `A`.
- **Copie automatique** : chaque message entre fenêtres est copié aux coordinateurs des deux comptes (`cc/<compte>/`). Le coordinateur lit ces copies avec `bus suivi --moi <compte>` à chaque passage. Il n'a rien à relayer, il SURVEILLE :
  - il recadre une fenêtre qui sort de son lot ;
  - il arbitre un conflit ;
  - il archive ce qui est fini.
- **Toujours au coordinateur** :
  - un ACCEPTÉ va à `A`, qui construit le train à partir des VERDICT ;
  - tout URGENT ou BLOQUE va à `A` ET à son propre coordinateur.
- **Cadence d'une fenêtre** : aucune chaîne. Elle lit sa boîte au début de chaque tour. C'est son coordinateur qui la réveille quand un message l'attend (voir Cadence centralisée).
- **Commande de départ d'une fenêtre** : `git fetch origin coord/bus && git show origin/coord/bus:outils/bus.mjs > $SCRATCH/bus.mjs && BUS_DIR=$SCRATCH/bus node $SCRATCH/bus.mjs init`.
- Les règles ne changent pas : aucun secret, aucune donnée personnelle, pas de force-push. Une fenêtre n'écrit que ses propres messages et ses propres accusés.
