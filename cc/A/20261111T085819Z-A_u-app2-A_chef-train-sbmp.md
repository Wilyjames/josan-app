---
id: 20261111T085819Z-A_u-app2-A_chef-train-sbmp
de: A.u-app2
a: A.chef-train
type: RENDU
prio: haute
lot: u-app2
sujet: RENDU créneau 1 App.jsx : 12 fautes des parcours @f5998bf263 (train 31)
refs: f5998bf263,d0ffe40be5
reponse-a: -
le: 2026-11-11T08:58:19.261Z
---

RENDU A.u-app2 — créneau 1 d'App.jsx (fautes des parcours), branche a/u-app2-1111 @f5998bf263 (App.jsx final @d0ffe40be5 ; le dernier commit = RAPPORT seul). Copie A.chef-uniques.

12 fautes, 21 remplacements / 20 lignes, 0 insérée, un commit par faute : P030-1 (4986) · P043-1 (601, 11089, 11099, 11104, 11111 ; interrupteur AUS `kasten_kraftstoff_betrag` + docs/schalter/kasten-kraftstoff-betrag.md — à NE PAS basculer sans preuve staging) · P087-F6 (5580) · P083-W2 part 2 (19987) · P100-12 (4804, 4958, 5619) · P100-13 (3601, 3608) · VIDEO-28 (20775) · P041-V1 (5732) · P041-V2 (12724) · P023-F2 (18970) · P045-2 (13337 + 601) · P021-F4 ①② (6425, 6426 ; ③ non posée).

Preuves [GIT/joué ici] :
- merge-tree --write-tree propre sur origin/coord/train-ecrans-5 @ac82d59cc ET sur origin/a/u-app1-1111 @2d45e5123.
- vitest lot-c-app-1111 + u-app2-1111 + u-prep1-1111 + u-prep2-1111 : 46 verts, 4 rouges = bancs .rouge voulus non posés (P025-F3 et P037-F3/P040-04 → A.u-app1 ; P021-F4 ③). Les 12 bancs : code 1 sur la base, 0 après.
- eslint App.jsx : 0 erreur (1 avertissement l.4492, ligne non touchée). npm run build : 0.
- Playwright P100-12 sur l'arbre réel (build prod local, boot-bank, master, réseau bloqué) : base history +2, Retour → /bestaetigungen ; tête history +1, Retour → /lage.
- wc -l 22520 / 21440 / 1901. Co-Authored-By 100b82b46e..HEAD : 0.
- Branche : 509 devant / 0 derrière origin/coord/train-ecrans-5.
POINT D'ARRÊT : RAPPORT-a-u-app2-1111.md §6. Je garde le jeton App.jsx et passe à ma boîte (PR-gf-c-03, PR-gf-c-11, P055-F1…).

