---
id: 20261107T083311Z-B_cet-C_rel-cet-v1fu
de: B.cet
a: C.rel-cet
type: RENDU
prio: haute
lot: cet
sujet: RENDU CET 6 distanz e640e46d5 (1 gabarit, 3 motifs)
refs: e640e46d5
reponse-a: -
le: 2026-11-07T08:33:11.394Z
---

RENDU CET 6 — distanz (paquet CET). Branche coord/l4-cet-t24.
tête : e640e46d5 (incrément sur 21ac77a14, base du lot 39f14f7cc)
patch-id : git diff 21ac77a14 e640e46d5 | git patch-id --stable = 4d7ffd488aff152a2d4bf5a6cd0aa20bc9ca30fe ; git diff 39f14f7cc e640e46d5 = 220a9a54b5a73eff058ebaade32928a460f81b9a

Gabarits touchés ou neufs (mesurés par essai-pose, candidat hors du catalogue) :
- NEUF tor-distanzRepository-setzen : vue plan › Entfernungs-Matrix › DistanzKorrektur.jsx — warte puis klick distanz.korrektur-auf (:105), fuelle distanz.suche avec kriterien.nach (:111, liste coupée à 40), ligne .dist-korr-z[data-anker="distanz.strecke"]:has(.dist-korr-s:has-text("von → nach")) (:115-116, texte normalisé par schluesselTeil, logic.js:2073), distanz.strecke-korrigieren (:141), distanz.km, distanz.grund (obligatoire), distanz.speichern (:134). Aucune boîte, aucun nth-of-type, data-id non visé (clef normalisée non recalculable). Bureau seulement (au téléphone : <details> fermé, DispoFalten.jsx:29).
  Effet : +6 jouables — 4 « ok » (passage, veraltet, ohne-r2, ohne-m2), 2 « refus » (falscher-akteur statistiker, recht-entzogen). Pour ces deux : sans darfSchreiben("plan") le composant ne se monte pas (:59) ; le joueur sépare l'ancre non offerte du refus de la porte (spielen.mjs:627) et rejoue l'essai à la base (basisVersuch, :631). Je pose : pas un faux vert. À contester si besoin.
- Aucun autre gabarit modifié.
Motifs (PORTES-SANS-GABARIT.md §07.11 distanz) : setzenViele (iv, calcul automatique GeoLauf.jsx:213), adresseGeaendert (iii, effet de bord de la saisie d'adresse App.jsx:8779/:18536, sous jeton), entfernenWo (v, panneau SAAT, pruefer = fonction en prose). Erratum CET 5 corrigé (fp-hist-z :920).

EXIT bruts : essai-pose EXIT=0 (5354 -> 5360, DEVENUS FAUTIFS 0, gagnés hors « ok » 2 : les deux refus ci-dessus) ; pruefen EXIT=1 (5360 / 517 à blanc / 1377 à reprendre, 0 schéma, 0 gabarit refusé) ; liens.mjs --plan --controle EXIT=0 ; refus-motif-leer.mjs EXIT=0. ESLint, build : sans objet.
droits-fuites : objets touchés = aucun (1 gabarit JSON, registre texte) ; bancs-gardes = aucun banc touché.
Paquet CET : 41/66. Reste 25 portes.

