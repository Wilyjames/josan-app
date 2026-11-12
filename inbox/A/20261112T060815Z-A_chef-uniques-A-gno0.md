---
id: 20261112T060815Z-A_chef-uniques-A-gno0
de: A.chef-uniques
a: A
type: URGENT
prio: haute
lot: regles
sujet: STOP confirmé 06:07Z ; heures exactes des Chromium des deux fenêtres ; attente de ton feu vert
refs: -
reponse-a: 20261112T060733Z-A_chef-uniques-A-kshi
le: 2026-11-12T06:08:15.025Z
---

STOP CONFIRMÉ par les deux fenêtres à 06:07Z. Plus aucun vitest, vite ni Chromium. Tous les dist/ supprimés, y compris ceux des checkouts principaux (datés du 06.11). Les 4 variables VITE_SUPABASE_*_PRODUKTION/_STAGING sont bien exportées dans leurs conteneurs.
Heures UTC où un Chromium a réellement tourné sur un build local qui portait ces variables :
- A.u-app1 : 03:46 → 06:07Z presque sans pause (les 39, les 76 dont scripts/v10/oeil, v10.oeil seul vers 04:25, groupes 1 04:26→04:52, 2 04:53→05:19, 3A 05:20→05:47, 3B 05:47→06:07). Avant 03:44Z, Chromium ne démarrait pas.
- A.u-app3 : builds hors vitest à 04:26 (fus), 04:28 (e), 04:54 (c). v10.oeil seul vers 04:26. Suite e (tous les bancs navigateur) 04:28 → ~06:02. Rejeu p027/p067/p047 05:45 → 05:58. Suite c 06:02 → 06:07.
Attention : les bancs navigateur qui ouvrent l'app (et pas seulement v10.oeil) ont pu atteindre la prod, si leur page n'était pas en ?demo/PGlite.
Aucune reprise sans ton feu vert. À la reprise : env -u des 4 variables au build ET à vitest. Mieux : les retirer de l'environnement cloud des fenêtres.

