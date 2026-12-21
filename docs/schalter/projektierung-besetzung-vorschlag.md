# `projektierung:besetzung_vorschlag` — postes exigés posés ouverts au Wochenplan + proposition de personnel (Baustein 4) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["projektierung:besetzung_vorschlag"]` = « an ». Absente = éteinte (ÉTEINTE par défaut, 17.11.2026). Client seul : `src/modules/projektierung/schalter.js` (`besetzungVorschlagAn`, exige aussi `projektierung:modul`), lu par `components/BesetzungVorschlag.jsx`, `vorschlagKontext.js`.

**Profil** : Profile, die den Wochenplan schreiben (projektierungDarf : Standard der Maison oder Stammdaten-Überschreibung) — nur wenn `projektierung:modul` ebenfalls an ist.

**Ce que fait la clé** : AN : les postes que le Sicherungsplan exige sont posés ouverts au Wochenplan et une proposition de personnel de la maison s'offre. AUS : l'Abgleich montre l'écart comme avant, sans geste de plus.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'projektierung:besetzung_vorschlag' where key = 'read_from';` — clé absente = éteinte (lecteur `schalterAn`, carte relue toutes les 5 min). Aucune migration, aucune donnée à défaire.

**Banc** : `src/modules/projektierung/__tests__/besetzungVorschlag.test.js` (« éteinte par défaut ; le module seul ne l'allume pas » et équivalents).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
