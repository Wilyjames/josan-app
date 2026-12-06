# Interrupteur `planung:uebertragen_material_index_1206` — « ⇄ Übertragen » : un « materialweg » coché ne décale plus le matériel (06.12.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"planung:uebertragen_material_index_1206"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `uebMaterialIndexAn()` (`src/lib/aenderungUebertragen.js`, lecteur pur `schalterKarte`), à chaque appel de `aenderungUebertragen` et de `uebPostenFuer`. Interrupteur CLIENT, aucune migration. M3 allume.

## Pourquoi
Mission 21, point 2 (défaut transmis par B1, audit des circuits du 04.12, GRAND-CHANTIER/B/plan-dispo.md ligne 14). Un poste `material:<mi>` désigne la ligne `mi` de `block.mat` ; le poste `materialweg:<nom>` (« gelöscht ») retire des lignes de `b.mat`, et toute ligne de la source placée après change d'index.
1. Dans un appel : si « materialweg » est coché AVANT la ligne de matériel (la feuille garde l'ordre des coches), la ligne n'est plus à son index : rien n'est copié, sans refus, même vers un seul jour.
2. Sur plusieurs jours : l'appelant (App.jsx `uebAusfuehren`, ses trois boucles `for (const d of ziele)`) repasse les mêmes postes à chaque jour ; après le 1er jour, `material:1` désigne la copie du 1er jour : le 2e jour ne reçoit rien, sans refus (toast « Mo → Mi »).

| AUS (aujourd'hui) | `"an"` | Banc |
|---|---|---|
| L'app d'hier. | (1) corrigé dans la lib : l'index se lit sur le Kasten tel qu'il est entré dans l'appel. (2) `uebPostenFuer(original, aktuell, von, posten)` réécrit les postes sur le Kasten courant (même nom, même rang parmi les lignes de la source) — **effectif seulement quand App.jsx l'appelle à chaque tour** (diff proposé à M3, App.jsx intouchable sans son accord). | `src/lib/__tests__/m10p-uebertragen-material-index-1206.test.js` (9 essais) |

## Réserve
- Sans le diff d'App.jsx, AN corrige le cas (1) seulement ; le cas (2) reste celui d'hier (le banc le garde).
- Aucun autre poste ne change ; l'ordre des lignes stockées est celui d'hier.

## Basculer
```sql
update public.app_config set value = value || '{"planung:uebertragen_material_index_1206": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging) : Kasten planifié lundi, mercredi, jeudi ; mercredi porte « Kabel », lundi non ; lundi porte « Sand ». « ⇄ Übertragen » depuis lundi, cocher d'abord « Kabel (gelöscht) » puis « Sand », vers mercredi et jeudi : les deux jours reçoivent Sand, mercredi perd Kabel.
Retour en arrière : supprimer l'entrée.
