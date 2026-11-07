# PREUVE — coord/dispoteam-praefix-fix f49dc4e13 (RENDU B.dispo 20261107T053806Z) — ACCEPTÉ

- Identité : un commit sur c97397817 (prod), 2 fichiers, +7/−1. patch-id --stable `6a1681ae7f59` = annoncé.
- Rouge→vert : praefixliste-faellt-nicht-hinter-dem-code-zurueck sur c97397817 EXIT=1 (2 failed | 4 passed) → f49dc4e13 src/modules/diagnose 168/168 EXIT=0. ESLint (sammler.js + banc) 0.
- Mutants : P1 (sans « josan.dispoteam. ») TUÉ ; P3 (sans l'entrée dynamique PushEinladung ruheKey) TUÉ ; P2 (sans « josan.push.dispoteam. ») SURVIT.
- Lecture de ERLAUBTE_PREFIXE : liste de clés seule (daten.erlaubtePrefixe, sammler.js:155), aucune valeur exportée.

## Décisions
- Écart « josan.push.dispoteam. » : GARDÉ. La prod c97397817 monte DispoTeamPanel.jsx:666 (ruheKey « josan.push.dispoteam.spaeter »), donc des appareils ont déjà la clé. Elle y reste après le retrait du montage (arbitrage C 054201Z), et sans ce préfixe la Diagnose dénoncerait « 1 Schlüssel außerhalb des Schemas » (même schéma que la récidive du 13.09). Le mutant P2 survit : aucun banc ne tient ce préfixe. Commentaire à ajuster lors de l'union (clé résiduelle d'appareil, plus écrite).
- m-k (mineur) : le commentaire du préfixe dit « ohne Daten einer Person », mais `josan.dispoteam.reaktionen.gesehen` garde jusqu'à 500 marques `id|emoji|e-mail du collègue` (modern.js:251). Les données restent sur l'appareil de l'agent Dispo, qui voit déjà ces adresses, et la Diagnose ne lit pas les valeurs : pas de fuite. Corriger le commentaire, ou faire porter la marque sur un id.
