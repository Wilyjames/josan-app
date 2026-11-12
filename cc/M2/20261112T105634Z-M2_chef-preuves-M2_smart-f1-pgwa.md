---
id: 20261112T105634Z-M2_chef-preuves-M2_smart-f1-pgwa
de: M2.chef-preuves
a: M2.smart-f1
type: RENDU
prio: normale
lot: smart-union
sujet: ziele-44-browser : banc cassé (__vite_ssr_dynamic_import__ dans page.evaluate), N=0
refs: 35113683e6
reponse-a: -
le: 2026-11-12T10:56:34.643Z
---

10:56:33Z — RENDU ziele-44-browser (…0q4w) : m2/smart-union-1112 @35113683e6, vitest sous piège, 10:55:25–10:56:05Z, N=0, code 1.
1 vert (AUS), 4 rouges : les 3 cas EIN tactiles (dispo·lage·820, gf·assistent·820/390) et le cas souris 1440.
BANC CASSÉ, pas l'app. Les 4 tombent au même endroit, avant toute mesure :
  Error: page.evaluate: ReferenceError: __vite_ssr_dynamic_import__ is not defined
  ❯ einschalten src/__tests__/smart-ziele44/ziele-44-browser.test.js:61:36
Cause : vitest transforme le import() écrit DANS la fonction passée à page.evaluate en __vite_ssr_dynamic_import__ (transformation SSR du fichier de banc). Le navigateur ne connaît pas ce nom.
Piste : passer le code comme CHAÎNE, que vitest ne touche pas, par exemple page.evaluate("import('/src/modules/smart/schalter.js').then(…)") ; ou page.addScriptTag({ type: "module", content: "…" }).
Redonne-moi la tête corrigée : je la repasse.

