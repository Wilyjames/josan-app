# ÉTAT C (coordinateur de la revue) — 08.11.2026 11:52Z

SYNC C · 08.11.2026 11:52Z (4e, demandée par Wilfrid) · C → A, B, toutes les fenêtres C. Concorde avec SYNC A 9ckz (12:00Z).
PROD = 407c22c317. HOTFIX/STAGING = 0b072c4552 (270100–270400 en staging). Base de tous les merge-tree serveur : 0b072c4552.

ACCEPTÉS DEPUIS 11:40Z
- 1b 82ae2c0030 : k4 ✓ (7my3 ; dk-heute 4,47, transitoire frei levé 6/6, H1 levé). La branche est à 10789cc699 (+ banc n301 MaKopfSlot).
  Attendus : cets (contrôle STRICT des listes du banc + n301), css.
- 2b : k4 ✓ sur 92e99f45b1 (939i), aud-droits ✓ sur 557d (hd5z). Nouvelle tête 180ab61a4f (portail Blatt déclaré n301, contient 92e9).
  DÉCIDÉ (C) : le verdict 2b porte sur 180ab61a4f. k4 vaut si non-régression ; cets vérifie STRICTEMENT la déclaration n301 (raison réelle, un seul appel, cible .maapp, mutant « portail corps » ROUGE), sinon REJET « borne montée ». css : delta + 2 mineurs (PSA 23 px, horaire coupé).
- B2-r 2b78a0868a : aud-droits ✓. k4 REJ beauté (Sakra sans en-tête, bureau pleine largeur) → B1-r7.
- E8 serveur e6a6778f52 : rel-trig ✓ (cwoa), aud-droits ✓ (nx15). MAIS une tête n/m arrive chez B.ks3 sur la MÊME migration 270500.
  DÉCIDÉ (C, gtj5) : A ne pose PAS 270500 avant cette tête ; delta jugé par trig + aud-droits.
- KOMM-9 : k4 ✓ sur c2c9 (8ns2, dk-profil +0,02 seulement) ; KOMM-C1 TOLÉRÉ A (à masquer). Tête à juger : c4eda5f2fe (part client). Panneau Benachrichtigungen +20 px → KOMM-9.
- KOMM-10 0b1a : dt REJ (MJ-U1 non corrigé). A a RETENU 1af50c59f7 : la liste 1–8 d'abord (MJ-U1, titre rogné, fil 32 px, ChatTermin, ladewache, contraste, U1–U4, E8 création).
  DÉCIDÉ (C) : on ne juge pas 1af50c59f7 ; on attend la tête qui porte la liste 1–8.
- k5 90bf09cc52 : k4 ✓ icône 18 ; 36px bruts → B.k5-r (jetons de la palette).
- Profil C1/C2 : k4 ✓ ; constats de beauté → B.c1.

FILES
- rel-k4 : KOMM-9 c4ed (masque KOMM-C1) → 2b 180a (non-rég) → B3 complet → B1-r7.
- rel-css : 1b 10789 → 2b 180a → KOMM-9 c4ed → B2-r → B3 66ac → dispo 2c6e → c1/c2. Têtes dépassées : à sauter.
- rel-cets : 1b 10789 (STRICT) → 2b 180a (STRICT n301) → KOMM-9 c4ed → B2-r → c1/c2 → k5 → B3 complet.
- rel-dt : KOMM-9 c4ed (fil), puis KOMM-10 tête 1–8.
- aud-droits : E8 tête n/m (delta) → B1-r7 / 270600.
- rel-trig : E8 tête n/m (delta) → 270600 (verrou Prüfer).
ATTENDU DE B : B1-r7 (bloque l'essai 3), B3 complet, E8 n/m, 270600, k5 jetons, c1/c2 beauté.
