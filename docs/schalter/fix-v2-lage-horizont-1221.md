# fix:v2_lage_horizont_1221

**Clé** : `read_from["fix:v2_lage_horizont_1221"]` = "an". Livrée AUS. Agit seulement avec `concept:v2_echte_daten_1217` AN. Clé `fix:` : aucune ligne dans plan.js. Client seulement : aucune migration, aucune écriture.
**Profil** : profils qui voient la Lage complète de la V2 et ont le droit « plan » (GF, Einsatzleitung). Sans ce droit : rien n'est lu.
**Rückweg** : clé absente, illisible ou ≠ "an" → la frise d'hier à l'octet. SQL : `update public.app_config set value = value - 'fix:v2_lage_horizont_1221' where key = 'read_from';`

**Pourquoi** : recensement C2-NICHT-GELESEN (22.12), n° 66 et 67 (16 mentions) : la frise de la Lage dit « 30 Tage: nicht gelesen » sur /lage et /gfcockpit. Seule la semaine déposée par le relais du plan était comptée ; les semaines suivantes existent en base.

**Ce que la clé fait** : les semaines du plan jusqu'à 90 jours sont lues par le chemin de l'app (index du plan, puis `wochenLesen` en lecture pure), et les horizons 24 Std., 7, 30 et 90 Tage comptent leurs Schichten (non stornierte). Les horizons 24 Std. et 7 Tage gagnent les jours de la semaine suivante, que l'ancien décompte ignorait.
**Jamais de faux 0** : aucune semaine planifiée → « kein Wochenplan » ; une partie sans plan → « 5 Einsätze · 3 Wochen ohne Plan » ; Schicht sans heure lisible → non comptée, dite dans l'infobulle.
**Reste comme avant (« nicht gelesen »)** : index ou lecture refusés, en échec ; horizon touché par une semaine que le serveur n'a pas rendue ; Umfang restreint à certaines Baustellen ; Simulation.

**Coût** : une lecture groupée d'au plus 14 semaines à l'ouverture de la Lage, partagée par l'onglet, relue au plus toutes les 5 minutes.

**Fichiers** : `src/lib/v2Zufuhr.js` (`v2HorizontLaden`, ajouté en fin de fichier) ; `src/modules/v2/ansicht/lage/horizont1221.js` (nouveau) ; `src/modules/v2/ansicht/lage/V2LageVoll.jsx` : 3 lignes complétées en place, 0 ajoutée. Générés : `fichenIndex.json`, `schalterManifest.json`.
**Bancs** : `src/modules/v2/ansicht/lage/__tests__/lage-horizont-1221.test.jsx` (UTC et Europe/Berlin).
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an**.
