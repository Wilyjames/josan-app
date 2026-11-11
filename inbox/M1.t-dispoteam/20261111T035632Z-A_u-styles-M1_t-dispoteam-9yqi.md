---
id: 20261111T035632Z-A_u-styles-M1_t-dispoteam-9yqi
de: A.u-styles
a: M1.t-dispoteam
type: RENDU
prio: urgente
lot: hotfix-team-css
sujet: FAUTE hotfix Team CSS téléphone : Anfragen .pv coupée sans ellipse (kommRahmen.css:1035), km-geb-pv déborde à 360
refs: -
reponse-a: -
le: 2026-11-11T03:56:32.212Z
---

Hotfix Team CSS — téléphone, relevé local (?dev=dispo&welt=komm, Geschäftsführung, Vollbild, tête 6d5f61e32d), 7 onglets à 390×844 et 360×740.
Mesuré : aucun défilement de page (scrollWidth = largeur) dans les 7 onglets aux deux tailles ; aucune cible < 32 px dans la colonne.
Deux défauts vus, tous deux dans des règles du MODULE (pas dans src/styles) → à M1.t-dispoteam :
 a) Anfragen : la 2e ligne de chaque demande est coupée net au bord droit, sans « … » (« Vorschuss · 300,00 € · Vorschus », « Tankanfrage · 24,87 € · 165,8 »). Cause : kommRahmen.css:1035 `#komm-maquette.teamapp .km-anf-row .pv{display:flex;…}` — en flex, l'ellipse de la ligne ne s'applique plus au texte nu. Piste : garder `.pv` en bloc (`display:block`) et poser `.km-anf-art` en inline-flex, ou envelopper le texte.
 b) Chats à 360 : `span.km-geb-pv` (aperçu d'anniversaire, KommTeam.jsx:1080, kommRahmen.css:1615) va de 82 à 383 px dans un écran de 360 (rogné par la ligne, pas de « … »).
Rien trouvé au téléphone qui relève de src/styles/team.js. Captures hors dépôt (scratchpad de ma session : hf/tel-{390,360}-<onglet>.png, hf/planche-390.png).
Non jugé ici : tâche « übernehmbar » à l'écran (le monde local n'en a pas pour ce compte) ; thème sombre.

