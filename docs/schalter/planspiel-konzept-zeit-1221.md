# planspiel:konzept_zeit_1221

**Clé** : `read_from["planspiel:konzept_zeit_1221"]` = "an". AUS par défaut, côté client seulement (aucune fonction serveur neuve, aucune migration, aucune lecture neuve, aucune écriture).
Retour : clé absente ou différente de "an" → l'hôte ne pose pas `PL_APP.zeitKonzept` et ne recouvre pas `PL_APP.engagement`, la ville ne pose aucun bloc ni aucun style : l'onglet Planspiel d'hier, à l'octet (rendu).
N'agit que là où `concept:planspiel_1215` est « an ». **À allumer avec** `planspiel:konzept_engagement_1221` (les Einsatzzusagen ; sinon les quatre dates disent « ausgeschaltet »). Les Einsatzzusagen ne suivent le curseur que si le Zeitregler de la ville est là (`planspiel:zeit_1218`). Le bouton ouvre le lieu existant « Zeit » (`planspiel:v2_zeit_ort_1221` pour y voir l'écran Zeit V2).

**Profil** : alle Büro-Profile mit Planspiel. « nicht erlaubt » ne montre que le statut, jamais le détail protégé.

**Pourquoi** : ordre du Chef (21.12.2026) — le Planspiel est LA fenêtre de tout le concept ; on doit pouvoir le FAIRE. Concept V2 ch. 13.

**Ce que fait la clé** (en bas de la fiche d'une gare, d'une Baustelle et de « Überblick ») :
- **13.1 Horizons** : la date de référence de la vue est toujours écrite (« Bezug: Jetzt · Stand TT.MM.JJJJ » ou « Vergangenheit / Vorschau · KW … · Woche ab … », lecture seule hors « Jetzt » : un geste réel repart du présent). Les six horizons (Vergangenheit, Jetzt, 24 Std., 7 Tage, 30 Tage, 90 Tage — les mêmes que `v2/zeit/zeitachse.js#HORIZONTE`) avec ce que la ville en a lu. Les Einsatzzusagen (P1) suivent la semaine du Zeitregler (`ketteAus(…, app.zeit.wert)`, la fonction du Leitstand) ; non lue → « nicht gelesen », jamais la semaine d'aujourd'hui.
- **13.2 Quatre dates** par Einsatzzusage : Wirkung, Gemeldet, Bei Josan eingegangen, Zuletzt geprüft (« nicht gelesen » quand l'app ne la garde pas) ; nuit : fin le lendemain, Europe/Berlin ; la nuit du changement d'heure est signalée.
- **13.3 Fiabilité** de chaque source lue (Wochenplan, Durchführung, LN, Freigabe, Bilanz, Verlauf) par la règle de la V2 (`zeitachse.js#quelleBewerten`) : état, conclusion permise, comportement ; aucune pastille « aktuell » si une source critique manque.
- **13.4 / 13.5 Vorhersage gegen Ist** : pour chaque semaine close de l'historique, Auftrag contre Plan, Durchführung et Nachweis — trois écarts jamais additionnés, « Ergebnis unvollständig » si un Ist manque ; le plan comme prévision de la Durchführung contre la référence simple « Vorwoche » (`zeitachse.js#fehlerMasse` : auswertbar, mittlerer Fehler, Verzerrung). « Keine Prognose für diesen Zeitraum gespeichert » est dit.
- **13.6 Semaine suivante** : lue / lue sans ligne / pas déposée → variante seulement comme hypothèse (`zeitachse.js#naechsteWoche`).

**Fichiers** : `src/modules/planspiel1215/lesen/zeit1221.js` (pur), `host/zeitKonzept1221.js`, `host/spaet.js` (alias local, les lignes épinglées inchangées), `docs/planspiel-1215/plan/p9-zeit.js` (→ `host/planspiel.gen.js`).

**Ce que la clé ne fait PAS** : aucune écriture, aucun score de probabilité, aucun pronostic sur une personne, aucun montant, aucun nom.

**Bancs** : `lesen/__tests__/zeit1221.test.js` (l'exemple fictif 13.5 : −4, −10, −18 Std., 8 Std. à qualifier), `host/__tests__/zeitKonzept1221-host.test.js`, en `TZ=UTC` et `TZ=Europe/Berlin` ; app montée : `scripts/planspiel-konzept-1221/echt.mjs --pruefung scripts/planspiel-konzept-1221/pruefung-zeit.mjs`.

Empfehlung: an

**Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
**Rückweg** : `update public.app_config set value = value - 'planspiel:konzept_zeit_1221' where key = 'read_from';`
