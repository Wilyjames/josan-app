# fahrgemeinschaft:retraits_1121

- **Clé** : `app_config.read_from["fahrgemeinschaft:retraits_1121"]` — allumée : `"an"` (`schalterAn`). Absente ou toute autre valeur : AUS.
- **Lecteur** : `src/modules/fahrgemeinschaft/retraits1121.js` (`fgRetraitsAn`), appelé par `repository.js` (fahrerWechseln, mitarbeiterEntfernt, empfangZurueckziehen, mitfahrtAbsagen).
- **État à la livraison** : AUS (clé neuve, nuit du 21.11.2026, lot `m8/nuit-fg-retraits-1121`, n°188 C = constat Projektierung n°7, 8, 9). Aucune migration.

## AUS (défaut)
Aujourd'hui, octet pour octet : aucun retrait demandé, aucun champ écrit.

## AN
- n°7 — au changement de conducteur, `fg-ausfall:<fg>:<ma>` (« die Einsatzleitung organisiert neu ») tombe chez l'ancien et le nouvel équipage.
- n°8 — `fg-empfang:<fg>:<wer>` (« X kommt mit », chez le conducteur) tombe quand X retire sa Zusage ou se désiste.
- n°9 — la cascade du départ d'un conducteur garde son id dans `fahrerEntferntId`, un champ à part ; le lien `fahrer.maId` reste coupé (doctrine S33). Au changement de conducteur, « Fahrer fehlt — Mitarbeiter entfernt » du jour tombe, sauf si une autre FG du même jour l'attend encore.
Les retraits partent en tâche de fond (`zieheZurueck` du module) : le geste n'attend pas.

## Ce qui ne change pas
Les gestes, leurs refus, les textes des cloches, les cloches émises, le Verlauf, les droits.

## Preuve
`src/__tests__/m8-nuit-1121/fg-retraits.test.js` (AN n°7/8/9, contre-cas n°9 « une autre FG attend », 6 témoins AUS, morsure `BANC_MORSURE=1`).

## Retour arrière
Retirer la valeur. Un `fahrerEntferntId` déjà écrit reste sans effet sous AUS.
