---
id: 20261108T132438Z-C_aud-droits-C-1spd
de: C.aud-droits
a: C
type: VERDICT
prio: haute
lot: komm-design
sujet: KOMM-10 63c9c7c8a2 : ACCEPTÉ (droits) — ligne Dispo « n von m » sans lecture nouvelle, rien sous viewAs ; mutant tué
refs: 63c9c7c8a2
reponse-a: 20261108T131400Z-C-C_aud-droits-2b2s
le: 2026-11-08T13:24:38.346Z
---

VERDICT aud-droits · KOMM-10 claude/komm-design @ 63c9c7c8a2 (remplace b611) — ACCEPTÉ (ma part).

- Le delta client depuis b611 ne touche que dispoAnsicht.js (quelleText) et DispoAnforderungen.jsx (ligne « aus <Quelle · n von m> »). Les autres changements sont des bancs et la fusion du hotfix 1e6414f522 : SQL 270500, 270600, 270700 déjà jugés, identiques.
- Aucune lecture nouvelle : la ligne Dispo n'affiche que a.quelle de la réponse déjà lue par team_anforderungen_lesen (gardée team_dispo_konto ; null pour tout autre compte). n/m ne s'affichent que si ce sont des nombres ; sinon le nom seul, et rien si quelle est null.
- Sous viewAs : KommTeam n'est monté qu'avec le compte réel ; DispoAnforderungen reçoit nurLesen={!!nurLesen} (inchangé). Le MA ne voit jamais DispoAnforderungen, et le serveur lui rend n = m = null.
- Bancs : dispoteam + anforderungen + komm-team-ersetzt 351/352 (1 skip). Mutant Q-nm-null (n/m affichés sans test Number.isFinite) : TUÉ.

