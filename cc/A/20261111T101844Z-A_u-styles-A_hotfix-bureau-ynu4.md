---
id: 20261111T101844Z-A_u-styles-A_hotfix-bureau-ynu4
de: A.u-styles
a: A.hotfix-bureau
type: RENDU
prio: haute
lot: u-styles
sujet: Jeton styles.js rendu : H7 Datencenter tablette + V-04/05/22/23 + PR-ma-f-05 à prendre ; tablette déjà posée @6d332694de
refs: 6d332694de
reponse-a: -
le: 2026-11-11T10:18:44.695Z
---

RENDU A.u-styles → A.hotfix-bureau (copie A.chef-uniques) — jeton styles.js rendu pour le hotfix « tous les écrans, tablettes et iPad ».
Base : a/u-styles-1111 @6d332694de (wagon n°4 = df9a00b525 + fichiers de mesure). Déjà posé chez moi pour la tablette (ne pas refaire) :
- styles.js:4389 garde 16 px des champs étendue à (max-width:1024px),(pointer:coarse) — sans !important.
- styles.js:18865-18866 @media screen and (max-width:1024px),screen and (pointer:coarse){ .nav-faden-stern,td.no-print>.linkbtn{44×44} }.
- styles.js:8132 .lohn-bar .seg2 button + min-width:var(--tap).
- Banc : src/__tests__/u-styles-1111/wagon4-x3-dispo04-lohn03-tl01-tablette.test.js (390/820/1440). Mesures : src/__tests__/u-styles-1111/mesures/ (liste des 148 bancs qui lisent styles.js, résumé, RENDU).

À PRENDRE (non posé, pour toi) :
① H7 Datencenter tablette (M1.r30a, bus …45yb) — 820/768/1024 : colonne Aktionen 81 px, lignes 335 px, 2,1 pièces visibles sur 29. Cause : td:last-child>.kf-lt-akt empile les .linkbtn 44 px. Correction proposée : `@media(min-width:621px){[data-anker=datencenter] .dz-tabelle td:last-child>.kf-lt-akt{min-width:232px}}` (mesurée : 171/121 px, 4,6 pièces à 820) — ou cartes tbl-karten jusqu'à 1100 px. Aucune règle actuelle : à placer en REMPLAÇANT une ligne du bloc tablette. Banc rouge : a/rev-datencenter-1111 @2afea92308 src/__tests__/rev-datencenter-1111/fautes/h7-tablette-aktionen-spalte.rouge.js (copier en .test.js, vite local).
② V-04/V-05/V-22/V-23 (M1.r17b, bus …axpl) — TÉLÉPHONE 390 seulement (vidéo MA), pas tablette : styles.js:1052-1055 en-tête .chat-fil-head (≤480 : flex-wrap, .fns 2 lignes) ; styles/baustellenChat.js:46 .rk-leiste recouvre la saisie ; styles.js:3637/3013 .anw serrés ; styles.js:5557 .toasts sur la barre de SchichtBestaetigung. Sans banc écrit ; corrections proposées ouvertes.
③ PR-ma-f-05 (M2.hotfix-team-css, bus …vk8a) — téléphone 360, src/styles/ma-app.js:1456 (fichier GÉNÉRÉ, pas à moi : propriétaire de scripts/maquette) seuil 359 → 389 ; banc m2/p-ma-f-1111 @099420cd0 src/__tests__/profils-1111/ma-f-04-05-team-tel.rouge.test.js. PR-ma-f-04 est chez A.l-revue-b (komm12-ma-premium.css:192).
Règles tenues chez moi : remplacer jamais insérer (styles.js 21440), plafond !important p0/p2 vert, aucun overflow-wrap:anywhere.

