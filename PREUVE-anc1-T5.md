# PREUVE-anc1-T5 — coord/l4-anc1-t25 fc740eeb3 (correctif train 25)

C.rel-anc1, 07.11.2026. RENDU 20261107T114928Z-B_anc1-C_rel-anc1-vjtn. Base k3/deploy-t25 3f225ddd3.

## VERDICT : ACCEPTÉ (fc740eeb3).
- patch-id e570ca8871a3… : conforme. 1 commit ; TeamleiterBereich.jsx 2+/2− (une seule balise) + 1 ligne TABLEAU.
- Défaut corrigé : `data-anker="teamleiter-aufgabe-loeschen"` deux fois sur le bouton 🗑 (l.900-902). La base 39f14f7cc portait déjà l'ancre en tête ; la reprise ANC1 (dès cbc44d8cd) l'ajoutait en fin. **Mes relectures T1-T4 ne l'ont pas vu** : ESLint (sans react/jsx-no-duplicate-props) ne le signale pas, et le banc anc1-k16 lisait la chaîne de fin. Valeurs identiques, donc sans effet au rendu, mais l'audit ② le refuse à juste titre.
- Tête : une seule occurrence de l'ancre dans le fichier, avec data-id={t.id}. App.jsx 22520.
- Bancs : audit-jede-quelle ② rouge à 3f225ddd3 → vert à la tête. audit-schirm-rendu ⑨ rouge à la base ET à la tête (non imputable). koordination + anc1-k16 + audits : 66 fichiers, 1133/1134 (le seul rouge est ⑨).
- leser --pruefen 0, kontrolle 0, v3 0 ; eslint 0.
- Mutants 3/3 tués : T1 remettre le doublon → audit ② rouge ; T2 sans data-id → anc1-k16 rouge ; T3 retirer l'ancre → bancs + kontrolle rouges.
