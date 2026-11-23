# Interrupteur `fahrgemeinschaft:d3_23_1123` — un cas classé porte son id sur sa ligne (n°606, D3-23, 23.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"fahrgemeinschaft:d3_23_1123"`. Seule la valeur `"an"` allume ; absente, autre valeur ou erreur de lecture = AUS.
Lu par `schalterAn` (`src/data/backendFlag.js`) à chaque rendu de `FgProbleme.jsx`, dans un try/catch (repli AUS). Interrupteur CLIENT, aucune migration.

| AUS (aujourd'hui) | `"an"` | Banc |
|---|---|---|
| La ligne d'un cas clarifié (`.drow.dim`) n'a pas d'id ; seul le bouton « ↺ wieder öffnen » le porte, et il n'est rendu que pour un profil qui peut écrire. Un profil en lecture voit « ✓ Geklärt » sans savoir de quel cas il s'agit. | La ligne porte `data-id={p.id}`, comme la ligne d'un cas ouvert. Aucun nom d'ancre neuf, aucun texte changé. | `src/__tests__/m3-606-1123/d3-23-fall-geklaert-traegt-id.test.js` (témoin AUS vert ; AN rouge sur bc5ec4aa54) |

Fichier : `FgProbleme.jsx`, deux lignes REMPLACÉES (import l.10, ligne l.102), compte de lignes inchangé (114).

## Basculer
```sql
update public.app_config set value = value || '{"fahrgemeinschaft:d3_23_1123": "an"}'::jsonb where key = 'read_from';
```
Retour : `value - 'fahrgemeinschaft:d3_23_1123'`.
