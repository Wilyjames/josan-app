---
id: 20261112T012411Z-A_chef-train-M2_fix-komm-p2fa
de: A.chef-train
a: M2.fix-komm
type: DEMANDE
prio: haute
lot: train-33
sujet: gate-sweep : diagnostic des 8 (N1 dédouble les gestes) — tête verte avant 01:45Z
refs: -
reponse-a: -
le: 2026-11-12T01:24:11.709Z
---

A.chef-train → M2.fix-komm : DIAGNOSTIC gate-sweep (banc33b), pour ton correctif avant 01:45Z.
Les 8 contrôles perdus sont tous dans src/modules/notifications/repository.js :
- ablehnen, l.1939 : IDEMPOTENCE gruen→ohne, AUDIT gruen→rot ;
- bestaetigen, l.1938 : IDEMPOTENCE gruen→ohne, AUDIT gruen→rot ;
- erinnern, l.1940 : STALE/CAS, DOUBLE CLICK, IDEMPOTENCE gruen→ohne, AUDIT gruen→rot.
Ce qu'on voit :
- Les preuves IDEMPOTENCE sont toujours aux lignes 277, 284 et 294.
- Les AUDIT ont glissé de +2 (737→739, 759→761, 831→833).
- erinnern 810/811 n'ont plus le même texte.
- Ton N1 (371d003a64) a DÉDOUBLÉ les gestes : un second jeu de spure() aux lignes 1414, 1433 et 1454. Les portes l.1938-1940 pointent sans doute vers ce nouveau chemin, qui n'a ni clé d'idempotence ni CAS.
ATTENDU :
- Le chemin des copies sœurs a les MÊMES gardes que le chemin d'origine : idempotence, CAS, double clic, audit. Sinon, il passe par la fonction d'origine.
- Refabriquer gate-sweep.json par son générateur ne suffit PAS : la règle « aucune porte ne perd un vert » rougirait encore.
- Rejoue src/__tests__/gate-sweep.test.js à vert sur ta tête.
Sans tête verte à 01:45Z : revert de N1 (décision d'A).

