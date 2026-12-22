# fix:v2_tafel_verlust_quelle_1221

**Clé** : `read_from["fix:v2_tafel_verlust_quelle_1221"]` = "an". Livrée AUS. Agit seulement avec `concept:v2_echte_daten_1217` ET `concept:v2_verlust_korrektur_1220` AN (le moteur de la ligne). Clé `fix:` : aucune ligne dans plan.js. Client seulement : aucune migration, aucune écriture. AN : une lecture de plus (`state:durchfuehrung`) quand la Tafel est affichée.
**Profil** : profils qui voient la Tafel de la Lage et ont le droit « plan » (GF, Einsatzleitung). Sans ce droit : rien n'est lu.
**Rückweg** : clé absente, illisible ou ≠ "an" → l'écran d'hier (« Festgestellter Verlust: nicht gelesen »). SQL : `update public.app_config set value = value - 'fix:v2_tafel_verlust_quelle_1221' where key = 'read_from';`

**Pourquoi** : recensement C2-NICHT-GELESEN (22.12), n° 69 et 75 : la ligne « Festgestellter Verlust » de la Tafel (concept 6.4) reste « nicht gelesen » sur /lage et /gfcockpit. Son moteur attendait des données que personne ne lui donnait. Le constat existe : la Durchführung, saisie et datée par le bureau.

**Ce que la clé fait** : chaque Einsatz de la semaine de la Lage reçoit son constat.
- « nicht durchgeführt » pour CHAQUE personne affectée → perte, avec les heures de l'Einsatz (même mesure que les autres lignes) ;
- un « durchgeführt » au moins → pas de perte ;
- constats partiels → « offen, nicht als Verlust gezählt » ;
- aucun constat → « ohne Eingabe, kein Verlust » (concept 6.4 : une absence de saisie ne suffit pas).

**Reste « nicht gelesen »** : lecture refusée, en échec ou venue du cache ; aucun Einsatz lu.
**Limites** : les constats du LN ne sont pas lus ici ; l'app ne garde à cet endroit que le dernier constat, donc les corrections passées ne sont pas listées. Aucun nom, motif ni note ne sort du lecteur.

**Fichiers** : `src/lib/v2Zufuhr.js` (`v2DurchfuehrungLaden`, ajouté en fin de fichier) ; `src/modules/v2/ansicht/tafelVerlust1221/verlustQuelle1221.js` (nouveau) ; `src/modules/v2/ansicht/tafelZusatz/TafelZusatz.jsx` : 2 lignes complétées en place. Générés : `fichenIndex.json`, `schalterManifest.json`.
**Bancs** : `src/modules/v2/ansicht/tafelVerlust1221/__tests__/tafel-verlust-1221.test.jsx` (UTC et Europe/Berlin).
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an**.
