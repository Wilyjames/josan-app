# VT2609 : le lauf des gestes libres, joué et clos

## Résultat, mesuré au registre le 13.09 à 20 h 45

Le lauf est **allé au bout**. 63 lancements joués, 4 sautés parce que déjà
verts, et surtout : **plus aucun pas sans verdict**.

| état | pas |
|---|---|
| PASS | **36** |
| BLOCKED | 52 |
| FAIL | 8 |
| sans verdict | **0** |

Ce matin, ces 80 gestes étaient comptés « frei », donc hors du compte, et
personne ne pouvait dire ce qu'ils valaient. Ce soir, chacun porte un verdict
et un motif.

**Les 52 BLOCKED ne sont pas 52 défauts**, et c'est le point le plus important
de ce registre. Ils se rangent en quatre familles, détaillées plus bas : le
geste n'a pas d'objet au moment où on le joue, le cahier l'attribue à un profil
qui n'en a pas la porte, la chaîne traverse un mur de droits volontaire, ou la
recette refuse de conclure sur une couverture partielle. Les lire comme des
défauts de l'application serait une erreur de lecture.

## Ce qu'il faut regarder en premier, dans cet ordre

1. **Le mois clos qui accepte une correction.** `2026-10-04|lohn|0` : septembre
   est fermé, et une correction sur le Büro a été **acceptée sans message
   « geschlossen »**. Deux lectures, toutes deux fautives : soit l'écriture est
   passée et un mois payé peut encore bouger, soit elle a été refusée sans le
   dire. Une mesure tranche : fermer septembre, corriger le Büro, regarder si
   la valeur bouge en base.
2. **La matrice des dossiers, 10 des 15.** Cinq mesures identiques, cinq jours
   différents, machine chargée et machine reposée. Et ce contrôle est le
   **préalable des six gestes de la Verwaltung** : le corriger en débloque six.
3. **La révocation de droit en session vivante.** `2026-09-29|gf|5` : le
   contrôle ne conclut pas, son motif est une disjonction. C'est une propriété
   de sécurité, elle mérite un contrôle qui tranche.
4. **Les coûts à +5 010 €.** `2026-10-07|statistiker|0` : le produit tombe au
   centime (189 300,00 €), les coûts dépassent (135 840 contre 130 830).
   Vérifier d'abord l'oracle contre les sept dates de carburant déplacées le
   13.09 : l'écart vient peut-être de cette correction.

## Les défauts d'instrument connus, à corriger avant de rejouer

- **La barre latérale cliquée trop tôt.** Trois profils ont rendu « aucune
  entrée n'est active après le clic », et le projektmanager a réussi puis
  échoué **le même soir**. La corrélation avec la durée est franche : 72 s
  quand ça passe, 323 à 336 s quand ça échoue. Attendre une **condition**, pas
  un délai. Ce défaut a produit au moins une cascade (`2026-10-06|gf|3` échoue
  parce que le geste du projektmanager n'a rien déposé).
- **Le Fuhrpark n'a jamais reçu sa clé.** `rz-fp-frei` s'aiguille sur un
  paramètre `was` (`panne`, `tuev-sb`, `ereignis-tuev`, `nachuntersuchung`) que
  le recours par profil ne transmet pas : ses trois gestes rendent « geste
  undefined inconnu ». Leçon : le recours générique ne vaut que pour les
  recettes qui reconnaissent leurs jours seules. Écrire trois motifs, comme
  pour le statistiker, dont les trois gestes ont atteint leur recette.
- **Tausch accepté par le mauvais homme.** `tausch_akzeptieren` est joué sous
  M01, qui est celui qui a **demandé** l'échange. Personne n'accepte sa propre
  demande. La décomposition doit retenir le collègue désigné à l'aller pour le
  faire agir au retour. La convention « quand le cahier ne nomme personne, c'est
  M01 » est juste pour un geste solitaire, fausse dès que deux personnes sont en
  relation.
- **Des motifs qui ne tranchent pas.** Plusieurs refus composites disent « un
  des trois volets ne se relit pas » sans dire lequel, ou énumèrent deux causes
  possibles sans choisir. Le modèle à suivre est `rz-frei-lnb` du 03.10, qui
  rend un statut par volet : « abgelehnt BLOCKED · deuxième refus BLOCKED ·
  reopen PASS · Sakra PASS ».

## Ce que le cahier demande et que l'application ne donne pas

Six lignes du Drehbuch attribuent un geste à un profil qui n'en a pas la porte,
et ce ne sont pas des défauts : l'Aushang demandé au Material, la Klärung LN
demandée au LNB, le renouvellement de document demandé au Mitarbeiter, la
suppression de rapports demandée au Teamleiter (réservée à la direction, et
c'est une garde voulue), et deux chaînes qui traversent le mur entre celui qui
facture et celui qui mesure la rentabilité.

**Une chaîne qui traverse plusieurs métiers ne se vérifie pas sous un seul
profil.** Ces gestes demandent deux comptes, ou deux recettes.

Et deux lignes divergent du sol : l'Ausfall de M13 le 03.10 alors qu'il
travaille, et une Rechnung storniert que le monde ne porte pas. « Le sol fait
foi » : c'est le cahier, ou le générateur, qui s'aligne.

---

# Reprendre le lauf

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
identifiants, sans que rien ne dise lequel. le propriétaire a tranché pour la vitesse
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
  porte le nettoyage par le manifeste, et le propriétaire a demandé que les données de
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
