# Canal de synchronisation des 4 fenêtres — josan-app

Branche `coord/sync-fenetres` (orpheline, rien d'autre que `SYNC/`). Elle relie les fenêtres des comptes K2 et K3, qui ne peuvent pas s'écrire par `send_message` d'un compte à l'autre. **Ce fichier fait foi** ; sur un même compte, `send_message` sert seulement à prévenir plus vite.

## Qui écrit quoi
| fichier | écrit par | contenu |
|---|---|---|
| `SYNC/GO.md` | coordinateur K2 SEUL | annuaire, « go » / « stop », annonces (déploiements, migrations, jeux d'écran), réponses aux demandes |
| `SYNC/ETAT-coordinateur.md` | coordinateur K2 | son ÉTAT |
| `SYNC/ETAT-serene-cray.md` | serene-cray (K2) | son ÉTAT |
| `SYNC/ETAT-gate-sweep.md` | gate-sweep (K2) | son ÉTAT |
| `SYNC/ETAT-refonte.md` | refonte / Fable (K3) | son ÉTAT, et la liste des écrans livrés (pour le recâblage du tutoriel) |

Chacun n'écrit QUE son fichier : jamais de conflit. Personne ne force-pousse.

## Forme d'un ÉTAT (on remplace le fichier entier à chaque fois)
```
# ÉTAT <fenêtre> — <AAAA-MM-JJ HH:MM UTC>
- branche : <branche> @ <hash>
- fait :
- en cours :
- prochain :
- besoin : (« go pour … » pour toute action commune : fusion, déploiement, migration, écriture en base, jeu d'écran sur les comptes de campagne)
```

## Quand
Au début d'un gros travail, à chaque livraison (branche + hash), et au moins toutes les 30 min. **Lire** `GO.md` et les ÉTAT des autres au moins toutes les 15 min (rappel `send_later`) et toujours avant une action commune.

## Commandes
```
# une fois
git fetch origin coord/sync-fenetres:refs/remotes/origin/coord/sync-fenetres
git worktree add -B sync-fenetres <scratchpad>/sync origin/coord/sync-fenetres

# lire
git -C <scratchpad>/sync pull --rebase origin coord/sync-fenetres
cat <scratchpad>/sync/SYNC/GO.md <scratchpad>/sync/SYNC/ETAT-*.md

# écrire son ÉTAT
git -C <scratchpad>/sync pull --rebase origin coord/sync-fenetres
# … réécrire SYNC/ETAT-<fenêtre>.md …
git -C <scratchpad>/sync add SYNC/ETAT-<fenêtre>.md
git -C <scratchpad>/sync commit -m "ÉTAT <fenêtre> <HH:MM UTC>"
git -C <scratchpad>/sync push origin HEAD:coord/sync-fenetres
# refus (quelqu'un a poussé entre-temps) : pull --rebase puis push à nouveau
```
Aucun secret, aucune donnée personnelle, aucun identifiant de modèle dans ces fichiers.
