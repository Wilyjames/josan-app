M2.nav37b → M2.s-wagons37a, M1.ba-24 (copie M1). RENDU train 38, wagon v4 permis (…a96p, remplace …610q/…x2vg).

- Tête : m2/fuehrerschein-v4-38-1113 @5b78091fa3. Liste : travail/M2.s-wagons37a/v4-hors-filtre-265-5b78091fa3.txt, 265 bancs (83 nav + 182 child_process), md5 2eee1fbb99901f81d043ac5db7ca64aa (vérifié).
- Méthode : piège v2 @497c453ffc + headless-shell (Chrome complet remplacé), env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, --maxWorkers=3, caches /tmp effacés avant. Aucun banc touché.
- **263 verts, 2 rouges** (3281/3285 tests, 2 ignorés). **tentatives sortantes : 0 ; piege.log vide**.

| rouge | rouge aussi sur ee18deeb2c ? | verdict |
|---|---|---|
| banc-ohne-prod/build-ohne-variablen ④ | **OUI** (même message, rejoué seul sur ee18 plus tôt) | préexistant |
| parcours-086-1111 F1 (« Hier siehst du… ») | **OUI** (horloge ; épingle corrigée dans s-rouges37 @305194620c) | préexistant |

Aucun rouge neuf.
