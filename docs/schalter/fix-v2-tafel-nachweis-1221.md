# fix:v2_tafel_nachweis_1221

**Clé** : `read_from["fix:v2_tafel_nachweis_1221"]` = "an". Livrée AUS. Agit seulement avec `concept:v2_echte_daten_1217` AN. Clé `fix:` : aucune ligne dans plan.js. Client seulement : aucune migration, aucune écriture (la Frist se règle par le geste existant `zwilling_frist_setzen`).
**Profil** : profils qui voient la Tafel de la Lage et ont le droit « plan » (GF, Einsatzleitung). Régler la Frist : Geschäftsführung et Administrator, comme les autres Fristen.
**Rückweg** : clé absente, illisible ou ≠ "an" → l'écran d'hier (« Nachweis im Zeitraum: nicht gelesen ») et le catalogue des Fristen d'hier. SQL : `update public.app_config set value = value - 'fix:v2_tafel_nachweis_1221' where key = 'read_from';`

**Pourquoi** : recensement C2-NICHT-GELESEN (22.12), n° 68, 72 à 74, 78, 79 : la ligne « Nachweis im Zeitraum » (concept 6.4) reste « nicht gelesen » sur /lage et /gfcockpit, car aucune échéance n'existait pour un Leistungsnachweis.

**Ce que la clé fait** (décision COORD2, 22.12 08:47Z ; valeur de départ à confirmer par le Chef) :
- Einstellen › Fristen reçoit une Frist de plus : « Lage: Leistungsnachweis fällig nach der Schicht », Standard 7 Tage. La sorte est « Erinnerung » : c'est la seule que le serveur accepte ici sans règle de cible ; aucune relance n'est envoyée ;
- la ligne compte les Schichten avec une fonction Sakra ou BÜP dont l'échéance (fin de la Schicht + Frist) tombe dans la semaine affichée : heures avec LN accepté à temps ÷ heures dont l'échéance est passée. Le reste : « noch nicht fällig » ;
- tant que personne n'a réglé la Frist, la ligne dit « Annahme: 7 Tage, in Einstellen änderbar ».

**Hors du compte, et dit** : LN accepté sans date connue (Haken im Plan) ; Schicht sans heures lisibles.
**Reste « nicht gelesen »** : plan ou LN refusé, en échec ou venu du cache ; une semaine utile non rendue.

**Fichiers** : `src/lib/v2Zufuhr.js` (`v2LnNachweisLaden`, ajouté en fin de fichier) ; `src/modules/v2/ansicht/tafelNachweis1221/nachweisQuelle1221.js` (nouveau) ; `src/modules/zwillingRegler/leitstand/fristenWirken.js` (la Frist, sous la clé) ; lignes complétées en place dans `tafelWelt.js` (1), `TafelZusatz.jsx` (2), `verlustQuelle1221.js` (1). Générés : `fichenIndex.json`, `schalterManifest.json`.
**Bancs** : `src/modules/v2/ansicht/tafelNachweis1221/__tests__/tafel-nachweis-1221.test.jsx` (UTC et Europe/Berlin).
**Valeurs par défaut posées** : Frist « ln_nachweis » = 7 Tage (réglable).

## Pose — Empfehlung

**Empfehlung: an**.
