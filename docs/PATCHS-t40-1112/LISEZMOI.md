# PATCH T40 voie (B) · étapes 3 et 4 — « le graphe de la règle est pur » (PROPOSITION, M2 GO 16:20Z)

Fichier : `t40-graph-rein.patch`, md5 dans le message du bus. Base : m2/t40-waechter-1112 @e6f777976f (c502a3e5b3
fusionné). Vérifié : `git apply --check` passe sur cette base. **Les 14 fichiers se posent ENSEMBLE**, en un seul
geste : le banc ne passe au vert que si TOUT est posé, et ba06-b2 / u4-3 deviennent rouges si l'on ne pose que les
coupes. M2.t-serveur ne touche à AUCUN de ces fichiers. Le patch ajoute ou retire 0 ligne dans tous les fichiers
existants (lignes modifiées sur place : fichiers cités par numéro).

## Pourquoi
L'edge `ks-schaetz-waechter` (voie B) n'importera que la règle (`verbrauchSchaetzung.js`, `schaetzLauf.js`) et les
normaliseurs purs (`normSd` de lohn.js, `unpackWeek` de woche.js). Aujourd'hui, leur graphe statique (62 à 83
modules) atteint storage.js, backendFlag.js et queryClient.js (react-query) par 6 arêtes d'entrée :
- vertrag.js → backendFlag (schalterAn) ;
- einsatzsteuerung/logic.js → backendFlag (schalterAn) et → geo.js ;
- unterkunft/logic.js → geo.js ;
- planungsAssistent.js → geo.js et → sentinelle.js.

## Ce que fait le patch, par propriétaire
**A.chef-lib (src/lib, src/data)**
- `src/lib/schalterKarte.js` (NEUF, aucun import) : `schalterLeserSetzen(fn)` et `schalterAn(d)`. Même contrat que
  backendFlag.schalterAn : vrai seulement si la carte dit « an ». Sans lecteur ou en cas d'erreur : AUS.
- `src/data/backendFlag.js` l.20 (sur place) : pose son lecteur `(d) => { ladeKonfig(); return konfig?.[d] }`.
  C'est la même carte, chargée et rafraîchie comme avant. `backendFlag.schalterAn` reste exporté pour ses autres
  appelants.
- `src/lib/vertrag.js` l.1 : `uovSchalterAn` vient de schalterKarte.js.
- `src/lib/geoNaehe.js` (NEUF, n'importe que format.js) : plzVon, ortVon, naehe, NAEHE_BONUS, DÉPLACÉS MOT POUR MOT
  de geo.js.
- `src/lib/geo.js` l.411–433 : réexporte ces quatre fonctions depuis geoNaehe.js, avec le même nombre de lignes. Les
  importeurs de geo.js ne changent pas.
- `src/lib/planbarkeitMelder.js` (NEUF, aucun import) : le témoin « tous bloqués », injecté.
- `src/lib/sentinelle.js` l.29 : pose son témoin au chargement (main.jsx importe sentinelle au démarrage, donc rien ne
  change dans l'app).
- `src/lib/planungsAssistent.js` l.16 et l.22 : meldePlanbarkeit vient de planbarkeitMelder.js, naehe et NAEHE_BONUS
  viennent de geoNaehe.js.

**Porteur d'einsatzsteuerung**
- `src/modules/einsatzsteuerung/logic.js` l.46 et l.52 : NAEHE_BONUS vient de geoNaehe.js, schalterAn de
  schalterKarte.js.
- `src/modules/einsatzsteuerung/__tests__/u4-3-nur-die-matrix.test.js` F14 : la regex accepte `lib/geo.js` OU
  `lib/geoNaehe.js` (même liste blanche OHNE_NETZ, rien de retiré). **DÉCLARÉ.**

**Porteur d'unterkunft**
- `src/modules/unterkunft/logic.js` l.23 : naehe vient de geoNaehe.js.

**Bancs**
- `src/__tests__/l-refus-9b/ba06-b2-urlaub-ohne-vertrag.test.js` l.16 : le vi.mock vise schalterKarte.js au lieu de
  backendFlag.js. C'est la seule ligne changée ; le corps du mock et les assertions sont identiques. **DÉCLARÉ.**
  Preuve : avec les coupes posées et l'ancien mock, ba06-b2 est rouge (1 sur 10) : le mock n'atteint plus vertrag.
- NEUF `src/__tests__/t40/t40-regel-graph-rein.test.js` (statique, aucun module chargé) : depuis les 5 racines, aucun
  chemin vers storage, backendFlag, queryClient, supabase, sentinelle, verlauf, verlaufTabelle, schreibZeile ou geo,
  et aucun import npm. Il vérifie aussi que schalterKarte.js n'importe rien.
  Résultat : ROUGE sans le patch (les 6 arêtes ci-dessus, et schalterKarte.js absent), VERT avec.
- NEUF `src/__tests__/t40/t40-schalter-karte-gleich.test.js` : pour 4 cartes, schalterKarte.schalterAn ===
  backendFlag.schalterAn, et urlaubOhneVertragUnbezahlt() suit la carte. Sans lecteur, ou avec un lecteur en panne :
  AUS. Un lecteur posé hors de l'app (l'edge) est bien suivi. 2/2.

## Bancs joués (patch posé, M2.t-serveur, ./node_modules/.bin/vitest via env -u, filtre transitif : 0 NAV)
- 369 fichiers voisins : tout banc qui nomme planungsAssistent, geo, sentinelle, vertrag, einsatzsteuerung/logic,
  unterkunft/logic, verbrauchSchaetzung, schalterAn, ou les deux interrupteurs.
  Résultat : 368 verts. Le 369e était u4-3 F14 (la regex), corrigé ensuite : 4/4 verts sur u4-3, ba06-b2, p026-1 et
  le graphe.
- Les deux bancs T40 : 2/2 et 2/2.

## Ce que le patch ne fait PAS
Il ne change aucune règle et aucun écran. Il ne change pas les valeurs : le lecteur pur lit la MÊME carte que
backendFlag. Les écrivains (verlauf, schreibZeile, verlaufTabelle) ne sont pas touchés : la règle ne les atteint plus.
