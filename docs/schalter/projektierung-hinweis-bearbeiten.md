# `projektierung:hinweis_bearbeiten` — corriger le plan lu depuis un Hinweis (écran « Angaben des Sicherungsplans bearbeiten ») (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["projektierung:hinweis_bearbeiten"]` = « an ». Absente = éteinte (ÉTEINTE par défaut, 17.11.2026). Client seul : `src/modules/projektierung/schalter.js` (`hinweisBearbeitenAn`, exige aussi `projektierung:modul`), lu par `components/ProjektierungBereich.jsx`.

**Profil** : Profile, die den Wochenplan schreiben (projektierungDarf : Standard der Maison oder Stammdaten-Überschreibung) — nur wenn `projektierung:modul` ebenfalls an ist.

**Ce que fait la clé** : AN : un bouton par Hinweis mène à l'endroit où il se règle, et l'écran « Angaben des Sicherungsplans bearbeiten » ÉCRIT le dossier. AUS : ni bouton ni écran, comme avant (les corrections déjà écrites restent au dossier).

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'projektierung:hinweis_bearbeiten' where key = 'read_from';` — clé absente = éteinte (lecteur `schalterAn`, carte relue toutes les 5 min). Aucune migration, aucune donnée à défaire.

**Banc** : `src/modules/projektierung/__tests__/hinweisZiel.test.js` (« éteinte par défaut ; le module seul ne l'allume pas » et équivalents).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
