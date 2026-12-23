# Schalter `glocke:info_standard_1223` — A5-MITTEILUNGEN, 23.12.2026

## Pourquoi
Ordre du Chef (`docs/plan-1217/planspiel-direkt-1223/INFO-STANDARD.md`) : une information doit servir. Une cloche disait « Problem auf der Baustelle · Tor zu », sans dire qui, pour quelle Schicht, ni ce qui arrive ensuite.

## Schalter
- `app_config.read_from["glocke:info_standard_1223"] = "an"` → EIN. Absent ou autre valeur → AUS : le panneau d'avant.

## Ce que EIN change (la cloche, au bureau et chez le Mitarbeiter)
- En haut, une phrase : « 4 Sachen warten auf dich: 1 gerade jetzt, 1 heute noch, 2 diese Woche. » Le nombre est celui des cloches de la liste.
- « Zu erledigen » devient quatre groupes : Passiert gerade, Heute noch, Diese Woche, Später. Dans un groupe : le jour le plus proche, puis la Frist, la priorité, la date.
- Chaque cloche porte sa Schicht (jour et heures, lus au plan), sa Frist et ce qui arrive si personne ne fait rien.
- « Warum und was tun? » ouvre la carte : wen, seit wann, bis wann, warum, Folge, was tun et qui, woher.
- Un paquet (« 5× heute ») nomme ses Baustellen ou ses personnes au lieu du dernier texte.
- Une Schicht annulée ou retirée dit « Du arbeitest nicht: Schicht morgen » ; rien ne la présente plus comme à faire.
- « Absage einer Schicht », « Problem auf der Baustelle » et « Notfall-Standort » portent le nom de la personne dans le titre (cloches envoyées à partir de l'allumage).

## Limites
- Rien n'est inventé : sans plan lu, le jour seul ; sans motif, « Grund nicht eingetragen » ; une sorte non décrite n'a que « seit wann » et sa Frist.
- 183 sortes sont décrites (suite, geste ou source), dans `notifications/infoSorten1223.js` ; les autres n'ont que « seit wann » et leur Frist.
- Le Mitarbeiter ne lit pas les noms des collègues par sa cloche.
- Aucune lecture en plus : le panneau se sert du plan déjà chargé.

## Banc
`src/modules/notifications/__tests__/a5-info-standard-1223.test.jsx`. Retour : retirer la valeur.
