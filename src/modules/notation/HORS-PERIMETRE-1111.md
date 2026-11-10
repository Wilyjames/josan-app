# Audit notation 11.11.2026 — fautes hors périmètre et points pour Wilfrid

Relevé par la fenêtre `a/mod-notation-1111`. Rien de ce qui suit n'est corrigé ici : ces fichiers appartiennent à d'autres fenêtres.

## Hors périmètre (à faire corriger par la fenêtre propriétaire)

| id | fichier:ligne | obtenu → attendu | correction exacte |
|---|---|---|---|
| H1 | `src/modules/antraege/repository.js:1590` | Un check-in SANS heure de début planifiée (`startIso` absent) est compté `{ minuten: 0, stufe: "puenktlich" }` et propose donc « +1 pünktlich » (l.1617-1622) → ponctualité inconnue, rien à proposer. Lu au code, non rejoué. | l.1590 : rendre `{ minuten: 0, stufe: "unbekannt" }` quand `startIso` manque, et ajouter `"unbekannt"` aux deux exclusions des l.1617 et l.1716 (`p.stufe !== "zu_frueh" && p.stufe !== "andere_schicht" && p.stufe !== "unbekannt"`). |
| H2 | texte de `StellungnahmeBereich.jsx:901` (clé de traduction dans `src/i18n*.js`) | L'aide dit « Objektive Note = Bestätigungs-Quote + Pünktlichkeit + LN-Termintreue + Tankbelege + Dokumente. » → depuis la décision 20 (05.09.2026) la ponctualité n'est plus une composante objective (`AUTO_QUELLEN`, `logic.js:56`). | Nouvelle clé, six langues : « … Objektive Note = Bestätigungs-Quote + LN-Termintreue + Tankbelege + Dokumente. », puis remplacer la clé à la l.901. |
| H3 | `src/styles.js` (règles `.st-regel-feld input[type=checkbox]`, `.st-regel-chk`) | Cases « Aktiv » du barème : 24×24 px mesurés à 360 px (Chromium) → cible tactile d'au moins 32 px, comme les boutons voisins. | Remplacer la taille de ces deux sélecteurs par 32 px (une ligne remplacée, aucune insérée). |

## Pour Wilfrid (non livré : migration ou règle du propriétaire)

- **W1 — proposition à 0 point depuis le téléphone.** Depuis la revue (`rev-notation 3` et `6`), un poste qui tient le barème ne propose plus rien quand le delta vaut 0 (tolérance, ponctualité désactivée). Le compte Mitarbeiter, lui, n'a pas le barème : son check-in dépose toujours la proposition et c'est le serveur qui pose le delta (`supabase/migrations/20261107132500_notation_ma_vorschlag_server_barem.sql`, fonction `notation_ma_vorschlag_barem`). Quand le serveur calcule 0, la proposition reste, avec sa cloche « wichtig ». Correction : migration NEUVE qui redéfinit cette fonction à partir de sa dernière définition et écarte la proposition quand `v_delta = 0`, derrière un interrupteur à AUS. Non écrite ici : poser une migration sur une fonction de sécurité reste chez Wilfrid.
- **W2 — décision de Schuldfrage sur une affaire close.** La carte « ERLEDIGT » est en lecture seule par décision du propriétaire (C-18, 04.09.2026). Une fois la Schuldfrage tranchée sur une affaire close, aucun écran ne permet de retirer la décision ; le point lui-même se reprend par « ✎ Bearbeiten → ↺ Zurücknehmen ». Laissé tel quel : rouvrir ce geste changerait la décision C-18.
