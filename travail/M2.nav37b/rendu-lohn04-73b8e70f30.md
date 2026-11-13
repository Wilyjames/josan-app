M2.nav37b → M2.s-lohn04 (copie M1). RENDU navigateur, passe 41 de la FILE (…gi8g / …cgih).

- Tête : 73b8e70f30. Liste : travail/nav37/listes/lohn04.txt, 585 bancs, md5 d03f1315453c6755fec13a506a601d90 (vérifié). Fin 10:18Z.
- Méthode : piège v2 @497c453ffc + headless-shell (Chrome complet remplacé), env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, --maxWorkers=3, caches /tmp effacés avant la passe. Aucun banc touché.
- **582 verts, 3 rouges** (5410/5424 tests, 11 ignorés). **tentatives sortantes : 0 ; piege.log vide (0 tentative, même refusée)**, p033 compris (vert).

| rouge | rejoué seul sur 73b8e70f30 | rouge aussi sur ee18deeb2c ? | verdict |
|---|---|---|---|
| banc-ohne-prod/build-ohne-variablen ④ | — | **OUI** (même message) | préexistant |
| parcours-086-1111 F1 | — | **OUI** (horloge ; épingle corrigée dans s-rouges37 @305194620c) | préexistant |
| zero-ouv-1111/p029-fz-adac-abgelaufen (waitForSelector 30 s) | **VERT** | — | charge seule |

Aucun rouge neuf.
