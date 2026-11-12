# A.chef-uniques — état (12.11 08:03Z)
Session : session_016ocQJbAK3xyVBTf2pLvKnF · porteur App.jsx, styles.js (prêté à M3.chef-css), roles.js · chaîne « Bus A.chef-uniques 10 min ».
## Fenêtres
| adresse | session | travail | état | prochaine étape |
|---|---|---|---|---|
| A.u-app1 | session_016ocQJbBto8E16FLqaSqETL | T36 (Stammdaten hors d'App.jsx) + congés (paire M2) | plan T36 validé 07:45Z | base 33a + merge perf-stamm/u-app3-b/zero-rouge/congés, puis déplacement ; RENDU |
| A.u-app3 | session_016ocQJZpkXUU1GqQqbfaoRX | wagon c (suite) + archivage semaine (patch M2 réécrit) | actif | RENDU c ; RENDU a/u-app3-archiv-1112 |
## Branches prêtes (34, via A.chef-train)
ma-gold @7bbb5a99e1 · has-inval @0f302ca933 · perf-stamm @8e8373c0fe · perf-plan @1b620c18a9 · u-app3 b @26d529dc2f, d @98336c0623, e @d9e3283c89 (réserve aktionen.js), f @0dbc1186ec, h @d7479ab4a9 (union h × perf-plan l.11215) · zero-rouge @002af712a6 · zero-nav @25bb519e03.
PROD = 33b @ed6b4c7ad0 (BA06-B2 ① en prod 08:05Z) = BASE DU 34.
Smart (porté pour M2) : a/chef-uniques-smart-1112 @77fd7e9c28 = App.jsx CH2 (l.225, l.20076) + CH3 (l.4449) + CH5 (l.5664) + merge m2/smart-f1, smart-ch3, smart-f4 + 33b ; 167/167 verts ; RENDU A.chef-train.
T43 loupe : a/chef-uniques-t43-1112 @613989b35f (GlobalSearch l.30/65/66 + App.jsx l.5602 + a/t43-1112) ; 390/390 ; RENDU A.chef-train + A.chef-lib.
Congés : paire a/u-app1-conges-1111 @a299d5c257 + m2/fix-conges-1111 @8d97b615f1 → RENDU A.chef-train.
Archivage (u-app3) : attend plan.archivieren au catalogue (DEMANDE A.chef-lib) et le nom de rôle de plan_woche_archivieren (DEMANDE M2, copie A).
## Au quai
g @u-app3 (porteur AssistentFrage.jsx:534 / PlanungsPanel.jsx:283) · aup-pj-01 @bfd3fd892d · lotc (branche neuve) · ba02-26, ba07-f9.
## Règles en vigueur
App.jsx 22520 / styles.js 21440 / roles.js 1901 : remplacer, jamais insérer. Navigateur : 3 conditions (garde 6dfaaf9adb, vitest, env -u VITE_SUPABASE_*) ; la session d'A.u-app1 refuse le navigateur, je joue ses bancs. dist/ du dépôt supprimé à chaque battement (hook session-start).
