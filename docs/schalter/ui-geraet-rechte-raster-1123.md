# Interrupteur `ui:geraet_rechte_raster_1123` : la liste « Was dieses Gerät der App erlaubt » alignée (hotfix CSS, 23.11.2026)

**Où :** `public.app_config`, ligne `read_from`, entrée `"ui:geraet_rechte_raster_1123"`. Seule la valeur `"an"` allume. Toute autre valeur, l'absence de la clé ou une carte illisible donnent AUS. Elle est lue par `rasterAn()` (`src/modules/geraet/GeraeteBerechtigungen.jsx`). C'est un interrupteur CLIENT : aucune migration, aucun droit.

## Pourquoi
Le propriétaire a envoyé, le 23.11, une capture de la carte « Benachrichtigungen » de son compte avec la demande « hotfix css ».
- **Ce qu'on voit :** les lignes Kamera, Mikrofon, Standort et Mitteilungen sont en escalier. Les pastilles « noch nicht gefragt » et les boutons « Erlauben … » ne tombent pas en colonne, et le libellé reste collé en haut.
- **La cause :** `.lnp-akt` est un flex `align-items:flex-start`, emprunté au Leistungsnachweis, et chaque libellé a sa propre largeur.

## AUS / `"an"`
| AUS (aujourd'hui) | `"an"` |
|---|---|
| `<ul class="lnp-liste">`, octet pour octet. | `<ul class="lnp-liste geraet-raster">`. Une grille de 3 colonnes partagées (libellé · état · geste) via `subgrid`, centrée verticalement. À 390 px, le bouton passe sur toute la largeur. |

Rien d'autre ne change : textes, gestes, droits et lectures sont identiques. Le CSS est dans `src/modules/geraet/geraeteBerechtigungen.css`. `styles.js` n'est pas touché.

## Banc
`src/modules/geraet/__tests__/geraet-raster-1123.test.jsx`

## Basculer
```sql
update public.app_config set value = value || '{"ui:geraet_rechte_raster_1123": "an"}'::jsonb where key = 'read_from';
```
Local, staging, puis production (M8). Retour : la valeur `"aus"`.
