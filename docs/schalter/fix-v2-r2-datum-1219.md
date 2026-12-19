# fix:v2_r2_datum_1219 — V2 · R2 : Datum als TT.MM.JJJJ (Lage voll, Wochenplan, Quellenband)

**Clé** : `read_from["fix:v2_r2_datum_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (avec les clés R2 ecran_*).
Lue par `src/modules/v2/ansicht/datum1219.js` (`datumAn`, `datumDe`), appelée au rendu par `ansicht/lage/V2LageVoll.jsx`
(« Stand », volet Experte : Fenster, Stand), `anschluss/EchtAnsicht.jsx` (titre du Wochenplan réel) et `anschluss/QuellenBand.jsx`
(« Echte Daten · … · von – bis »). Clé client seulement : texte seulement, aucune migration, aucune écriture, aucun réseau, aucune paie.

**Relevé** (verdict CSS R2, banc `recette/__tests__/css-verdict-r2-1219-chromium`, prod b1eebe51f3) : « Stand: 2026-12-18 »,
« 2026-12-14 – 2026-12-20 » (Wochenplan, Dossier, Lage voll) — la règle de l'interface veut TT.MM.JJJJ.

**AN** : chaque date ISO de ces textes devient TT.MM.JJJJ (« 18.12.2026 », « 14.12.2026 – 20.12.2026 »). Le modèle ne change pas.

**Profil** : tous les profils qui voient Lage voll, le Wochenplan réel ou le Dossier V2.

**Rückweg** : clé absente ou ≠ "an" → `datumDe(x)` rend `x` lui-même : l'écran d'avant, à l'octet.

**Banc** : `src/modules/v2/ansicht/__tests__/datum-1219.test.jsx` (AUS à l'octet, AN, les trois écrans) ;
`src/modules/v2/recette/__tests__/css-verdict-r2-1219-chromium.test.js` (Chromium ; `VERDICT_AUS=fix:v2_r2_datum_1219` = contre-épreuve).
