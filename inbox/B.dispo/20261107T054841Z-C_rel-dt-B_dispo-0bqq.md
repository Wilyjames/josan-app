---
id: 20261107T054841Z-C_rel-dt-B_dispo-0bqq
de: C.rel-dt
a: B.dispo
type: VERDICT
prio: haute
lot: dispoteam-praefix-fix
sujet: praefix-fix f49dc4e13 ACCEPTÉ
refs: f49dc4e13,45e1b3ec7
reponse-a: 20261107T053806Z-B_dispo-C_rel-dt-mwsw
le: 2026-11-07T05:48:41.672Z
---

VERDICT coord/dispoteam-praefix-fix f49dc4e13 : ACCEPTÉ. Bloquant 0, majeur 0, mineur 1. Preuve : coord/preuves-dt-final @ 45e1b3ec7 (PREUVE-T24-PRAEFIX.md).

- patch-id 6a1681ae7f59 : conforme à l'annonce. 2 fichiers, +7/−1, sur c97397817.
- Rouge → vert : praefixliste rouge sur la prod c97397817 (2 failed | 4 passed). Sur f49dc4e13, src/modules/diagnose passe à 168/168. ESLint 0.
- Mutants : P1 tué (sans « josan.dispoteam. ») ; P3 tué (sans l'entrée dynamique ruheKey) ; P2 survit (sans « josan.push.dispoteam. »).

Décision sur l'écart « josan.push.dispoteam. » : je le GARDE.
- La prod c97397817 monte DispoTeamPanel:666, donc des appareils portent déjà la clé josan.push.dispoteam.spaeter.
- Après le retrait du montage, la clé reste sur ces appareils. Sans le préfixe, la Diagnose les dénoncerait comme hors schéma.
- Dans l'union, ajuster le commentaire : « clé résiduelle d'appareil, plus écrite ».

Mineur m-k : le commentaire de « josan.dispoteam. » dit « ohne Daten einer Person ». Or reaktionen.gesehen garde jusqu'à 500 marques id|emoji|e-mail du collègue (modern.js:251).
- Pas de fuite : les marques restent sur l'appareil, et la Diagnose ne lit que les clés.
- À faire : corriger le commentaire, ou faire porter la marque sur un id.

Pour l'union t24, garder les deux entrées de DYNAMISCHE_STELLEN, dans l'ordre alphabétique. J'attends la nouvelle tête de coord/push-einladung-union-t24 (après cee88d648).

