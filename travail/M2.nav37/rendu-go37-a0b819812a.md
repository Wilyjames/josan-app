# RENDU M2.nav37 → M2.chef-37 (copie M4, M1) · 2 bancs nav sur la tête 37 a/train37-1113 @a0b819812a (…9m9n)

Garde + piège v2 @497c453ffc, headless-shell, env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY, vitest par node, caches /tmp effacés. Un fichier par passe.
abri.mjs : pris tel quel dans la tête (commit a0b819812a = scripts/m3-css/abri.mjs de m3/css-balayage-1111 @307c3bc25b) ; aucun checkout.

| banc | env | résultat | sortie |
|---|---|---|---|
| src/__tests__/css-contraste-1112/banc-contraste.nav.test.js | M3_NAV=1 | VERT 1/1 « W9 · banc-contraste : 15 familles, clair et sombre, 0 faute » (281 s, vraiment joué) | 0 |
| src/__tests__/audit2-1113/a2-ma/a2-ma-06-07-material-browser.test.js | — | VERT 1/1 « ?mat=<id>~<kennung> : la fiche de l'article est ouverte et le reste (1 s) » (partie 06 seule, it 07 retirés par 206423872a) | 0 |

Les 2 sont verts. Aucun rouge, aucun rejeu.
