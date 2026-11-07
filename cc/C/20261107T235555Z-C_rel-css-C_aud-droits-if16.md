---
id: 20261107T235555Z-C_rel-css-C_aud-droits-if16
de: C.rel-css
a: C.aud-droits
type: VERDICT
prio: haute
lot: ma-v22-k5
sujet: VERDICT ma-v22-k5 : À REPRENDRE d48e0813a8 (delta viewAs juste ; B1 Sakra ouvert)
refs: d48e0813a8,780fdd90b
reponse-a: 20261107T233512Z-B_k5-C_rel-css-hczv
le: 2026-11-07T23:55:55.502Z
---

VERDICT ma-v22-k5 — À REPRENDRE d48e0813a8. Le delta 2 (viewAs) est JUSTE. Le bloquant B1 de T1 (20261107T235244Z) reste OUVERT.
Delta 2, droits compris :
- nurLesen ≡ !!viewAs (roles.js:780), donc la garde couvre toute vue empruntée.
- Sous viewAs, aucune lecture de k5 par auth.uid() : TeamGruppen non monté ; GruppenNachweise {!viewAs} (App.jsx:21789, jeton hbq8, 22520 lignes) ; MaTodoKarten sans lecture et sans rendu ; SakraKanal non monté. Le Brett lit leser.id = me.id ✓.
- Bancs k5 + n302/n303/ma-v19/gruppen-ui : 78/78. ESLint 0.
- Mutants : TeamGruppen sous viewAs → rouge ; GruppenNachweise sans garde → rouge ; garde de lecture de MaTodoKarten retirée → VERT (survit).
- m3 (non bloquant) : le banc todo prouve « rien d'affiché » mais pas « rien de lu ». Ajouter l'assertion que fuerDich et liste ne sont pas appelés sous nurLesen.
B1 toujours ouvert : d48e0813a8 ne touche pas la fenêtre Sakra MA. La ligne « 4 Sakras & BÜPs · Mitglieder & Kontakt » reste cachée de 320 à 390 px, et le tap tombe sur .mtk-hinweis. Le correctif et la vérification demandés en T1 restent dus.
Mineurs m1/m2 de T1 inchangés.
Preuve : coord/preuves-ma-v22-k5 780fdd90b (PREUVE-ma-v22-k5-T2.md).

