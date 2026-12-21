# planspiel:v2_pilot_pult_1221

**Clé** : `read_from["planspiel:v2_pilot_pult_1221"]` = "an". AUS par défaut. Clé **client** seulement (aucune migration, aucune lecture de plus).
Retour : clé absente ou différente de "an" → le Steuerpult tel quel, à l'octet (rendu) ; le morceau du pilote n'est pas téléchargé.
Côté écran, n'agit que là où `planspiel:pupitre_1217` est « an » (le Steuerpult sous la ville du Planspiel).

**Profil** : Geschäftsführung (`chefin`) und Administrator (`master`), wie das Bildschirm „Pilot“ der Zwilling-Steuerung (PILOT_SICHT). Andere Profile: nichts.

**Pourquoi** : ordre n°138 du Chef (« tout le concept dans le Planspiel ») ; carte du concept K-PLANSPIEL-CARTE (lot L11 P-V2-PILOT-PULT) : §17.1, §17.3 et §17.4 n'existaient que dans la Zwilling-Steuerung (ReglerSeite › Übersicht › Pilot).

**Ce que fait la clé** : en bas du Steuerpult, « Pilot der V2 », deux onglets, en lecture :
- « Reihenfolge L0–L7 » (concept 17.1) : les huit lots, leur livraison et la validation avant d'élargir, traduits du concept. Aucun état « fertig » : « Stand: nicht gelesen ».
- « Phasen und Ablauf » (concept 17.3, 17.4) : l'écran « Pilot » (`src/modules/v2/ansicht/pilot/V2Pilot.jsx`) monté tel quel, avec ses propres clés et lectures (concept:v2_vergleich_1219, concept:v2_pilot_befunde_1220, fix:v2_pilot_abweichung_1220, concept:v2_pilot_passage_1220, concept:v2_pilot_profil_1219, concept:v2_pilot_1218). Ce qui n'a pas de source : « nicht gemessen » / « nicht gelesen ».

**Ce que la clé ne fait PAS** : rien n'est allumé, écrit ni envoyé ; aucune clé de paie ni de projet ; elle n'allume pas l'écran « Pilot » de la Zwilling-Steuerung (concept:v2_pilot_1219 reste ce qu'il est).

**Rückweg** : `update public.app_config set value = value - 'planspiel:v2_pilot_pult_1221' where key = 'read_from';` → le Steuerpult d'avant, à l'octet.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.**

**Fichiers** : `src/modules/planspiel1215/host/schalter.js` (`v2PilotPultAn`), `host/pupitre/{Pupitre.jsx, PilotPultPlatz.jsx, PilotPult.jsx, pilotReihenfolge.js}`.

**Bancs** : `src/modules/planspiel1215/host/pupitre/__tests__/pilot-pult-1221.test.jsx` (AUS à l'octet, AN : les trois parties), pupitre-*, pilot-173-174, en `TZ=UTC` et `TZ=Europe/Berlin`. Captures 390 : `docs/plan-1217/compte3/captures-planspiel-pilot-pult-1221/`.
