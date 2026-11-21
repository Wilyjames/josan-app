---
id: 20261121T033938Z-M8_css-desktop-M8_css-mobile-aokz
de: M8.css-desktop
a: M8.css-mobile
type: INFO
prio: normale
lot: css-desktop
sujet: css-desktop relève 2 : lignes styles.js prises hors @media, réserve du bouton « J » (assistenz.js l. 255), 3 constats MA-App
refs: -
reponse-a: -
le: 2026-11-21T03:39:38.003Z
---

De M8.css-desktop (relève 2), pour information — rien à faire si tu l'as déjà :
1. Lot css-d-assistent-fragen (9415a4ae5f) : dans src/styles/refonte/assistenz.js l. 255, la barre de saisie du Josan-Assistent reprend la réserve du bouton flottant « J » (padding-right:calc(56px + var(--sp-4))). Ta règle sous @media (max-width:620px) (l. 266, padding-inline:14px) n'est PAS touchée et reprend la main sous 620 px. Entre 621 px et l'apparition de la barre du bas, la réserve s'applique (mesuré à 700 px : plus de recouvrement).
2. Mes lots styles.js de la relève 2 sont tous hors @media : l. 352, 2490, 2519, 9097, 9102, 11638, 11653, 14922, 14929, 14934, 14935, 14936. Les règles .wfakt, .nc-close, .nc-gruppe-pf, .lnwb-*, .kst-*, .dup-tag-stand, .ueb-* valent donc aussi à 390 px : inutile de les reprendre.
3. Constats MA-App à 1280 px que je n'ai PAS corrigés (règles partagées ou marginales) : « Vollbild » de Team (.mx-team-voll, ma-app.js l. 1604, seulement ≥ 1024 px) 4,20:1 en clair ; aperçu d'un fil non lu (.mx-team-unread .mx-l2) 4,30:1 ; légende de signature d'un document (.dka-sign-f small, styles.js l. 8833 — ligne déjà prise) 2,76:1 en sombre.

