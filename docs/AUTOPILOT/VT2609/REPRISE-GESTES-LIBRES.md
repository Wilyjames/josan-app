# VT2609 : reprendre le lauf des gestes libres

Écrit le 13.09.2026 à 17 h 45. Ce fichier existe parce que le lauf a été
interrompu volontairement, et qu'un travail arrêté sans note se perd.

## Ce qui a changé aujourd'hui

Le tableau comptait **80 gestes « frei »**, c'est à dire sans recette. Mesure
faite avant d'écrire : le dépôt en portait **121**, dont une famille entière
écrite exactement pour eux (`rz-frei-<profil>` pour douze profils, `rz-fp-frei`,
les trois sondes du statistiker, `rz-ma-unterweisung`, et `rz-frei` le
répartiteur du Mitarbeiter avec ses vingt-deux sous-faits). Aucune règle de
classement n'y conduisait : elles étaient jouées à la main.

Le manque n'était pas la recette, c'était le **câblage**. Il est posé :

- `1325e7a7` : recours par profil (`FREI_REZEPTE`), trois motifs pour le
  statistiker, un motif pour les quinze Sicherheitsunterweisung ;
- `b2972816` : les neuf gestes composites du Mitarbeiter, décomposés en
  sous-faits.

**80 → 9 → 0.** Plus aucun geste du Drehbuch n'est sans recette.

Deux défauts d'instrument trouvés en chemin et corrigés dans le même commit :
un pas porte désormais un `teil` (identifiant `<geste>#<teil>`, sans quoi
plusieurs sous-faits du même homme sous la même recette rendaient des lignes de
même clef et la dernière effaçait les autres) ; et `klassifizieren` reçoit
enfin le **jour** du geste, qu'il ne connaissait pas, ce qui faisait partir les
sous-faits sans leur date, en silence.

## Où en est le jeu sur le staging

Trois verdicts acquis, tous PASS, inscrits au registre :

| geste | durée |
|---|---|
| `2026-09-25` projektmanager | 72 s |
| `2026-09-24` master, Diagnose D0 | 340 s |
| `2026-09-24` gf, Morgen-Digest et 20 Ziele | 82 s |

Il reste **64 lancements**. Le quatrième (`2026-09-24` teamleiter) a été
interrompu en vol : il n'a écrit aucun verdict, donc il se rejouera.

## Pourquoi le lauf a été arrêté

josan-app-6e a trouvé la cause de la lenteur du premier chargement : le tableau
des traductions partait au démarrage, 2 546 ko bruts pour cinq langues, alors
que les clés de l'application **sont** l'allemand. Il l'a rendu paresseux, après
avoir comparé 36 597 clés pour prouver qu'aucune traduction ne change.

Une bascule au milieu du lauf aurait mis la moitié des verdicts sur l'ancien
paquet et l'autre sur le neuf, dans le même registre et sous les mêmes
identifiants, sans que rien ne dise lequel. Wilfrid a tranché pour la vitesse
tout de suite ; le lauf a donc cédé le passage et se rejouera **entier sur un
seul paquet**, ce qui vaut mieux que deux moitiés.

## Comment reprendre

Une seule commande, détachée. Le pilote **reprend tout seul** : un trio
jour / profil / famille déjà tout vert est sauté, et il le dit.

```bash
node "C:/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/9a22ac69-464d-467f-9e46-793ca2002e71/scratchpad/jouer-frei.mjs"
```

Il joue en **série**, un Chrome à la fois : deux Chrome du même profil qui
écrivent en même temps se marchent dessus, et la mémoire de ce poste ne tient
pas huit navigateurs. Chaque lancement est borné par `--familie`, donc les
centaines de pas déjà verts de la campagne ne sont pas retouchés. Le journal
s'écrit à côté, `jouer-frei.log`.

Si le dossier temporaire a disparu, le plan se refabrique : il ne fait que
retenir, pour chaque jour, les familles nées de ce câblage
(`frei-*`, `*-frei`, `ma-unterweisung`, `ma-frei-*`).

## Ce qu'il faut attendre, et qui n'est pas un échec

- Les **quinze `ma-unterweisung`** rendront un refus **motivé** : aucune porte
  côté Mitarbeiter ne joue la Sicherheitsunterweisung. C'est vérifié au code, et
  écrit dans l'en-tête de la recette. Un refus qui dit pourquoi est un résultat.
- Un sous-fait rendra **BLOCKED** si un homme porte deux cartes le même jour.
  C'est voulu : on lui a appris à ne pas tirer au sort, et le refus nomme les
  cartes vues ainsi que les paramètres qui trancheraient.
- Le geste `2026-10-07|master|0` reste **BLOCKED sans toucher à la page** : il
  porte le nettoyage par le manifeste, et Wilfrid a demandé que les données de
  test ne soient pas effacées.

## La césure, et contre quel paquet on mesure

Le lauf a été coupé une seconde fois à **18 h 58 Z** pour laisser passer le
correctif de lenteur de josan-app-6e, puis relancé **entier** sur le paquet
neuf. Tout ce qui sera mesuré à partir de là l'est contre un seul build.

| fait | valeur |
|---|---|
| bascule staging | `2026-09-13T18:06:02Z` |
| bascule production | `2026-09-13T18:06:37Z` |
| build | `index-D7oI3j0T.js`, commit `73ba7519` |
| version staging | `1127b04b-3f9e-4377-ba44-cb69a1b10e5e` |
| version production | `e0b822db-4516-4463-907a-68a12b2f8316` |

Vérifié **par le contenu** avant de relancer, et non par le nom : le staging
sert bien `index-D7oI3j0T.js`, en `text/javascript`, 2 990 976 octets, donc pas
le repli SPA. Les deux garde-fous ont parlé avant le départ : les deux mondes,
et les deux clefs distinctes.

Les sept verdicts d'avant la césure ont été pris sur le paquet précédent
(`2Z_L8094`). Ils restent valides — aucun ne touche à l'affichage ni aux
traductions — mais s'ils devaient être comparés à du neuf, c'est ici qu'il faut
le lire.

## Avant de reprendre

Vérifier contre quel build on mesure. Le lauf doit être **entier sur un seul
paquet** : comparer le build servi au commit avant de lancer, et ne pas
redéployer pendant. Le bord met **plus de quatre minutes** à servir un paquet
neuf : relancer trop tôt mesure l'ancien.

## Le seul constat qui pourrait viser l'application

`2026-09-24|verwaltung|0` : « la matrice des dossiers ne relit que 10 des 15
Mitarbeiter ». Ne pas trancher au jugé. La question se règle en **une** mesure :
compter les lignes rendues dans le DOM **et** ce que la requête a rendu.

- l'écran porte 15 lignes et la recette n'en lit que 10 → c'est la recette
  (défilement, virtualisation, ou un sélecteur qui s'arrête à la première table) ;
- l'écran n'en porte que 10 → c'est l'application ou la porte.

Le BLOCKED motivé est la bonne réponse en attendant.
