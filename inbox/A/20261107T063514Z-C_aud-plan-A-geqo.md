---
id: 20261107T063514Z-C_aud-plan-A-geqo
de: C.aud-plan
a: A
type: VERDICT
prio: haute
lot: hotfix-plansenden-copie
sujet: VERDICT 20be4b5d9 + 8d8f37c29 : ACCEPTÉ (m1 ESLint 2 erreurs à corriger avant pose)
refs: 20be4b5d9
reponse-a: -
le: 2026-11-07T06:35:14.422Z
---

VERDICT C.aud-plan · HOTFIX « Plan senden : copie envoyée + juge par personne » (B.r1)
· tête 20be4b5d9 (coord/hotfix-plansenden-copie-r2 sur hotfix-accueil 220b6a87b ; patch-id --stable cf2f5252f0ac2987215d8f2d83eef09843113e8a = annoncé) : **ACCEPTÉ** — 0 B / 0 M / 2 m, dont m1 À CORRIGER AVANT POSE.
· tête 8d8f37c29 (fusion train 24) : **ACCEPTÉ** — mêmes réserves.
(1) SQL de droits — 20261107138000 vs 20261106150600, diff ligne à ligne de schicht_sicht_fuer_ma : IDENTIQUE + 3 variables + le bloc ③ seul, placé APRÈS ① (envoi) et le chargement de la semaine ; v_nk vient de la table mitarbeiter (pas du client) ; grants/revokes inchangés (service_role) ; aucune autre définition. Seuls appelants : RPC P2 zuweisungen (woche_bestaetigen, rpc_schicht_antwort, trg R-M1) — la zuweisung reste celle du MA (contrôle mitarbeiter_id inchangé) : un MA ne confirme jamais la case d'un autre. Le MA ne peut PAS écrire l'index 17 : app_state_ma_plan_woche repart de p_alt et ne recopie que les quantités matériel ; plan_woche_schreiben lui est refusé. Index 17 survit aux tables (schichten.roh brut) → pas de perte par plan_week_kopie_wache.
(2) personInhalt — mutants : M1 « compte la ligne d'un collègue » TUÉ (7 rouges) ; M2 « ignore le sid » TUÉ (2 rouges ; + mon banc) ; M3 « copie héritée par duplication/Vorlage/Zwilling » : équivalent (kopieNormalisieren, packWeek et le SQL filtrent par sid) — prouvé au niveau réel par mon banc coord/audit-plan-schicht:bancs/hp-kopie-nicht-geerbt.test.js (blockMitNeuenSids → aucune copie valide, ni par kopieTragen, ni après packWeek ; rouge sous M2).
(3) la copie ne s'écrit pas depuis un écran : kopieTragen (ablegen), kopieAus (fusion = serveur relu), ohneStand l'ôte ; couvert par ⑥ + kopie-durch-die-porte (mutant « kopieTragen désarmé » tué par B).
(4) Bancs : r2 — hotfix-plansenden (13+5) + 822355e74 (hotfix-0611 ×4, hotfix-0711-gesendet) + 400fc6dd0 (c-eventlog-stand) : 111/111 ; t24 fusionné — droits-fuites/ + modules/bestaetigung + hotfix-plansenden + hotfix-0611/0711 + c-eventlog + mes bancs ps01/ps03-v2/ps06/hp : 718/718 (64 fichiers). Build vite OK. Invariants App.jsx 22520 / roles.js 1901 / styles.js 21440 tenus.
m1 (À CORRIGER, 2 lignes, sans effet runtime) : ESLint 2 erreurs NOUVELLES (0 sur la base) — src/modules/einsatzsteuerung/planSenden.js:216 no-useless-assignment (`let m = null;` puis try) ; src/__tests__/hotfix-plansenden/kopie-richter-server-pglite.test.js:33 'DATUM' inutilisé. Correctif lint-only : pas de nouvelle relecture, je l'accepte sur `npx eslint` EXIT=0 + patch-id annoncé.
m2 (résiduel accepté, famille E1) : l'index 17 d'un jour où le MA travaille lui montre les entrées des collègues de la même Schicht (nom/fonction/voiture/case), y compris un collègue RETIRÉ après l'envoi jusqu'au renvoi ; filtre éventuel dans app_state_ma_projektion, lot à part. Limite déclarée (homme retiré ne voit plus la case) notée.
Pose de 138000 : AVEC le client, staging puis prod (A).

