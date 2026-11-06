# Preuve A.rel-droits — r1-reindex 4147bfb76, garde v3 20261107137600 (remplace la règle de 137500, refusée pour ZF-06-g)

- SQL : 137600 redéfinit seulement app_state_ist_reine_verschiebung (+ 3 aides security definer, révoquées à authenticated).
  Le déplacement exige en plus : personne source (ist_zeiten, sinon maId/name de la case) = personne du plan à la cible.
  La lecture du plan est la même que kvs_ist_person (20261104080000 l.16-24 : blocks[b].p[m4][m3], « abgerechnet als » d'abord).
- Juge de C.aud-zeit (coord/audit-zeiterfassung ee75a093a, bancs/zf06-verdict-server + zf06-zeile-loeschen) sur la tête :
  la contre-épreuve ZF-06-g est VERTE (elle était rouge sur 0ad5b46ab).
  Rouges : « case avec Meldung » et « case geprüft » (effacement), parce que ce banc laisse le plan INTACT : sous v3,
  c'est exactement l'attaque ZF-06-g, et le refus est juste. Le témoin de zf06-zeile-loeschen est inversé : il prouvait le défaut.
  La condition de C.aud-zeit (« plan écrit avant ») est appliquée par le banc de B (r1-zf06-garde-server), qui écrit le plan d'abord.
- Bancs du lot (r1-zf06-garde-server, zf02-ist-offline-nachsenden, r1-ist-gleitet) : EXIT=0, 23/23.
- Mutant (ligne gleiche_person retirée) : ZF-06-g ROUGE dans les deux bancs (B et C.aud-zeit), MAUVAIS HOMME rouge. Tué.
- Arbre fusionné ce17d6730 + d772bf88e + 4147bfb76 (sans conflit) : droits-fuites (11) + r1-zf06 + zf02 + g2-ist-garde
  = 14 fichiers, 204/204, EXIT=0. Aucune fonction de droits-fuites n'est touchée (grep : 0).
- Miroir kv_spiegel.ist ÉTEINT (le défaut quand la clé manque) + cases SANS maId/name : la réindexation Meldung/geprüft
  et la duplication sont refusées (3 rouges, fail-closed, avec toast). L'app écrit maId et name dans chaque case
  (App.jsx l.20611 environ, setIst {…, maId, name}) : en usage réel, l'identité existe.
Mineur m1 : le repli sur le nom (casse ignorée) vient de la case elle-même quand le miroir est éteint ; deux homonymes
  sont confondus. Ce n'est pas un élargissement par rapport à 137500.
Ordre de pose : 137500 PUIS 137600 ensemble ; jamais 137500 seule.

## Tête 3db0f0162 (sur la prod du train 23 dcccbfb32) — ZF-02 tranché
- 137500, 137600, zeileEinsatzNachziehen.js et r1-zf06-garde-server : identiques à 4147bfb76 (acceptée).
- storage.js identique à dcccbfb32 : le correctif ZF-02 ea1e03eda est retiré, parce que le chemin 42501 n'est plus
  atteignable sur t23 (H2 gare state:ist « positionell », la corbeille reste vide).
- r1-ist-gleitet + r1-ist-spiegel-folgt + r1-zf06-garde-server + zf02 : EXIT=0, 24 verts + 1 it.fails (constat nommé).
Mineur m2 : le constat it.fails (le miroir garde le nom de l'ancien occupant si la case n'a pas d'identité) touche v3,
qui lit d'abord ist_zeiten. Effet possible : une réindexation légitime refusée (fail-closed), jamais un élargissement.
