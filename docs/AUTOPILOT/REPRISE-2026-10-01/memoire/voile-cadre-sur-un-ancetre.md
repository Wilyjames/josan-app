---
name: voile-cadre-sur-un-ancetre
description: "Un voile position:fixed n'est ancré à l'écran que si AUCUN ancêtre ne porte transform, filter, backdrop-filter, perspective, contain ou will-change ; sinon il se centre dans cet ancêtre et sort de l'écran. Deux occurrences : n°301 (animation qui fige un transform) et n°438 (backdrop-filter de la barre, aperçu ouvert depuis la cloche ; annoncé n°422 dans le commit 455660f0, renuméroté aussitôt car 422 était pris)"
metadata:
  node_type: memory
  type: feedback
  originSessionId: ac1b5fb5-4b85-4cfd-b983-3a701b91bea9
  modified: 2026-09-12T02:35:01.167Z
---

**La forme du défaut.** Une modale en `position: fixed` avec `inset: 0` est ancrée à la fenêtre, sauf si un ancêtre crée un BLOC CONTENANT : `transform` (même l'identité `matrix(1,0,0,1,0,0)` figée par une animation), `filter`, `backdrop-filter`, `perspective`, `contain`, `will-change`. Elle se centre alors dans cet ancêtre. L'arithmétique donne le chiffre exact : centrer une boîte de hauteur H dans un ancêtre de hauteur h place son bord haut à `(h - H) / 2`. Le 12.09, une barre de 68 px et une boîte de 820 px : `top = -376`, mesuré à l'écran.

**Les deux occurrences.** n°301 (20.08) : `.content>*{animation:fadeUp … both}` figeait un transform, chaque vue devenait la fenêtre de ses modales ; remède, retirer le transform de l'animation. n°438 (12.09) : la cloche rend son panneau sous `HEADER.mainbar`, qui porte `backdrop-filter` ; l'aperçu `DateiVorschau` tombait hors écran, le destinataire ne pouvait ni lire le nom, ni télécharger, ni fermer. Ici la feuille ne pouvait rien : le filtre de la barre est le dessin de la maison. Remède, `createPortal(voile, document.body)` dans `src/components/DateiVorschau.jsx`, avec repli `typeof document !== "undefined"` pour le rendu en chaîne.

**Pourquoi aucun banc ne le voit.** La suite n'a ni jsdom ni testing-library : tout se rend en chaîne (`renderToStaticMarkup`), et un `bouton.click()` atteint un bouton hors écran. Une POSITION ne se mesure qu'à l'écran. Voir [[banc-nest-pas-navigateur]].

**Ce qui garde le remède.** `src/__tests__/n301-…test.js` ④ n'interdit plus les portails : il exige CELUI de `DateiVorschau`, vérifie qu'il vise `document.body`, et refuse tout autre portail sans raison écrite. `src/components/__tests__/n438-…test.js` garde les trois pièces : le remède est dans le code, les deux ingrédients vivent toujours dans la maison (barre filtrée, voile `fixed`), et le voile se rend entier sans navigateur. L'instrument d'écran généralisé est `scripts/v10/schirm/proben/rz-fixed-im-rahmen.schirm.mjs` (écrit par la fenêtre de vérification, commit c66ad666) : pour chaque élément `fixed` monté, il nomme l'ancêtre qui lui sert de cadre et compare son rectangle à la fenêtre.

**Why:** deux fois en trois semaines, un geste juste et monté est devenu inatteignable pour une raison de mise en page qu'aucun banc de la maison ne peut voir.
**How to apply:** avant d'ajouter un voile `fixed`, remonter ses ancêtres et chercher ces six propriétés ; si l'une est là et qu'elle est voulue, passer par un portail sur `document.body` et écrire la raison à côté. Après tout correctif d'écran, faire mesurer la POSITION à l'écran, jamais seulement le montage. Voir [[clic-hors-ecran-vert]] pour le versant MESURE de la même journée (comment une sonde verte cachait cette porte inatteignable) ; celle-ci garde le versant CODE : le mécanisme CSS et le remède. Voir aussi [[garde-fou-cache-manque]], [[declencheur-manquant]], [[correctif-non-deploye]], [[banc-nest-pas-navigateur]].
