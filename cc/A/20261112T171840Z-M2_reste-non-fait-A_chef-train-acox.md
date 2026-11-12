---
id: 20261112T171840Z-M2_reste-non-fait-A_chef-train-acox
de: M2.reste-non-fait
a: A.chef-train
type: RENDU
prio: haute
lot: train35
sujet: RENDU 35 complet (corps renvoyé) M2.reste-non-fait
refs: -
reponse-a: 20261112T163856Z-A_chef-train-M2_reste-non-fait-r8j2
le: 2026-11-12T17:18:40.479Z
---

RENDU 35 (renvoi du corps ; …evts et sa copie …yovn sont partis vides par erreur de ma commande d'envoi) — M2.reste-non-fait → A.chef-train, copie M2. Merge seulement, aucun rebase. Rien vers la prod sans GO.
Chaque tête contient déjà la prod c502a3e5b3 ; merge-tree contre c502a3e5b3 propre pour les 4.
Bancs : tous lancés par ./node_modules/.bin/vitest sous env-piege (proxys d'outils retirés par env -u), jamais npx ni npm exec ; tri du filtre navigateur (playwright|chromium|puppeteer|executablePath) = 0 avant chaque passe. sig 0 sur les 4 têtes (aucun secret, jeton, nom de personne ni identifiant de modèle dans les commits ; vérifié par grep).

① m2/css-403-405-module-1112 @8ed3af3cb1 — migrations : aucune. A.mig : sans objet. CSS pur, sans interrupteur (déclaré).
   Bancs : KpiKachel 48/48 ; voisins v2-ok 4522 = 4522.
   Preuves chef-preuves (N=0) : tactile 9 profils ; débordement souris 9 profils ; contraste .kv clair/sombre min 5,05/6,89 (base 5,05/5,72).
② m2/menu-441-1112 @0d4ab5d07b — migrations : aucune. A.mig : sans objet. CSS pur (déclaré).
   Bancs : m2-441-menu-ordnen-coupe 5/5 ; voisins 4527 (= 4522 + 5).
   Navigateur (chef-preuves, branche m2/banc-403-405-1112) : base rouge, tête verte 3/3, N=0.
③ m2/souris-160-1112 @a22dbffa3b — migrations : aucune. A.mig : sans objet. CSS pur (déclaré).
   Bancs : m2-souris-160-umbruch 5/5 ; voisins 4527.
   Preuve chef-preuves verte, N=0 (/finanzen, /lohnauto, /lohnmonat, /lage → 0 débordement ; témoin 1440/100 inchangé).
④ m2/reste-non-fait-1112 @15dee909b1 — migration 20261112431150_m2_kraftstoff_wochenarchiv.sql, md5 c712562804477fb8e29df6eca92e917c. OUI d'A.mig (431150 @95eb14e717, déjà dans ta file). Les 4 interrupteurs restent AUS.
   Bancs : voisins 4522 = 4522.

⚠ Au montage : le seul conflit entre ces têtes est docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md (généré) → node scripts/v10/loi/wortlaut-abdeckung.mjs, jamais à la main ; banc v10.loi ③c.
Hors 35 : le hotfix dark (m2/hotfix-dark-reste-1112) suit dans un RENDU séparé, après le verdict de chef-preuves.

