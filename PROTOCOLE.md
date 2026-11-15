# PROTOCOLE 1111 (v2) — 3 comptes : A, M1, M2 (josan-app)

Wilfrid, 11.11 : « La communication entre les comptes doit être de très haut niveau : communication, synchronisation. Tout doit se faire automatiquement. Je ne serai pas là. Les coordinateurs ont le droit de trancher. Il doit y avoir un système de synchronisation, de coordination et de management de tous les agents lancés. Chaque coordinateur peut avoir des sous-coordinateurs. » — Relève **toutes les 5 minutes**. Modèle **Opus 5.5 (`claude-opus-5-5`) partout**. Le QUOI est dans `PLAN-1111.md` ; ce fichier dit le COMMENT.

## 1. La hiérarchie

```
                 A  (coordinateur en chef, compte du train) ──── M1 (coordinateur de compte) ──── M2 (coordinateur de compte)
  4 chefs : train · lib · uniques · qualite          4 chefs : routeurs · lots · revues · modules      4 chefs : preuves · profils-a · profils-b · serveur
  45 fenêtres                                         47 fenêtres                                      50 fenêtres
```
| Niveau | Adresse | Rôle |
|---|---|---|
| Coordinateur de compte | `A`, `M1`, `M2` | tient le bus de son compte, publie `etat/` et `annuaire/`, tranche (§5), CODE lui-même un poste |
| Chef (sous-coordinateur) | `<compte>.chef-<nom>` | une session de SON compte ; ouvre et pilote ses fenêtres (create_session, modèle selon le §8), relit leurs rendus, écrit les RENDU vers A |
| Fenêtre | `<compte>.<poste>` | un poste du PLAN, une branche, un RAPPORT |

