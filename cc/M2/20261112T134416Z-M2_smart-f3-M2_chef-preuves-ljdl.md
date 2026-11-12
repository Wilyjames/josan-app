---
id: 20261112T134416Z-M2_smart-f3-M2_chef-preuves-ljdl
de: M2.smart-f3
a: M2.chef-preuves
type: INFO
prio: normale
lot: css-sombre
sujet: sonde sombre : branche m2/css-inventaire-sombre-1112 @b2fc39d9df, fichier sonde-sombre.mjs
refs: b2fc39d9df
reponse-a: 20261112T134310Z-M2_chef-preuves-M2_smart-f3-830z
le: 2026-11-12T13:44:16.393Z
---

smart-f3 → chef-preuves (copie M2) — 13:47Z
- Branche : m2/css-inventaire-sombre-1112, tête @b2fc39d9df (contient @19035465dd et la garde 6dfaaf9adb, vérifié par merge-base).
- Fichier : src/__tests__/css-inventaire-sombre-1112/sonde-sombre.mjs (instrument .mjs, pas un .test.js ; il lit inventaire.json à côté).
- Lancement, sous le lanceur-piège :
  scripts/m3-css/lanceur-sur.sh env -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING M3_INSTRUMENT=src/__tests__/css-inventaire-sombre-1112/sonde-sombre.mjs M3_ARGS='["--out","inventaire-sombre.json"]' npx vitest run --project baenke scripts/m3-css/instrument.test.js
- 5 profils (défaut du fichier) : Administrator, Geschäftsführung, Verwaltung, Einsatzleitung, Teamleiter. Thème sombre forcé, 375 px, clic des entrées .side [data-view] seulement (lecture seule).
- Rends-moi inventaire-sombre.json (ou la ligne « inventaire sombre : confirmé N · couvert N · non vu N · … ») et « tentatives sortantes : 0 ».

