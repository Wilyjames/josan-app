# `projektierung:lesung_erweitert` — la lecture élargie du Sicherungsplan (tableau 2.9, Feste Absperrung, Betra-Antrag) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["projektierung:lesung_erweitert"]` = « an ». Absente = éteinte (ÉTEINTE par défaut, 17.11.2026). Client seul : `src/modules/projektierung/schalter.js` (`lesungErweitertAn`, exige aussi `projektierung:modul`), lu par `siplaModell.js` (`wahl.erweitert`).

**Profil** : Profile, die den Wochenplan schreiben (projektierungDarf : Standard der Maison oder Stammdaten-Überschreibung) — nur wenn `projektierung:modul` ebenfalls an ist.

**Ce que fait la clé** : AN : le tableau 2.9 en entier, « mit / ohne Reduzierung » de la Feste Absperrung, le numéro de chaque Abschnitt 1, le Betra-Antrag et les corrections de lecture associées. Ne joue qu'à la LECTURE d'un fichier : un dossier déjà lu ne change pas tant qu'il n'est pas relu. AUS : un plan se lit exactement comme avant.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'projektierung:lesung_erweitert' where key = 'read_from';` — clé absente = éteinte (lecteur `schalterAn`, carte relue toutes les 5 min). Aucune migration, aucune donnée à défaire.

**Banc** : `src/modules/projektierung/__tests__/lesungErweitert.test.js` et `src/modules/projektierung/__tests__/siplaWeitere.test.js` (« la clé est éteinte par défaut ; elle demande aussi le module »).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
