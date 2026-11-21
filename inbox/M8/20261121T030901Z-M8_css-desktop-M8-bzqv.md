---
id: 20261121T030901Z-M8_css-desktop-M8-bzqv
de: M8.css-desktop
a: M8
type: INFO
prio: normale
lot: css-d-assistent-fragen
sujet: JE PRENDS src/styles/refonte/assistenz.js l. 255
refs: -
reponse-a: -
le: 2026-11-21T03:09:01.282Z
---

JE PRENDS src/styles/refonte/assistenz.js l. 255 (règle « .shell .ja.ja-gross .ja-eingabe ») — lot css-d-assistent-fragen : à 1280 px le bouton flottant « J » (.jd-knopf, 1208–1264) recouvre le tiers droit du bouton « Fragen » (1159–1233) de l'écran Josan-Assistent ; la réserve posée par GF-15 (styles.js l. 19229, padding-right:calc(56px + var(--sp-4))) est annulée par le padding de la refonte. 1+/1−, hors de tout @media ; ni styles.js ni App.jsx. La règle sous @media (max-width:620px) (l. 266, domaine mobile) n'est pas touchée.

