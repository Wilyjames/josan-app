# planspiel:autopilot_netz_1217

**Clé** : `read_from["planspiel:autopilot_netz_1217"]` = "an". AUS par défaut, côté client seulement (aucune fonction serveur neuve, aucune migration).
Retour : clé absente ou différente de "an" → aucune ligne ajoutée et aucune lecture de plus (`autopilot_stufen_lesen` n'est pas appelé) : la ville d'hier, à l'octet.
N'agit que là où `concept:planspiel_1215` est « an ».

**Profil** : Leitung im Planspiel (Einstellen): Autopilot- und Netz-Stufe; Autopilot „Ja“ nur Geschäftsführung (`chefin`). Kein Lohn, kein Geld. Rechte unverändert.

**Pourquoi** : plan de travail 17.12, lot A3 (Chefin) — régler l'Autopilot par domaine et la Netz-Stufe 0–3 depuis la ville.

**Ce que fait la clé** :
- Autopilot : sur un élément qui porte `autopilot.meister` (tous les domaines) ou `autopilot.domaene.<d>`, la ligne « Autopilot · <Domaine> · Stufe » (1–5, 5 sous Schloss). Valeur lue par `autopilot_stufen_lesen` (Leitung seulement ; `{}` = « Autopilot aus »). Le niveau d'un domaine est la Selbstständigkeit de son Bereich (`autopilot_stufe` → `zwilling_selbst_wert`) : « Ja » passe par le geste « selbst » existant (`zwilling_selbststaendigkeit_setzen`, Geschäftsführung seule). Geld (Lexoffice) : jamais ici. Lohn : pas d'Autopilot.
- Netz : sur la fiche d'un signal (`sig.<regel>`) que le Netz connaît (`netz_zwilling_verlauf` → `schutz`), la ligne « Netz-Stufe bei diesem Signal » (0–3, plafond du Schutz : 1, Lohn 0). Grund → Simulieren → Übernehmen par le geste « netz » existant (`netz_steuerung_simulation_melden` puis `netz_steuerung_anwenden`) : une version de plus dans le Verlauf du Netz.

**Ce que la clé ne fait PAS** : ni clé de l'Autopilot allumée ou éteinte (ce sont des clés de la coordination), ni Geld, ni paie, ni rien hors de l'onglet « Einstellen ».

**Bancs** : `src/modules/planspiel1215/gesten/__tests__/gesten-autopilot-netz-a3-1217-pglite.test.js` (PGlite, arbre entier des migrations) et `src/modules/planspiel1215/host/einstellen/__tests__/einstellen-autopilot-netz-a3-1217.test.jsx`, en `TZ=UTC` et `TZ=Europe/Berlin`.
