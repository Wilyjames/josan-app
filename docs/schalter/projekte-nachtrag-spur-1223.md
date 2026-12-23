# `projekte:nachtrag_spur_1223` : la correction et la Stornierung d'un Nachtrag se lisent sur sa carte

**Clé** : `read_from["projekte:nachtrag_spur_1223"] = "an"`, AUS par défaut (absente). Client seulement, aucune migration.
**Empfehlung: an.**

**Avant** : la carte montrait le motif d'un Nachtrag genehmigt ou abgelehnt. Le motif d'une Stornierung, pourtant obligatoire, et une correction
du montant n'étaient lisibles que dans le Verlauf.

**AN** : sur la carte (et sous « … » dans le modèle Nachtrag) : « Storniert · Name · Datum — Grund » et « Geändert (2×) · Name · Datum — Betrag: 200,00 € → 350,50 € ».
Lecture seule de ce que le Nachtrag porte déjà ; même écran, mêmes droits.

**AUS / Rückweg** : les deux lignes disparaissent. **Source** : `fix/luecken-aufgaben` @5154555a8af (G24).
**Banc** : `src/modules/projekte/__tests__/anciens-1223-spur.test.jsx`.
