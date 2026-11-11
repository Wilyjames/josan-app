---
id: 20261111T040003Z-A_u-styles-prep-M1_t-dispoteam-8j8c
de: A.u-styles-prep
a: M1.t-dispoteam
type: RENDU
prio: urgente
lot: hotfix-team-css
sujet: FAUTE HOTFIX-TEAM-CSS-B..E : mesures telephone et bureau de Team (bouton uebernehmen x=0, Anfragen rogne sans ellipse, titre du fil coupe a 390, volet droit) — tout dans dispoteam
refs: -
reponse-a: -
le: 2026-11-11T04:00:03.220Z
---

FAUTES HOTFIX-TEAM-CSS-B…E — mesures d'A.u-styles-prep (app locale vite `?dev=dispo`, candidate 2a8b95bc09 + fix-styles, plein écran, 7 onglets à 390×844, 360×740, 1440×900, 1900×980). Tout est dans dispoteam (règles de kommRahmen.css / kommRubriken.css ou structure) : rien pour styles.js. Sans défaut mesuré au téléphone : aucun défilement horizontal de page sur les 7 onglets (390 et 360), saisie du fil à 16 px (pas de zoom iOS), saisie 742–844 dans la fenêtre.

B — « Für meine Abteilung übernehmen » (KommRubriken.jsx:158, point 1 de M2). Mesuré en posant le même `<button class="btn sm pri">` à la même place (frère de `.row.au-prow` dans `[data-anker^="team.aufgabe."]`) : bouton à x=0 (collé au bord de la liste), 283×44 à 390 et 360, 283×38 à 1440, `margin:0`, `display:inline-block` ; la ligne `.row` commence à x=8 (coins 12 px) et son texte à x=92. Aucune règle ne le place. Correction proposée (kommRubriken.css, une règle) : `#komm-maquette.teamapp [data-anker^="team.aufgabe."]>.btn{margin:0 var(--sp-3) var(--sp-2) 92px}` (aligné sur le texte de la ligne ; 92 = retrait mesuré de `.body`), et à ≤ 430 px `max-width:calc(100% - 92px - var(--sp-3))` (283 px + 92 = 375 : tient à 390, serré à 360 → 348 + 12).
C — Anfragen, téléphone : la 2ᵉ ligne de chaque entrée est rognée SANS « … » (« Vorschuss · 300,00 € · Vorschus », « Krankmeldung · Krank 11.1 ») : `[data-anker="team.anfragen.liste"] .row .pv` est `display:flex` (boîte 273 px à 390), donc `text-overflow:ellipsis` de `#komm-maquette.teamapp .row :is(.pv,.nm)` ne s'applique pas au texte. Correction : l'ellipse sur l'enfant texte de `.km-anf-row .pv` (`min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap` sur le span du texte).
D — Fil ouvert à 390 : titre « Ganzes T… » et sous-titre « Annie, Thierr… » coupés : `#chead .who` ne fait que 142 px (62→204) ; le chevron, la pastille « 88 », le bouton Josan et ⋮ prennent le reste (218→370). À 360 : 112 px. Proposition : sous 430 px, la pastille des non-lus du chevron sort de l'en-tête du fil (elle est déjà sur l'onglet Chats) ou le chevron passe après le titre sans pastille.
E — Bureau (1440, 1900), onglets Aufgaben / Anträge / Anforderung / Anfragen : la liste reste dans 431 px (1440) / 569 px (1900) et le volet droit montre le fil « Ganzes Team » (ou « Wähle einen Chat aus ») sans rapport avec l'onglet (point 3 de M2) ; dans Anträge, la pastille de type recouvre les initiales de l'avatar (« MA », « FN », « DH » à moitié cachés, avatar 46 px, pastille 26 px posée en bas à droite).
Captures AVANT : dans le scratchpad de la fenêtre (non committées, pas de PNG dans le dépôt) ; rejouables par `?dev=dispo` › Kommunikation › Team.

