# Les cinq branches hotfix, jugées le 07.10.2026 (clause 392), suppression à faire par Wilfrid

Ordre de Wilfrid, 07.10.2026 : « decide et fais toi meme ». Jugement de la fenêtre « Tâches manquantes depuis lundi » dans `docs/AUTOPILOT/JUGEMENT-BRANCHES-HOTFIX-2026-10-07.md` (commit 2e592f50), par identité de patch et par effet : les cinq sont supersédées par `v2-socle`. Décision prise : les supprimer. La suppression elle-même (worktrees, branches locales, branches distantes) a été REFUSÉE par le classifieur de la session qui exécute ce travail ; elle reste donc à Wilfrid, avec les commandes ci-dessous. Les sha restent dans le reflog du dépôt et ici, pour qu'un retour soit possible.

| Branche | Dernier sha | Worktree | Pourquoi close |
| --- | --- | --- | --- |
| hotfix-293-eigentum | f9e0bafe | Temp/josan-hotfix-293 | commit déjà dans le socle par identité de patch ; planMerge.js porte le remède |
| hotfix-249-abgerechnet | 15754822 | Temp/josan-hotfix-249 | effet dans le socle par NamensWahl et StabilesFeld |
| hotfix-249-beurteilt | 8aa3b54c (locale seule) | aucun | sa propre fusion dit « identique à origin/v2-socle » |
| hotfix-229-nachweis | 70b997d6 | Temp/josan-hotfix-229 | les trois promesses du 229 sont dans le socle, banc à douze cas |
| agent/hotfix-229-beurteilt | 734bada9 | .claude/worktrees/agent-a21a421ef0bf1f9d0 | jumelle de jugement du 229, conflits résolus du côté du socle |

Rien de ces branches n'est à reporter. Ce qui en manquerait un jour se retrouve par `git reflog` et par les sha ci-dessus.

## Les commandes, pour Wilfrid, depuis `C:\Users\wilfr\josan-app`

```bash
git worktree remove --force "C:/Users/wilfr/AppData/Local/Temp/josan-hotfix-229"
```

```bash
git worktree remove --force "C:/Users/wilfr/AppData/Local/Temp/josan-hotfix-249"
```

```bash
git worktree remove --force "C:/Users/wilfr/AppData/Local/Temp/josan-hotfix-293"
```

```bash
git worktree remove --force "C:/Users/wilfr/josan-app/.claude/worktrees/agent-a21a421ef0bf1f9d0"
```

```bash
git branch -D hotfix-229-nachweis agent/hotfix-229-beurteilt hotfix-249-abgerechnet hotfix-249-beurteilt hotfix-293-eigentum
```

```bash
git push origin --delete hotfix-229-nachweis agent/hotfix-229-beurteilt hotfix-249-abgerechnet hotfix-293-eigentum
```
