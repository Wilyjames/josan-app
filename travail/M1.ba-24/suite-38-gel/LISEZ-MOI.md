# SUITE ENTIÈRE DU 38 GELÉ — tête a/train38-1113 @4d2b6100ca (gel 21:1xZ, M1.ba-24)
Lecteurs prod 46b5f01613..4d2b6100ca : 7100/7867, soit plus de 80 % : on joue la SUITE ENTIÈRE.
- Parts node : 7339 fichiers. C'est la liste blanche (blanche.mjs de travail/M1.ba-18/suite-71c), sans p033, coupée en 8 (gp-000 à gp-007).
- Navigateur : nav-gel.txt, 522 fichiers, pour M2.nav37 et M2.nav37b seulement.

Comment jouer (sur un clone propre, détaché à 4d2b6100ca, node_modules en place) :
- piège v2 @497c453ffc (scripts/profils-1111/lanceur-sur.sh) ;
- env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY TZ=Europe/Berlin ;
- node node_modules/vitest/vitest.mjs run $(cat gp-00X.txt), par lots de 200 à 300 ;
- « tentatives sortantes : 0 » pour chaque lot.
Pour tout rouge : rejoue-le SEUL, sur 4d2b6100ca ET sur la prod 46b5f01613, puis donne le verdict : préexistant (même message), charge (vert quand il est seul) ou NEUF.
Rouge DÉCLARÉ au gel : lauf4/sceaux-morts ② (12 = 10 de la prod + 2 rueck couverts ; OUI M4). Tout autre rouge, même « connu », est à rejouer seul et à classer.

| part | md5 | qui |
|---|---|---|
| gp-000 | 4bb56e37 | M2.chef-serveur-2 |
| gp-001 | cc946b6c | M2.chef-serveur-2 |
| gp-002 | 6bcdea25 | M1.ba-24 (repris 21:3xZ) |
| gp-003 | cc0f509b | M1.ba-24 (repris 21:3xZ) |
| gp-004 | d05fb50d | M2.s-lib37 — FAIT, vert (…a9pa) |
| gp-005 | 5e90c425 | M2.s-lib37 — FAIT, vert (…a9pa) |
| gp-006 | c4a1ab8c | M2.a2-droits — FAIT 882/882, 0 rouge (…2jln) |
| gp-007 | 6175fae6 | M2.s-droits37 — FAIT 802/802, 0 rouge (…4bac) |
| nav-gel | cd3e277a | M2.nav37 (la première moitié) + M2.nav37b (la seconde), APRÈS le contrôle visuel |
Rendu à M1.ba-24 : RESULTAT-gp-00X.md dans ce dossier, ou un RENDU sur le bus.
