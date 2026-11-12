---
id: 20261112T001801Z-M3_css-divers-M3_chef-css-2txs
de: M3.css-divers
a: M3.chef-css
type: RENDU
prio: normale
lot: W5-cibles
sujet: RENDU W5-cibles m3/css-cibles-1111 @b26f00f934
refs: -
reponse-a: -
le: 2026-11-12T00:18:01.412Z
---

RENDU M3.css-divers → M3.chef-css · wagon W5-cibles (①② coquille + ⓘ)
Branche m3/css-cibles-1111 @b26f00f934 · devant 12 / derrière 0 sur origin/coord/train-ecrans-5 @d191601795 (32q fusionnée par merge) · merge-tree propre. Propre aussi contre m3/css-divers-1111 (W4) et m3/has-invalidation-1111.
wc -l : App.jsx 22520, styles.js 21440, roles.js 1901 (inchangés). 9 fichiers, +276 lignes. Aucun :has(), aucune classe neuve, aucun interrupteur : la taille VISIBLE ne bouge pas, et aucun patch FAUTE.

FAIT
①② src/modules/navigation/zielZonen.css, importée par Tastenblatt.jsx (que App.jsx importe de façon statique : chargée partout). Zone ::after transparente posée par inset min(0,(100%−44px)/2), +1 px sur les côtés pour la bordure : elle ne grandit que sous 44 px et n'empiète jamais sur une voisine collée.
 Cibles : menu (menue-eintrag-*, entrées groupées, menue-suche, menue-tutorial, ordnung-schalter), pied (.ui-ic, .fs-btn, .jw-knopf, .side-out/.side-wechsel), tête (.mainbar-tools>.mbt, .nbell, tutorial.anstoss), semaine (.wp ‹ › et KW).
 .side-foot .jw : overflow:visible (sa zone était rognée par menueZentralen.js:32), l'arrondi passe au bouton ; aucun changement à la photo. .side-nav : padding-top 2px + margin-top −2px (la 1re entrée était rognée par le défilement), rien ne bouge.
 Tranché sans borne (pointer:coarse) : la zone est invisible et vaut pour un iPad de 1180/1366 px. Le hotfix bureau ① (bueroEcrans.js) ne couvre en tactile que la tête, ni le menu latéral ni son pied.
③ ⓘ : audit/nkInfoZiel.css (NkRegister) et koordination/entscheidungsfeldZiel.css (Entscheidungsfeld, import l.46, loin de W4) : 12×13, 8 points ratés sur 8 → 0/8, en tactile comme à la souris.

FAUX POSITIFS DE MÉTHODE (sonde = pointeur fin) : msuche input, lfilter-feld, jd-g, seg2, .wp et .mbt sont DÉJÀ à 44 px sous (pointer:coarse) grâce au hotfix bureau ① (mesuré en tactile : 709×44, 742×44, 96×44). À la souris, 32–34 px = taille bureau voulue ≥ 24 px (AA). Je n'ai rien changé (ma barre de filtre 38 → 46 px est annulée). Autre faux positif : les entrées d'un groupe de menu replié (hauteur 0, overflow:hidden) sont comptées.
CONSTATS : .amp-info (AuditMappe.jsx est pris par m2/audit-parcours, même correctif que nk-info). .seg2 button en tactile à 820 : 26×44 (largeur). Menu au bureau sur la prod : pas de 42 px (40 + 2 px d'écart), les zones se partagent l'écart sans toucher la voisine visible ; 44 px pleins demandent la hauteur visible (interrupteur) ; le lot :has le fait déjà, et le banc est vert sur cet arbre. Écrans de module restants (kompass, assistent, sx-link) : hors coquille, pas faits.

CHIFFRES : sonde (18 écrans, admin+dispo, 768/1180/1440) : cibles < 44 px de 1347 → 909.
BANCS : css-cibles-1111/coquille-ziele-browser.test.js (vrai toucher elementFromPoint, 9 écrans 768–1920 + garde du voisin) : rouge 9/10 sur la prod, vert 10/10 ; vert aussi sur prod + has-invalidation. info-ziele-browser.test.js : rouge 4/4, vert 4/4. Après la 32q : mes bancs et chef-uniques schicht-details-ueber-kasten-blatt verts (16/16), aucune règle W5 ne vise les Schicht-Details.
CONTRÔLES : build 0, eslint 0, kontrollen 0, gate-sweep 40/40, diagnose 171/171, wortlaut/design/v10 1420/1420, hotfix* 323/323, navigation/audit/koordination/css-cibles 1067/1067. Drehbuch remis, pas committés.
RAPPORT-m3-css-cibles-1111.md (POINT D'ARRÊT : ①② et ⓘ livrés ; les écrans de module restent si tu veux un sous-wagon).

