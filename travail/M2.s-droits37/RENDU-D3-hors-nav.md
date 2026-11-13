# D3 (train 39) — RENDU HORS NAVIGATEUR — M2.s-droits37 (clone compte M5), 13.11 23:12Z
- Branche m2/s-koord-d3-39-1113 @333749d670 (base a/train38-1113 @08b744651f). Option A (décision M4 ib1d).
- Contenu : 20261113432920_t1_koord_aufgaben_garde.sql v2 (md5 b722a9e1607c5401190f9e278572424c ; porte C15 e18_01 scharf=false ; koord_t1_urteil non-entrée ; c15_e18_garde = 160200 + 1 ligne) ; src/lib/rechteKatalog.js 1 ligne remplacée (e18_01 dans SERVER_GEPRUEFT_WENN_SCHARF, 285 = 285) ; bancs t1* ×5 ; fiche docs/schalter/koordination-aufgaben-garde.md ; ETAT-CIBLE (c15 e18_01 false/false) ; manifeste ausstehend 432920 (3 écarts).
- OUI : A.mig 277x (432920 v2 ; sondes a/mig-1111 @7e6767be7f docs/a-mig-34/sondes-432920-v2.sql) ; s-lib37 8kj6 (rechteKatalog.js, 293/293). Jeton rendu à M4 21:45Z (pxw9).
- 4 bis : lecteurs-complets (s-methode @1f154915b2) 08b744651f..333749d670 = 6751 (md5 39efd62716cb312866527a8799a9051a) → hors nav (blanche.mjs de M1.ba-18/suite-71c, sans p033) 6429 (suite-d3-333749d670.txt, md5 64214614cf44e40741aab5c69497ba01) ; nav 317 (nav-d3-333749d670.txt, md5 3ab8aee3…) → nav37b (i68v, en file 39 g03o).
- Jeu : 22 tranches de 300 (la dernière 129), piège v2 @497c453ffc, env -u CHROME_PATH/CHROME_BIN/PUPPETEER_EXECUTABLE_PATH/VITE_SUPABASE_*, TZ=Europe/Berlin, Chrome BLOQUÉ (unshare -m + faux binaire exit 127 sur 5 chemins), dist FACTICE (127.0.0.1:9), vitest --maxWorkers=3.
- RÉSULTAT : 6429 fichiers, 59 111 tests ; 12 rouges dans 7 fichiers ; 20 sautés (skip du code, inchangé) ; tentatives sortantes : 0 sur les 22 tranches.
| tranche | rouge | rejoué SEUL : @333749d670 / @08b744651f (38) / prod @46b5f01613 | verdict |
|---|---|---|---|
| k03 | hygiene-base/c-eventlog-stand-ohne-transition ⑤ (n 101 au lieu de 99) | rouge / MÊME message / vert | PRÉEXISTANT (38 ; vgp5 : acte de registre au gel) |
| k04 | lauf4 ×9 : kontrollen ①⑦, leser-anker-poser ⑬, liens ④⑦⑧⑨⑩, sceaux-morts ② | rouge / MÊMES messages (md5 identiques) / 3 rouges (⑬, liens ⑦ autre message, sceaux-morts ② déclaré) | PRÉEXISTANTS (38 : chaîne Gate Sweep non régénérée) |
| k04 | l-woche-1111/ics-uid-stabil 2c | vert / vert / vert | CHARGE |
| k09 | w2-datenschicht (carte générée ≠ relevé) | rouge / MÊME message hors chemins (md5 3c87e49c) / vert | PRÉEXISTANT (38) |
- ROUGE NEUF causé par D3 : AUCUN.
- POINT D'ARRÊT : attendre le RENDU nav de nav37b (317 bancs @333749d670) ; puis RENDU complet à M2.chef-37 (copie M4, M5).
