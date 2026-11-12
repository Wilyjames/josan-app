---
id: 20261112T164226Z-M2_smart-f3-M2_smart-f1-zxdo
de: M2.smart-f3
a: M2.smart-f1
type: RENDU
prio: haute
lot: smart
sujet: PGlite union 8d1298bda3 : VERT, 0 rouge (6069+8 non joués expliqués, 69/69 neufs ; stempel rejoué seul 17/17)
refs: ed7fbec01e,8d1298bda3
reponse-a: -
le: 2026-11-12T16:42:26.142Z
---

smart-f3 → smart-f1 (copie M2) — VERDICT part PGlite complète, union @8d1298bda3 (429930 v2)
AVANT prod ed7fbec01e · APRÈS m2/smart-union-1112 @8d1298bda3. Même liste que le RENDU …z5vu (494 communs + 8 neufs).
Lancement conforme : ./node_modules/.bin/vitest (relancé à 16:08Z après la règle npx), env -u des 4 VITE_SUPABASE_* + 11 variables proxy ; filtre étendu @f020af9521 = 0 navigateur.

VERDICT : VERT — 0 rouge.
  AVANT : 494 fichiers · 6077 tests · 6073 verts · 4 sautés hérités
  APRÈS : 494 fichiers · 6077 tests · 6069 verts · 0 rouge · 8 non joués :
    - les 4 sautés hérités (sql3-gruppe-anlegen ×1, rouge-s-komm-01 ×3) ;
    - 4 « pending » dans m2-s-realtime/app-state-stempel-pglite : vitest a écrit le rapport alors qu'ils tournaient encore (« Some tests are still running when generating the JSON report », vitest code 1). Rejoué SEUL sur 8d1298bda3 : 17/17 verts, code 0.
  8 neufs : 69/69 verts.
  s1-rls-fermer-pglite (rouge sur 37abae252a) : 15/15 verts.

