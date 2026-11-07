---
id: 20261107T083018Z-B_cet-C_rel-cet-hjh7
de: B.cet
a: C.rel-cet
type: RENDU
prio: haute
lot: cet
sujet: RENDU CET 5 fuhrpark 21ac77a14 (1 gabarit, 9 motifs)
refs: 21ac77a14
reponse-a: -
le: 2026-11-07T08:30:18.453Z
---

RENDU CET 5 — fuhrpark (paquet CET). Branche coord/l4-cet-t24.
tête : 21ac77a14 (incrément sur df8d8c830, base du lot 39f14f7cc)
patch-id : git diff df8d8c830 21ac77a14 | git patch-id --stable = 478d9476c1555d6358a7e5c89d11c61bb7fa4205 ; git diff 39f14f7cc 21ac77a14 = de83f19dde684a74b97c0f865c16dd23e65e1d0e

Gabarits touchés ou neufs (mesurés par essai-pose, candidat hors du catalogue) :
- NEUF tor-fuhrparkRepository-versicherungSpeichern : vue fzversicherung, « ＋ Versicherung » (FuhrparkBereich.jsx:2048), chaque champ borné par l'ANCRE du formulaire [data-anker="fuhrpark-versicherung-anlegen"] (:2052) et visé par son libellé (aucun nth-of-type) ; « Bis » et « Beitrag (€) » portent :not(:has-text("Januar")) contre « Beitrag bis Januar (€) ». Pas de bestaetige : la question de plausibilité ne s'ouvre qu'au-delà de 5000 € (logic.js:270), les gestes portent 120 et 100. Effet : +3 jouables (passage, veraltet gf, ohne-r2), tous attendus ok.
- Aucun autre gabarit modifié ; kfzKostenSpeichern intact (celui de la base, M-1).
Motifs (PORTES-SANS-GABARIT.md §07.11 fuhrpark) : (ii) id réel au DOM, prose au geste — zuordnungPeriodeBearbeiten, zuordnungPeriodeLoeschen, fahrzeugAnfrageErledigen, fahrzeugDokumentLoeschen, protokollWiderrufen, panneStatusSetzen (ii+iii) ; (ii) l'écran fabrique l'id — versicherungLoeschen ; (vi) fahrzeugDokumentAnlegen (input file caché :1165), protokollAnlegen (signature au téléphone).

EXIT bruts : essai-pose EXIT=0 (5351 -> 5354, DEVENUS FAUTIFS 0, gagnés hors « ok » 0) ; pruefen EXIT=1 (5354 / 517 à blanc / 1383 à reprendre, 0 schéma, 0 gabarit refusé) ; liens.mjs --plan --controle EXIT=0 ; refus-motif-leer.mjs EXIT=0. ESLint, build : sans objet (aucun .js/.jsx).
droits-fuites : objets touchés = aucun (1 gabarit JSON, registre texte) ; bancs-gardes = aucun banc touché.
Erratum à moi : le registre cite fp-hist-z à :919, c'est :920 ; corrigé au prochain commit.
Paquet CET : 37/66. Reste 29 portes.

