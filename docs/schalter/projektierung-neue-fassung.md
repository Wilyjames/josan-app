# `projektierung:neue_fassung` — une nouvelle édition du Sicherungsplan recontrôle les Schichten planifiées (Baustein 6) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["projektierung:neue_fassung"]` = « an ». Absente = éteinte (ÉTEINTE par défaut, 17.11.2026). Client seul : `src/modules/projektierung/schalter.js` (`neueFassungAn`, exige aussi `projektierung:modul`), lu par la relecture d'un dossier.

**Profil** : Profile, die den Wochenplan schreiben (projektierungDarf : Standard der Maison oder Stammdaten-Überschreibung) — nur wenn `projektierung:modul` ebenfalls an ist.

**Ce que fait la clé** : AN : à la relecture d'une nouvelle édition, un bloc en tête du résultat recontrôle les Schichten déjà planifiées. AUS : la relecture se compare comme avant (onglet « Versionen »), sans ce bloc.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'projektierung:neue_fassung' where key = 'read_from';` — clé absente = éteinte (lecteur `schalterAn`, carte relue toutes les 5 min). Aucune migration, aucune donnée à défaire.

**Banc** : `src/modules/projektierung/__tests__/neueFassung.test.js` (« éteinte par défaut ; le module seul ne l'allume pas » et équivalents).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
