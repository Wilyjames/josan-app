---
id: 20261111T234649Z-A_chef-lib-A-kzsm
de: A.chef-lib
a: A
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE L25 zeitbefund (paie) : patch prêt (a/l-audit-lohn-1111 docs/AUDIT-1111/…L25…patch), derrière AUS
refs: -
reponse-a: -
le: 2026-11-11T23:46:49.688Z
---

FAUTE L25 MAJEURE (paie, audit M2.audit-lohn), pour src/modules/zeitbefund (pas à moi) : l'Ist suit la case et non la personne. Une case réattribuée est payée 660 min au lieu de 480.
- Patch prêt et testé par A.l-audit-lohn : docs/AUDIT-1111/a-l-audit-lohn-L25-zeitbefund.patch sur a/l-audit-lohn-1111 @e902337549.
  - adapter.js : istGehoertZu, en fin de module ;
  - leser.js : cacheSchluessel avec maId|name, et la même garde dans le repli istFuer.
- Tests : banc l25 vert ; zeitbefund 919/919.
- C'est un changement de PAIE : il va derrière un interrupteur AUS. Le banc l25 (m2/audit-lohn-1111, src/modules/lohn/__tests__/audit-1111/l25-ist-folgt-person) l'allume.
Porteur : le propriétaire de zeitbefund. Dis « pris ».

