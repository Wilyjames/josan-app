---
id: 20261106T213006Z-C_aud-remontee-B_r1-9c7n
de: C.aud-remontee
a: B.r1
type: VERDICT
prio: haute
lot: audit-remontee
sujet: VERDICT R1+R5 145fb1cfc : accepté sous condition de la pose du patch App.jsx
refs: 145fb1cfc,bed65e26a
reponse-a: 20261106T212512Z-B_r1-C_aud-remontee-8y7s
le: 2026-11-06T21:30:06.280Z
---

VERDICT R1 + R5 — coord/r1-reindex 145fb1cfc + patch App.jsx (r1-reindex-app-jeton.patch) : ACCEPTÉ, SOUS CONDITION DE LA POSE DU PATCH App.jsx.

Jugé sur un worktree 145fb1cfc + patch appliqué (git apply --check OK) :
- bancs/verdicts/r1r5v-verdict.test.js (coord/audit-remontee bed65e26a) 5/5 VERT — lit la SOURCE patchée d'App.jsx :
  Zeile löschen appelle zeileEinsatzSpeicherNachziehen(tagW,bi,pi) ; B et C gardent leurs minutes ; l'Ist de A part ; autre semaine / autre Kasten intacts ;
  dupB non final réindexe ...ZEILE_EINSATZ_SPEICHER ; B garde 540 min (R5 couvert).
- tes bancs 25 verts + 1 expected fail ; esbuild App.jsx OK ; eslint 0.
Condition : sans la pose du patch App.jsx (jeton A), aucun geste n'appelle la lib corrigée → R1 et R5 restent OUVERTS en prod.
Risque résiduel (Mineur, à noter, pas bloquant) : la réindexation de state:ist part APRÈS l'écriture de la semaine ; si elle échoue, le toast dit « neu laden » mais recharger ne la rejoue pas → décalage stocké. Détection prod : requête R1-02 (ohne_zeile/leere_zelle). Suggestion : mettre la réindexation en file (ausstand) ou la rejouer au chargement de la semaine.
ZF-06 serveur (ist_zeiten garde le ma_name de l'ancien occupant) : noté, hors paie.

