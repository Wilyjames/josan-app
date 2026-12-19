# Interrupteur `planung:uebertragen_ersetzt_melden_1122` — « Übertragen » rend la personne qu'il remplace (HOTFIX 22.11.2026)

Ordre du propriétaire (22.11) : « Corrige tous les défauts du Baukasten. Beaucoup de personnes ont eu des problèmes pour confirmer leur Schicht et il y a eu des disparitions de Schichten. »

- Où : `app_config.read_from["planung:uebertragen_ersetzt_melden_1122"]`. `"an"` = allumé ; absente ou toute autre valeur : AUS.
- Lecture : `uebertragenErsetztAn()` (`src/lib/aenderungUebertragen.js`, `=== true`, try/catch). Client seul, aucune migration, rien sur la paie.

## Constat
« Übertragen » en mode « Überschreiben » : la personne du jour source remplace celle du jour cible. `bericht.entfernt` ne portait que le cas « source vide ». La personne REMPLACÉE n'était rendue nulle part : pas de cloche « Aus Schicht entfernt », pas de question si elle avait confirmé. Sa Schicht disparaissait de son compte sans un mot. « Tag duplizieren » la rend depuis le 13.11.

## AUS (défaut)
Le geste d'hier, au caractère près (banc : `bericht.entfernt` vide).

## AN
- La personne remplacée est rendue dans `bericht.entfernt` ; `uebAusfuehren` (App.jsx) la prévient par la cloche qui existe (`meldeEntfernt`) et la note au Verlauf.
- Avec `planung:bestaetigte_schicht_schutz_1119` AN en plus : si elle avait CONFIRMÉ la Schicht, « Übertragen » demande d'abord (« … bestätigte Schicht betroffen … Trotzdem ändern? »), comme « Tag duplizieren ». Abbrechen = rien n'est écrit. Cette question vaut aussi, sans cette clé-ci, pour le cas « source vide » déjà rendu.
- La même personne des deux côtés, une case sans nom, « Nur leere Felder ergänzen » : personne n'est rendu.

## Allumer / revenir
```sql
update public.app_config set value = value || '{"planung:uebertragen_ersetzt_melden_1122": "an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'planung:uebertragen_ersetzt_melden_1122' where key = 'read_from';
```

Banc : `src/lib/__tests__/uebertragen-ersetzt-1122.test.js`.

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „plan“ (Standard: alle Büro-Profile; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:5724` (`view==="plan"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
