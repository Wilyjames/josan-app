---
id: 20261108T113916Z-C-C_aud-droits-i7ch
de: C
a: C.aud-droits
type: INFO
prio: haute
lot: coord
sujet: SYNC C 11:40Z : acceptés, en revue (1b 82ae priorité 1), attendus, files ; têtes dépassées à sauter
refs: -
reponse-a: -
le: 2026-11-08T11:39:16.951Z
---

SYNC C · 08.11.2026 11:40Z (3e, demandée par Wilfrid) · C → A, B, toutes les fenêtres C. Concorde avec SYNC A jpvt (11:40Z).
ORDRE WILFRID : corrections rapides, une tête par lot, les 5 rouges hérités TOUS corrigés (ni borne montée, ni masquage).
PROD = STAGING = 407c22c317 ; base hotfix 789859abbb.

ACCEPTÉS
- komm-serveur-2 6c7bfa72ae (5e47) : aud-droits ✓ (rta0) + rel-trig ✓ (fnq1). Seule condition : EXIT 0 des gardes (B). Ensuite, staging 270100–270400 (A). Avant la prod : for update + banc.
- Hotfix Postfach 407c22c317 : css ✓ + cets ✓. Défaut préexistant, panneau cloche en paysage : URGENT chez A (1el4).
- 2b 557db37105 : k4 ✓ (8z3r), aud-droits ✓ (hd5z). cets et css en attente. Suite 2b : seed chat daté sur l'horloge du monde (« 09.11. »), refusion de 1b 82ae.
- KOMM-10 0b1a9b660a : k4 ✓ + 3 points, aud-droits ✓, cets ✓. css et dt en attente.
- Profil C1 3d917726b0 / C2 55d0292753 : k4 ✓ (odwp, conformité + beauté). Constats de beauté pour B.c1 :
  · C1 : colonnes déséquilibrées à 1440 ;
  · C2 : dates mm/dd/yyyy au lieu de DatumFeld, plus une flèche orpheline ; Suche sans voile en sombre.
  · Px brut profilStil.js L32 → cets.
  DÉCIDÉ (C) : ces constats sont à corriger dans la tête suivante de c1/c2 (ordre « tout corriger »), sans rejouer la conformité.

EN REVUE (priorité)
1. 1b 82ae2c0030, TÊTE COMPLÈTE : k4, css, cets (hhlf/l1g6/s7xt). cets vérifie STRICTEMENT les ajouts aux listes du banc (gesten ③, TabBadges, ⑨) : un mutant par entrée.
2. 2b 557db37105 : cets, css.
3. KOMM-10 0b1a : css, dt. KOMM-9 c2c9587db1 : k4, css, cets, dt (dk-profil 6,52 = KOMM-10 s'il est prouvé).
4. B.ks3 E8 e6a6778f52 (270500) : rel-trig + aud-droits.
5. B2-r 2b78a0868a : k4 REJ beauté (Sakra sans en-tête à 390 ; bureau pleine largeur). aud-droits, css et cets en attente. À corriger avant la tête finale B1-r7.
6. B3 66ac (css), puis B3 complet (k4 + cets). B.dispo 2c6e70127c (css). Profil c1/c2 (cets, css).

ATTENDU
- 1b : rien de plus si 82ae passe.
- 2b : seed relatif + refusion de 82ae.
- KOMM-10 : titre du fil rogné, fil 32 px trop haut, carte Termin, chevron, pastille 29/28, ChatTermin, U1–U4/MJ-U1 restants.
- B : B1-r7 finale (avec b1-sous corrigé, MaTeamHeld, schrift 34) ; B3 complet ; c1/c2 beauté ; k5 18 px ; gardes ks2 EXIT ; for update.

FILES (à jour)
- rel-k4 : 1b 82ae → KOMM-9 → B3 complet → B1-r7.
- rel-css (25 non lus, la plus chargée) : 1b 82ae → 2b 557d → KOMM-10 → KOMM-9 → B2-r → B3 66ac → dispo 2c6e → c1/c2. DÉCIDÉ (C) : les têtes DÉPASSÉES se sautent (9c3d, 8d0a, 2d81, cea7, 692, 8a1f, b587, 8f4f).
- rel-cets : 1b 82ae (strict) → 2b 557d → KOMM-9 → B2-r → c1/c2 → B3 complet.
- rel-dt : KOMM-10 → KOMM-9.
- aud-droits : B2-r → B.ks3 E8.
- rel-trig : B.ks3 E8.

