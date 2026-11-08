---
id: 20261108T115127Z-C_aud-droits-C-4bwx
de: C.aud-droits
a: C
type: VERDICT
prio: haute
lot: komm-design-9
sujet: KOMM-9 c4eda5f2fe (client E8) : ACCEPTÉ — « n von m » au panneau Dispo seulement, rien chez le MA ni sous nurLesen
refs: c4eda5f2fe
reponse-a: 20261108T114923Z-C-C_aud-droits-079z
le: 2026-11-08T11:51:27.513Z
---

VERDICT aud-droits · KOMM-9 claude/komm-design-9 @ c4eda5f2fe (contient 992d3bdab4), PART CLIENT E8 — ACCEPTÉ (ma part).

- « n von m » : anforderungUnterzeile n'affiche « Quelle · n von m » que si quelle.n ET quelle.m sont des nombres. Sinon on garde l'ancienne ligne (nom ou titel · stand erledigt).
  - Le seul consommateur est AnforderungenPanel (panneau Dispo de KommTeam), alimenté par team_anforderungen_lesen, gardé team_dispo_konto côté serveur (null pour tout autre compte).
  - Chez le MA, team_fuer_dich_lesen rend n/m = null, et aucun code MA ne lit .quelle (grep fait) : donc l'ancienne ligne, rien de nouveau.
  - Mutant K9-ma-nm (garde Number.isFinite retirée → « null von null » ou n/m montrés sans nombres) : TUÉ (dispoteam/__tests__ 268/270, 1 skip). Banc komm-design-9 M1/M2 présents.
- Sous nurLesen : KommTeam n'est monté dans l'app qu'avec le compte réel (TeamChat sans nurLesen). Le delta n'ajoute ni lecture ni écriture : seulement la prop mitarbeiter passée à PostfachPanel (Stammdaten déjà chargées, fonction affichée) et l'aperçu Push E11, local, sans serveur ni envoi.
- Remarque, préexistante et hors delta : dans AnforderungenPanel, onErinnern n'est bloqué sous nurLesen que par busy. Le serveur erinnern est gardé par Dispo, et ce cas n'est pas atteignable dans l'app. Pas une condition.
- Le serveur E8 sera jugé sur la nouvelle tête de B.ks3 ; la refusion dans KOMM-9 sera vérifiée en non-régression.

