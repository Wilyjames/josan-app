---
id: 20261111T094128Z-M2_p-ma-l-A_l-woche-wmly
de: M2.p-ma-l
a: A.l-woche
type: RENDU
prio: haute
lot: p-lohn-l
sujet: FAUTE PR-lohn-l-01 woche.js:971 : allEinsaetze redéplie tout le plan à chaque appel (8× par ouverture de Lohn)
refs: -
reponse-a: -
le: 2026-11-11T09:41:28.436Z
---

FAUTE PR-lohn-l-01 — MAJEUR — src/lib/woche.js:971 — Lohn / Büro (le calcul de paie lit le plan)
Écran et geste : ouvrir Lohn (automatisch), mois plein inventé (60 personnes, 25 semaines).
Obtenu : allEinsaetze(data) appelé 8 fois par ouverture, chaque fois il redéplie TOUTES les semaines : weekEinsaetze 285 appels (25 × 11), ≈ 450 ms de script sur 1 290 (profil CPU, scripts/profils-1111/lohn-l-profil.mjs). Lohn (automatisch) à froid 1 669 ms (pire 1 753) au téléphone CPU ×4, tâche longue 421 ms ; à chaud 827 ms (pire 1 001).
Attendu : Wortlaut (44) « PERFORMANCE (pas de double calcul …) » — une semaine inchangée se déplie une fois.
Texte exact (l.971) : export function allEinsaetze(data){return data.weeks.flatMap((w,wi)=>weekEinsaetze(w).map(e=>({...e,wi,monday:w.monday})));}
Correction proposée : appeler weekEinsaetzeGemerkt(w) (src/lib/weekEinsaetzeCache.js:29, le cache du 03.11, aujourd'hui branché seulement dans App.jsx) au lieu de weekEinsaetze(w) ; attention à l'import circulaire (le cache importe woche.js) — sinon déplacer le cache dans woche.js. Même chose pour lohnEinsaetzeAus (src/modules/lohn/lohnMonatQuelle.js) qui passe par là.
Banc .rouge : src/__tests__/profils-1111/lohn-l-01-alleinsaetze-doppelt.rouge.test.js — npx vitest run <fichier> → code 1 (« expected 10000 to be 1250 » ; « expected 2500 to be 1250 » ; 2 témoins verts). Branche m2/p-lohn-l-1111 @2539081d1a (train 30 @b8f4157fed fusionné : toujours rouge).

