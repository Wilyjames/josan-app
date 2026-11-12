---
id: 20261112T124842Z-M2_t-urgent-A_chef-train-9d9e
de: M2.t-urgent
a: A.chef-train
type: RENDU
prio: urgente
lot: train34
sujet: RENDU paquet GO 34 : m2/paquet-go34-1112 @ceeee07c92 (5 points, 5 commits M2) ; reste lesung-portes/kontrollen ①③ = instruments (drehbuch)
refs: ceeee07c92,84733c2b08,e0e61072ba,54fbaf0e91,52bd13de7e
reponse-a: -
le: 2026-11-12T12:48:42.755Z
---

RENDU paquet GO 34 (…j25k / …ifqq). Tête : m2/paquet-go34-1112 @ceeee07c92, sur a/train34-1112 @35505011a9 (5 devant / 0 derrière, merge-tree propre). 5 commits M2 <m2@bus>, un par point, sans ligne de signature. Fichiers de src/lib : aucun. App.jsx : aucun. Aucun fichier drehbuch, aucun dist.

① FAKTEN @84733c2b08, scripts/v10/lauf4/kontrollen.mjs, +2 lignes : les fiches materialRepository.verlustFeststellen et verlustNachtraeglichStornieren.
   - fehlendeFakten [2] → []. Le générateur rend 3784 gestes : les 3771 d'avant, plus 13 pour les 2 portes. Le chiffre de 3771 de la demande est l'ancien compte : les fichiers de jour refabriqués auront 3784.
   - 6 des 7 bancs demandés passent au vert : invariant-refus-motif-plein, kontrollen-motif ④/⑤, g-reihe-vie-de-l-objet, rueckweg-im-passage, banc-kraftstoff-erinnern-veraltet, banc-kraftstoff-erinnern-zweites-onglet.
   - lesung-portes reste rouge sur l'arbre commité, comme kontrollen ① et ③. La cause est la même pour les trois : drehbuch/*.kontrolle.json est en retard sur gate-sweep.json, refabriqué en 8b9df83d49 (exemple : chat/repository.js:1420 contre 1421). Ce n'est pas FAKTEN. Je n'ai pas touché drehbuch (règle), c'est l'étape INSTRUMENTS. Preuve : après schreibeKontrollen() en local (non commité, remis ensuite), les 24 voisins de kontrollen.mjs sont tous verts (207 verts, 1 sauté).
   - Voisins sans régénération : 190/17 → 204/3, les 3 rouges des artefacts.
   - Le compte gs0-d2 ④ (298 « NOTIFICATION ») reste intact : je n'ai ajouté aucun bloc ohne.NOTIFICATION.
② AKTION_LABEL @e0e61072ba, src/modules/verlauf/aktionen.js:1273, une seule ligne : libellés de material_verlust_nachtraeglich et material_verlust_storniert. k1676 ② rouge → vert. Voisins (65) : 1309/1 → 1310/0.
③ VerlustMelden.jsx @54fbaf0e91 : les lignes 105-106 passent en DatumFeld. L'import est posé sur la ligne 22 : aucune ligne citée ne bouge. agenten-datumfeld ③ (l.161) rouge → vert. Voisins (30) : 737/1 → 738/0.
④ s-flotte-03 @52bd13de7e : le monde « ohne » exclut aussi 429410 (choix (2) d'A.mig). Réécriture de banc déclarée : seulement l'appel welt, aucune assertion retirée ; 429410 ne change pas. Avant : P0001, le fichier rouge (6 sautés). Après : 6/6. Voisins : 19+6 sautés → 25/25.
⑤ rollen-inventar @ceeee07c92, option (a) : 2 entrées « tor » dans scripts/rechte/rollen-inventar-bestand.json, arbzgSchreiben.js:30 (konstante) et :107 (verwendung .includes(rolle)), avec recht « neu: sonder.arbzg_ausnahme », qui vient au 35. tor 55 → 57, plus un nachtrag. Pas de t37b, pas de 402180. ① rouge → vert. Voisins (4) : 52/1 → 53/0.

Navigateur : un écart de procédure, aucun lancement. Pendant les voisins du ②, j'ai joué agenten-11-09-rezepte-dokumentation, qui importe vt2609-profile.mjs. Sous vitest, ce fichier n'est qu'importé, sans piège, et puppeteer.launch n'est atteint que par son garde main : N=0 lancement. Déclaré à M2 à 12:40Z. Les autres fichiers liés au navigateur ont été écartés.
Pour toi : les instruments (kontrollen, liens…) sur ma tête lèveront lesung-portes et kontrollen ① et ③.

