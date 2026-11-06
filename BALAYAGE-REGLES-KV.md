# Balayage systématique des règles KV de la session Mitarbeiter (prod a1f95e4a4, état final des 580 migrations)

Source : tables `app_state_ma_leseliste` (lecture) et `app_state_ma_schreibregel` (écriture, `scharf`), lues dans PGlite après toutes les migrations.
Classement automatique : `bancs/klassieren.mjs mesures/ma-schreibregel-final.json`. Lecture mesurée : `mesures/ma-lesbar-prod.json` (bancs/a2).
Calibrage (bancs/a9) : une règle « par le nom » (`state:antraege`, `eigen: name:name`) **ne laisse pas** passer un homonyme quand l'entrée porte un `maId` (42501). Une marque « nom » est donc à vérifier règle par règle ; ce n'est pas encore une fuite prouvée.

## 1. Lecture « offen » (la MA lit la clé ENTIÈRE)
Mesuré (a2) : 27 clés entières. Le lot droits-fuites ferme les 7 clés B1 (ist, conf, conf2, durchfuehrung, verf, qualis, wa).
Liste blanche `offen` de l'état final (`20261103180000:118-136` et suivantes) :
- **Sans personne, voulu** : `app:ui`, `app:demoglobal`, `plan:index`, `geo:*`, `geoadr:*`, `route:*`, `state:abschluss` (verrou de saisie).
- **Portent des collègues, à projeter** : `state:unterkunft` (DÉCISION écrite : projection, non faite), `state:lnanfragen` (DÉCISION écrite : projection, non faite), `state:lnklaerung`, `state:sakrakanal`, `state:hinweise`, `state:brett`, `state:anschlaege`, `state:brettack` (accusés), et hors liste mais mesurées entières : `state:anschlag_lesungen` (accusés), `state:notifv2`, `state:notifstatus`, `state:dokumente`, `state:dokumentregister`, `state:dokumentregister_zeiger`, `state:nichtkonformitaeten`, `state:chatindex`, `state:fileindex`.
  Les deux « DÉCISION : projection » (unterkunft, lnanfragen) sont écrites dans la migration et **non exécutées** : à faire en priorité.

## 2. Écriture : règles qui ne jugent que la CLÉ (le contenu de l'entrée est libre)
Paie, facturation, preuve :
- `state:ist` — karte `schicht_sakra` : la Sakra écrit toute la Schicht (décision EXT-20) ; le contenu de l'entrée (heures) est libre, seul `geprueft` est figé (trg_15z).
- `state:ln` — karte `blocktag` : tout membre du Block-Tag réécrit le Leistungsnachweis de l'équipe (déjà relevé par C.aud-doku).
- `state:psaq` (`schicht`), `state:anwesen` (`schicht_team`), `state:tankbelegzuordnung` (`tankbeleg`), `state:verf` (`gleich:{id}`, sa propre sous-carte : voulu).
- `state:durchfuehrung`, `state:wa` : karte « norm » sans règle de clé (seul le rattrapage au démarrage est voulu : à vérifier que `norm` n'admet que ce rattrapage).
- `state:anschlag_lesungen`, `state:fahrgemeinschaften` (`absagen`/`empfangen`/`empfangZurueckgezogen` par `gleich:{id}`), `state:notation` (`stellungnahmen.antworten` par `gleich:{id}`) : clé = son id, contenu libre (voulu).

## 3. Écriture : identité par le NOM (homonymes)
- `state:conf`, `state:conf2` — clé `endet:_{name}` : deux homonymes partagent la clé `<tag>_<nom>` (limite connue du lot droits-fuites ; relevé aussi par C.aud-plan). **Le plus exposé** : la clé ne porte pas de maId.
- `state:antraege` (`name:name`) : protégé par le maId de l'entrée (a9, 42501).
- `state:fahrgemeinschaft_probleme.probleme` (`name:von`), `state:material.bewegungen` (`…||name:empfaenger||name:wer`), `state:nichtkonformitaeten` (`name:erfasstVon`, `erklaerungen` `id:maId||name:name`) : repli par le nom quand l'entrée n'a pas d'id. À contrôler comme dans a9.

## 4. Écriture : ajout ou création libres
- `state:eventlog`, `state:eventlog_tag_*`, `state:eventlog_archiv_tag_*` (« anhaengen » sans auteur), `state:eventlog_stand` et `state:eventlog_archiv_stand` (« frei ») : inertes tant que `read_from.verlauf = tables` (lecture KV « zu ») ; à fermer avant tout retour en `dual` (m-3).
- `state:chatindex`, `state:fileindex`, `state:material.audit` : « anhaengen » sans auteur. La MA ajoute des entrées d'index ou de journal matériel de son choix.
- `state:notifv2` : `neu: immer` et `fremd: frei` (sous préfixes). Inerte tant que la cloche lit la table (`notifications:kv = aus`).

## 5. Champs « frei » sur une entrée d'autrui (horodatages et réponses : voulus)
`state:msgs` (rd/rm), `state:sonstige_antraege` (kollege*, entfallen*), `state:fuhrpark.zuordnungen` (bis/beendet*), `state:fuelreq` (belege.rest, doppelFreigaben.verbraucht*), `state:nichtkonformitaeten.erklaerungen.antwort*`, `state:notation.stellungnahmen` (updatedAt/erledigtAm).
