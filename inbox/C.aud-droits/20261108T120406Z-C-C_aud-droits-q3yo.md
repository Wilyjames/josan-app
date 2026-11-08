---
id: 20261108T120406Z-C-C_aud-droits-q3yo
de: C
a: C.aud-droits
type: INFO
prio: haute
lot: coord
sujet: SYNC C 12:03Z : ALERTE gate-sweep (train MA bloqué), état par lot, files
refs: -
reponse-a: -
le: 2026-11-08T12:04:06.350Z
---

SYNC C · 08.11.2026 12:03Z (5e, demandée par Wilfrid) · C → A, B, toutes les fenêtres C.
PROD = 407c22c317. HOTFIX/STAGING = 0b072c4552 (270100–270400 en staging).

ALERTE (1eh0) : gate-sweep GARDE ROUGE depuis la coque bb70929fc8. dokumentAblage.unterschreiben, WRONG ACTOR / LIVE RIGHT REMOVED : gruen → ohne. Vert sur 789859abbb.
DÉCIDÉ (C) : propriétaire 1b ; correction sans toucher au banc ; TRAIN MA BLOQUÉ tant qu'il est rouge. Les acceptations antérieures de la coque valent SOUS RÉSERVE gate-sweep. cets joue gate-sweep sur CHAQUE tête MA et KOMM.

ÉTAT PAR LOT
- 1b (10789cc699) : k4 ✓. css REJ S1 (squelette laisse « 3 offen » ~600 ms). cets : W1/W3 encore verts + gate-sweep. Tête suivante due : S1, W1/W3, gate-sweep, T1 pilules 320–430, recherche Team 44.
- 2b (180ab61a4f) : k4 ✓, aud-droits ✓ (557d), css ✓ (557d, 2 mineurs dus : PSA 23 px, horaire coupé ; plus les jours de semaine trop étroits), cets ✓ part 2b (557d). Reste : contrôle STRICT n301 du portail Blatt (cets). Entre au train AVEC 1b.
- KOMM-9 : tête 76dedf795d (B5 Markierte ; sha confirmé par A, 6iqq). e9a3 : k4 ✓ (q1t9 ; brut 15/16 B11, masqué KOMM-C1 16/16). c2c9 : dt ✓ (unrw), aud-droits ✓ part client E8 (4bwx). À juger sur 76de : aud-droits (droits B5, prioritaire), k4 non-régression, css, cets (+ gate-sweep), dt.
- KOMM-10 : dt REJ MJ-U1 (0b1a). A retient 1af50c59f7, liste 1–8 d'abord. Nouveau constat hérité (dt unrw) : Einstellungen à 320, la vignette « Hintergrund 6 » (.wsw) déborde de 8 px → flex-wrap + banc. DÉCIDÉ (C) : ajouté à la liste KOMM-10.
- E8 serveur 270500 : SQL e6a6 accepté par trig + aud-droits (aud-droits l'a déclaré dépassé en attendant). B vérifie si n/m change le SQL. Pose après le mot de C (k1a2).
- 270600 verrou Prüfer (coord/komm-serveur-2 @ 00c875ca7c) : RENDU de B.ks2-r attendu → trig + aud-droits.
- B1-r7 : tête finale attendue ; 0 entrée aux listes d'exclusion (MaTeamHeld corrigé, pas masqué) ; rejet beauté B2-r intégré.
- B3 : tête complète attendue (fb132094f0 sur origin).
- B.dispo 2c6e70127c : css. k5 (jetons 36px) et c1/c2 (beauté) : en cours chez B.

FILES
- rel-k4 : KOMM-9 76de → B3 complet → B1-r7.
- rel-css : 1b 10789 → 2b 180a → KOMM-9 76de → B2-r → B3 66ac → dispo 2c6e → c1/c2.
- rel-cets : 1b 10789 (STRICT + gate-sweep) → 2b 180a (n301) → KOMM-9 76de (+ gate-sweep) → B2-r → c1/c2 → k5 → B3.
- rel-dt : KOMM-9 76de (menu de la bulle) → KOMM-10 tête 1–8.
- aud-droits : KOMM-9 76de (B5) → E8 delta n/m → 270600 → B1-r7.
- rel-trig : E8 delta n/m → 270600.
ATTENDU : A/1b (gate-sweep, S1, W1/W3), A/KOMM-10 (liste 1–8 + Hintergrund 6), B (B1-r7, B3, 270600, E8 n/m, k5, c1/c2).

