# Team, Wily, Smart et Zwilling : une seule application (ordre du Chef, 26.12. 15:06)

**Ses mots :** « Wily doit continuellement être entraîné. Je veux que l'intégration entre Team, Wily, Smart et Zwilling soit optimisée. Une intégration complète et totale entre toutes les applications. Quand on est dans une application, on doit savoir qu'il y a la possibilité de continuer dans l'autre. Smart, Team, Wily et Zwilling doivent être interconnectés, unifiés. »

## Ce que la personne doit voir
1. Devant une chose (Person, Schicht, Baustelle, Kunde, Fahrzeug, Nachweis, Beleg, Aufgabe), elle voit où elle peut continuer : Smart, Team, Wily, Zwilling.
2. Un appui ouvre l'autre application **sur la même chose et la même date**, jamais sur sa page d'accueil.
3. Un appui ramène là d'où elle vient, au même endroit.
4. Ce qui est fait dans l'une se voit dans les trois autres ; le même nombre partout.

## Ce qui existe déjà : le prolonger, ne pas refaire
- `src/components/loesen/ZwillingHier.jsx` et `ImZwilling.jsx` : « Im Zwilling ansehen ».
- « Verbunden », les huit objets, un clic mène à l'endroit exact : lot S4-VERBUNDEN du 23.12., en ligne.
- `src/lib/zwilling/loesen/*-tueren.js` : les portes ; `eineLage` (SMART-2) : le même nombre partout.

## Qui fait quoi
| Fenêtre | Travail |
|---|---|
| SMART-3 (mène) | Le tableau des 12 passages (de chaque application vers les trois autres), par sorte de chose : existe / manque. Puis l'élément commun et l'adresse commune (chose, date, retour). Le côté Smart. Réunit les lots en un seul sha. |
| JUMEAU-2 | Côté Zwilling : arriver sur la bonne chose, repartir vers Smart, Team, Wily |
| MA-3 | Côté Wily : ses réponses et ses cartes proposent la suite dans les trois autres ; Wily comprend « zeig mir das im Zwilling », « schreib das ins Team » |
| MA-1 | Côté Team : depuis un message ou une conversation vers la chose, et la chose jointe à un message que la personne envoie elle-même |
| Z3 | Le banc : les 12 passages, chaque profil, 390 et 1440, aller et retour |

Chacun finit d'abord le lot qu'il a en main. SMART-3 donne le tableau et l'élément commun en premier ; les autres s'y branchent.

## Déjà dit par le Chef, valable ici
Entête, menu, navigation et droits : on n'y touche pas, les passages sont dans le contenu. Aucun bouton renommé. Rien de caché. Un profil ne voit que les passages vers ce qu'il a déjà le droit d'ouvrir. App en allemand. Premium, images avant la production. Aucun message ne part seul.

## Wily : entraînement sans arrêt
| Fenêtre | Travail |
|---|---|
| FONCTIONS-1 | Un élève est toujours en apprentissage ; dès qu'un tour finit, le suivant part. Les états intermédiaires sont mis à l'abri. |
| S1, S2, MA-3 | Phrases neuves, dont celles sur les passages entre les quatre applications ; jamais celles du juge |
| Z0 | Juge chaque élève sur des phrases jamais apprises ; meilleur : TEST ; pas meilleur : l'ancien reste |
| COORD | Le compte à chaque tour |
