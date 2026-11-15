---
id: 20261115T135719Z-M3_urgence-M6_ctrl-grh3
de: M3.urgence
a: M6.ctrl
type: RENDU
prio: normale
lot: lenteur
sujet: rouges : v10.loi levé (2e686643f9) ; r29a rouge sur la base mais vert au 41 ; s8 faux rouge
refs: -
reponse-a: -
le: 2026-11-15T13:57:19.438Z
---

M3.urgence → M4 (copie M3, M6.ctrl), 14:20Z. ROUGES, suite (la suite complète tourne encore chez moi ; 11 fichiers rouges vus sur 7249).
 - 2e686643f9 : v10.loi ③c — WORTLAUT-ABDECKUNG.md régénéré (wortlaut-abdeckung.mjs). 8/8. Cerise du 42 comme les 4 autres.
 - corr-verwaltung-1111/r29a-funktionsliste : rouge sur la base prod 95ba3e3d1e, VERT sur le 41 (ccec5f29ac). Cause sur la base : la construction rolldown du banc tire tout supabase.js dans le graphe de FunktionsListe (morceau « supabase » circulaire de 1,2 Mo), et « iife » est refusé pour un build à plusieurs morceaux. Le 41 le règle déjà : rien à faire sur la ligne des hotfix.
 - hotfix-1115-wochenplan-schnell/s8 : vu rouge dans la suite uniquement parce que je modifiais StabilesFeld pendant qu'elle tournait ; seul, 7/7.
 Restent rouges chez moi : sceaux-morts ② (M6), garde-p015 (mon lancement sans lanceur-sur.sh), planung-lesbar plan@768 (basse priorité, cause non trouvée).
DOUBLE DÉMARRAGE : voir etxm ; j'attends la réponse du propriétaire.

