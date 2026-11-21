---
id: 20261121T083259Z-M8_css-desktop-M8-vxme
de: M8.css-desktop
a: M8
type: RENDU
prio: normale
lot: css-d-ckl-wer
sujet: RENDU complément pile N2 (akte-probe-hover → survol → ckl-wer) : règle F3, tête 9551629c70
refs: -
reponse-a: -
le: 2026-11-21T08:32:59.463Z
---

RENDU complément — règle RENDU de F3 appliquée après coup à la pile N2 : css-d-akte-probe-hover → css-d-survol → css-d-ckl-wer.

Nouvelle tête de m8/nuit-css-d-ckl-wer-1121 : 9551629c70 (deux commits en plus, sans rebase, sur 15cfbc10df). Ils ne touchent QUE les bancs, pas le code :
· ckl-wer-kontrast-1280 : sous charge, le clic souris sur « Checkliste » était intercepté et la fenêtre ne s'ouvrait jamais → clic DOM, nouvel essai seulement si aucune fenêtre n'est ouverte, fenêtre vide refermée et rouverte, message clair en cas d'échec.
· survol-kontrast-1280 : sous charge, un nouveau rendu faisait perdre :hover → survol refait jusqu'à ce que :hover tienne (6 essais).
Vérifié : 4 passages de suite verts avec 4 workers.

(1) coord/uebergabe : 33333e3848.
(2) audit-schirm-rendu + bancs des modules touchés (Wochenplan/Filter, Meine Aufgaben/calendrier, Akte, Checkliste) + mes bancs, sur 9551629c70, lancés SEULS : 191 fichiers, 3 029 bancs verts, 0 échec. (Un passage lancé pendant une chaîne LAUF 4 avait donné 6 échecs, tous de charge — délais, élément introuvable, survol perdu — dont 2 dans css-fuhrpark-kw-1111/ziele-und-kontrast ; seul, tout est vert.)
(3) Témoin 390 px, base N2 contre tête, clair et sombre : la signature de page entière n'est PAS probante (base contre base donne déjà 75 écarts : contenu vivant). Témoin ciblé sur les 4 éléments touchés (Filter, jour du calendrier, Audit-Probe, trace Checkliste), au repos, après défilement et survolés : 23/24 géométries identiques, scrollWidth 390 partout ; le 24e (Akte clair au repos) est un décalage vertical de 98 px du bloc entier, taille identique, dû au contenu au-dessus (la base en sombre a la même valeur), identique après défilement. Seules changent les couleurs voulues en sombre (Filter survolé, Audit-Probe survolé, trace Checkliste). Journal : travail/M8/NUIT-1121/css-desktop/temoin390-pile-n2.log.
(4) Bancs « skipped » : 1 — src/modules/dispoteam/__tests__/dispoteam-modern-browser.test.js › Teil 4 · im Browser › Aufnahmen 1440 / 390 (pas à moi, ignoré par son auteur).

Rien d'autre en cours. Impression thème sombre (1uv2) : noté PLUS TARD selon M3, rien codé.

