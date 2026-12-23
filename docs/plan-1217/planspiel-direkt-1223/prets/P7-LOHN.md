# P7-LOHN · Lohn entier

## PRÊT, lots 1 à 12 : `c4/app-lohn-1223` @ 3ac2557ec0e (base `reprise/c2-h96-tete-1223` @ c8df5beecde)

Toutes les clés neuves sont éteintes : à la pose, aucun montant payé ne change. Le détail est dans `inventaire/P7-LOHN.md`.

## Pour le Chef : une phrase par clé
| Clé | Phrase |
|---|---|
| `lohn:austritt_abwesenheit_1223` | Une personne qui part garde l'Urlaub, le Krank et le Feiertag payés de son dernier mois, et ses heures AZK ne sont plus payées deux fois : elle reçoit plus dans le premier cas, moins dans le second. |
| `lohn:vertrag_ab_datum_1223` | Quand on change un contrat, l'app demande à partir de quand et propose le 1er du mois suivant : la personne garde la paie normale du mois en cours. |
| `lohn:buero_kondition_monat_1223` | Quand on corrige le salaire Büro d'un ancien mois, l'app garde le salaire déjà prévu pour plus tard au lieu de l'effacer. |
| `lohn:vorschuss_grenze_monat_1223` | Quand un Vorschuss passe au mois suivant, l'app regarde ce que ce mois peut payer : la paie ne tombe plus sous zéro, le reste est repris plus tard. |
| `lohn:nachweis_buero_euro_1223` | Le Nachweis du Büro montre le montant vraiment payé ; la paie ne change pas. |
| `lohn:datev_stunden_bezahlt_1223` | Le fichier DATEV ne compte plus les heures de Krank non payées des quatre premières semaines ; aucun euro ne change. |

## À poser par COORD2
1. Migration `20261223460000_lohn_feiertag_namen_1223.sql` (retour dans `supabase/rollback/`) : le profil Lohn peut enregistrer le nom d'un Feiertag. Aucun autre rôle ne change.
2. L'app. Aucun ordre imposé : sans la migration, l'écran dit que le nom n'est pas enregistré.

## À relire par RECETTE
Les six clés : fiches `docs/schalter/lohn-*-1223.md` (règle citée, avant et après). Chaque banc montre d'abord le défaut clé éteinte, puis la correction clé allumée.
Montants avec les clés de la production : `P7_CLES=<fichier de clés> P7_MESURE=<sortie>` devant `p7-austritt-abwesenheit`, `p7-vertrag-ab-datum` et `p7-nachweis-buero-euro`.

## Tests
- Joués au lot 10 (315c749549c), heure de Berlin : tout `lohn`, `antraege`, `dokumentation` et 24 fichiers de gardes, 5 185 tests. 5 177 verts, 8 rouges :
  - 4 bancs qui citent des lignes que P7 a changées : relus au lot 12b, verts ;
  - 3 de `agenten-axe-r05-transversal` (délai de 20 s dépassé pendant la suite) : 22/22 rejoués seuls ;
  - 1 `referenzen20` : déjà rouge sur la base.
- Bancs voisins du Lohn, hors base de données, joués au lot 4 : 489 fichiers. Leurs rouges sont traités dans les lots 5 à 8.
- Bancs P7 en UTC : 52 verts, 1 délai dépassé, rejoué trois fois vert.
- Migration : PGlite 2/2.
- App montée au lot 3, profil lohn, données inventées, 1440 et 360 px : les 9 onglets s'ouvrent, aucune erreur en console, aucun refus du serveur.
- **Pas joués** : la suite entière après les lots 11 et 12 (seulement leurs bancs), toute la suite Lohn en UTC, les bancs voisins avec base de données, l'app montée après le lot 3, de vrais clics, staging. Excel : la bibliothèque locale n'est pas celle de la production, les fichiers Excel ne sont donc pas prouvés ici.

## Images
`compte4/captures/p7-lohn/` : les onglets après correction, à 1440 et 360 px. Les images d'avant manquent encore.

## Compte du soir (23.12.)
Trouvés 26, corrigés 22 (dont 9 derrière une clé éteinte), restants 4, questions 2 : voir `inventaire/P7-LOHN.md`.
