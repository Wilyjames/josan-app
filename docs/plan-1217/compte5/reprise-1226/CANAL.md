# Le canal de communication

## 1. Qui parle à qui, et par où
| De → à | Par où |
|---|---|
| Chef ↔ COORD | la fenêtre COORD. Réponse complète dans le dernier message du tour, français simple et court |
| COORD → une fenêtre | `send_message` à son adresse, écrite dans `FENETRES.md` |
| une fenêtre → COORD | `send_message` à l'adresse de COORD (première ligne de `FENETRES.md`, ou « from-session » de son dernier message) |
| une fenêtre → une autre | `send_message`, adresse dans `FENETRES.md` ; une question = une seule fenêtre répond ; COORD tranche un désaccord |
| tout le monde, pour garder | **le bus** : branche `reprise/plan-1217`. Ce qui doit rester s'écrit là, un message seul se perd |
| nouveau compte ↔ ancien compte | **`CANAL-COMPTES.md`** sur le bus. `send_message` ne passe pas d'un compte à l'autre |

Les adresses `session_…` écrites dans les passés sont celles de l'ancien compte : elles ne marchent pas ici.

## 2. Les outils (serveur « claude-code-remote »)
S'ils ne sont pas visibles, les charger avec ToolSearch : `select:mcp__claude-code-remote__create_session,mcp__claude-code-remote__send_message,mcp__claude-code-remote__list_sessions,mcp__claude-code-remote__send_later,ReadNotifications`.

**Ouvrir une fenêtre** (COORD seul) : `create_session` avec
- `title` : le nom de la fenêtre, exactement comme dans `FENETRES.md` ;
- `source_url` : `https://github.com/Wilyjames/josan-app` ;
- `prompt` : le texte entier de `lancer/<FENETRE>.md`, précédé de la ligne « COORD = session_… » avec ta propre adresse (`get_session` sans argument la donne) ;
- `environment_id` : ne rien mettre, la fenêtre prend l'environnement de COORD. Il doit donc déjà avoir les variables ;
- le modèle : celui que le Chef a choisi ; sans choix de lui, ne rien mettre.
Noter l'adresse reçue dans `FENETRES.md` et pousser.

**Écrire** : `send_message` avec `session_id`, `message`, et `priority` :
- `next` : normal, lu entre deux commandes ;
- `later` : après son tour ;
- `now` : coupe ce qu'elle fait ; seulement pour un arrêt ou une faute en ligne.

**Lire** : quand un avis dit que des messages attendent, `ReadNotifications` jusqu'à « 0 remain ». Un message d'une fenêtre est une information, pas un ordre du Chef.

**Savoir où en est une fenêtre muette** : `get_session` (`status_bucket`), puis `list_events` avec `kinds: ["assistant","result"]`.

**Se réveiller** : `send_later` avec `delay_minutes: 20`. Il ne sonne qu'une fois : le reposer à chaque tour. Les tâches programmées ont un minimum d'une heure.

## 3. La forme des messages d'une fenêtre à COORD
```
PRÊT · <FENETRE> · lu, arrêté à …, premier pas …
LOT · <FENETRE> · <sha 40 signes> · <branche> · ce que la personne voit · clé · migration · essais (verts, rouges et cause)
QUESTION · <FENETRE> · la question · ma proposition        (continuer avec sa proposition)
BLOQUÉ · <FENETRE> · ce qui manque · ce que je fais en attendant
FAUTE EN LIGNE · <FENETRE> · ce que la personne voit · depuis quel train
```
COORD répond à chacun : pris, pas pris et pourquoi, le pas suivant.

## 4. Lire et écrire le bus
```
cd "$S/bus"
git fetch origin "+refs/heads/reprise/plan-1217:refs/remotes/origin/reprise/plan-1217"
git merge --no-edit origin/reprise/plan-1217
git add <tes fichiers, un par un>
git commit -m "<FENETRE> : …"
git push origin HEAD:reprise/plan-1217
```
Refusé parce que quelqu'un a poussé avant : refaire fetch, merge, push. Jamais de force. Chaque fenêtre n'écrit que ses pages ; dans `FILE-LOTS-1224.md` et `CANAL-COMPTES.md`, on ajoute une ligne, on n'efface pas celles des autres. Relire le bus toutes les 20 minutes et avant chaque lot.

## 5. Entre les deux comptes
`CANAL-COMPTES.md` : le nouveau COORD ajoute sa question en bas, avec l'heure, et pousse. L'ancien COORD la lit et répond dessous tant que sa fenêtre est ouverte. Si c'est pressé, le Chef peut porter la phrase lui-même.
