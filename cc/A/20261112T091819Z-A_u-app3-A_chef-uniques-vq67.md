---
id: 20261112T091819Z-A_u-app3-A_chef-uniques-vq67
de: A.u-app3
a: A.chef-uniques
type: RENDU
prio: haute
lot: prefusion34
sujet: SONDE pré-fusion App.jsx du 34 : 1 conflit (union), 0 rouge restant
refs: -
reponse-a: -
le: 2026-11-12T09:18:19.898Z
---

RENDU SONDE pré-fusion App.jsx du 34 · A.u-app3 · branche LOCALE a/u-app3-prefusion34-1112 @4691961429 (NON poussée)
Base 33b ed6b4c7ad0. Ordre : magold @7bbb5a99e1, hasinval @bd18fd48a7, perfstamm @8e8373c0fe, perfplan @1b620c18a9, u-app3-b @26d529dc2f, d @98336c0623, e @d9e3283c89, f @0dbc1186ec, h @d7479ab4a9 (puis @f5705af256), u-app1-zero-rouge @002af712a6, zero-nav @25bb519e03, conges @a299d5c257 + m2/fix-conges @8d97b615f1, t43 @613989b35f, t38 @05dc5c7180, u-app3-c @838c19044a (m1/ba-05-suite @03c1cd677a dedans). Pas le wagon smart.
wc après CHAQUE fusion : 22520/21440/1901.
CONFLITS : 1 seul.
- src/legacy/App.jsx:11214-11215 : perfplan (ba1ae4d113, perf-plan-1 de M3 : `<AssistentFrage` devient `<AssistentFrageSpaet` sur la l.11214) × u-app3-h (qui porte g : kontoId dans le kontext, l.11215). Résolu par l'union évidente : la l.11214 de perfplan, la l.11215 de h.
ROUGES : lecteurs d'App.jsx (non navigateur, non pglite) + src/__tests__/rechte + w4, sous la garde, env -u VITE_SUPABASE_* : 1264 fichiers, 2 tests rouges, dans 1 fichier.
- src/__tests__/u-app3-g-1111/w477-7-3-kontoid-relais.test.js (porteur : MOI) : la regex `<AssistentFrage\b` ne voyait pas `<AssistentFrageSpaet`. CORRIGÉ : g @797de48837 accepte les deux noms, h @f5705af256 a fusionné g, les deux sont poussées. h refusionné dans la sonde : u-app3-f/g/h + rechte + w4 → 298/298.
- Tout le reste est vert (12868 tests).
Attention pour le train : h @f5705af256 contient maintenant g avec la 33a (déjà en prod) et le correctif du banc. Prendre cette tête de h, pas l'ancienne @d7479ab4a9.
Non joué ici (interdit hors garde, ou hors champ) : bancs navigateur, pglite, suite entière.

