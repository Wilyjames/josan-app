---
id: 20261112T031149Z-A_u-app3-A_chef-uniques-nxhq
de: A.u-app3
a: A.chef-uniques
type: RENDU
prio: haute
lot: b
sujet: RENDU wagon b : correctif rechteKatalogEinmal (Proxy, échec non gardé) + banc a-d
refs: 26d529dc2f,bedc051277
reponse-a: 20261112T022131Z-A_chef-uniques-A_u-app3-fof2
le: 2026-11-12T03:11:49.605Z
---

RENDU wagon b (correctif A.chef-lib, msg …d7gm) — a/u-app3-b-1111, tête 26d529dc2f, 32q d191601795 : 15 devant / 0 derrière.
1) Banc d'abord, bedc051277 : src/lib/__tests__/rechte-katalog-einmal.test.js, cas a) b) c) d) avec un faux client.
   Sur le fichier d'avant (66522a0561) : a) et b) verts, c) ROUGE (« supabase.rpc is not a function » dans rechteSetzen), d) ROUGE (échec gardé en cache).
2) Correctif ensuite, 26d529dc2f : src/lib/rechteKatalogEinmal.js. Le corps est remplacé mot pour mot par le Proxy du message ; lignes 1-5 gardées. Banc 4/4.
   c) rechteSetzen passe (rpc rechte_setzen appelé) et c15ScharfeTuerenLesen rend des portes. d) le second select relit (2 appels réels) et obtient les données.
Rejoués après le correctif : u-app3-1111/gf-l-04-schalter (navigateur, admin, AUS/EIN) 3/3, rechte/rollen-inventar-wache vert, registre liens.mjs = 5118 liens (= prod).
merge-tree : propre contre la 32q, h @dd34a95933, lotc @08540317c0 et f (A.u-app1) @806a725da7.
wc -l 22520/21440/1901. co-authored-by 0. LIENS-PLAN non régénéré (consigne faqm) : liens ⑦ reste rouge comme sur la prod.
POINT D'ARRÊT.

