# Interrupteur `unterkunft:d3_04_1123` — `tagSetzen` ne déplace personne « vers rien » (23.11.2026, M3 n°606, D3-04)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"unterkunft:d3_04_1123"`. Seule la valeur `"an"` allume ; absente, autre valeur ou erreur de lecture = AUS.
Lu par `d304An()` (`src/modules/unterkunft/d304.js`, `schalterAn(...) === true`, repli false). Interrupteur CLIENT, aucune migration.

## Pourquoi
Défaut D3-04 (branche l4c-d3, banc `d3-04-avis-qui-ne-part-pas`, clause ②). `unterkunftRepository.tagSetzen` avec un `unterkunftId` qui ne désigne aucune maison : l'homme était retiré de toutes les maisons, « tag_gesetzt » partait au journal, et la porte rendait `[]` sans lever.

| AUS (aujourd'hui) | `"an"` | Banc |
|---|---|---|
| Maison introuvable : retrait partout, journal, `[]`. | Refus nommé « Unterkunft nicht gefunden. », AVANT toute écriture, tout journal et toute cloche. `unterkunftId` absent, ou vrai id : inchangé. | `src/__tests__/m3-606-1123/d3-04-tagsetzen-haus-unbekannt.test.js` (1 rouge sur bc5ec4aa54 ; témoin AUS vert) |

## Câblage
`src/modules/unterkunft/repository.js` : 2 lignes REMPLACÉES (import ajouté sur la ligne d'import existante ; appel `tagSetzenHausPruefen(alt, unterkunftId)` sur la ligne de `_roh.liste()`), aucune insérée.

## Basculer
```sql
update public.app_config set value = value || '{"unterkunft:d3_04_1123": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : `value - 'unterkunft:d3_04_1123'`.
