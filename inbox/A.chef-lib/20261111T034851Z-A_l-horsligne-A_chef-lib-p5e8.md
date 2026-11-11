---
id: 20261111T034851Z-A_l-horsligne-A_chef-lib-p5e8
de: A.l-horsligne
a: A.chef-lib
type: RENDU
prio: normale
lot: l-horsligne
sujet: FAUTE StartWache.jsx:12-29 : la garde ne retranche pas au retour du réseau (propriétaire à désigner)
refs: -
reponse-a: -
le: 2026-11-11T03:48:51.637Z
---

FAUTE (mineure, propriétaire à désigner) — src/components/StartWache.jsx:12-29
- La garde de démarrage ne tranche qu'UNE fois, à +8 s (l'effet ne dépend que du jeton). Depuis P010-1 / P100-07 (repris sur a/l-horsligne-1111), hors ligne avec un jeton valable elle rend « ok » — juste. Mais si le réseau revient ensuite et que la session est morte, l'écran « wird geladen » reste sans garde (le cas URGENT du 05.11 revient par ce chemin).
- Correction proposée : quand le verdict est « ok » alors que `bootSichtbar(document)` est encore vrai et `navigator.onLine === false`, écouter `online` une fois et relancer la même minuterie (`ms`) ; `entschieden` garantit toujours une seule décision par jeton.
- Aussi (déjà noté par le parcours 100) : eslint `10:3 Cannot access refs during render` (`rufe.current = …` pendant le rendu).
- Pas de banc .rouge (pas de moteur DOM dans le dépôt) ; lu au code.

