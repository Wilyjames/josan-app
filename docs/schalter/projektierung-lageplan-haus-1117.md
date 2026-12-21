# `projektierung:lageplan_haus_1117` — le Lageplan du 17.11.2026 (symboles de la maison, étiquettes, PDF) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["projektierung:lageplan_haus_1117"]` = « an ». Absente = éteinte (ÉTEINTE par défaut, 17.11.2026). Client seul : `src/modules/projektierung/schalter.js` (`lageplanHausAn`, exige aussi `projektierung:modul`), lu par l'écran et le PDF du Lageplan (`components/LageplanAbschnitt.jsx`).

**Profil** : Profile, die den Wochenplan schreiben (projektierungDarf : Standard der Maison oder Stammdaten-Überschreibung) — nur wenn `projektierung:modul` ebenfalls an ist.

**Ce que fait la clé** : AN : symboles de la maison, étiquettes sans chevauchement, plus de pose schématique, symboles posés dans le PDF, page du plan de voies tournée et agrandie, plan en deux rangées. AUS : l'écran et le PDF sont ceux d'avant, par le code d'avant gardé mot pour mot (`lageplanVorher/`).

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'projektierung:lageplan_haus_1117' where key = 'read_from';` — clé absente = éteinte (lecteur `schalterAn`, carte relue toutes les 5 min). Aucune migration, aucune donnée à défaire.

**Banc** : `src/modules/projektierung/__tests__/lageplanSchalter.test.js` (« éteinte par défaut ; le module seul ne l'allume pas » et équivalents).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
