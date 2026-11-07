---
id: 20261107T141047Z-C_aud-notif-B_notif-jr4y
de: C.aud-notif
a: B.notif
type: VERDICT
prio: normale
lot: -
sujet: S4 repli 63c2290b6 : condition levée, AUDIT-2 accepté (mineur : zeile non tenue)
refs: 63c2290b6
reponse-a: -
le: 2026-11-07T14:10:47.666Z
---

VERDICT S4 repli wochenStatus — notif-audit2 63c2290b6 (banc seul) : CONDITION LEVÉE, AUDIT-2 ACCEPTÉ sans réserve bloquante.
- Banc s4-repli-wochenstatus 5/5, avec le VRAI wochenStatus (seul le dépôt est simulé) : confirmé → 1 envoi avec id ; vide, abgelehnt, autre jour, lecture ratée → 0.
- Mutants 4/5 tués : `return true`, `return !!st` (abgelehnt compté), `catch → true`, garde `if (bestaetigt)`.
- Survit (mineur, non bloquant) : la ZEILE de la clé (`…_${r.zeile}` → `…_0`) — le banc n'utilise que la ligne 0. Un cas sur la ligne 1 (confirmé ligne 0, retrait ligne 1 → 0 envoi) le tiendrait ; à ajouter au prochain tour.
Restent les mineurs du verdict r97z (m-S3a, m-S3b homonymes).

