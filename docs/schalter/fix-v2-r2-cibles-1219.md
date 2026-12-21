# fix:v2_r2_cibles_1219 — V2 · R2 : Tippziele mindestens 2.75rem (Lage voll, Wochenplan, Mein Zwilling)

**Clé** : `read_from["fix:v2_r2_cibles_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (avec les clés R2).
Lue par `src/modules/v2/ansicht/tippziele1219.js` (`ciblesAn`, `ciblesDazu`), appelée par `V2Stil` (`ansicht/Teile.jsx`).
Clé client seulement : CSS seulement, aucune migration, aucune écriture, aucun réseau, aucune paie.

**Relevé** (verdict CSS R2, banc `recette/__tests__/css-verdict-r2-1219-chromium`, prod b1eebe51f3, 360/390/414/1280, clair/sombre,
5 profils bureau + MA) :
- Lage voll : onglets « Festgestellt / Prognose » (`.v2l-seg button`) et sommaire « Umfang » à 2.5rem (40 px) ;
- Wochenplan : pastille de verdict cliquable (`button.v2e-vd`) à 1.75rem (28 px) ;
- Mein Zwilling : « Erneut prüfen » (`.v2e-knopf[data-klein]`) à 2.25rem (36 px).

**AN** : ces quatre cibles ont `min-height: 2.75rem` (sélecteurs plus spécifiques, car le CSS de la Lage est posé après V2Stil).
Banc Chromium : 0 cible < 2.75rem sur 360 scènes (390/1280, clair/sombre) ; clé AUS : les 5 relevés reviennent (contre-épreuve).

**Profil** : tous les profils qui voient les écrans V2 R2 (Lage, Wochenplan, Mein Zwilling).

**Rückweg** : clé absente ou ≠ "an" → `ciblesDazu()` rend "" et V2Stil rend le texte d'avant, à l'octet.

**Banc** : `src/modules/v2/ansicht/__tests__/tippziele-1219.test.jsx` (octet AUS, AN, spécificité) ;
`src/modules/v2/recette/__tests__/css-verdict-r2-1219-chromium.test.js` (Chromium, VERDICT_CIBLES=aus pour la contre-épreuve).
