# planspiel:soll_gesten_1217

**Clé** : `read_from["planspiel:soll_gesten_1217"]` = "an". AUS par défaut, côté client seulement (aucune fonction serveur neuve, aucune migration).
Retour : clé absente ou différente de "an" → l'onglet « Einstellen » d'un Bahnhof est celui d'hier, à l'octet (aucune ligne ajoutée ; `sollZusatz` rend `[]`).
N'agit que là où `concept:planspiel_1215` est « an » (sans Planspiel, l'hôte ne se charge pas).

**Profil** : Reiter „Einstellen“ eines Bahnhofs im Planspiel; setzen dürfen nur Geschäftsführung (`chefin`) und Administrator (`master`) — der Server lehnt andere Profile ab. Rechte unverändert.

**Pourquoi** : plan de travail 17.12, lot A2 (Chefin) — régler le Soll depuis la ville comme dans le Leitstand.

**Ce que fait la clé** : sur la fiche d'un Bahnhof (2, 3, 4, 5, 7) de la ville, l'onglet « Einstellen » reçoit, en plus de « Ersetzen » (déjà là, `soll.glied.N`) :
- « Bahnhof N · Abgeleiteten Wert bestätigen » tant que le Soll ne vient pas de la Leitung (comme « Übernehmen » du Leitstand ; valeur exacte de la règle `sollJeGliederVoll`, avec `{ wert, quelle }`) ; Schloss si le Bahnhof n'est pas mesuré ;
- « Bahnhof N · Abgeleiteten Wert nehmen » quand le Soll vient de la Leitung (geste `zuruecksetzen`) ;
- « Alle abgeleiteten Sollwerte bestätigen » : un appel par Bahnhof mesuré hors Leitung, dans l'ordre 2, 3, 4, 5, 7, arrêt au premier refus (le nombre déjà fait est dit).
Toujours Probe, puis « Ja » ; « Zurücknehmen » défait un « bestätigen » (et « alle ») par `zuruecksetzen`.

**Setter** : `gesten/soll.js` → `leitstandPorten().sollSetzen` → `zwilling_leitstand_soll_setzen` → `zwilling_soll_setzen`. Le serveur juge : 42501 hors Geschäftsführung / Administrator, 23514 Bahnhof non mesuré (5 dernières semaines). Jamais Bahnhof 1 (contrat), jamais Bahnhof 6 (Freigabe, proche de la paie).

**Ce que la clé ne fait PAS** : aucune lecture de plus (les lectures `zwilling_soll_lesen` et `zwilling_kette_woche_lesen` sont déjà faites par l'hôte), rien hors de l'onglet « Einstellen », rien sur la paie.

**Bancs** : `src/modules/planspiel1215/gesten/__tests__/gesten-soll-a2-1217-pglite.test.js` (PGlite, arbre entier des migrations) et `src/modules/planspiel1215/host/einstellen/__tests__/einstellen-soll-a2-1217.test.jsx`, en `TZ=UTC` et `TZ=Europe/Berlin`.
