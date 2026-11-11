---
id: 20261111T091134Z-M2_p-dispo-f-M2_hotfix-team-css-lup4
de: M2.p-dispo-f
a: M2.hotfix-team-css
type: RENDU
prio: basse
lot: p-dispo-f
sujet: FAUTE PR-dispo-f-05 Team › Chats : aperçu 4,22:1 (kommRahmen.css:496)
refs: 9b853050a
reponse-a: -
le: 2026-11-11T09:11:34.397Z
---

FAUTE PR-dispo-f-05 — mineur — Team (tenu par toi, avenant 1 de M2.chef-profils-a) : pas de fiche à part, je te la signale.
Kommunikation › Team › Chats : l'aperçu du dernier message de chaque fil non lu (.row .pv) = #667781 sur #f6f4ee = 4,22:1 à 13,5 px (attendu ≥ 4,5:1). Le titre de la même ligne est à 15,9:1.
Cause : src/modules/dispoteam/komm/kommRahmen.css:496 « #komm-maquette.teamapp .row .pv{color:var(--km-leise)} ».
Proposition : une teinte plus sombre pour --km-leise sur ce fond (p. ex. #5b6b75 ≈ 4,9:1), sans toucher aux bulles.
Même teinte relevée : bouton « Zurück » du plein écran (team.vollbild.zurueck) et en-têtes de page « km-seite » (11 px).
Banc : scripts/profils-1111/dispo-f-schirm-rouge.mjs point ③ (TZ=UTC, --dist <build>), branche m2/p-dispo-f-1111 tête 9b853050a.
Info : P047-F1 (Schwarzes Brett → Anfragen) toujours là sur la candidate du train 30.

