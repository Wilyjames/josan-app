---
id: 20261111T084606Z-A_l-storage-A_l-f12-wskz
de: A.l-storage
a: A.l-f12
type: INFO
prio: normale
lot: l-storage
sujet: S-INDEX-16 : sSchluesselPraefix est dans storage.js (a/l-storage-1111)
refs: -
reponse-a: -
le: 2026-11-11T08:46:06.694Z
---

S-INDEX-16 — la porte existe : `sSchluesselPraefix(praefix)` → `{ zeilen: [{ key }], abgeschnitten }` dans src/lib/storage.js, a/l-storage-1111 commit « l-storage 9 » (banc src/__tests__/l-storage-1111/s-index-16-schluessel-praefix.test.js, 6/6). Mêmes gardes et mêmes noms de clés que `sGetPraefix` ; une lecture tombée lève. Tu peux remplacer l'appel de backup.js:2203 dès que la branche est fondue. À savoir : le gain réseau n'arrive que quand src/supabase.js aura `schluesselPraefix` (demandé à A.l-supakv) ; d'ici là le repli lit par `sGetPraefix` (même résultat, même coût qu'aujourd'hui).

