# `projektierung:schichten_serie` — toutes les Schichten de la Gültigkeit en un geste (Baustein 2) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["projektierung:schichten_serie"]` = « an ». Absente = éteinte (ÉTEINTE par défaut, 17.11.2026). Client seul : `src/modules/projektierung/schalter.js` (`schichtenSerieAn`, exige aussi `projektierung:modul`), lu par l'écran des Schichten du dossier.

**Profil** : Profile, die den Wochenplan schreiben (projektierungDarf : Standard der Maison oder Stammdaten-Überschreibung) — nur wenn `projektierung:modul` ebenfalls an ist.

**Ce que fait la clé** : AN : l'écran offre de poser toutes les Schichten de la Gültigkeit en un geste. AUS : seulement la Schicht d'un jour, comme avant.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'projektierung:schichten_serie' where key = 'read_from';` — clé absente = éteinte (lecteur `schalterAn`, carte relue toutes les 5 min). Aucune migration, aucune donnée à défaire.

**Banc** : `src/modules/projektierung/__tests__/schichtenSerie.test.js` (« éteinte par défaut ; le module seul ne l'allume pas » et équivalents).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
