# P7-LOHN · Lohn entier

## PRÊT, lots 1 à 18 : `c4/app-lohn-1223` @ e7598075239 (base `reprise/c2-h96-tete-1223` @ c8df5beecde). Lots 1 à 17 (6380f5709dd) jugés BON par RECETTE ; lot 18 = trois registres générés, aucun calcul. Réuni par COORD4.

Toutes les clés neuves sont éteintes : à la pose, aucun montant payé ne change. Le détail est dans `inventaire/P7-LOHN.md`.

> `lohn:austritt_abwesenheit_1223` et `lohn:nach_austritt_unbezahlt_1223` s'allument **ensemble**, jamais la première seule. Les sept clés sont relues par RECETTE et attendent le oui du Chef. Pas rejoués par RECETTE : la boîte « Vertrag nicht geändert », le Hinweis krank, l'archivage des Anträge à l'écran.

## Pour le Chef : une phrase par clé
| Clé | Phrase |
|---|---|
| `lohn:austritt_abwesenheit_1223` | Une personne qui part garde l'Urlaub, le Krank et le Feiertag payés de son dernier mois, et ses heures AZK ne sont plus payées deux fois : elle reçoit plus dans le premier cas, moins dans le second. |
| `lohn:nach_austritt_unbezahlt_1223` | Une personne de chantier dont l'Urlaub ou le Krank dépasse sa date de sortie n'est plus payée après cette date : elle reçoit moins, le trop-payé s'arrête. |
| `lohn:vertrag_ab_datum_1223` | Quand on change un contrat, l'app demande à partir de quand et propose le 1er du mois suivant : la personne garde la paie normale du mois en cours. |
| `lohn:buero_kondition_monat_1223` | Quand on corrige le salaire Büro d'un ancien mois, l'app garde le salaire déjà prévu pour plus tard ; et quand on retire un salaire Büro, les mois d'avant gardent le leur. |
| `lohn:vorschuss_grenze_monat_1223` | Quand un Vorschuss passe au mois suivant, l'app regarde ce que ce mois peut payer : la paie ne tombe plus sous zéro, le reste est repris plus tard. |
| `lohn:nachweis_buero_euro_1223` | Le Nachweis du Büro montre le montant vraiment payé ; la paie ne change pas. |
| `lohn:datev_stunden_bezahlt_1223` | Le fichier DATEV ne compte plus les heures de Krank non payées des quatre premières semaines ; aucun euro ne change. |

## À poser par COORD2
1. Migration `20261223460000_lohn_feiertag_namen_1223.sql` (retour dans `supabase/rollback/`) : le profil Lohn peut enregistrer le nom d'un Feiertag. Aucun autre rôle ne change.
2. L'app. Aucun ordre imposé : sans la migration, l'écran dit que le nom n'est pas enregistré.

3. À lancer en lecture seule : `prets/P7-LOHN-lecture.sql`. Elle compte, sans nom ni montant, mois clos et ouverts à part : A les absences payées après la sortie, B celles perdues au dernier mois, C les contrats changés en plein mois avec un Minijob. Essayée sur la base de banc avec des cas inventés : les nombres sont justes.
   Pas comptés : l'AZK versé deux fois (il faut le calcul de la paie), et une condition Büro déjà écrasée (l'ancienne valeur n'est plus dans la base).

## Les nombres et l'ordre d'allumage (A6, 23.12.2026)
`prets/P7-LOHN-lecture.sql` compte maintenant les huit clés : A à F comme avant, G à K en plus. Lecture seule, des nombres, aucun nom, aucun montant.
Essayée sur le monde inventé, dans une transaction en lecture seule, avec 8 personnes et des cas pour et contre : chaque nombre est celui attendu à la main.
« Au plus » : la requête voit les données, pas le calcul de la paie. Un cas compté peut ne rien changer ; un 0 veut dire que personne n'est touché aujourd'hui.
Stand : `geschlossen` = mois clos · `freigegeben` = la paie de cette personne est validée (lu pour J seulement) · `offen vorbei` = mois passé jamais clos · `laufend` = ce mois · `künftig`.

