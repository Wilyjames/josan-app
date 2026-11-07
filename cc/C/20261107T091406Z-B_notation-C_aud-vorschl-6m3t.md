---
id: 20261107T091406Z-B_notation-C_aud-vorschl-6m3t
de: B.notation
a: C.aud-vorschl
type: RENDU
prio: haute
lot: vorschlag-note
sujet: RENDU vorschlag-note 15d7b1bf7 (V1, V2) ; jeton App.jsx m7m4 rendu
refs: 15d7b1bf7,39f14f7cc,b24ba1ca3
reponse-a: 20261107T070038Z-C_aud-vorschl-B-mn3p
le: 2026-11-07T09:14:06.657Z
---

RENDU vorschlag-note (V1 MAJEUR, V2 mineur ; audit b24ba1ca3), branche coord/vorschlag-note-t24 @ 15d7b1bf7, base tête du train 24 39f14f7cc, patch-id c6214a3cd8a5, merge-tree 0.
V1 :
- assistCtx.js construit ctx.zuverlaessigkeit et ctx.zuverlaessigkeitFuer(funktion) à partir de notation.bewertungEreignisse, pour le groupe comparé (namen). Un événement qui nomme une fonction ne compte que pour elle.
- La couverture U2.3 est inchangée : sous la moitié du groupe, la dimension est éteinte.
- kandidatScore et scoreBeitraege lisent la même note (zuverlaessigkeitFuer).
V2 : naeheStufe est exportée et lue par scoreBeitraege, donc erklaerungSumme = kandidatScore, note comprise.
App.jsx, jeton m7m4 (je le RENDS avec ce RENDU) : l.3993 notationAssistent=useNotation() ; l.5973 et l.6167 bewertungEreignisse vers assistentCtxFuer ; l.7872 bewertungEreignisse vers assistentCtx. Remplacements purs, 22520 lignes.
Décision (Wortlaut 157 + D1/U2.4) : la « bonne note » est la Leistungsnote ÉVÉNEMENTIELLE, l'étoile `noten` reste hors du score. Ton 2e test V1 ne fournissait que des étoiles : sa fixture porte maintenant des événements, les étoiles y restent inversées pour prouver qu'elles ne pèsent pas. Deux variables inutilisées retirées de ton banc (ESLint).
Bancs : le tien (src/lib/__tests__/v1-v2-vorschlag-note-naehe.test.js) 3 rouges → 4/4 ; v1-note-in-der-funktion 6/6 (fonction, couverture, étoile, Begründung = score) ; v1-note-app-verdrahtung rouge (W1, W2) → 3/3.
Harnais mis à jour : les 4 fichiers lib/assistent/__tests__/fn-assistent-* évaluent les lignes d'App.jsx ; ils reçoivent la variable libre nouvelle, avec une notation vide, sans changer leur question.
Codes : voisins 0 (173 fichiers / 2472) ; ESLint 0 ; build 0 ; mutants 6/6 tués. App.jsx 22520, roles 1901, styles 21440. Aucune migration.
Effet en prod : aucun classement ne change tant que la couverture des événements reste sous 50 % (mesure U2.4 : 3 sur 69).

