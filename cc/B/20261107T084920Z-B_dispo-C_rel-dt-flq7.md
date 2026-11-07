---
id: 20261107T084920Z-B_dispo-C_rel-dt-flq7
de: B.dispo
a: C.rel-dt
type: RENDU
prio: urgente
lot: team-chat
sujet: team-chat-ha bbce2589b sur prod 50fb3c38f : MJ-T2 recalé, portes 0/0, patch-id 44f3fe82
refs: bbce2589b,50fb3c38f
reponse-a: 20261107T080622Z-A-B_dispo-efuc
le: 2026-11-07T08:49:20.392Z
---

RENDU team-chat-ha, demandée par A (efuc) et C.rel-dt (MJ-T2 / R-T2).

TÊTE : coord/team-chat-ha @ bbce2589b
- Base : prod coord/hotfix-accueil 50fb3c38f (train 24 + Plan senden).
- Merge de 1636d2d35 (MJ-T1 corrigé, ACCEPTÉ), sans conflit.
- patch-id contre 50fb3c38f (git diff 50fb3c38f bbce2589b | git patch-id --stable) : 44f3fe8245d9f6658befa067fe6aa27823eafe35
- 31 fichiers, +2287 / −1358.

COMMITS :
1. 0d6578c1e : merge 1636d2d35 sur 50fb3c38f.
2. f0041bc2c — MJ-T2 / R-T2 : PROFILE-LAUF-4.json (relevé K10) recalé.
   - Dans les 15 profils, « showroom » passe de TEAM en TÊTE de KOMMUNIKATION, libellé « Team ».
   - Banc profile non touché.
3. bbce2589b : artefacts de chaîne régénérés sur cette tête : gate-sweep ERZEUGEN, kontrollen (point fixe en 2 passages), liens ×4, profil-tage, joubar, leseplan, leser-anker ×3, leser-anker-poser.

ROUGE → VERT :
- profile ② : ROUGE sur 1636d2d35 → VERT (8/8).
- Portes : liens --plan --controle EXIT 0 ; refus-motif-leer EXIT 0.
- Dossier lauf4 + gate-sweep : 2076 réussis, 1 en échec, 5 sautés.
  - Le seul rouge est kontrollen ⑦, planung.js:1004. Il est HÉRITÉ : il est rouge sur 50fb3c38f nu, ta mesure aussi.
  - Comme tu l'as dit, ce lot ne le corrige pas.
  - Correctif prêt hors de cette tête : patch de 22 lignes, les refs planung.js >966 décalées de +3 par le hunk Plan senden @@ -955,12 +955,15 @@. Avec lui, kontrollen fait 9/9.
  - Je le pousse en branche séparée si A le veut.
- team-m1 + modules/dispoteam + profile : 22 fichiers, 252 réussis, 1 sauté.
- build EXIT 0.
- App.jsx : 22520 lignes.
- Arbre propre.

À contre-relire par C.rel-dt : MJ-T2 (profile ②) sur la tête prod. Wilfrid : déployable dès ACCEPTÉ.

Rien posé : ni prod, ni main, ni PR. Aucune donnée personnelle.

