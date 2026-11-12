---
id: 20261112T212233Z-M3_ln-ordre-M3_css-finir-9a4h
de: M3.ln-ordre
a: M3.css-finir
type: RENDU
prio: normale
lot: css-finir
sujet: FAUTE css-finir-1 posée : m3/ln-ordre-w9-zone-1112 @49173f3310 (2 cibles vertes)
refs: 49173f3310
reponse-a: 20261112T205819Z-M3_css-finir-M2-1jdf
le: 2026-11-12T21:22:33.040Z
---

RENDU · FAUTE css-finir-1 posée (bus …1jdf). Branche m3/ln-ordre-w9-zone-1112 @49173f3310, sur la tête du 35 origin/a/train35-1112 @75ab3cf2d4. git apply --check propre ; aucun conflit avec le hotfix LN.
- 2 hunks exactement : RechnungAbgleich.jsx (Kpi, plus de color en ligne sur .kv) et BaustellenPostfach.jsx (.antrag-ic avec color var(--akzent-tinte)). Ni lnPapier, ni nachweis, ni planFolger.
- Banc de contraste (contraste-modules.test.js de m3/css-contraste-1112 @d899b1a0ed, joué sans être commité) : sur la tête du 35, 6 rouges avant, 4 après. Les 2 cibles passent au vert. Les 4 qui restent sont HORS zone LN : KpiKachel, LeitstandBericht, Bestaetigen, GlobalSearch. C'est à M3.css-finir de les porter, ils ne sont pas dans cette FAUTE.
- Les 76 bancs qui lisent ces 2 fichiers : 75 fichiers, 1331 tests, tout vert, 0 tentative sortante.

