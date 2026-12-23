# Lectures demandées, production, 23.12.2026, 14:31 (nombres seulement)

| Fichier | Résultat | Ce que ça veut dire |
|---|---|---|
| `A3-PRORATA-ZAHLEN.sql` | konten_anders 0 · unter_minimum 0 · ohne_vertrag 0 | Allumer `verwaltung:ad4_urlaub_anteilig` ne change aucun compte aujourd'hui et ne met personne sous le minimum légal. Oui après la relecture d'A6. |
| `A3-ARCHIV-ZAHL.sql` | 6 lignes avec un motif | à nettoyer par la migration 20261223520300 (A3) |
| `P7-LOHN-lecture.sql` A, B | 0 | Personne n'est payé après sa sortie, aucune absence perdue le dernier mois |
| `P7-LOHN-lecture.sql` C | 2 personnes, 1 mois chacune, mois ouvert | contrat changé au milieu d'un mois avec un Minijob d'un côté |
| `P7-LOHN-lecture.sql` D | 0 fiche de chantier avec une sortie · 26 sorties au registre | |
| `P7-LOHN-lecture.sql` E | 0 mois clos, 0 rouvert | aucune compensation possible aujourd'hui : c'est le bon moment pour allumer |
| `P7-LOHN-lecture.sql` F | aucun Fixgehalt sous 100 | |
| `SRV2-SCHNELL-magasin.sql` M1 | app_state : 724 clés, 202 MB de texte, dont `file:*` 269 fichiers, 148 MB ; les archives du journal d'octobre 1,6 à 5,4 MB chacune ; base entière 1 291 MB | ce sont les fichiers, pas une photo |
| M2 | 52 fichiers en octobre (39 MB), 121 en novembre (64 MB), 95 en décembre (45 MB) ; PDF 104 MB, photos 42 MB | |
| M3 | aucune photo complète dans `backup:` | ta première idée n'est pas la cause |
| M4 | 14 groupes de fichiers identiques, 25 copies en trop, 20 MB ; 0 fichier sans référence | |
| M5 | `state:dokumente` 2,6 MB pour 1 109 lignes ; `state:msgs` 1,6 MB pour 1 197 | écrits deux fois (magasin et table) |
| `A5-NOTIFY-COORD2.sql` | 141 anciennes cloches, 141 aussi dans la table, 0 manquante | l'ancienne copie peut partir quand A5 veut |
