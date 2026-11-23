# Interrupteur `ui:entete_alle_1123` : tous les écrans à gros entête sur le modèle de Personal (n°1058, 23.11.2026)

**Où :**
- `public.app_config`, ligne `key = 'read_from'`, entrée `"ui:entete_alle_1123"`.
- Seule la valeur `"an"` allume. Toute autre valeur, l'absence de la clé ou une carte illisible donnent AUS.
- Lu par `enteteAlleAn()` et `enteteVueAn(view)` (`src/modules/gemeinsam/enteteModell.js`).
- Interrupteur CLIENT : aucune migration, aucun droit.

## Pourquoi
n°1055 (`ui:entete_modell_1123`, AN en prod) ne couvrait que trois vues : fuel, unterkunft, projekte.
Les écrans suivants ont gardé leur propre gros entête : Material, Materialverfolgung, Fahrgemeinschaft, Mitteilungen, LN, Projektierung et Lage (relevé M3, bus 3lm5).
Ordre du propriétaire (relayé par M3, bus flgn, 09:15Z) : « Vous n'avez pas le droit d'oublier. … Tout ça doit être corrigé. »

## AUS / `"an"`
| AUS (aujourd'hui) | `"an"` |
|---|---|
| L'écran d'aujourd'hui, octet pour octet : `enteteVueAn(view)` vaut `false` pour toutes les vues de `ENTETE_ALLE_VIEWS`. | L'écran ne rend plus son gros entête. Il annonce sa navigation à la bande du Ressort (`useModulBandMelden`), comme n°1055. |

- Vues : `ENTETE_ALLE_VIEWS` = material, matverfolgung, fahrgemeinschaft, msgs, ln, projektierung, lage.
- Les trois vues de n°1055 restent sous leur clé. `enteteVueAn` leur rend `enteteModellAn()`, sans changement.
- Les autres Ressorts ne bougent pas.

## Code
- **Socle :** `enteteModell.js` (clé, liste, `enteteVueAn`) et `ZentraleBand.jsx`, qui juge par `enteteVueAn(view)`. Pour les vues de n°1055, la règle est la même qu'avant.
- **Socle v2 :** sous AN 1058, la bande des vues 1058 n'est plus compacte (Lage : titre et pastilles, modèle Personal). Une vue sans Zentrale (Projektierung) peut annoncer son Ressort de repli `zentrale: { id, linie, titel, satz }`, lu seulement sous AN. Les vues de n°1055 ne changent pas.
- **Écrans :** un lot par bloc (n°1058-a/b/c). Chaque écran garde son rendu AUS intact derrière `enteteVueAn("<vue>") ? … : …`.

## Banc
`src/modules/gemeinsam/__tests__/entete-alle-1058.test.jsx` (socle), plus un banc par écran.

## Basculer
```sql
update public.app_config set value = value || '{"ui:entete_alle_1123": "an"}'::jsonb where key = 'read_from';
```
Local, puis staging, puis production (M8). Retour : la valeur `"aus"`. Rien à réparer : aucune donnée n'est écrite.
