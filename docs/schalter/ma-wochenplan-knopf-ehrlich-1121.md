# Schalter `ma:wochenplan_knopf_ehrlich_1121` — nuit 1121 (M8.ma ; nom selon la règle de M6 du 21.11 01:13Z)

## Worum es geht
Mitarbeiter, onglet « Plan » (`maDesign2/plan/Plan.jsx`). Le bandeau « N Schichten warten auf deine Antwort » compte chaque
carte offen / unsicher / geändert et pose à côté « ✓✓ Wochenplan bestätigen ». Semaine DÉJÀ confirmée (mode update, ordre du
propriétaire du 06.11 : « ce n'est que l'update »), le clic ne prend plus un « unsicher » (`bestaetigung/wochenplanBestaetigen.js`).
Cas : semaine confirmée → la Disposition ajoute une Schicht → le travailleur répond « Noch unsicher ». Le bouton restait
armé ; le clic rendait 0 et `wocheOk` (ma/MaPlan.jsx) ne parle que si n > 0 : aucun effet, aucun mot.

## Schalter
- `app_config.read_from["ma:wochenplan_knopf_ehrlich_1121"] = "an"` → EIN.
- fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute** — le bouton suit le compteur.
- Client : `src/modules/maDesign2/plan/wochenKnopf.js` (`wochenKlickZahl`, `wochenKnopfZeigen`).

## Was EIN ändert
- Le bouton « ✓✓ Wochenplan bestätigen » n'est montré que si le clic confirmerait au moins une Schicht : les fällige du hook
  (le juge du clic) + les « geändert » encore confirmables par le travailleur, hors jour d'absence.
- La ligne « N Schichten warten auf deine Antwort » reste : la réponse se donne sur la carte (Ablehnen / Noch unsicher / Bestätigen).
- Rien d'autre : aucun chemin d'écriture, aucun texte neuf, state:conf2 non touché.

## Was NICHT drin ist (ehrlich)
- Le repli `MaPlan` (MQ2.plan aus) n'est pas monté en prod : non touché.
- Le clic ne confirme toujours pas un « unsicher » en mode update (ordre du 06.11, inchangé).

## Banc
`src/__tests__/nuit-1121-ma/wochenplan-knopf-nur-unsicher.test.jsx` (rouge sur 3858760959 ; prémisse ; AUS témoin ; offen témoin).

## Basculer (M6 seule ; staging d'abord, puis prod)
`read_from["ma:wochenplan_knopf_ehrlich_1121"] = "an"`. Retour : retirer la valeur.
