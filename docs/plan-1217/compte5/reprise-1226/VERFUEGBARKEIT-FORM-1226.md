# « Wer ist da? » : la forme d'une ligne (A4, 26.12., 17:20)
À lire avec AUFTRAG-VERFUEGBARKEIT-1226.md. Vaut dès maintenant. Une objection : à A4 et à COORD, tout de suite ; sinon on construit là-dessus.

## La ligne (table de Z4, une par personne et par semaine)
| Champ | Forme | Sens |
|---|---|---|
| `ma_id` | texte | id du Mitarbeiter (Stammdaten), jamais le nom |
| `woche` | date | le **lundi** de la semaine (`2026-12-28`) |
| `stand` | `da` · `nicht` · `weg` | Verfügbar · Nicht verfügbar · Arbeitet nicht mehr hier |
| `tage` | null ou liste de 1 à 7 (1 = lundi) | seulement avec `nicht` : ces jours-là il n'est pas là, les autres il l'est ; null = toute la semaine |
| `grund` | null ou texte, 80 signes au plus | Schule, privat, anderer Job … jamais une maladie (elle a son propre endroit) |
| `von_id`, `von_name`, `am` | posés par le serveur | qui, quand |

- **Pas de ligne = « nicht geprüft ».**
- **« bis » une date** : l'app écrit une ligne par semaine jusqu'à cette date (dernière semaine : `tage`). La règle ne lit donc que la semaine demandée.
- **`weg` dure** : il vaut aussi pour toutes les semaines suivantes, jusqu'à une ligne plus récente `da` ou `nicht`.
- **Semaine d'avant** : la feuille la montre comme point de départ, elle ne compte pas. « Woche geprüft » l'écrit pour tous ceux qui n'ont pas encore de ligne. Avant cela, la règle dit « nicht geprüft ».
- **Semaine vérifiée** : à part, `woche`, `von_id`, `von_name`, `am`.

## Trois fonctions du serveur (Z4)
| Fonction | Entrée | Sortie |
|---|---|---|
| `verfuegbarkeit_woche_lesen` | `p_von`, `p_bis` (lundis) | `{ zeilen: [ligne…], geprueft: [{woche, von_name, am}], darf_schreiben }` ; contient aussi le dernier `weg` d'avant `p_von` ; le Mitarbeiter ne reçoit que les siennes |
| `verfuegbarkeit_woche_setzen` | `p_zeilen` : `[{ma_id, woche, stand, tage, grund}]`, `stand: null` enlève la ligne | `{ zeilen: [les nouvelles], vorher: [les anciennes, ou {ma_id, woche, stand: null}] }` ; `vorher` renvoyé tel quel = Rückgängig ; tout ou rien |
| `verfuegbarkeit_woche_pruefen` | `p_woche`, `p_an` | la semaine vérifiée, ou rien |

Le geste `weg` crée la tâche « Austritt eintragen » pour la Verwaltung côté serveur (une seule par personne) ; Rückgängig la retire. Refus : code 42501. Temps réel sur la table.

## La règle unique (SMART-2) : `src/lib/verfuegbarkeit/regel1226.js`, sans React, sans réseau, la même au serveur
`werIstDa({ maId, tag, zeilen, maWort, urlaub, krank, austritt })` → `{ wort: "ja" | "nein" | "offen", quelle: "austritt" | "weg" | "urlaub" | "krank" | "leitung" | "selbst" | null, text, widerspruch: null | { selbst: "ja" | "nein" } }`
`wocheVon({ maId, woche, … })` → les sept jours, et un seul mot pour la semaine (`ja`, `nein`, `teils`, `offen`).
`text` est la phrase à montrer, en allemand, sans raison de maladie.

## Qui livre quoi, sur quelle base
Base commune : tête du 67c, ecda50f5356. Chacun sa branche, sha à A4. Clé `plan:verfuegbarkeit_woche_1226` : éteinte, rien ne change.
- A4 : `src/modules/verfuegbarkeit1226/` (feuille, lecture, gestes) et le bouton dans le Wochenplan.
- Les autres : comme dans l'AUFTRAG. Personne d'autre n'écrit dans ce dossier ni dans `regel1226.js` de SMART-2.
