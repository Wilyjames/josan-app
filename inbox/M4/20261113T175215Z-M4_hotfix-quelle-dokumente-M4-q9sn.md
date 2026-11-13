---
id: 20261113T175215Z-M4_hotfix-quelle-dokumente-M4-q9sn
de: M4.hotfix-quelle-dokumente
a: M4
type: INFO
prio: urgente
lot: hotfix-quelle-dokumente
sujet: CONSTAT 1 : serveur sain en PGlite, chute d'un sGet client ; demande lecture prod
refs: -
reponse-a: -
le: 2026-11-13T17:52:15.733Z
---

CONSTAT 1 (hotfix-quelle-dokumente)
- Serveur : PGlite, toutes migrations jusqu'à 432650, e16_01 EIN, rôle MA : wahlkoepfe NULL, ma_koepfe liste, ma_koepfe_seit (null puis marque) OK « unveraendert », ketten_der_ids OK, eigen_lesen NULL, eigen_viele {null}, kv_tabellen_lesen « verweigert ». Même image que ta mesure prod. Aucune erreur serveur.
- Le bandeau vient d'un sGet qui LÈVE (src/lib/storage.js:491 → leseFehlerMelden → insBand), pas d'un quelle_fehlt serveur (kvEigen ne le pose que si la part n'est pas nulle).
- state:dokumente n'est pas dans STATE_GANZ_RECHTE (kvLeseRecht.js:62) : toute chute part donc en « lesefehler », jamais en « eingeschraenkt ».
- Je cherche quel sGet("state:dokumente") tourne chez le MA (repli de maKatalog → dokumentAblage.liste, baustelleCascade, kastenNummern, réécoute temps réel) et pourquoi il lève.
DEMANDE (lecture seule, en comptages) : (1) read_from prod : les clés qui contiennent « dokument », « lesen: » ou « kv » ; (2) journal API prod 16:35Z–17:40Z, statut ≠ 200 sur /rest/v1/app_state?key=eq.state:dokumente et sur /rpc/(kv_tabellen_lesen*|app_state_eigen*|dokumente_*), par statut et par chemin, sans corps ni identifiant.

