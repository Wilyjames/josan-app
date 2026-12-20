# `autopilot:terrain_1214` — AUTO-TERRAIN : Anforderungen du terrain suivies seules (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["autopilot:terrain_1214"]` = « an ». Absente = AUS. Exécutée SEULEMENT si la clé maîtresse `zwilling:autopilot_1214` = « an » aussi. Serveur : `supabase/migrations/20261214140000_autopilot_terrain.sql` ; client : `src/modules/maHeute/autopilotTerrain.js` (carte « Mitarbeiter-App », interrupteur « Eskalation an die GF »).

**Profil** : Disposition / Einsatzleitung als Absender von Anforderungen; Mitarbeiter als Empfänger (Mitarbeiter-App). Kein Lohn.

**Ce que fait la clé** : AN (avec la maîtresse) : A1 — une Anforderung dont la Frist est passée depuis 24 h et qui a encore des Empfänger offen prévient UNE fois l'Absender ; A2 — une Anforderung morte (Frist + 7 jours, aucune réponse ni relance) est annoncée, Einspruch 24 h (`autopilot_terrain_1214_einspruch`), puis retirée comme `team_anforderung_zurueckziehen` (rien d'effacé). Types : aushang_lesebestaetigung, checkliste, verfuegbarkeit_abfragen. Chaque geste laisse une ligne « automatisch » au journal du domaine.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Retirer la clé (ou la maîtresse) : le lauf lit app_config, rend `{ "aus": true }` et n'écrit rien ; les lectures neuves rendent 55000 ; l'écran ne montre rien de neuf. Ce qui a déjà été retiré reste retiré (réversible à la main, journal « automatisch »).

**Banc** : `src/modules/maHeute/__tests__/autopilot-terrain-1214-lot2-pglite.test.js`, `src/lib/autopilot/__tests__/autopilot-1214-interface.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