**À savoir avant d'allumer :** la lecture de 14:31 donne 0 mois clos (E). Rien n'est donc figé par une clôture : un ancien mois déjà payé se recalcule quand on le rouvre à l'écran ou qu'on le réexporte. Les cas `offen vorbei` et `freigegeben` sont à regarder un par un, pas seulement le mois en cours.

| Ordre | Clé | Nombre | Ce qu'il veut dire | Allumer si |
|---|---|---|---|---|
| 1 | `lohn:nach_austritt_unbezahlt_1223` | A (lu : 0) | jours d'absence payés après la sortie ; ces personnes recevront **moins** | A = 0 : personne ne bouge |
| 1, même geste | `lohn:austritt_abwesenheit_1223` | B (lu : 0) | absences perdues du dernier mois ; ces personnes recevront **plus**. L'AZK versé deux fois n'est pas compté ici | B = 0 et E sans mois rouvert (lu : 0). Jamais seule |
| 2 | `lohn:datev_stunden_bezahlt_1223` | J | Krank à cheval sur la fin des quatre semaines : moins d'heures sur la ligne 1002, aucun euro | toujours possible ; J vorbei ou freigegeben > 0 : ne pas renvoyer un ancien fichier sans le dire au Steuerberater |
| 3 | `lohn:nachweis_buero_euro_1223` | I1 Fixgehalt · I2 sans Vertragsart · I3 pas Vollzeit et krank | Nachweise du Büro qui peuvent montrer un autre montant ; la paie ne bouge pas. Pas comptée : une personne au Fixgehalt sans heure ni absence ce mois | toujours possible ; un Nachweis déjà remis peut différer du nouveau |
| 4 | `lohn:vorschuss_grenze_monat_1223` | H1 Vorschüsse encore dus · H2 dont le mois est déjà validé | H2 seul change : la prochaine retenue est limitée à ce que le mois suivant peut payer | toujours possible ; H2 = 0 : rien ne bouge aujourd'hui |
| 5 | `lohn:buero_kondition_monat_1223` | G1 plusieurs conditions · G2 condition déjà prévue pour plus tard · G3 jours d'absence avec un Soll autre que 8 h | G2 : personnes dont le salaire prévu serait effacé par une correction, c'est ce que la clé protège. G1 et G3 : le Soll et le compte AZK affichés d'anciens mois peuvent bouger, pas la paie | toujours possible ; G3 > 0 : prévenir que le compte affiché peut changer |
| 6 | `lohn:vertrag_ab_datum_1223` | C (lu : 2 personnes, mois ouvert) | contrat changé en plein mois avec un Minijob : leur paie de ce mois **peut bouger** dès l'allumage | après avoir comparé la paie de ces 2 personnes avant et après, dans l'app |
| 7 | `fix:controlling_jahreslohn_1223` | K : profils, comptes actifs, périodes et Baustellen avec du travail déposé | qui verra d'autres chiffres au Controlling, et sur combien de Baustellen. Gain plus bas, aucune paie touchée | toujours possible ; Baustellen = 0 : rien ne change |

Une clé à la fois, sauf le rang 1 ; relire les nombres juste avant. Revenir : retirer la clé. Le oui du Chef, clé par clé, reste nécessaire.
K compte aussi le Qualitätsmanagement, que la fiche de la clé ne nomme pas : il ouvre la Rentabilität et n'a pas les taux.

## Relu par RECETTE (BON, 6380f5709dd)
Les sept clés : fiches `docs/schalter/lohn-*-1223.md` (règle citée, avant et après). Chaque banc montre d'abord le défaut clé éteinte, puis la correction clé allumée.
Montants avec les clés de la production : `P7_CLES=<fichier de clés> P7_MESURE=<sortie>` devant `p7-austritt-abwesenheit`, `p7-vertrag-ab-datum` et `p7-nachweis-buero-euro`.

