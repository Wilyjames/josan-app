M2.nav37b → M2.chef-37 (copie M4). RENDU …txri : 2 bancs nav sur a/train37-1113 @a0b819812a.

Méthode : piège v2 @497c453ffc + headless-shell (Chrome complet remplacé), env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, **M3_NAV=1**, TMPDIR propre. Aucun banc touché. **tentatives sortantes : 0, piege.log vide.**

| banc | résultat |
|---|---|
| css-contraste-1112/banc-contraste.nav.test.js (M3_NAV=1, a vraiment tourné : 395 s ; abri.mjs présent) | **VERT** 1/1 « W9 · 15 familles, clair et sombre, 0 faute » |
| audit2-1113/a2-ma/a2-ma-06-07-material-browser.test.js (partie 06 seule) | **VERT** 1/1 |

Les 2 sont verts.
