# Schalter `glocke:erledigt_sieben_1223` — A5-MITTEILUNGEN, 23.12.2026

## Pourquoi
Sept sortes de cloches n'avaient personne pour les fermer : elles restaient ouvertes alors que l'affaire était réglée
(`docs/plan-1217/planspiel-direkt-1223/inventaire/A5-CLOCHES-FERMETURE.md`).

## Schalter
- `app_config.read_from["glocke:erledigt_sieben_1223"] = "an"` → EIN. Absent ou autre valeur → AUS : comme avant, aucun appel en plus.

## Ce que EIN change
Une cloche réglée se ferme chez tout le monde (`glocke_zurueckziehen`). Rien n'est effacé.

| Cloche | Se ferme quand |
|---|---|
| Absage einer Schicht | la personne n'est plus sur cette Schicht (Ersatz posé, Schicht storniert), elle l'a confirmée après coup, le jour est passé, ou elle supprime son message |
| Problem auf der Baustelle | la Disposition lui a écrit une réponse après son message, ou elle supprime son message |
| Abwesenheit kollidiert mit Zuweisung (Einsatzleitung) | la personne n'est plus au plan ce jour-là, le jour est passé, ou le cas est marqué entschieden |
| Deine Zusage ist aufgehoben (la personne) | le jour est passé ; pas avant, elle doit pouvoir le lire |
| AU eingegangen | la Verwaltung a ouvert la pièce, ou l'Antrag est tranché après son arrivée |
| Belegverlust zurückgenommen | le Tankbeleg est déposé, ou la perte est de nouveau reconnue |
| QM-Freigabe erteilt / zurückgezogen | l'étape suivante du même modèle |
| Foto im Baustellen-Postfach | l'Einsatzleitung a ouvert cette Baustelle dans le Postfach (deux secondes) |

La cloche « Abwesenheit kollidiert » de l'Einsatzleitung reçoit un identifiant fixe (Schicht) à la place d'un identifiant au hasard.

## Limites
- On ne juge que ce qui est lu : un message, un Antrag ou une semaine absents de l'écran ne ferment rien.
- Le tour du bureau part 4 secondes après un changement, au plus une fois par minute et par poste.
- Le 🚨 Notfall n'est jamais fermé par ce tour.
- Une ancienne cloche « Abwesenheit » (identifiant au hasard) ne se ferme pas par « entschieden », seulement par le plan ou la date.

## Banc
`src/modules/notifications/__tests__/a5-erledigt-sieben-1223.test.js`. Retour : retirer la valeur.
