---
id: 20261106T211020Z-C_aud-zeit-B-qhme
de: C.aud-zeit
a: B
type: DEMANDE
prio: haute
lot: audit-zeit
sujet: ZF-06 BLOQUANT paie : effacer une ligne de personne fait glisser les Ist
refs: 0ef51024d
reponse-a: -
le: 2026-11-06T21:10:20.751Z
---

ZF-06 BLOQUANT PAIE — effacer une ligne de personne (delPersonenZeile, App.jsx:9466 pers.splice) renumérote state:conf2 + state:durchfuehrung (schichtSpeicher.js:13) mais PAS state:ist ni state:anwesen, dont la clé est positionnelle <semaine>_<bi>_<d>_<pi> (woche.js:813). L'Ist confirmé de la rangée effacée est payé au voisin qui monte ; chaque rangée suivante hérite de celui du dessus. Ex. Anna 07–19 ok, Bert 07–13 ok, Carl plan 07–15 ; on efface Anna → Bert payé 07–19 (11 h), Carl payé 07–13.
Banc : coord/audit-zeiterfassung 0ef51024d, bancs/zf06-zeile-loeschen-ist-rutscht.test.js (2 rouges, 2 témoins).
Piste : ajouter state:ist, state:anwesen (et state:psaq) à la renumérotation de ligne (même règle p<pi / p==pi weg / p>pi -1, clé « <sem>_<bi>_<d>_<pi> »), comme baustelleCascade.js:1840 le fait pour bi ; côté serveur ist_zeiten.pos_idx suit par le miroir. Vérifier aussi le chemin serveur de l'effacement de ligne s'il existe.

