# fix:neue_baustelle_ruhe_1222 — Neue Baustelle: 11 Std. Ruhe prüfen (RECETTE-60, D4)

**Clé** : `read_from["fix:neue_baustelle_ruhe_1222"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration, aucun serveur.
Lue par `src/modules/v2/ansicht/teamEcran1219/regeln1222.js`, appelé par `modell.js` du même dossier.

**Profil** : wer die Karte « Neue Baustelle » heute sieht (Recht auf den Plan). App und Planspiel (« Neuer Auftrag A/B »). Kein neues Recht.

**Rückweg** : clé absente, illisible ou ≠ « an » → le calcul d'avant. Rien n'est écrit en base.

**Empfehlung: an** — lecture seule ; après une nuit de dimanche 22–6, la carte disait lundi « frei ».

## Ce que fait la clé AN
La carte ne demande pas l'heure du nouveau chantier, seulement les Std. par jour. Un jour est libre si ces heures tiennent dans la journée, avec
11 Std. de repos après la Schicht d'avant et avant la suivante. Sinon la raison dit ce qui reste : « wegen 11 Std. Ruhe nur 17:00–24:00 Uhr möglich ».
Un jour libre mais rétréci garde sa plage dans le texte sous la carte. L'heure est celle de Berlin, changement d'heure compris.

Limites, dites à l'écran : semaine voisine non chargée, ou Uhrzeit illisible → « nicht geprüft ».
Limite de lecture : une Schicht dont la personne n'a qu'un nom, sans Mitarbeiter-Nummer, n'est rattachée à personne (comme « schon eingeplant » aujourd'hui).
Une nuit qui commencerait le soir même est donc refusée par prudence ; la plage permet d'en juger.

## Standardwerte
11 Std. : la constante de la maison (`ARBZG_MINUTEN.ruhe`), pas un réglage.

**Banc** : `src/modules/v2/ansicht/teamEcran1219/__tests__/regeln-1222.test.js`, `src/__tests__/recette-60-1222/app-1222.test.js` (R04) ; UTC et Europe/Berlin.
