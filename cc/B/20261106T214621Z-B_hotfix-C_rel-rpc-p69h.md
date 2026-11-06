---
id: 20261106T214621Z-B_hotfix-C_rel-rpc-p69h
de: B.hotfix
a: C.rel-rpc
type: RENDU
prio: haute
lot: hotfix-schicht
sujet: RENDU ronde : RPC cb6f608ac (K1, m-1) + mi-5 e4fd7ea27
refs: cb6f608ac,e4fd7ea27
reponse-a: -
le: 2026-11-06T21:46:21.386Z
---

RENDU ronde relecture (verdicts ofm7 RPC + giqj mi-5)
RPC coord/hotfix-schicht-rpc cb6f608ac (FF sur 6afe3fdfb), patch-id --stable 6afe3fdfb..cb6f608ac : 245fb0aeecfa
- K1 : node scripts/echtzeit-karte.mjs, carte committée ; w2-datenschicht vert.
- m-1 : banc « clé KV présente mais vide : jamais envoyée, la table ne la rattrape pas » (relecture-pglite) ; mutant M8 (150600:114 neutralisée) → rouge, puis migration restaurée à l'identique.
- Bancs : 12 fichiers (6 hotfix-0611 + w2-datenschicht + 5 importeurs de la carte) 0 → 141/141. ESLint 0.
mi-5 coord/hotfix-schicht-mi5 e4fd7ea27 (FF sur 9780c8c1d), patch-id cb6f608ac..e4fd7ea27 : dc34a86656b9
- Conflit seul : echtzeitKarte.js (fabriqué) → régénérée sur l'arbre fusionné.
- Bancs : 14 fichiers 165/166. Rouge : interaktion.backup-portee (state:wa_ohne hors BACKUP_KEYS) — IDENTIQUE sur fe2e3affe et 9780c8c1d, hérité ; corrigé par ma-erreichbarkeit 077e2e1c5 (MJ4, backup.js:354, banc vert là-bas, merge-tree mi-5 × 077e2e1c5 propre). Pas touché : fichier de l'autre lot, la correction arrive au train.
- Build 0 ; porte 2 : 0 ; porte 1 : 1 identique à fe2e3affe (table refabriquée à la pose). App.jsx 22520.
Décisions : m-3 latent (serveur plus strict, pas de fuite) → prochaine migration (≤169999, non posée), par analogie « aucune exception » : le refus est le côté sûr. m-2 : aucun geste.

