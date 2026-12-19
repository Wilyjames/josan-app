# `projektierung:unterschriften` — les signatures de la feuille saisies dans l'app (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["projektierung:unterschriften"]` = « an ». Absente = éteinte (ÉTEINTE par défaut, 17.11.2026). Client seul : `src/modules/projektierung/schalter.js` (`unterschriftenAn`, exige aussi `projektierung:modul`), lu par l'écran des signatures du dossier.

**Profil** : Profile, die den Wochenplan schreiben (projektierungDarf : Standard der Maison oder Stammdaten-Überschreibung) — nur wenn `projektierung:modul` ebenfalls an ist.

**Ce que fait la clé** : AN : un écran ÉCRIT au dossier Firma, Name, Datum et Unterschrift par ligne (panneau de signature, téléphone ou ordinateur). AUS : ni écran ni carte, la feuille sort comme avant (les signatures déjà écrites restent au dossier, non lues).

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'projektierung:unterschriften' where key = 'read_from';` — clé absente = éteinte (lecteur `schalterAn`, carte relue toutes les 5 min). Aucune migration, aucune donnée à défaire.

**Banc** : `src/modules/projektierung/__tests__/unterschrift.test.js` (« éteinte par défaut ; le module seul ne l'allume pas » et équivalents).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
