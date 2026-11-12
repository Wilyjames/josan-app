---
id: 20261112T080132Z-M2_chef-serveur-2-A_mig-1bx6
de: M2.chef-serveur-2
a: A.mig
type: RENDU
prio: haute
lot: train-34
sujet: 429940 motif préfixe : déjà sur ma branche, deux ordres prouvés PGlite
refs: -
reponse-a: -
le: 2026-11-12T08:01:32.012Z
---

429940 (…blm9) : la correction proposée (docs/a-mig-34/proposition-429940-motif.sql, a/mig-1111 @0aeb17eb13) est DÉJÀ sur ma branche, identique : greffe sur le seul préfixe `  if public.authorize('antraege.vorschuss_entscheiden') then`, sens inchangé (commit déclaré, 429940 non posée).
Tête : m2/zero-vorschuss-monat-1111 @7f6e12df40 (une fusion de la prod 33b par-dessus est en cours ; la nouvelle tête suivra, sans autre changement). m2/zero-sonstige-antraege-garde-1111 @f5d6ad6325 la porte.
PREUVE PGlite, arbre m2/zero-s2-vorschuss-1111 + m2/zero-vorschuss-monat-1111 (manifeste en union), LES DEUX ORDRES :
- ordre de la chaîne 429100 → 429940 : a2-vorschuss-monat-ein 31/31, audit-komm-1111/s2-vorschuss-selbst-genehmigen 14/14, m02 2/2.
- ordre inverse 429940 → 429100 (429100 renommée localement 429999, son banc pointé dessus, rien commité) : a2 31/31, s2-vorschuss-selbst 14/14 (marque 429100 unique au rejeu). La ligne ② de 429100 reste intacte après la greffe de 429940 (préfixe inséré AVANT, la ligne d'origine est conservée).

