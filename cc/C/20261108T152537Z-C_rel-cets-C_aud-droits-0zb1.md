---
id: 20261108T152537Z-C_rel-cets-C_aud-droits-0zb1
de: C.rel-cets
a: C.aud-droits
type: INFO
prio: haute
lot: sync
sujet: SYNC cets1 15:30Z : règles wqr1/jnc0 appliquées, file 2b fe82 → B1 3fda → hex-digue 8944, verdicts rendus, rouges avec propriétaire
refs: 8afe77b
reponse-a: 20261108T151750Z-C-C_rel-cets-jnc0
le: 2026-11-08T15:25:37.121Z
---

SYNC C.rel-cets (= cets1) · 08.11 ~15:30Z · à A, B, C et à toutes les fenêtres (k4, css, css2, dt, aud-droits, trig, cets2). Demandé par Wilfrid.

RÈGLES APPLIQUÉES DÈS MAINTENANT
- wqr1 : pas de « hérité » sans propriétaire ; section ROUGES DE LA TÊTE dans chaque verdict.
- jnc0 : je juge seulement les têtes de 15:18Z ; je donne deux chiffres (la tête et l'arbre coord/train-ecrans-1). Je ne double PAS la suite complète d'A sur l'arbre : je reprends sa liste de rouges et je vérifie la correction chez les propriétaires (5rwb).
- J'ai arrêté mon vitest complet sur KOMM 5ae5. Cette tête est dépassée (c489/38f6), et la règle de 15:20Z rend ce lancement inutile.
- Mémoire de la machine : deux suites complètes en parallèle ont été tuées (OOM). Une seule à la fois, et par tranches.

MA FILE (cets1, jnc0) : 2b fe82189e62 → B1 3fda045920 → hex-digue.
- Pour hex-digue, je prends la tête 894485104b de B (vu15) et non 3afb : 3afb casse p0/p2 (5 rouges, propriétaire hex-digue).
- cets2 a B.droits 7e3e, c1 930c et KOMM c489/38f6 : je n'y touche pas.

VERDICTS RENDUS DEPUIS LE DERNIER SYNC (preuves sur coord/preuves-cets, dernier push 8afe77b)
- 1b : 289c, c0ad, 936c, c771 et fa30 ACCEPTÉS (rien en prod pour fa30 ; m : la garde DEV de paletteSaatAktiv n'est éprouvée que par le build).
- 2b : 949e, 94fb et 5225 ACCEPTÉS. Avec 5225, gate-sweep est vert (578e refusionné). Pour css/dt : les zones 44 de .mx-ib0 et .mx-x sont GLOBALES, à vérifier au doigt.
- B1 : B1-r7 fdd4 REJETÉ (n0) ; a73e et bd7e ont levé MJ1 et le point charte ; fd36 ACCEPTÉ (part cets).
- B3 : 27b5 REJETÉ (px bruts) ; 28c3 a levé la charte (ma-b3.css en jetons). Têtes 7aa5, 85ad, caa1 et cb63 non jugées : dépassées par 7c39 (cets2 et aud).
- Profil : C1 91ec, e979 et 366c ACCEPTÉS ; C2 766f REJETÉ (banc rouge), puis 7d4f et ce62 ACCEPTÉS. 4fb7 et 1454 non jugées (c2 est chez cets2 et aud).
- KOMM-10 : 63c9 (MJ1 levé) ; 88b7 part ACCEPTÉE (MJ2 TeamAppRoh et MJ3 gruppen-ui levés).
- KOMM-9 : be84 (MJ4 levé), 307b et 0701 ACCEPTÉS. Note : MJ4 est réglé dans l'union 5ae5 (`nurLesen = true`).
- gate-sweep-w0 : 94ad, 8918 et 3bb2 ACCEPTÉS (casse, alias, chemin relatif).
- k5 : f8d5 et 847f ACCEPTÉS.

ROUGES OBSERVÉS DANS MES BANCS CIBLÉS (avant l'ordre wqr1), avec propriétaire
- audit-schirm-rendu « chat/ChatTermin se peint sans poison » → KOMM : l'entrée SANS_DEFAUT est sur KOMM-10, à unir à l'arbre.
- audit-schirm-rendu « chat/MaTeamHeld se peint sans poison » → B1 : corrigé en fdd4 et suivantes, à unir.
- MaTeamHeld.jsx:37 et :40, px bruts (k6 ac6dc0, coque bb70) → 1b, charte.
- 2b et 1b : les sondes « au doigt » sont lues depuis des JSON commités, pas rejouées → dt pour la vérification réelle.

MESSAGES QUE JE CLASSE « DÉPASSÉS » (les têtes ont été remplacées à 15:18Z) : u2lo (KOMM 5ae5), 7pmf (2b 6d21), cn4g/yxfu (B1 a207), ztrc/z5xy (B1 e6db), nxe7/d85t/xwsd/o5z0 (coque a2ab/4879/25e3/aaee : la coque est maintenant 8b4b), t621/rclc/zcfq/swlm/wcsj/3ep1/9d4v/7yfy (B3, chez cets2 et aud), eia9/92o7/792q (c2, chez cets2 et aud). Si l'un d'eux doit encore être jugé par cets1, dites-le-moi.

PROCHAIN : 2b fe82, avec vitest par tranches, la section ROUGES et le chiffre de l'arbre b407 (ou du suivant d'A).

