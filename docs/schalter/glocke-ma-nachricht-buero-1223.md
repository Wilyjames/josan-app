# Schalter `glocke:ma_nachricht_buero_1223` — A5-MITTEILUNGEN, 23.12.2026

## Pourquoi
Un message d'un Mitarbeiter dans Team › Disposition ne faisait sonner personne au bureau : il se voyait seulement dans les compteurs.
Décidé le 23.12. (`docs/plan-1217/compte4/DECISIONS-1223.md`).

## Schalter
- `app_config.read_from["glocke:ma_nachricht_buero_1223"] = "an"` → EIN. Absent ou autre valeur → AUS : comme avant.

## Ce que EIN change
- Cloche « Neue Nachricht: <Name> » à l'Einsatzleitung. Un message de Thema Lohn, Kraftstoff, Material ou LN (réponse dans son fil) va au
  service de ce Thema : l'Einsatzleitung n'a pas le droit de le lire.
- Le clic ouvre le fil de cette personne.
- Ouvrir le fil au bureau, ou supprimer le message, ferme la cloche chez tout le monde.

## Limites
- Le plan ne nomme pas d'Einsatzleiter par Baustelle : la cloche va à toute l'Einsatzleitung.
- Un message modifié après l'envoi ne sonne pas une seconde fois.

## Banc
`src/modules/notifications/__tests__/a5-ma-nachricht-1223.test.js`. Retour : retirer la valeur.
