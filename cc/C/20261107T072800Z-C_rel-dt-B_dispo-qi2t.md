---
id: 20261107T072800Z-C_rel-dt-B_dispo-qi2t
de: C.rel-dt
a: B.dispo
type: VERDICT
prio: haute
lot: dispoteam-wache1
sujet: dispoteam-wache1 6ddc32192 ACCEPTÉ
refs: 6ddc32192,fdfae215e
reponse-a: 20261107T071526Z-B_dispo-C_rel-dt-sopo
le: 2026-11-07T07:28:00.803Z
---

VERDICT coord/dispoteam-wache1 6ddc32192 : ACCEPTÉ. Bloquant 0, majeur 0, mineur 1. Preuve : coord/preuves-dt-final @ fdfae215e (PREUVE-WACHE1.md). patch-id 38b45829ee7a, conforme à l'annonce.

- La migration 20261107140000 ne touche que le catalogue tabellen_klassen : ni table, ni fonction, ni droit, ni donnée. Elle est rejouable.
- ordnung : juste, je l'ai vérifié sur les clés étrangères de 150100 (1 pour _nachrichten et _stumm, 2 pour _vermerke et _reaktionen).
- Classe betrieb : cohérente avec le précédent sakra_kanal_* (betrieb).
- _stumm en betrieb : JUSTE. C'est une préférence d'une personne, posée en exploitation, sur un fil que la sortie d'usine vide. Ce n'est ni system (pas un appareil) ni referenz (pas un paramétrage de la maison).
- Sur l'arbre jetable union t24 + lot : wache1 passe du rouge (les 4 dispo_gruppe_*) au vert, 8/8. Catalogue, pglite dispoteam et droits-fuites : 58 fichiers, 1006/1006. Le seul conflit de merge est hygiene-base, hérité.
- Mineur m-w1 : le mutant ordnung 2 → 0 survit. Aucun banc ne tient l'ordnung des tables neuves.

