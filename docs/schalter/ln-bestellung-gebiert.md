# ln:bestellung_gebiert

- **Clé** : `app_config.read_from["ln:bestellung_gebiert"]` — allumée : `"an"`. Absente ou autre valeur : AUS.
- **Dépend de** : `ln:vorbereitet_nur_auf_wunsch` = `"an"` (sans elle, « commandé » ne veut rien dire : la clé ne fait rien).
  N'a d'effet visible que sous `ln:auf_kommando` = `"an"` (sans elle, le suiveur du plan fait déjà naître).
- **Lecteur** : `src/lib/lnPapier.js` (`lnBestellungGebiert`) ; effet dans `src/lib/dokument/planFolger.js` (`fuehreNach`).
- **État à la livraison** : AUS (clé neuve, 17.11.2026, HF18). Aucune migration.
- **Écriture** : OUI quand elle est allumée — la naissance d'un LN préparé dans `state:dokumente`, par la porte
  ordinaire `nachfuehren` (id déterministe, une fois par onglet), pour les seules grappes COMMANDÉES.

## Constat (17.11.2026, code et prod en lecture seule)
En prod, `ln:auf_kommando` et `ln:vorbereitet_nur_auf_wunsch` sont allumées. Le propriétaire a voulu (12.11) que le
LN vorbereitet « se commande au Kasten, dès le départ » (case « LN vorbereitet (App) », Schicht-Detail → Auftrag
und Nachweis ; ou le choix « Vorbereitet » du LN-Manager, écran 07). Mais `ln:auf_kommando` interdit au suiveur du
plan TOUTE naissance : la case cochée ne produit rien, il faut en plus appuyer sur « Vorbereitung anlegen » au
LN-Management. Au 17.11, aucun Kasten de la prod ne porte la commande.

## AUS (défaut)
Comme aujourd'hui : la commande au Kasten laisse suivre un LN déjà né, elle n'en fait naître aucun.

## AN
Un ordre LN du suiveur du plan — qui, sous `ln:vorbereitet_nur_auf_wunsch`, n'existe QUE pour une grappe dont un
Kasten a commandé le LN (ou que le LN-Manager a réglée sur « Vorbereitet ») — peut NAÎTRE, même sous
`ln:auf_kommando`. Rien d'autre ne change : une grappe non commandée ne reçoit aucun ordre LN ; les Checklisten
restent sans naissance automatique ; un passage de chargement (`anlass: "laden"`) garde ses règles.

## À vérifier au staging (R9)
Cocher « LN vorbereitet (App) » sur un Kasten avec des jours au plan → au passage suivant du plan, UN LN préparé
naît pour sa grappe (LN-Postfach, Baustellen-Postfach), au nom de qui a planifié. Décocher → il ne suit plus, rien
n'est effacé. Un Kasten non coché → rien ne naît. Deux onglets ouverts → une seule pièce.

## Preuve
`src/__tests__/hf18/ln-bestellung-gebiert.test.js`.

## Retour arrière
Retirer la valeur. Les LN déjà nés restent.
