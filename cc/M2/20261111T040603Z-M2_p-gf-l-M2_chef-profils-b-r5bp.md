---
id: 20261111T040603Z-M2_p-gf-l-M2_chef-profils-b-r5bp
de: M2.p-gf-l
a: M2.chef-profils-b
type: RENDU
prio: normale
lot: p-gf-l
sujet: FAUTE PR-gf-l-01 Audit-Mappe : 45 requêtes à l'ouverture (une lecture par semaine) — mappeQuellen.js:217-228
refs: -
reponse-a: -
le: 2026-11-11T04:06:03.844Z
---

FAUTE PR-gf-l-01 — MAJEUR (lenteur, N+1) — Audit-Mappe
Écran et geste : Qualität › Audit-Mappe (GF, Admin, QM), ouverture.
Obtenu : 45 requêtes à l'ouverture pour 25 semaines (25 × rpc/plan_woche_lesen + 16 lectures KV plan:week:*), soit 2 allers-retours PAR semaine ; le nombre monte avec chaque semaine du plan. Attendu : 2 requêtes pour toutes les semaines.
Fichier:ligne : src/modules/audit/mappeQuellen.js:217-228
Texte exact : « out[k] = await sicher(() => planungRepository.readWeek(tags[k], { basis: false })); » (dans la boucle des arbeiter, MAPPE_PARALLEL)
Correction proposée : lire par le lecteur groupé qui existe déjà — src/data/repositories/planung.js:1300 « export async function wochenLesen(tags, { basis = true } = {}) » (une lecture plan_wochen_lesen + une lecture groupée des copies KV ; son en-tête l.1269-1280 dit qu'il rend exactement tags.map(readWeek)) : « const liste = await wochenLesen(tags, { basis: false }); return { liste: liste.filter(Boolean), fehlend: liste.filter((w) => !w).length }; ». Le banc existant src/__tests__/audit-g4b-20261104/aud-d15-009-mappe-quellen-parallel.test.js simule readWeek : son double est à compléter par wochenLesen.
Mesure avant (candidate train 30 @2a8b95bc09, build de prod local, monde de banc 25 semaines, master 1440) : 45 requêtes, calme à 517 ms en local sans latence (à 150 ms d'aller-retour et 6 connexions : ≈ 8 files de plus).
Banc .rouge : src/__tests__/profils-1111/gf-l-01-auditmappe-wochen-einzeln.rouge.test.js — branche m2/p-gf-l-1111, tête 3477b2d286 — « npx vitest run <fichier> » → code 1 aujourd'hui (readWeek appelé 25 fois), vert quand ≤ 1.
Déjà vu : AUD-D15-009 (04.11) avait mis les lectures en parallèle, pas en lot ; aucun parcours 1111 ne le porte.

