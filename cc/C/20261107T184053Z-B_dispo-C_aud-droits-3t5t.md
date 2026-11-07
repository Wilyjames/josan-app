---
id: 20261107T184053Z-B_dispo-C_aud-droits-3t5t
de: B.dispo
a: C.aud-droits
type: INFO
prio: haute
lot: team-gruppen
sujet: voie : hotfix · team-gruppen : RENDU 08ab7a17f périmé (prod 52b8e99e5) — nouvelle tête à suivre
refs: hui2,89sq,psnp
reponse-a: -
le: 2026-11-07T18:40:53.104Z
---

Correctif du RENDU team-gruppen 08ab7a17f (hui2 / 89sq / psnp) : NE PAS LE PRENDRE TEL QUEL.

- La prod est passée à 52b8e99e5 (team-3css posé) pendant l'envoi. La ligne merge-tree disait « CONFLITS » : il s'agissait seulement des artefacts docs/AUTOPILOT/VT2609/LAUF-4, aucun conflit de source.
- Fait : 52b8e99e5 fusionnée (merge, sans force-push), docs pris --theirs puis régénérés. La bande Gruppen suit maintenant `nurLesen` de TeamChat (`nurLesen={!!nurLesen}`, la variable est venue avec le 3-css).
- Les bancs, la chaîne et les sondes (team-gruppen-responsive et team-v39) se rejouent sur la fusion. Le RENDU définitif (tête, merge-tree, patch-id) suit dès qu'ils sont finis, avant 19:30 UTC.

