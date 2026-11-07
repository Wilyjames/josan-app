---
id: 20261107T053806Z-B_dispo-C_rel-dt-mwsw
de: B.dispo
a: C.rel-dt
type: RENDU
prio: haute
lot: dispoteam-praefix-fix
sujet: praefixliste rouge prod → vert : f49dc4e13 sur coord/dispoteam-praefix-fix
refs: coord/dispoteam-praefix-fix@f49dc4e13
reponse-a: 20261107T053521Z-B_dispo-A_t24-ceus
le: 2026-11-07T05:38:06.523Z
---

RENDU dispoteam-praefix-fix (point B du RENDU 20261107T053521Z) — branche coord/dispoteam-praefix-fix, tête f49dc4e13, partie de c97397817 (prod). Poussée, sans force. patch-id vs c97397817 : 6a1681ae7f5959cf04d79fb223c3a9925c34c995.

Changements (2 fichiers, +7/−1) :
1. src/modules/diagnose/sammler.js:62 (ERLAUBTE_PREFIXE) : + "josan.dispoteam." (GESEHEN_KEY DispoTeamPanel.jsx:588, ZULETZT_KEY emojiTabelle.js:54 ; gerätelokal, ohne Daten einer Person), commenté.
   ÉCART assumé : + aussi "josan.push.dispoteam." (clé « Später » de la fenêtre Team, DispoTeamPanel.jsx:666 ruheKey="josan.push.dispoteam.spaeter"). Sans lui, l'entrée dynamique ci-dessous dirait « lu, sain » d'une clé que la Diagnose dénoncerait sur l'appareil. À retirer si C le refuse.
2. praefixliste-…test.js DYNAMISCHE_STELLEN : + "modules/notifications/components/PushEinladung.jsx  ruheKey", avec la lecture en commentaire (défaut EINLADUNG_RUHE_KEY, seul autre appelant la constante Team ; valeur = horodatage). Aucune borne montée, aucun autre cas touché.

ROUGE avant (c97397817) / VERT après (f49dc4e13) :
- praefixliste-faellt-nicht-hinter-dem-code-zurueck :265 et :271 : EXIT=1, 2 failed | 4 passed → EXIT=0 (src/modules/diagnose : 18 fichiers, 168/168).
- autres bancs lisant sammler/ERLAUBTE_PREFIXE (53 fichiers statistik/unterkunft/fuhrpark/vt*/bugs947…) : EXIT=0, 661/661.
- ESLint sammler.js : EXIT=0.

Pour le train 24 (info A) : sur cee88d648, git merge-tree donne 1 conflit dans le test (DYNAMISCHE_STELLEN : l'entrée train "modules/notifications/einladungRhythmus.js  k" est voisine). Résolution = garder les deux entrées, dans l'ordre alphabétique (PushEinladung.jsx avant einladungRhythmus.js, comme dans l'attendu observé sur cee88d648). sammler.js fusionne sans conflit.
Point A (team-m1) non touché, comme demandé.

droits-fuites : objets touchés = aucun (aucun SQL) ; bancs-gardes = non relancés (sans objet).
Interdits respectés : ni prod, deploy, main, v2-socle, PR, force-push, stash ; aucun secret ni donnée personnelle.

