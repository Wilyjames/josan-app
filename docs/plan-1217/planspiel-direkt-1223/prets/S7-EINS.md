# S7-EINS · Josan et le jumeau, une seule tête

**PRÊT POUR LA RÉUNION (réception à faire)** · `c4/smart-josan-eins-1223` @ b5d402101da · base `reprise/c2-h96-tete-1223` @ c8df5beecde + socle de Z0 @ 3efb0a2df91 · clé `josan:zwilling_eins_1223`, éteinte · aucune migration.

**Ordre de pose :** 1. la réunion ; 2. le patch de page `prets/S7-EINS-josan-seite.patch` (COORD2) ; 3. la clé, seulement si `planspiel:fassung_1223` est allumée.
Sans le patch, les réponses marchent, mais le doigt ouvre la ville sans ouvrir le cas, et la question posée dans la ville n'apporte pas le cas ouvert.

## Ce que la personne voit, clé allumée
| Question à Josan | Réponse |
|---|---|
| « Was brennt heute? » | Combien de cas bloqués et ouverts, les premiers nommés : heures, Frist, ce qui manque, le Weg A |
| « Wer kann einspringen? » | Les Wege du cas : personne, heures, véhicule, trajet, lit, Nachweis, expérience connue |
| « Was passiert, wenn … ausfällt? » | Joué par le moteur de la page, en simulation : les Schichten ouvertes, les heures, le meilleur remplacement, et si lui aussi manque |
| 31 questions à un chiffre | Le chiffre de l'écran de la ville, et les premières lignes |
| « Was haben wir entschieden, und was wurde daraus? » | La mémoire de la ville (`Z_ged`, `ENTSCHIEDEN`), sans deuxième mémoire |
| « Was liegt bei mir? » | La liste de Z0 (`wasLiegtBei`), mêmes lignes, même ordre |

- Un doigt sur « Im Planspiel öffnen » ouvre CE cas ou CET Ausfall. « Zurück » ramène à Josan.
- « Frage an Josan » dans la ville : la question arrive avec le cas ouvert, rien n'est envoyé tout seul.
- **Rien n'est écrit** par une question. « nicht gelesen » est dit, jamais remplacé par 0. Une lecture gardée d'un autre jour dit sa date.
- Pas de modèle d'IA : des phrases reconnues. Une autre tournure passe par le Josan d'hier.
- Clé éteinte : le Josan d'hier, rien du jumeau n'est chargé (mesuré).

## Qui
- La ville (« brennt », « einspringen », « wenn », chiffres, mémoire) : seulement qui peut l'ouvrir aujourd'hui, donc Geschäftsführung et Administrator.
- « Was liegt bei mir? » : tous les profils du bureau. Le Mitarbeiter garde sa réponse d'hier. Paie : un nombre, jamais un détail.

## Joué
| Quoi | Résultat |
|---|---|
| `lib/assistent`, `lib/smart`, `modules/smart` | 1991 verts |
| `modules/assistent`, `planspielFassung`, `zwillingNeu`, `zwillingRegler` | 3198 verts, 11 « todo » |
| Un test par question à chiffre, contre les nombres lus à l'écran de la page dans un navigateur | 31 sur 31 (compris dans les 3198) |
| App montée, données inventées, clés de la prod H96 : 360 clair, 768 clair, 1440 sombre | tout vert, code final |
| 1440 clair ; clé éteinte à 360 | verts, joués trois petits commits avant la fin |

**Pas joué :** la suite entière du dépôt ; le vrai serveur ; un vrai téléphone ; les autres profils que la Geschäftsführung dans l'app montée ; le socle 5 de Z0 (5671be67b37), arrivé après ma réunion.

## Vitesse (banc, une mesure par ligne et par format)
- Première réponse, rien encore gardé : 6 à 11 s. **Le but des 2 s n'est pas tenu dans ce cas** ; Josan dit « Ich schaue in den Zwilling … ». La lecture part dès qu'on touche le champ.
- Ensuite : 0,2 à 1,2 s. Si la ville a déjà été ouverte, sa dernière lecture sert d'abord, avec son heure.
- Ouvrir la ville sur le cas : 2,4 à 6 s.

## À faire par d'autres
1. **COORD2 :** poser le patch de page, puis rejouer `node scripts/planspiel-direkt-1223/josan-gleich.mjs <muster> --schreiben` à chaque nouvelle page construite (les nombres de l'écran y sont relus).
2. **Fichier d'un autre :** une ligne de style ajoutée dans `src/modules/assistent/premium/teil-gespraech.js` (cartes du jumeau en une colonne).
3. **S2, à vérifier :** un ordre exécuté par Josan hors d'un Ablauf n'apparaît peut-être pas dans la mémoire `ENTSCHIEDEN`.
4. **Propriétaires de l'onglet « Heute » de Josan et de sa bande :** ils ne lisent pas encore la liste de Z0.
5. **Z0 :** « LV-Wächter … (geleistet, LN, offene RE) » n'a que « Öffnen » comme bouton et parle en abrégés ; Josan le répète tel quel.

## Images (noms inventés)
`docs/plan-1217/compte4/captures/zwilling-1223/s7-eins-*.jpg` : avant `s7-eins-vorher-360-*`, après en 360, 768 et 1440 sombre. La ville du banc est arrêtée au 22.12., 14:03 : d'où « vom 22.12.2026 ».
