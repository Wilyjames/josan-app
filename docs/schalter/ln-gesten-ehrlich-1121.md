# Schalter `ln:gesten_ehrlich_1121` — nuit 1121 (M8.ma, n°69 ; condition de M6 du 21.11 03:20Z)

## Worum es geht
Mitarbeiter, onglet « Plan », carte de la Schicht : geste « LN entfernen » (`maDesign2/plan/planGesten.js`, `lnEntfernen`).
L'écriture de `state:ln` peut être REFUSÉE par le serveur (verdict `false`). Avant la nuit 1121, le geste disait quand même
« LN entfernt » et, mois clos, écrivait la ligne de Verlauf `ln_entfernt` — pour un retrait qui n'a pas eu lieu.
Le lot n°69 fait taire le toast sur un refus (texte seul, sans clé). La ligne de Verlauf, elle, est un chemin d'écriture :
elle ne se tait que sous cette clé.

## Schalter
- `app_config.read_from["ln:gesten_ehrlich_1121"] = "an"` → EIN.
- fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute** — sur un refus, mois clos, la ligne
  `ln_entfernt` part comme avant, octet pour octet.
- Client : `src/modules/maDesign2/plan/planGesten.js` (`lnEntfernen`, lecture `schalterAn(…) === true`).

## Was EIN ändert
- Écriture refusée → aucune ligne de Verlauf `ln_entfernt`.
- Écriture acceptée ou en file hors ligne : rien ne change, la ligne part comme avant.

## Was NICHT drin ist (ehrlich)
- Les toasts (« LN entfernt », « digital erfasst ✓ », phrase d'attente hors ligne) ne dépendent pas de la clé.
- L'ordre « fichier puis ligne » n'est pas touché ici (lot n°74, clé à part).
- Ni la ligne `state:ln`, ni le calcul de paie ne changent.

## Banc
`src/__tests__/nuit-1121-ma/ln-gesten-ehrliche-rueckmeldung.test.js` (témoin de carte : absente, vide, "aus", "ein", true → AUS ; "an" seul allume).

## Basculer (M6 seule ; staging d'abord, puis prod)
`read_from["ln:gesten_ehrlich_1121"] = "an"`. Retour : retirer la valeur.
