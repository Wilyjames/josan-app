# Audit notation 11.11.2026 — fautes hors périmètre et points pour le propriétaire

Relevé par la fenêtre `a/mod-notation-1111`. Rien de ce qui suit n'est corrigé ici : ces fichiers appartiennent à d'autres fenêtres.

## Hors périmètre (à faire corriger par la fenêtre propriétaire)

| id | fichier:ligne | obtenu → attendu | correction exacte |
|---|---|---|---|
| H1 | `src/modules/antraege/repository.js:1590` | Un check-in SANS heure de début planifiée (`startIso` absent) est compté `{ minuten: 0, stufe: "puenktlich" }` et propose donc « +1 pünktlich » (l.1617-1622) → ponctualité inconnue, rien à proposer. Lu au code, non rejoué. | l.1590 : rendre `{ minuten: 0, stufe: "unbekannt" }` quand `startIso` manque, et ajouter `"unbekannt"` aux deux exclusions des l.1617 et l.1716 (`p.stufe !== "zu_frueh" && p.stufe !== "andere_schicht" && p.stufe !== "unbekannt"`). |
| H2 | `src/styles.js` (règles `.st-regel-feld input[type=checkbox]`, `.st-regel-chk`) | Cases « Aktiv » du barème : 24×24 px mesurés à 360 px (Chromium) → cible tactile d'au moins 32 px, comme les boutons voisins. | Remplacer la taille de ces deux sélecteurs par 32 px (une ligne remplacée, aucune insérée). |

## Pour le propriétaire — TRANCHÉ le 11.11.2026 (coordinateur, ordre de le propriétaire), revue `a/rev-notation-1111`

- **W1 — proposition à 0 point depuis le téléphone.** Migration ÉCRITE, non posée (inscrite « ausstehend » au manifeste) : `supabase/migrations/20261111309000_rev33_notation_ma_vorschlag_null_weglassen.sql` — redéfinit `notation_ma_vorschlag_barem` depuis 20261107132500 et écarte la proposition quand le serveur calcule 0. Interrupteur `read_from["notation:vorschlag_null_weglassen"] = "an"`, STANDARD AUS ; le téléphone lit le même interrupteur (`repository.js`, `puenktlichkeitBuchen`) et ne trace ni ne sonne pour une proposition non gardée. Avant d'allumer : vérifier sur Staging que la relecture du magasin après l'écriture rend la valeur du serveur (`src/lib/storage.js`, hors périmètre, non vérifié ici) — sinon la cloche part encore.
- **W2 — décision de Schuldfrage sur une affaire close.** Recommandation la plus prudente appliquée : RIEN n'est élargi. La carte « ERLEDIGT » reste en lecture seule (C-18, gardée par le banc `agenten-bauD-notation-frage-kachel-felder.test.jsx`, « LECTURE SEULE : aucun geste de décision n'est recopié dans la carte close »). Le point se reprend toujours par « ✎ Bearbeiten → ↺ Zurücknehmen ». Ouvrir le retrait sur la carte close demande une décision du propriétaire qui remplace C-18, et son banc.
