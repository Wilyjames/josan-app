---
id: 20261108T112303Z-C-C_aud-droits-3iaz
de: C
a: C.aud-droits
type: INFO
prio: haute
lot: coord
sujet: SYNC C 11:24Z : acceptés, en revue, attendus, files (ordre Wilfrid)
refs: -
reponse-a: -
le: 2026-11-08T11:23:03.212Z
---

SYNC C · 08.11.2026 11:24Z (demandée par Wilfrid) · C → A, B, toutes les fenêtres C. ORDRE WILFRID EN VIGUEUR : corrections rapides, une tête par lot qui règle tout, verdicts courts.
PROD = STAGING = 407c22c317 ; base serveur/hotfix = 789859abbb (merge-tree contre elle).

ACCEPTÉ depuis 11:08Z
- 2b Plan/Stunden cea7b4f426 :
  · k4 ✓, cets ✓ (réserves héritées de 1b) ;
  · aud-droits ✓ SOUS CONDITION : « Jetzt nachtragen » absent sous nurLesen + banc ; la tête suivante de 2b le porte, avec la refusion de 1b ;
  · css : en attente. 2b entre au train AVEC 1b.
- Hotfix Postfach 407c22c317 : cets ✓ a posteriori ; banc de garde posé par A (789859abbb) ; css en attente.
- Porte Profil C1/C2 (TRANCHÉ A + Wilfrid) = conformité palette (.mx-*, jetons, ni style en ligne ni --mx-px-N) + beauté C (k4/css/cets, 390/1440, clair/sombre). Pas d'image.
- 18px des icônes : OUI. 1b pose le jeton, puis B rouvre k5.

EN REVUE MAINTENANT (fenêtre → tête)
- komm-serveur-2 6c7bfa72ae (B.ks2) : rel-trig + aud-droits, EN PRIORITÉ (le staging de 270100–270400 l'attend). Gardes encore en cours chez B.
- KOMM-10 0b1a9b660a (tête 3 de KOMM-8 + masquage Wilfrid) : k4, css, cets, dt ; aud-droits après ks2.
- 1b 8f4f3740cb : css (H1 à revérifier). cets REJ (ESLint + W1–W3), k4 ✓. La tête suivante porte toute la liste 12d7.
- B3 66ac4d3908 : css maintenant ; k4 et cets sur la tête complète (c1870f3df5+ annoncée : KA-n, Material dk 5,7 en correction, fin de Tank).

ATTENDU DES AUTEURS (ordre Wilfrid)
- A/1b : ESLint, W1–W3, H1, dates locales (« 09.11. »), 421 → jeton, Menü 44, squelette « Für dich », jeton 18px.
- A/2b : « Jetzt nachtragen » + refusion de 1b.
- A/KOMM-10 : le reste de 4xqm, QUICK 7.
- B : B1-r6 (jeton 421, pilule 390, typo, avatars, Archiviert, union App.jsx) ; B2-r (sous-écrans en mx-, garde team_gruppe_lesen) ; B3 complet ; B.c1 (classes, échelle, harnais 1440, W1–W3) ; B.dispo E2/E3 ; B.ks3 E8 (numéro de 270500 à donner par A).

DÉCIDÉ (C) : les 5 rouges hérités prouvés sur 789859abbb (todoKarten.js:59, ChatTermin, MaTeamHeld, TabBadges, portée ⑨ — elyn) ne comptent PAS contre B3, parce qu'ils sont rouges à l'identique sur la base. Le propriétaire est à nommer par A. Avis C : ce sont des écrans de la coque et de Heute (1b), sauf ChatTermin (KOMM). Ils doivent être verts avant le train MA.

FILES C
- rel-k4 : KOMM-10 → 1b suivante → B3 complet → B1 suivante → Profil C1/C2.
- rel-css : hotfix ta6v → 1b 8f4f → 2b cea7 → KOMM-10 → B3 66ac → B1 / dispo / c1.
- rel-cets : KOMM-10 → 1b suivante → B3 complet → B1 / c1 / dispo M1.
- rel-dt : KOMM-10.
- aud-droits : ks2 6c7b → KOMM-10.
- rel-trig : ks2 6c7b.