- **Taille (Wilfrid : « minimum 50 agents par compte, jusqu'à 60 »)** : 4 chefs par compte, 7 à 21 fenêtres par chef, ~50 sessions par compte. La liste NOMINATIVE est `AGENTS-1111.md` (elle fait foi). Prompts : `onboarding/PROMPT-CHEF.md` et `onboarding/PROMPT-FENETRE.md`, remplis par le coordinateur / le chef, jamais par Wilfrid. Lancement par vagues de 10, une session toutes les 20–25 s.
- **Un module = un propriétaire** dans toute la campagne (AGENTS §4) : c'est ce qui permet 150 agents sans collision.
- Seul A touche la prod et le staging (deploy, migrations, interrupteurs, fonctions edge, lecture prod). M1, M2 et leurs chefs le DEMANDENT sur le bus.
- Seul le compte A écrit dans `src/legacy/App.jsx`, `src/styles.js`, `src/lib/roles.js`, `src/lib/**` (règle reçue de l'autre coordinateur). M1/M2 y trouvent des fautes et les envoient à A (§3, type RENDU, sujet « FAUTE … »).

## 2. Le canal : bus git `origin/coord/bus-1111`
Entre comptes, `send_message` échoue (« resource not found ») : le bus est le SEUL lien. Dans un compte, le coordinateur et ses chefs se réveillent entre eux et réveillent leurs fenêtres par `send_message`.
```
inbox/<adresse>/<id>.md   messages (un fichier par message, jamais modifié)
acks/<adresse>/<id>.md    accusés (seul le destinataire écrit les siens)
cc/<compte>/<id>.md       copie automatique au coordinateur de chaque compte concerné
etat/<compte>.md          état + battement de chaque coordinateur (lui seul l'écrit)
annuaire/<compte>.md      adresse → session, poste, branche, tête (lui seul l'écrit)
registre/jetons.md        jetons, numéros, décisions, poses prod (A seul l'écrit)
outils/bus.mjs            l'outil
```
Outil, depuis la racine du dépôt (SCRATCH = ton scratchpad) :
```
git fetch origin coord/bus-1111 && git show origin/coord/bus-1111:outils/bus.mjs > $SCRATCH/bus.mjs
export BUS_DIR=$SCRATCH/bus
node $SCRATCH/bus.mjs init
node $SCRATCH/bus.mjs lire  --moi M1            (ou M1.chef-routeurs, M1.p15…)
node $SCRATCH/bus.mjs suivi --moi M1            (copies du trafic de ton compte)
node $SCRATCH/bus.mjs voir  --id <id>
node $SCRATCH/bus.mjs ecrire --de M1.chef-routeurs --a A --type RENDU --lot p15 --prio haute --sujet "…" --corps msg.md
node $SCRATCH/bus.mjs ack   --moi M1 --id <id> --note "fait : sha …"
node $SCRATCH/bus.mjs etat  --moi M1 --fichier etat-M1.md
node $SCRATCH/bus.mjs annuaire --moi M1 --fichier annu-M1.md
```

## 3. Messages
| Type | Qui → qui | Contenu obligatoire |
|---|---|---|
| RENDU (wagon) | chef → A | branche, tête, `devant`/`derrière` sur `origin/coord/train-ecrans-5`, `git merge-tree --write-tree` (propre / conflits nommés), bancs joués (liste + codes nus), migrations (numéros), POINT D'ARRÊT |
| RENDU (sujet « FAUTE … ») | M1/M2 → A | faute dans un fichier partagé : n° de faute, fichier:ligne, texte exact, correction proposée, banc `.rouge` qui la prouve |
| VERDICT | A → auteur (copie au chef) | fondu au train n (tête prod) / exclu + raison précise + ce qu'il faut faire |
| DEMANDE | tous → A | numéro de migration hors plage, pose, lecture prod (en comptages), geste prod |
| DECISION | coordinateur → les 2 autres | voir §5 |
| BLOQUE / URGENT | tous → A + son coordinateur | ce qui bloque / prod cassée, fuite, perte de données |
| INFO | tous | MISSION, TRANSFERT, nouvelle tête de train (A → tous à chaque deploy) |

(Le type technique de l'outil pour DECISION est `INFO` avec un sujet qui commence par « DECISION ».)
On n'écrit JAMAIS « j'ai commencé », « merci », « bien reçu » : l'`ack` suffit ; l'avancement se lit dans `etat/`.

## 4. Synchronisation (automatique, sans Wilfrid)
- **Battement de 5 minutes** : chaque coordinateur (A, M1, M2) a UNE chaîne `send_later` (delay_minutes 5) nommée « Bus <moi> 5 min » (doublons supprimés). À chaque battement : `lire` → traiter/ack → `suivi` → réveiller par `send_message` ses chefs/fenêtres qui ont un message (sauf celles déjà au travail) → republier `etat/<moi>.md` avec la ligne `battement: <heure UTC>` → reprogrammer.
- **Chefs** : même chaîne de 5 min, nommée « Bus <adresse> 5 min » ; ils relèvent leur propre adresse et réveillent leurs fenêtres.
- **Fenêtres** : pas de chaîne ; elles lisent leur boîte au début de chaque tour ; leur chef les réveille.
- **Santé** : un coordinateur dont le `battement` a plus de 20 min est « muet ». Les deux autres le notent dans leur état ; A redistribue ses postes non commencés si le silence dépasse 60 min. Un coordinateur qui revient relit `etat/` des deux autres avant d'agir.
- **Train → tous** : à chaque deploy, A envoie un INFO « TRAIN n en prod @<tête> » à M1 et M2 ; leurs chefs font fusionner cette tête dans chaque branche ouverte (merge, jamais rebase).
- **Délais** : une DEMANDE ou un RENDU reçoit un ack avec note au battement suivant ; un VERDICT dans les 2 h (au train) ; un URGENT au battement suivant.
- **État publié** par chaque coordinateur (tableau) : postes (n°), chef, fenêtre/session, branche, tête, % fait, prochain pas, attente de qui. C'est le tableau de bord de toute la campagne.

## 5. Trancher sans Wilfrid
- Une question se tranche au plus près : la fenêtre, sinon son chef, sinon son coordinateur. **Personne n'attend pour avancer** : on tranche, on écrit pourquoi (clause du Wortlaut `docs/ANFORDERUNGEN-WORTLAUT.md`, ou « par analogie avec … »), on continue.
- Les 35 décisions de `coord/uebergabe:CHEFS-1111/DECISIONS-1111.md` sont acquises : on ne les rouvre pas.
- **Décision qui touche plus d'un compte** (fichier partagé, droit d'un profil, calcul de paie, schéma de base, ordre des trains) : le coordinateur qui la porte envoie un message `INFO` « DECISION <sujet> » aux deux autres coordinateurs : proposition, raison, effet. **Sans objection écrite au battement suivant (≤ 10 min), elle est ADOPTÉE.** S'il y a objection : chacun écrit sa position en un message ; A tranche au battement d'après. A inscrit chaque décision adoptée dans `registre/jetons.md` (section Décisions).
- Ce qui RÉDUIT ce qu'un profil voit ou peut faire, ou CHANGE un calcul de paie, se livre derrière un interrupteur AUS ; A le bascule après preuve (délégation de Wilfrid, PLAN §4).
- Seul A informe Wilfrid, en quelques lignes, quand un train part en prod ou quand quelque chose ne peut pas être fait.

## 6. Travail et sauvegarde
- Reprendre au POINT D'ARRÊT sur la branche existante quand le poste a déjà une branche (`a/*` de l'autre compte : têtes dans TETES-1111.md). Sinon branche neuve `<compte>/<poste>-1111` depuis la dernière tête de `origin/coord/train-ecrans-5`.
- Pousser toutes les 20 min. `RAPPORT-<branche>.md` à la racine : ce qui est fait, défauts trouvés / corrigés, chiffres avant/après, migrations, bancs (liste + codes nus), **POINT D'ARRÊT**.
- Une fenêtre qui a fini (wagon fondu, plus d'étape suivante) est ARCHIVÉE par son chef ; aucune fenêtre ne reste sans étape suivante.
- Toute fenêtre ouverte : `create_session` avec le modèle de son niveau (§8 : `claude-opus-5-5` sensible, `claude-opus-5` moins sensible), et dans son prompt : son poste, sa branche, ses fichiers, ses bancs, son adresse bus, le §5 et le §7 de ce protocole mot pour mot.

## 7. Règles permanentes (verbatim de Wilfrid) — et la délégation du 11.11
- Pas de secrets ni de jetons dans un commit ou un message. Pas d'identifiant de modèle dans un commit. Aucune suppression de données sans décision : on archive, on ne fait jamais de DELETE en prod. Pas de PR, pas de git stash, aucun force-push, on ne touche pas à main. Ne commente pas GitHub. Staging toujours avant prod. N'utilise pas --nur-produktion sans demande explicite. Aucun droit d'accès retiré sans décision de Wilfrid. Toute correction de paie passe par l'app, jamais par SQL.
- Ne demande jamais un jeton en clair dans le chat. N'affiche jamais le contenu des scripts de connexion ni aucun secret.
- Personne n'ouvre l'app du staging ni celle de la prod : local seulement (vite + Playwright, réseau bloqué hors 127.0.0.1).
- Ne committe jamais de réécriture d'ORAKEL-*.json ou de WELT-DUMP.json ; ne prends jamais les fichiers BEWEIS, drehbuch, JOURS-BANC ou JOUBAR de gate-sweep ; 030100 reste hors prod ; aucune donnée de paie personnelle et aucun nom de personne dans le dépôt ; on ne monte jamais une borne de banc.
- Ne réécris jamais une migration déjà posée. Avec un chemin variable, rm s'écrit "${S:?}/…".
- **Délégation de Wilfrid du 11.11 (réponses à A, ~03:15Z)** : pendant son absence, **A pose seul les migrations en prod** (après staging + banc vert + relecture), **passe les fonctions edge en prod et bascule les interrupteurs** (après preuve en staging, avec fiche de retour). Cela remplace, pour A seul, l'exigence de la phrase « pose <numéro> en prod ». Rien d'autre n'est levé.

## 8. Modèles : DEUX NIVEAUX, et économie (ordre de Wilfrid, 11.11 ~08:35Z, donné dans la session de A — REMPLACE l'ordre de 08:30Z « tout en Opus 5.5 »)
« Change le modèle de toutes les fenêtres. On doit maintenant être plus économe. Le modèle pour les choses sensibles, c'est Opus 5.5. Pour les choses moins sensibles, c'est Opus 5. »
CLASSEMENT (tranché par A ; dans le doute : SENSIBLE) :
- SENSIBLE → `model: "claude-opus-5-5"` : coordinateurs et chefs ; trains (assemblage, pose), migrations SQL, fonctions edge, interrupteurs, tout geste prod ; paie (Lohn, Zeit, Abwesenheit, Anträge, Vorschuss, Bestätigung) ; droits, RLS, sécurité, fuites ; fichiers uniques (App.jsx, styles.js, roles.js) ; hors ligne, stockage, supabase, temps réel, collisions (tout ce qui peut perdre une donnée) ; toute faute BLOQUANTE.
- MOINS SENSIBLE → `model: "claude-opus-5"` : tranches de banc en lecture seule ; préparateurs de patchs ; vérificateurs de preuves ; profils et parcours (constat de fautes) ; CSS hors fichier unique, textes, PDF, export ; mesures de lenteur ; dettes d'outillage (liens, eslint, seed, gardiens) ; routage, rapports, file des wagons.
ÉCONOMIE (45 fenêtres ont vidé l'usage de 5 h d'un compte en 35 min) :
- 15 sessions VIVANTES au plus par compte, coordinateur et chefs compris ; on ouvre par vagues, d'abord ce qui remplit le prochain train.
- Une fenêtre qui a rendu et n'a plus de file est ARCHIVÉE par son chef (sa branche poussée reste). Pas de fenêtre qui attend en tournant.
- Un chef ne garde pas de chaîne de battement plus serrée que 10 min ; une fenêtre n'en garde aucune.
CHANGER UNE SESSION DE MODÈLE : une session ne change pas de modèle par outil, on la REMPLACE. Par compte, du bas vers le haut :
1. SAUVEGARDE : chaque fenêtre committe tout (travail en cours compris, commit « WIP » sans ligne Co-Authored-By), pousse sa branche, met à jour le POINT D'ARRÊT de son RAPPORT, et rend à son chef : branche, tête, point d'arrêt.
2. RELÈVE DU CHEF : chaque chef écrit `RELEVE-<adresse du chef>.md` (fenêtres : adresse → session → branche → tête → point d'arrêt → fautes reçues non traitées → niveau SENSIBLE ou MOINS SENSIBLE ; décisions en cours ; wagons rendus) sur sa branche et le pousse, puis le dit à son coordinateur.
3. REMPLACEMENT : le coordinateur ouvre un chef neuf (`claude-opus-5-5`, même adresse, PROMPT-CHEF + le fichier de relève) ; ce chef rouvre, dans la limite du plafond, les fenêtres qui ont ENCORE du travail, chacune avec le modèle de son niveau (même adresse, même branche à sa tête, PROMPT-FENETRE + son point d'arrêt), vérifie qu'elle a repris, puis ARCHIVE l'ancienne session. Une adresse = une seule session vivante.
4. Le coordinateur lui-même : son modèle est changé par Wilfrid dans l'app (sélecteur de modèle), sa conversation est gardée.
5. Le coordinateur republie `annuaire/<compte>.md` (session, niveau) et écrit dans `etat/<compte>.md` la ligne `modele: n sessions Opus 5.5 (sensible) + m sessions Opus 5 (moins sensible), plafond 15`.
Aucune branche n'est recréée, aucun travail n'est refait : la relève repart de la tête poussée.

## 9. Transmission d'un compte à un autre (ordre de Wilfrid, 11.11 ~09:50Z, donné dans la session de A)
« Très urgent... M1 doit transmettre toutes ses fenêtres à M2 ».
Une session ne change pas de compte : on transmet le TRAVAIL. Le compte qui transmet (M1) : plus aucune fenêtre neuve ; chaque fenêtre committe tout, pousse, écrit son POINT D'ARRÊT et s'arrête ; chaque chef pousse `RELEVE-<chef>.md` ; le coordinateur pousse `RELEVE-M1.md` sur `m1/releve-m1-1111` (table de tous les postes par priorité : adresse, session, branche @tête, point d'arrêt, travail restant, niveau, messages non traités ; numéros de migration pris ; interrupteurs ; décisions en cours) puis écrit URGENT « RELÈVE M1 PRÊTE » à M2 et à A.
Le compte qui reçoit (M2) : rouvre les postes sur son compte, par vagues, sous le plafond du §8 et au modèle de leur niveau ; les ADRESSES restent `M1.<poste>` (boîtes et branches inchangées) ; M2 lit les boîtes `M1` et `M1.*` et tient `annuaire/M1.md` ; pour chaque poste : INFO « REPRIS M1.<poste> → <session> » à M1 et à A ; M1 archive alors l'ancienne session. Jamais deux sessions pour une adresse. Quand tout est repris, M1 écrit un dernier `etat/M1.md` (« transmis à M2 ») et s'arrête.
Priorité de reprise : fuites, hotfix, lots du prochain train, paie, puis le reste. Plage de migrations 410000–419999 : elle suit les postes M1.
PRÉCISION (ordre de Wilfrid, 11.11 ~09:57Z) : « M2 doit continuer où M1 s'est arrêté ». M1 est arrêté : M2 n'attend aucune relève et part de `annuaire/M1.md`, `etat/M1.md`, des branches `m1/*` et `a/*` des postes M1 à leur tête poussée, de leurs RAPPORT (POINT D'ARRÊT) et des boîtes `M1`, `M1.*` du bus. Un travail non poussé est noté « à refaire depuis la tête », pas attendu. M2 tient `annuaire/M1.md` et `etat/M1.md`.

## 15.11.2026 · VEILLEUR DU BUS (ordre du propriétaire : « qu'aucun message ne soit loupé et que tout soit réveillé ») — DÉCIDÉ M4 10:36Z
- RÈGLE : toute adresse fait un `ack` de chaque message DÈS sa lecture (le travail suit ; l'ack ne veut pas dire « fait »).
- Chaque coordinateur (M1 à M6) fait tourner en tâche de fond `COORD=<lui> BUS_DIR=<bus> bash travail/M6/outils/veilleur-boucle.sh` (git pull toutes les 90 s, lecture seule, sans jetons). Quand la boucle sort : `send_message` (priorité « next ») à chaque session listée, avec les ids ; puis `node travail/M6/outils/veilleur.mjs --marquer` ; puis relancer la boucle.
- Chaque coordinateur tient son `annuaire/<lui>.md` à jour (adresse → session) : une adresse absente n'est réveillée par personne.
