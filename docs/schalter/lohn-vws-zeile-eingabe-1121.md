# lohn:vws_zeile_eingabe_1121

- **Clé** : `app_config.read_from["lohn:vws_zeile_eingabe_1121"]` — allumée : `"an"` (`schalterAn(K) === true` dans un try/catch : `vwsZeileAn`). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS.
- **Lecteur** : `src/modules/lohn/components/VertragsWochenstunden.jsx` (Lohn › Stundenlöhne, « Vertragliche Wochenstunden ») ; composant `VwsZeileEingabe.jsx`.
- **État à la livraison** : AUS (clé neuve, nuit du 21.11.2026, lot `m8/nuit-vws-zeile-2-1121`, n°114 vws-zeile-2 = réécriture de `m6/hf-vws-zeile-1120@8b87b56c65` sur 726322de76). Aucune migration.

## AUS (défaut)
La prod à l'octet (banc témoin md5) : saisie seulement en haut (« — Mitarbeiter wählen — », placeholder « 38 », « Übernehmen » grisé avec son infobulle).

## AN
- Chaque ligne porte h/Woche (placeholder = la valeur d'aujourd'hui de la ligne), « gültig ab » (aujourd'hui) et « Speichern » ; colonne « Neu eintragen » (data-lbl au téléphone).
- Une valeur hors bornes (≤ 0, > 168) se dit en rouge, bouton inactif ; champ vide : bouton inactif avec un motif.
- La saisie du haut dit en clair ce qui manque ; placeholder du haut = la valeur du Mitarbeiter choisi.
- Gesperrt : « Nur lesen — … » en tête, aucun champ.

## Ce qui ne change pas
L'écriture : le même `setzen` (wochenstundenSetzen, journal « vertragsvolumen_geaendert », même refus). Aucun montant, aucun droit neuf.

## Preuve
`src/modules/lohn/__tests__/hf-vws-zeile-1120/vws-zeile-eingabe.test.jsx` (banc de l'ancienne tête mot pour mot, clé armée) et `vws-zeile-2-aus.test.jsx` (témoin des cartes, markup AUS = prod en md5).

## Retour arrière
Retirer la valeur.
