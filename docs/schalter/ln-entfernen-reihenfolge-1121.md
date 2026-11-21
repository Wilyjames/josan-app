# Schalter `ln:entfernen_reihenfolge_1121` — nuit 1121 (M8.ma, n°74 ; ordre de M6 du 21.11 03:20Z)

## Worum es geht
Mitarbeiter, onglet « Plan », carte de la Schicht : geste « LN entfernen » (`maDesign2/plan/planGesten.js`, `lnEntfernen`).
Aujourd'hui le FICHIER est effacé d'abord, puis la ligne de `state:ln` est écrite. Si le serveur refuse la ligne, ou si elle
attend en file hors ligne, la carte dit toujours « hochgeladen ✓ » et pointe sur un fichier qui n'existe plus.

## Schalter
- `app_config.read_from["ln:entfernen_reihenfolge_1121"] = "an"` → EIN.
- fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute** — fichier, puis ligne.
- Client : `src/modules/maDesign2/plan/planGesten.js` (`lnEntfernen`, lecture `schalterAn(…) === true`).

## Was EIN ändert
- La ligne d'abord ; le fichier n'est effacé qu'une fois l'écriture de la ligne ACCEPTÉE.
- Ligne refusée → le fichier reste, la carte dit vrai.
- Ligne en file hors ligne → le fichier reste (rien n'est encore accepté) ; phrase d'attente comme avant.
- La phrase « LN entfernt » n'attend pas le dépôt : l'effacement du fichier part en tâche de fond APRÈS la phrase.
- L'effacement du fichier échoue, ou le dépôt ne répond pas → la ligne est partie, « LN entfernt », le fichier reste en dépôt
  sans ligne (fichier orphelin plutôt que ligne orpheline) ; pas de phrase d'erreur. Décision de M6 (21.11 03:41Z) : accepté.

## Was NICHT drin ist (ehrlich)
- `state:ln` reçoit les mêmes octets dans les deux ordres ; ni la ligne ni le calcul de paie ne changent.
- En file hors ligne, rien n'efface le fichier plus tard, une fois la ligne partie : il reste en dépôt sans ligne.
  Décision de M6 (21.11 03:41Z) : accepté — pas de ménage, jamais d'effacement automatique.
- La ligne de Verlauf sur un refus relève de `ln:gesten_ehrlich_1121` (clé à part).

## Banc
`src/__tests__/nuit-1121-ma/ln-entfernen-reihenfolge.test.js` (témoin de carte : absente, vide, "aus", "ein", true → AUS ; "an" seul allume ; mêmes octets).

## Basculer (M6 seule ; staging d'abord, puis prod)
`read_from["ln:entfernen_reihenfolge_1121"] = "an"`. Retour : retirer la valeur.
