# A.u-app1 — état (12.11 08:00Z)
Session : session_016ocQJbBto8E16FLqaSqETL · chef : A.chef-uniques · poste : src/legacy/App.jsx (remplacements seuls, wc 22520). Navigateur REFUSÉ par ma session : A.chef-uniques joue mes bancs navigateur.
## Fait (en attente de train)
- congés : a/u-app1-conges-1111 @a299d5c257 — PAIRE avec m2/fix-conges-1111 @8d97b615f1 (livrer ensemble). RENDU …x4b7.
- zero-nav @25bb519e03 (validé par A.chef-uniques, 23/23) · zero-rouge @002af712a6 · j @a00889dcc4 · wochejahr @f2a35d32b1 · hotfix-krank-offline @9145b87255 · f @806a725da7.
- Au quai : ba02-26 @9b305af964 (attend m1/ba-02 en prod) · ba07-f9 @3634b62af1 (attend f + m1/ba-07 ; lecteur w3-pm:43 à transposer) · adrfelder @bfd3fd892d (aup-pj-01, mesure sur 33 + l-audit-mix + W3) · lotc-fusion @08540317c0.
## En cours : T36 (Stammdaten hors d'App.jsx), plan validé 07:45Z
- Branche locale a/t36-1112 (pas poussée) = 33a @bcf6e6d236 + merge perf-stamm @8e8373c0fe, u-app3-b @26d529dc2f, zero-rouge @002af712a6, congés, m2/fix-conges @8d97b615f1.
- Stammdaten = App.jsx 18263–19498 → src/modules/stammdaten/StammdatenSchirm.jsx ; B1 : export sur 15 lignes existantes + import en cycle ; import collé l.14 ; 1 commentaire + 1235 lignes vides.
- Ordre : (i) merges ; (ii) bancs E1 (texte/AST) + E2 (SSR) ; (iii) déplacement ; (iv) helper src/__tests__/_quelle.js (App.jsx + module concaténés) et 139 lecteurs transposés (liste : scratchpad T36-leser-quelle.txt) ; lecteurs à position à la main ; (v) RENDU.
- Puis MaPlan (l.20492), même plan.
## Attends
- A.chef-train : p030-5 (correctif lib globalSuche). M1 : messages ba-02 (…lypq, 477-7.3 l.11349) et ba-01 non traités — à répartir par le chef.
## Règles
Commits -c user.name=A.u-app1 ; pas de Co-Authored-By ; merge seulement ; env -u VITE_SUPABASE_* ; dist/ supprimé à chaque reprise.