## Tests
- Lot 15 (0f0be5e8904) : Lohn, antraege, dokumentation et gardes, Berlin, 5 247 verts sur 5 254 ; Lohn en UTC, 3 689 sur 3 690 ; 489 voisins sans base de données, 10 rouges. Des vrais rouges, corrigés au lot 17 : `ext15-buero-personal` (texte cité) et `kein-freies-identifiant` (un défaut réel, voir l'inventaire).
- Lot 16 (5f6f7d8fcb6) : Lohn, stammdaten et gardes, 4 804 verts sur 4 819.
- Tous les autres rouges sont des délais dépassés pendant les suites, ou un fichier temporaire d'un autre banc : verts rejoués à 6380f5709dd. Sauf `referenzen20`, déjà rouge sur la base.
- **Lohn en UTC (6380f5709dd) : 3 696 verts sur 3 696.**
- **917 bancs de plus qui lisent les fichiers changés : 873 joués, tous verts à la fin** (la moitié à 6380f5709dd, l'autre moitié et tous les rouges rejoués à e7598075239, le lot 18). Un seul vrai rouge, `w2-datenschicht` : la carte Echtzeit ne connaissait pas les nouvelles clés, corrigé au lot 18. Les autres : délais dépassés ou navigateur arrêté faute de mémoire.
- **Pas joués : 44 de ces 917 bancs, exclus par les réglages du projet**, dont 23 avec base de données (PGlite). Le bus disait avant, à tort, qu'ils étaient dans la série.
- Après la réunion de plusieurs fenêtres, refaire : `scripts/echtzeit-karte.mjs`, `scripts/messung-schalter-manifest.mjs`, `scripts/zwilling-fichen-index.mjs`.
- Bancs P7 : 78/78 au lot 15 avec les clés de la production ; l'épreuve au hasard de RECETTE, 0 centime d'écart clés éteintes.
- Douze mois de suite, toutes les personnes d'un monde inventé (40 années au hasard, 480 mois, 2 730 lignes de paie, DATEV et Büro compris), base c8df5beecde contre 0f0be5e8904, clés éteintes : 0 différence. Script : `compte4/captures/p7-lohn/douze-mois.test.js`.
- Mois clos (banc ⑥ de `p7-austritt-abwesenheit`) : jamais rouvert, le mois suivant ne porte rien quand la clé s'allume. **Rouvert une fois**, l'Ausgleich qui existe déjà passe l'écart sur le mois suivant s'il est ouvert (exemple : 512 €). La requête E compte les mois rouverts : à lire avant d'allumer `lohn:austritt_abwesenheit_1223`.
- Lot 14 (a0e663b9ebc), heure de Berlin : tout `lohn`, `antraege`, `dokumentation`, les gardes et `t41-le-a`, 5 242 tests, 5 239 verts, 3 rouges :
  - 2 de `agenten-axe-r05-transversal` : délai de 20 s dépassé pendant la suite ; 22/22 rejoués seuls ;
  - 1 `referenzen20` : déjà rouge sur la base.
- Lot 12, heure UTC : tout `lohn`, 3 673 tests, 4 rouges : 3 bancs qui citaient des lignes ou un texte changés par P7 (corrigés au lot 14, verts en heure de Berlin), 1 délai dans `p7-lesung-gefallen` (délai porté à 60 s). Pas rejoué en UTC depuis.
- Bancs voisins hors base de données, 489 fichiers : joués au lot 4 seulement ; leurs rouges sont traités dans les lots 5 à 8.
- Migration : PGlite 2/2.
- App montée au lot 14, profil lohn, données inventées : 9 onglets à 1440 (clair) et 360 px (sombre), aucune erreur en console, aucun refus du serveur. 8 gestes cliqués avant et après, puis 3 au lot 17, voir l'inventaire.
- **Pas joués** : les bancs voisins avec base de données, staging, un vrai téléphone. Excel : la bibliothèque locale n'est pas celle de la production, les fichiers Excel ne sont donc pas prouvés ici.

## Images
`compte4/captures/p7-lohn/` : les onglets après correction (lot 3), et `clic-*` avant / après du lot 14.

## Compte du soir (23.12.)
Trouvés 33 défauts, corrigés 32, dont 17 derrière une clé éteinte (sept clés). Quatre viennent de la relecture de RECETTE, et cinq étaient dans mes propres clés. Un n'en était pas un. Restent la preuve par vrais clics de cinq gestes (Vorschuss, Sammel-PDF, sortant, DATEV Krank, Excel : bancs seulement) et 3 questions au Chef : voir `inventaire/P7-LOHN.md`.
