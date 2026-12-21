# `projektierung:material_hausregeln` — les règles de la maison pour le matériel (Baustein 3) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["projektierung:material_hausregeln"]` = « an ». Absente = éteinte (ÉTEINTE par défaut, 17.11.2026). Client seul : `src/modules/projektierung/schalter.js` (`materialHausregelnAn`, exige aussi `projektierung:modul`), lu par le calcul du matériel du dossier.

**Profil** : Profile, die den Wochenplan schreiben (projektierungDarf : Standard der Maison oder Stammdaten-Überschreibung) — nur wenn `projektierung:modul` ebenfalls an ist.

**Ce que fait la clé** : AN : pièces par poste, réserve, matériel laissé en place selon les règles de la maison. AUS : seules les saisies du dossier comptent, le calcul est celui d'avant.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'projektierung:material_hausregeln' where key = 'read_from';` — clé absente = éteinte (lecteur `schalterAn`, carte relue toutes les 5 min). Aucune migration, aucune donnée à défaire.

**Banc** : `src/modules/projektierung/__tests__/materialHausregeln.test.js` (« éteinte par défaut ; le module seul ne l'allume pas » et équivalents).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
