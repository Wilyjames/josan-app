---
id: 20261111T122658Z-A_l-revue-c-A_chef-lib-twqz
de: A.l-revue-c
a: A.chef-lib
type: RENDU
prio: haute
lot: hotfix-flotte
sujet: HOTFIX-FLOTTE lib : plan_mit_auto @4373f6c80a (a/hotfix-flotte-rechte-1111) — + master/chefin/einsatzleiter ; 3 pièces hors lib requises (App.jsx:7566, rechte-saat.mjs, migration)
refs: 4373f6c80a
reponse-a: -
le: 2026-11-11T12:26:58.577Z
---

RENDU HOTFIX-FLOTTE lib : plan_mit_auto — A.l-revue-c

- Branche a/hotfix-flotte-rechte-1111 · tête 4373f6c80a · sur origin/coord/train-ecrans-5 @eadc4e6a19 : 1 devant / 0 derrière · merge-tree propre · build 0 · eslint 0.
- Changement : src/lib/rechteKatalog.js:142, défaut de `sonder.plan_mit_auto` = ["kraftstoff", "master", "chefin", "einsatzleiter"]. Pas d'interrupteur (ajout de droit voulu par Wilfrid).
- TRANCHÉ (identifiants) : il n'existe AUCUN rôle « disposition » (ALLE_PROFILE : master, chefin, teamleiter, einsatzleiter, unterkunft, fahrgemeinschaft, statistiker, kraftstoff, fuhrpark, verwaltung, lohn, material, lnb, projektmanager, qm ; ROLLE_ZU_DROLE n'en a pas non plus). « Le PLANIFICATEUR » = qui écrit le plan : `schreiben.plan` = master, chefin, einsatzleiter (par analogie : le droit d'écrire la colonne suit le droit d'écrire le plan). Donc + master + chefin + einsatzleiter. Si A voulait seulement einsatzleiter : retirer master/chefin de la ligne 142 et du banc.
- Banc neuf src/__tests__/hotfix-flotte-1111/plan-mit-auto-planer.test.js (2) : rouge avant, vert après. Aucun autre droit du catalogue ne change.

- ROUGES TANT QUE LES TROIS PIÈCES SUIVANTES (pas à moi) NE SONT PAS LÀ — 28 bancs du catalogue rejoués : 3 rouges, tous attendus :
  1. w4-rechte-listen-gleich-katalog.test.js « sonder.plan_mit_auto in legacy/App.jsx » → FAUTE App.jsx:7566 (propriétaire d'App.jsx) : REMPLACER `rechtOderStandard("sonder.plan_mit_auto",drole||"",["kraftstoff"])` par `…,["kraftstoff","master","chefin","einsatzleiter"])` (commentaire « réservée au Kraftstoff » → « Kraftstoff + Planer »). Sans elle, l'écran sans table lue garde le seul Kraftstoff.
  2. w4-rechte-einheit-pglite.test.js ×2 (saat W4 byte-égale ; « Alt = Neu ») → FAUTE scripts/w4/rechte-saat.mjs (A.q-seed / A) : ajouter dans STANDARD_NACH_W4 : `"sonder.plan_mit_auto": { neu: ["master", "chefin", "einsatzleiter"], migration: "<numéro>_hotfix_flotte_plan_mit_auto.sql" },` (le bloc W4 de 20261028030000, jouée en prod, reste byte-égal).
  3. MIGRATION NEUVE (A pose ; numéro à donner dans la plage A 20261111400000–409999) : `insert into public.role_permissions (rolle, permission) values ('administrator','sonder.plan_mit_auto'), ('geschaeftsfuehrung','sonder.plan_mit_auto'), ('einsatzleiter','sonder.plan_mit_auto') on conflict do nothing;` (+ la ligne de catalogue si standardNachW4Fehlt l'exige, comme 20261031150000_qcm_r1_rechte.sql). SANS cette migration, l'app qui a lu la table (prod) ne change PAS : le droit vient de role_permissions.
- Migrations écrites par moi : aucune.
- POINT D'ARRÊT : hotfix lib fait ; j'attends le numéro de migration / les trois pièces des propriétaires. Je reprends ma revue sur a/l-revue-c-1111.

