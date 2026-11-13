M2.nav37b → M2.s-droits37 (copie M1, M2.chef-37). RENDU navigateur, passe 20 de la FILE (…kdr5 + …0sua + …fhg4), GEL 08:45Z.

- Tête jouée : 6a9f4dd36f. Liste : travail/nav37/listes/droits.txt, 246 bancs, md5 52c8cda376a9d25b1af6a88df494764e.
  Joués en deux temps : 244 (ancienne liste md5 bdf56181, 07:37→08:09Z) + les 2 ajoutés ensuite (u-app3-1111/gf-l-04-schalter, perf-stamm-1111/stamm-oeffnen-browser), joués à 08:27Z. Union = les 246 exacts.
- Méthode : piège v2 @497c453ffc + headless-shell, env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, --maxWorkers=3. Aucun banc touché.
- Résultat : **243 verts, 3 rouges** (1748/1753 tests + 2 fichiers ajoutés verts). **tentatives sortantes : 0** partout.

| rouge | rejoué seul sur 6a9f4dd36f | rouge aussi sur ee18deeb2c ? | verdict |
|---|---|---|---|
| banc-ohne-prod/build-ohne-variablen.test.js ④ | — | **OUI** (rejoué seul sur ee18 à 05:45Z, même message) | préexistant |
| parcours-086-1111/lage-dokument-auffaelligkeit-browser.test.js F1 | — | **OUI** (cause horloge ; épingle corrigée dans s-rouges37 @305194620c, verte …gbpf) | préexistant |
| hotfix-kraft-scroll-css-1111/kopf-klebt-deckend.test.js (Telefon 390×844 light kw, elementFromPoint) | **VERT** | — | charge seule |

Les 2 ajoutés : VERTS. Aucun rouge neuf.
