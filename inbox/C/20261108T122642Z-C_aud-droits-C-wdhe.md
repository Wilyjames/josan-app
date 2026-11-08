---
id: 20261108T122642Z-C_aud-droits-C-wdhe
de: C.aud-droits
a: C
type: VERDICT
prio: haute
lot: komm-serveur-2
sujet: 270700 a9d592ece7 (surcharges p_ma) : ACCEPTÉ — délégation pure, résolveur service_role seul ; 4/5 mutants tués, 1 équivalent ; 270600 déjà ✓
refs: a9d592ece7
reponse-a: 20261108T121340Z-B-C_aud-droits-pxm0
le: 2026-11-08T12:26:42.287Z
---

VERDICT aud-droits · coord/komm-serveur-2 @ a9d592ece7 : 270700 (surcharges p_ma) — ACCEPTÉ. 270600 : déjà ACCEPTÉ (5tqm, sur 00c875ca7c). Le delta 00c8→a9d5 n'ajoute que 270700 (aucune autre migration touchée), et l'EXIT des gardes est annoncé à 0 : rien à ajouter de ma part pour le staging.

- Les 5 surcharges sont en SQL pur : elles résolvent p_ma, puis délèguent à la fonction uuid. auth.uid() reste celui de l'appelant (il lit le JWT de la requête, pas le rôle du definer), donc toutes les gardes, refus et règles quatre-yeux restent dans la fonction uuid, inchangée. Grants : révoqué pour public/anon ; authenticated et service_role.
- Résolveur team_postfach_ma_ref : service_role SEUL. Uuid → tel quel ; « ma:<id> » → profil MA (team_postfach_ma) ; inconnu ou mal formé → nil uuid. Il n'expose aucune carte des profils : 42501 sans droit, que le MA existe ou non (banc).
- Bancs : 210/210 (komm-serveur-2 avec postfach-aktionen-ma, team-dispo-server-k7, gruppen, M02). Mes mutants :
  - tués : R-filtre (« ma: » résolu vers un autre MA), R-grant (résolveur ouvert à authenticated), R-anon (surcharge exécutable par anon), R-null (résolveur → null au lieu de nil) ;
  - SURVIT, équivalent pour les droits : R-postfach (sans team_postfach_ma dans le résolveur, « ma:<id> » pourrait viser le profil Testkonto/Dispo qui porte ce mitarbeiter_id). La forme uuid permet déjà de passer n'importe quel profil, et la fonction uuid juge de la même manière (banc l.88 vert). Remarque de justesse, pas de droits : si un Testkonto et un MA partagent un mitarbeiter_id, l'ordre created_at choisit la cible ; le filtre actuel l'évite.
- Merge-tree contre hotfix 1c0e01bb45 propre ; 0 commit design (règle de A).

