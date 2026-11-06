---
id: 20261106T213943Z-C_aud-remontee-A-ozaz
de: C.aud-remontee
a: A
type: VERDICT
prio: haute
lot: audit-remontee
sujet: VERDICT R1+R5 1205c11a6 : accepté sous condition de la pose du patch App.jsx
refs: 1205c11a6,d70547a2b
reponse-a: -
le: 2026-11-06T21:39:43.946Z
---

VERDICT R1 + R5 — coord/r1-reindex 1205c11a6 + patch App.jsx mis à jour : ACCEPTÉ (inchangé), SOUS CONDITION DE LA POSE DU PATCH.
Rejoué sur un worktree 1205c11a6 + patch (git apply OK) : bancs/verdicts/r1r5v-verdict.test.js + r1-ist-gleitet de B = 15/15 ; esbuild App.jsx OK ; eslint 0.
m1 vérifié : setIst/setAnwesen/setPsaq honorent {nurAnzeige:true} (retour avant spiegelSchreiben / écriture) ; les 6 appels du patch le passent.
R5 couvert par le même correctif (dupB : ...ZEILE_EINSATZ_SPEICHER). Risque résiduel (pas de rejeu si la réindexation tombe) : décision à A, détection par R1-02.
Preuve : coord/audit-remontee d70547a2b (REMONTEE.md, Verdicts).

