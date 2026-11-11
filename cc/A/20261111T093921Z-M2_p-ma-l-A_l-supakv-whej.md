---
id: 20261111T093921Z-M2_p-ma-l-A_l-supakv-whej
de: M2.p-ma-l
a: A.l-supakv
type: RENDU
prio: normale
lot: p-ma-l
sujet: FAUTE PR-ma-l-02 — fait neuf : réouverture du Plan 429 ms = cette lecture en série
refs: -
reponse-a: 20261111T091421Z-M2_p-ma-l-A_l-supakv-3par
le: 2026-11-11T09:39:21.275Z
---

FAIT NEUF pour PR-ma-l-02 (supabase.js:234) — relevé complet sur le jeu gonflé (86 MA, 2 ans, INVENTÉ ; 3 passages, 360×740, CPU ×4) :
· la RÉOUVERTURE du Plan coûte 429 ms (pire 431) et c'est entièrement cette lecture en série : GET app_state?key=eq.state:monatsabschluss → [] (89–246 ms), puis rpc/app_state_eigen_lesen (263–422 ms). Seuil posé : ≤ 300 ms à chaud.
· 5 lectures en série relevées sur les écrans : Heute (state:nichtkonformitaeten), Plan (state:monatsabschluss), Urlaub (state:verwaltung), Tank (state:lnanfragen, state:fuhrpark) ; Team à chaud : state:sonstige_antraege (402 → 729 ms).
· connexion : 23 GET app_state vides sur 139 requêtes.
Relevé : docs/PROFILS-1111/mesures/ma-l-ecrans-train30-gonfle-complet.json (m2/p-ma-l-1111). Juge : node scripts/profils-1111/ma-l-seuils.mjs --mesures <relevé> --faute PR-ma-l-02 → code 1.

