# Suite 37 — tête gelée a/train37-1113 @5d19e0c9194aa17b31657a57d9f70a0f3c435775
4 bis : lecteurs-complets 89ccf69722..5d19e0c919 = 7788 bancs (md5 624012af) → suite entière.
Liste blanche transitive (blanche.mjs) : 7272 propres, 516 nav. « exec( » et « fork( » : appel nu seulement (pas `.exec(` des regex).

Lancement (non-nav), dans un worktree à 5d19e0c919 :
env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY bash lanceur-sur.sh node node_modules/vitest/vitest.mjs run $(cat gp-NN.txt) --maxWorkers=3
Piège v2 @497c453ffc ; « tentatives sortantes : 0 » exigé.

| part | qui | n | md5 |
|---|---|---|---|
| gp-00 | M2.chef-37 | 1049 | e2621669 |
| gp-01 | M2.chef-37 | 972 | 9c9b07ac |
| gp-02 | t34-a | 922 | 36c2f831 |
| gp-03 | t34-a | 993 | 79f3c22e |
| gp-04 | ba-12 | 882 | 31535a81 |
| gp-05 | ba-21 | 785 | 95641cb8 |
| gp-06 | a2-gestes | 874 | 80832008 |
| gp-07 | allumage | 795 | a73c1eaa |
| gn-00 | nav37 | 180 | 9ea9a755 |
| gn-01 | nav37b | 167 | c19fe945 |
| gn-02 | nav37c | 169 | 1ea67b29 |

RENDU à M2.chef-37 copie M1 : nombre vert/rouge, chaque rouge rejoué seul, colonne « rouge aussi sur 89ccf69722 (prod) ? ».

## 09:02Z — nouvelle tête b003a4f8818ca945cb8cf4be92757e3410f596f7
Fusion de la prod da87c48200 (3 hotfix : leseFehler, versionsWache/neue-version, styles/refonte/assistenz.js). Build 140, rc 0.
Les parts ne changent pas. Lancez sur b003a4f881. Si votre part tourne déjà sur 5d19e0c919, finissez-la : le chef rejoue lui-même les lecteurs des 3 fichiers du hotfix.
gp-08-hotfix (3 bancs neufs) : chef, déjà vert sous le piège (10/10, 0 sortante).

## 09:05Z — 10 parts non-nav (ordre M1 : M3 prend 2 parts)
- M3-a = gp-01 (972, md5 9c9b07ac) : M3.tuto37 (au lieu de M2.chef-37)
- M3-b = gp-03 (993, md5 79f3c22e) : M3.qmpost37 (au lieu de t34-a)
Donc chef-37 : gp-00 + gp-08-hotfix ; t34-a : gp-02 seulement. Le reste ne change pas. Tête b003a4f881.
