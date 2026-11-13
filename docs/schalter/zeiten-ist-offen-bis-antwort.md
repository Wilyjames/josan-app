# Schalter `zeiten:ist_offen_bis_antwort` — AUDIT2-1113 A2-ma-19 (M1.a2-ma, 13.11.2026, OUI M1 08:10Z)

## Worum es geht
Plan › Schicht › « Zeiten erfassen » › « speichern » : la saisie se fermait AU TAP dès que les deux heures se lisaient,
même quand l'enregistrement était ensuite refusé (rückfrage « Ist-Zeit prüfen » annulée, Monat abgeschlossen annulé,
porte `state:ist` qui refuse). Le commentaire P002-8 promettait l'inverse. Le MA croyait son Ist enregistré.

## Schalter
- `app_config.read_from["zeiten:ist_offen_bis_antwort"] = "an"` → EIN.
- fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute** — la saisie se ferme au tap si
  les deux heures se lisent ; une heure illisible la laisse ouverte.
- Client : `src/modules/maDesign2/plan/istOffen.js` (`istBisAntwort()`, via `schalterAn`, `src/data/backendFlag.js`).
- Plan.jsx l.34 (import) et l.709 (le geste « speichern ») : lignes remplacées, 842 lignes.

## Was EIN ändert
- La saisie reste ouverte pendant la réponse (dialogue « Ist-Zeit prüfen », lecture du Monatsabschluss).
- Elle se ferme quand `saveIst` a répondu sans refus. Refusée (`saveIst` rend `false`), elle reste ouverte, les heures
  tapées restent dans les champs.
- `saveIst` (App.jsx) ne rend `false` qu'avec PATCH-A2-ma-19 (jeton M1). Sans ce patch, EIN ferme après la réponse
  dans tous les cas (rien de pire qu'AUS).

## Was NICHT drin ist (ehrlich)
- Aucun droit retiré, aucune écriture changée : seul le moment où la saisie se ferme change.
- L'ancien écran (App.jsx l.21109) ne lit pas la réponse de `saveIst` : inchangé.

## Bancs
- `src/modules/maDesign2/__tests__/mq2-nurlesen-schreiben.test.js` ① : le geste exécuté, AUS et EIN, réponse
  `undefined` et `false` (épingle inversée, OUI M1).

## Basculer (A seul ; staging d'abord, puis prod, après PATCH-A2-ma-19)
`read_from["zeiten:ist_offen_bis_antwort"] = "an"`. Retour : retirer la valeur (cache relu toutes les 5 min).
