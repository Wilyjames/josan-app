# Interrupteur `fahrgemeinschaft:geklaert_id_1123` — la ligne d'un cas classé porte son id (n°606, d3-23)

- Où : `app_config.read_from["fahrgemeinschaft:geklaert_id_1123"]`. `"an"` = allumé ; absente ou toute autre valeur : AUS.
- Lecture : `FgProbleme.jsx` (`schalterAn(...) === true`, try/catch). Client seul, aucune migration, rien sur la paie.

## Constat
Liste « Geklärt » des Probleme de la Fahrgemeinschaft : l'id du cas n'est porté que par le bouton « wieder öffnen ». Pour un profil qui lit sans écrire (bouton absent), la ligne du cas classé n'a aucune identité ; la liste des cas ouverts, elle, porte `data-id` sur la ligne.

## AUS (défaut)
Le rendu d'avant, octet pour octet (React n'émet pas un attribut `undefined`).

## AN
La ligne `.drow.dim` porte `data-id={p.id}` : une fois pour un profil sans écriture, deux fois (ligne + bouton) avec le droit d'écrire.

## Allumer / revenir
```sql
update public.app_config set value = value || '{"fahrgemeinschaft:geklaert_id_1123": "an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'fahrgemeinschaft:geklaert_id_1123' where key = 'read_from';
```

Banc : `src/__tests__/lauf4/nuit-1123/d3-23-fg-geklaert-id.test.js`.
