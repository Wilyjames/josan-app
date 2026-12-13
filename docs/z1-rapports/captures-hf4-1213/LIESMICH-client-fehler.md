# ClientFehlerTafel sur l'échelle --fs-* — captures HF4 (14:26 UTC · 15:26 Berlin, 13.12.2026)

- Correctif : `3fec648649` (fontSize 12 → `var(--fs-sm)`), déjà dans `z1/zwilling-fusion-1213`. Les branches coupées avant
  (f5b, mesure, j2, hotfix-profil/regler/konten, n3, q10, rouge-t1/t3/t6/t7) portent encore `fontSize: 12` : elles le
  recevront à la fusion — rien à recoder.
- Banc `src/__tests__/design.schrift-einheitlich.test.js` : 9/9 UTC, 9/9 Berlin sur cette branche.
- Captures : `node scripts/n1-captures-client-fehler.mjs docs/z1-rapports/captures-hf4-1213` (script de N1, 127.0.0.1
  seulement) — 2560×1080, 1920×1080, 1440, 390, clair et sombre : aucun débordement horizontal, aucune erreur console,
  3 lignes « ↳ Meldung » rendues à l'échelle. Les captures de N1 (captures-n1-1213) montrent l'état d'avant (12 px).
