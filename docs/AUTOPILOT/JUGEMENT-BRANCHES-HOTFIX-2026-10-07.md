# Le jugement des cinq branches jamais fusionnées (clause 298)

Écrit le 07.10.2026 par la fenêtre « Tâches manquantes depuis lundi », worktree
`Temp/josan-inv`, branche `inv-377-hotfix`, mesuré sur `48ddd0f7`.

La clause 298 (01.10.2026) nommait deux branches « prêtes depuis le 29 et le
30.09, jamais jugées ». L'inventaire du 01.10 les listait encore au §5. Le
dépôt en porte cinq, et aucune n'est dans `v2-socle`. Voici le jugement de
chacune, par la mesure et non par la mémoire.

## La méthode

Trois mesures par branche, dans cet ordre. D'abord `git cherry -v v2-socle
<branche>`, qui compare par IDENTITÉ DE PATCH et dit quels commits de la branche
sont déjà dans le socle sous un autre sha. Ensuite, pour chaque commit encore
marqué absent, la recherche de son EFFET dans `v2-socle` : le fichier, la
fonction ou le banc qu'il apportait. Enfin `git diff --stat v2-socle <branche>`,
pour voir combien la branche a pris de retard : toutes les cinq sont parties
d'un socle vieux de plusieurs jours et rendent des centaines de milliers de
lignes de différence, donc aucune ne se fusionne telle quelle.

## Branche par branche

**1. `hotfix-293-eigentum` (f9e0bafe) : RIEN À FAIRE, l'effet est dans le socle.**
`git cherry` marque son unique commit comme DÉJÀ présent. Mesuré en plus :
`src/data/__tests__/wortlaut-293-das-eigentum-ueberlebt-die-tabellen.test.js`
est un fichier suivi de `v2-socle`, et `src/lib/planMerge.js` y porte la boucle
`for (const feld of ["eigentum", "nachweis"])` qui est le remède même. La marque
d'Eigentum survit donc aux deux chemins d'enregistrement. La branche est close.

**2. `hotfix-249-abgerechnet` et `hotfix-249-beurteilt` : SUPERSÉDÉES.**
Deux de leurs quatre commits sont déjà dans le socle par identité de patch. Les
deux autres (`df7deb5c`, la colonne « abgerechnet als » qui ne refuse plus
lettre par lettre, et `e0865fe3`, les bancs S01 et n423) ne le sont pas, mais
leur effet l'est par un AUTRE chemin : `src/legacy/App.jsx` importe aujourd'hui
`NamensWahl` (modules/einsatzsteuerung/components/NamensWahl.jsx) et
`StabilesFeld`, et les commentaires du fichier portent la règle à la ligne 8162,
« NamensWahl demande puis-je poser ceci ? AVANT d'écrire ». La branche de
jugement `hotfix-249-beurteilt` avait d'ailleurs déjà écrit son verdict dans son
dernier commit (8aa3b54c) : v2-socle fusionnée dedans, six conflits tranchés du
côté du socle, « l'arbre résultant est identique à origin/v2-socle ». Les deux
branches sont closes.

**3. `hotfix-229-nachweis` et `agent/hotfix-229-beurteilt` : SUPERSÉDÉES.**
`git cherry` marque `70b997d6` (le cœur du 229) comme absent du socle, mais ses
trois promesses y sont, mesurées une à une dans `v2-socle` :

| Ce que la clause 229 demande | Où c'est, dans `v2-socle` |
| --- | --- |
| La première fonction décompte | `src/modules/lohn/__tests__/wortlaut-229-funktionen-nachweisfest.test.js`, bloc ① « la paie compte sous la première fonction », trois cas |
| Les fonctions actives au damier | `src/modules/lohn/nachweisPdf.js`, `damierGitter`, et le bloc ④ ⑤ du même banc, « le damier imprimé donne une case à 450 même sans heures » |
| Le gabarit vierge téléchargeable | `src/modules/lohn/components/NachweisTab.jsx`, bouton « Leere Vorlage (PDF) » appelant `nachweisLeereVorlagePdf`, et le bloc ⑥ du banc, le PDF vierge relu par pdfjs |

Le banc du 229 compte douze cas dans le socle. La branche d'origine n'apporte
donc plus rien, et sa jumelle de jugement avait déjà résolu ses sept conflits
du côté du socle (36afb3cd). Les deux branches sont closes.

## Ce qui reste, et à qui

Aucune de ces cinq branches ne doit être fusionnée : fusionner l'une d'elles
ramènerait un socle de plusieurs jours en arrière. Il reste un seul geste, et il
n'est pas le mien : leur SUPPRESSION, locale et sur `origin`, est irréversible et
revient à le propriétaire. Tant qu'il ne l'a pas dit, elles restent en place, jugées et
sans effet. Le point 7 de l'inventaire du 07.10 est clos par ce document.

## La sauvegarde, posée AVANT la suppression (07.10.2026)

le propriétaire a dit le 07.10 : « on supprime mais avant on sauvegarde ». Une branche
supprimée ne laisse qu'un reflog, qui vit sur UNE machine et s'efface tout seul
au bout de quelques semaines : ce n'est pas une sauvegarde. Chaque tête est donc
posée sur une ÉTIQUETTE, et les cinq étiquettes sont poussées sur `origin`, où
elles tiennent les objets en vie aussi longtemps qu'elles existent.

| Branche supprimée | Étiquette qui la garde | Tête |
| --- | --- | --- |
| `hotfix-229-nachweis` | `archiv/hotfix-229-nachweis` | `70b997d6` |
| `agent/hotfix-229-beurteilt` | `archiv/hotfix-229-beurteilt` | `734bada9` |
| `hotfix-249-abgerechnet` | `archiv/hotfix-249-abgerechnet` | `15754822` |
| `hotfix-249-beurteilt` | `archiv/hotfix-249-beurteilt` | `8aa3b54c` |
| `hotfix-293-eigentum` | `archiv/hotfix-293-eigentum` | `f9e0bafe` |

Pour en ramener une, un seul geste et rien d'autre :
`git branch <nom> archiv/<nom>`. Les cinq étiquettes ont été vérifiées sur
`origin` par `git ls-remote --tags` AVANT la première suppression.
