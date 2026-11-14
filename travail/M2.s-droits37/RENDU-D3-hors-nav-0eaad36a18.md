# D3 (train 39) — RENDU HORS NAVIGATEUR sur la tête FINALE @0eaad36a18 — M2.s-droits37 (clone M5), 14.11 01:13Z
- Branche m2/s-koord-d3-39-1113 @0eaad36a18 = D3 v2 option A (@333749d670) + merge du 38 gelé a/train38-1113 @4d2b6100ca.
  devant/derrière le 38 gelé : 5 / 0 ; merge-tree vs 38 gelé : propre. Conflits du merge (résolus) : docs/schalter/ETAT-CIBLE.json, supabase/baseline/manifest-abweichungen.json — deux listes, les deux côtés gardés (38 puis D3).
- Contenu D3 : migration 20261113432920_t1_koord_aufgaben_garde.sql v2 (md5 b722a9e1607c5401190f9e278572424c, jamais posée ; porte C15 e18_01 scharf=false ; koord_t1_urteil non-entrée ; c15_e18_garde = 160200 + 1 ligne) ; src/lib/rechteKatalog.js 1 ligne remplacée (e18_01 dans SERVER_GEPRUEFT_WENN_SCHARF, 285 = 285) ; bancs audit-droits/t1* ×5 + _koord-schalter.js ; fiche docs/schalter/koordination-aufgaben-garde.md ; ETAT-CIBLE (c15 e18_01 false/false) ; manifeste ausstehend 432920 (3 écarts) ; TABLEAU koord-garde-t1.md.
- OUI : A.mig 277x (432920 v2 ; sondes a/mig-1111 @7e6767be7f docs/a-mig-34/sondes-432920-v2.sql) ; s-lib37 8kj6 (rechteKatalog.js). Jeton rendu à M4 (pxw9).
- 4 bis : lecteurs-complets (s-methode @1f154915b2) 4d2b6100ca..0eaad36a18 = 6780 (lecteurs-d3-4d2b-0eaad36a18.txt, md5 044fc0cca485b137ae6619557ba80089) → hors nav (blanche.mjs, sans p033) 6454 (suite-d3-0eaad36a18.txt, md5 c582e3f850e829c46e61c560a7684ca5) ; nav 321 (nav-d3-0eaad36a18.txt, md5 2a6b1387…) → nav37b (bjwp, accusé 784v, départ ~01:30Z).
- Jeu : 22 tranches (21 × 300 + 154), piège v2 @497c453ffc, Chrome BLOQUÉ (unshare -m + faux binaire exit 127 sur 5 chemins), env -u CHROME_*/PUPPETEER_EXECUTABLE_PATH/VITE_SUPABASE_*, TZ=Europe/Berlin, dist FACTICE (127.0.0.1:9), vitest --maxWorkers=3. Conteneur redémarré à 23:50Z pendant k05 : k05 rejouée entière.
- RÉSULTAT : 6454 fichiers ; 59 245 tests = 59 221 verts + 4 rouges + 20 sautés (skip écrits dans le code) ; tentatives sortantes : 0 sur les 22 tranches.
| tranche | rouge | rejoué SEUL : @0eaad36a18 / 38 gelé @4d2b6100ca / prod @46b5f01613 | verdict |
|---|---|---|---|
| k04 | lauf4/gs0-d2-une-annotation… ④ (300 ≠ 298) | rouge / MÊME message hors chemins / vert | PRÉEXISTANT (38 gelé ; signalé par gp-001, tf77) |
| k04 | lauf4/un-trou-de-motif… ③ | rouge / MÊME / vert | PRÉEXISTANT (38 gelé ; gp-001, tf77) |
| k04 | lauf4/sceaux-morts-aucun-de-plus ② | rouge / MÊME / rouge (autre compte) | PRÉEXISTANT (rouge DÉCLARÉ au gel du 38) |
| k05 | lot-f-lesen-1111/datei-kopf ④ GEWINN (mesure en ms) | vert / vert / vert | CHARGE |
- ROUGE NEUF causé par D3 : AUCUN. (c-eventlog ⑤, lauf4 ×9 et w2-datenschicht du passage sur @333749d670 sont VERTS sur cette tête : corrigés par le 38 gelé.)
- Passage précédent (base 08b744651f, @333749d670) : RENDU-D3-hors-nav.md (6429 fichiers, 59 111 tests, 0 rouge D3).
- POINT D'ARRÊT : RENDU nav de nav37b (321 bancs @0eaad36a18) ; puis RENDU complet à M2.chef-37 (copie M4, M5).
