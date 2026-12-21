# `fix:v2_ueberwachung_namen_1219` — l'écran « Überwachung » ne montre aucun nom technique de job

**Clé** : `read_from["fix:v2_ueberwachung_namen_1219"] = "an"` — AUS par défaut (absente), client seulement. Lecteur :
`src/modules/v2/ansicht/ueberwachung/namen1219.js#ueberwachungNamenAn` (`schalterAn(clé) === true` : « an » strict ; absente,
« aus », « AUS », "", `false` → AUS). HOTFIX 19.12.2026 (COORD 08:12Z), posé par V2-SELBST sur la prod caa573cb95.

**Profil** : nur die Geschäftsführung, die unter „Selbstständigkeit“ die Überwachung öffnet (hinter `concept:v2_ueberwachung_1218`,
"an" en prod) ; Disponenten und Mitarbeiter sehen dieses Fenster nicht.

**Le défaut** : l'écran listait les noms des jobs pg_cron tels quels (« fuhrpark-fs-60 », « komm-autopilot-1214 »,
« n3-lv-verbrauch »…, `register.js` SERVER_JOBS), et les répétait dans « durch waechter-uhr » et dans le texte d'aide
« (vernetzung-tick) ». Règle d'écran : aucun id technique visible.

**Ce que fait la clé AN** : chaque job est dit par un libellé allemand (« Fuhrpark: Führerschein läuft in 60 Tagen ab »),
tiré de SA migration (la fonction que `cron.schedule` appelle et l'en-tête du fichier), rien d'inventé ; la table est
`namen1219.js#JOB_NAMEN`, une entrée par job de `SERVER_JOBS`, ni plus ni moins (le banc le vérifie). Un job inconnu →
« eine Hintergrundaufgabe ». Les ids cités dans « durch … » et dans le texte d'aide sont remplacés par le même libellé. L'id ne
vit plus qu'en attribut `data-job`. `V2Ueberwachung.jsx` : 4 lignes complétées, aucune ajoutée (79 lignes). Aucune lecture de
plus, aucune écriture.

**Empfehlung: an** — l'écran est déjà allumé en prod ; sans la clé, la Geschäftsführung lit des ids techniques.

**Valeurs par défaut** : aucune valeur à régler — interrupteur (source : `ansicht/ueberwachung/namen1219.js`).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** La clé ne lit ni n'affiche aucune donnée de paie ni de projet ; les
migrations de paie n'ont pas été lues pour écrire les libellés (aucun job de paie dans `SERVER_JOBS`).

**Rückweg** : clé absente ou ≠ "an" (« aus », « AUS », "", false) → App identique : l'écran est identique à l'octet au code de la
prod caa573cb95 (banc : même sha b57a975f2410e1a3 / 22915ce82f0753e4, UTC et Europe/Berlin). Rien n'est écrit, aucune migration :
rien ne reste en base, rien n'est à défaire.

**Banc** : `src/modules/v2/ansicht/ueberwachung/__tests__/ueberwachung-namen-1219.test.jsx` (UTC et Europe/Berlin ; contre-épreuve
sur caa573cb95 sans le lot : AUS 5/5 vert, AN 3/3 rouge).
