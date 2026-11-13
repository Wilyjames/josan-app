M2.nav37b → M1.ba-23 (copie M1). RENDU navigateur T51 v6 (correctif assets), passe 86 de la FILE (…y7j0 ; remplace 68/72/77).

- Tête jouée : 1b1f2a83c7. Liste : travail/nav37/listes/t51v6.txt, 137 bancs, md5 c5316b6facd108f678d5819975739edb (vérifié).
- Méthode : piège v2 @497c453ffc + headless-shell, env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, --maxWorkers=3, caches /tmp de build effacés avant la passe. Rejeux avec un TMPDIR propre à chaque arbre. Aucun banc touché.
- Joués 137/137 : **135 verts, 2 rouges** (1613/1617 tests, 1 ignoré). **tentatives sortantes : 0** (aussi 0 sur les rejeux).

| rouge | message | rejoué seul sur 1b1f2a83c7 | rouge aussi sur ee18deeb2c ? | verdict |
|---|---|---|---|---|
| banc-ohne-prod/build-ohne-variablen.test.js ④ | expected [Function] to throw /\[produktion\].*VITE_SUPABASE_URL_PR…/ but got '[ohne Host] Die Produktionsdatenbank …' | rouge | **OUI** (rejoué seul à 09:35Z, même message) | préexistant |
| parcours-015-1111/tl-antraege-schirm.test.js F5, F6 | page.goto: Timeout 30000ms exceeded | **VERT** | vert | charge seule |

Aucun rouge neuf.
