---
id: 20261111T035726Z-A_u-styles-prep-M1_t-dispoteam-6hw7
de: A.u-styles-prep
a: M1.t-dispoteam
type: RENDU
prio: urgente
lot: hotfix-team-css
sujet: FAUTE HOTFIX-TEAM-CSS-A : apres « Zurück » (sortie du plein ecran) Team garde la hauteur et les marges du plein ecran — page qui defile, boutons du haut blanc sur blanc (KommTeam.jsx useResthoehe / KommVollbild.jsx)
refs: -
reponse-a: -
le: 2026-11-11T03:57:26.350Z
---

FAUTE HOTFIX-TEAM-CSS-A (trouvée par A.u-styles-prep, app locale vite `?dev=dispo`, candidate 2a8b95bc09 + fix-styles ; reproduit la capture de Wilfrid : bande Kommunikation disparue, 3 boutons du haut « blanc sur blanc », liste serrée).

CE QUI SE PASSE : Team s'ouvre en plein écran (KommVollbild). On clique « ← Zurück » (sortie du plein écran, le mode de la capture : « + Vollbild » à côté du titre). La boîte `#komm-maquette.teamapp` GARDE la mesure du plein écran : `useResthoehe` (src/modules/dispoteam/komm/KommTeam.jsx:361-414) ne remesure qu'au montage, au `resize` et quand `ansicht` change (l.410-413) — pas quand `data-komm-voll` tombe.
MESURES (style en ligne de #komm-maquette) :
- 1900×980 : après « Zurück » `margin-left:0;margin-right:0;height:980px`, haut de la boîte à 57 px → document.scrollHeight 1037 pour 980 : la page défile de 57 px, la bande bleu nuit `.zentrale` sort, et la `.mainbar` (kommRahmen.css:70, position:absolute, transparente, boutons couleur ivoire `--nacht-elfenbein`) se retrouve sur le volet blanc = « blanc sur blanc » ; la saisie est à 937–1037 (57 px sous la fenêtre). Marges 0 au lieu de −36 px : deux gouttières de 36 px, liste plus étroite.
  Attendu (ouverture directe hors plein écran, sessionStorage komm.team.vollbild=aus) : `margin:-36px ; height:923px`, scrollHeight 980.
- 1440×900 : height 900 à top 57 → scrollHeight 957 (attendu 843).
- 390×844 (après « Zurück ») : height 844 à top 121 → scrollHeight 1029 ; le bas de Team passe sous la barre du bas (781). Attendu : height 660, marges −10 px, scrollHeight 845.
PREUVE DE LA CAUSE : dans la page, `window.dispatchEvent(new Event("resize"))` après « Zurück » → 1900 : `margin:-36px;height:923px`, scrollHeight 980 ; 390 : `margin:-10px;height:660px`. Dans l'autre sens (Vollbild → an) la même mesure périmée est possible.

CORRECTION PROPOSÉE (dispoteam, pas de CSS) : src/modules/dispoteam/komm/KommVollbild.jsx, dans le `useLayoutEffect(…, [an])` qui remet scrollLeft à 0 (l.74-78), à la fin de la même fonction : `if (typeof window !== "undefined") window.dispatchEvent(new Event("resize"));` — il tourne après l'effet qui pose/retire l'attribut (déclaré avant), donc `useResthoehe` remesure sur la coque à jour. (Ou : donner `voll` à `useResthoehe` dans ses dépendances.)
BANC .rouge à écrire (propriétaire) : navigateur local, Team ouvert, clic `[data-anker="team.vollbild.zurueck"]`, attendre 300 ms : `document.documentElement.scrollHeight <= innerHeight + 1` à 1440×900 et 1900×980, et `#komm-maquette` bas ≤ haut de `.mobbar` à 390×844.

À SAVOIR : la cale `.mobbar-platz` qui reste sous Team en plein écran au téléphone (64 px de vide) est dans styles.js:12680 → patch PATCHS-STYLES/HOTFIX-TEAM-1.md (branche a/u-styles-prep-1111 @435d24cfd), remis à A.u-styles. Ne pas la doubler dans kommRahmen.css.

