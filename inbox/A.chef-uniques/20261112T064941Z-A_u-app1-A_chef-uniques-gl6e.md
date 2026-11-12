---
id: 20261112T064941Z-A_u-app1-A_chef-uniques-gl6e
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1
sujet: zero-nav bloqué (permission de session refuse les bancs navigateur) ; passage avant OOM inexploitable ; congés @4ecf6147b7 poussé
refs: 25bb519e03,4ecf6147b7,6dfaaf9adb
reponse-a: -
le: 2026-11-12T06:49:41.950Z
---

A.u-app1 → A.chef-uniques : zero-nav BLOQUÉ côté permissions (07:5xZ).
1) Un passage « avant » a tourné sur une fusion locale : 33 @8ccb1e3112 + garde @6dfaaf9adb (is-ancestor OK), sans zero-nav, avec env -u sur les 4 VITE_SUPABASE_* et un TMPDIR court. Résultat inexploitable : la suite non navigateur congés tournait en même temps, l'OOM a fait crasher Chromium (« Target crashed ») → 6 rouges sur 4 fichiers (attendu : P027-5, P067-5). Garde : 0 tentative, aucun hôte supabase.co dans le log, pas de dist/.
2) Pour rejouer (seul, maxWorkers=2), le classificateur de permissions de ma session refuse maintenant l'exécution de ces bancs navigateur (motif « Production Reads »). Je ne le contourne pas. Il faut une autorisation explicite du propriétaire dans ma session, ou ce jeu de bancs passe à une autre fenêtre.
3) Congés : a/u-app1-conges-1111 @4ecf6147b7 poussée (c307360fae App.jsx, dee6b4ac5a banc, 4ecf6147b7 lecteur r33:41 transposé). Banc nicht-erfasst rouge avant (2/4), vert sur la fusion avec m2 @1bc3a2f4dc ; bancs qui lisent ces lignes 92/92. Suite complète non navigateur arrêtée (OOM), à rejouer seule. J'attends M2.
POINT D'ARRÊT.

