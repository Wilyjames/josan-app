# P7-LOHN · Lohn entier

## PRÊT, lots 1 à 14 : `c4/app-lohn-1223` @ a0e663b9ebc (base `reprise/c2-h96-tete-1223` @ c8df5beecde)

Toutes les clés neuves sont éteintes : à la pose, aucun montant payé ne change. Le détail est dans `inventaire/P7-LOHN.md`.

## Pour le Chef : une phrase par clé
| Clé | Phrase |
|---|---|
| `lohn:austritt_abwesenheit_1223` | Une personne qui part garde l'Urlaub, le Krank et le Feiertag payés de son dernier mois, et ses heures AZK ne sont plus payées deux fois : elle reçoit plus dans le premier cas, moins dans le second. |
| `lohn:vertrag_ab_datum_1223` | Quand on change un contrat, l'app demande à partir de quand et propose le 1er du mois suivant : la personne garde la paie normale du mois en cours. |
| `lohn:buero_kondition_monat_1223` | Quand on corrige le salaire Büro d'un ancien mois, l'app garde le salaire déjà prévu pour plus tard ; et quand on retire un salaire Büro, les mois d'avant gardent le leur. |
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
- Lot 14 (a0e663b9ebc), heure de Berlin : tout `lohn`, `antraege`, `dokumentation`, les gardes et `t41-le-a`, 5 242 tests, 5 239 verts, 3 rouges :
  - 2 de `agenten-axe-r05-transversal` : délai de 20 s dépassé pendant la suite ; 22/22 rejoués seuls ;
  - 1 `referenzen20` : déjà rouge sur la base.
- Lot 12, heure UTC : tout `lohn`, 3 673 tests, 4 rouges : 3 bancs qui citaient des lignes ou un texte changés par P7 (corrigés au lot 14, verts en heure de Berlin), 1 délai dans `p7-lesung-gefallen` (délai porté à 60 s). Pas rejoué en UTC depuis.
- Bancs voisins hors base de données, 489 fichiers : joués au lot 4 seulement ; leurs rouges sont traités dans les lots 5 à 8.
- Migration : PGlite 2/2.
- App montée au lot 14, profil lohn, données inventées : 9 onglets à 1440 (clair) et 360 px (sombre), aucune erreur en console, aucun refus du serveur. 8 gestes cliqués avant et après, voir l'inventaire.
- **Pas joués** : les bancs voisins avec base de données, staging, un vrai téléphone. Excel : la bibliothèque locale n'est pas celle de la production, les fichiers Excel ne sont donc pas prouvés ici.

## Images
`compte4/captures/p7-lohn/` : les onglets après correction (lot 3), et `clic-*` avant / après du lot 14.

## Compte du soir (23.12.)
Trouvés 26 défauts, corrigés 25, dont 11 derrière une clé éteinte (six clés). Un n'en était pas un. Reste une preuve par vrais clics, et 2 questions au Chef : voir `inventaire/P7-LOHN.md`.
