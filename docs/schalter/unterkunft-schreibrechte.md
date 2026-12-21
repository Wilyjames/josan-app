# `unterkunft:schreibrechte` — le bouton suit la surcharge des Stammdaten dans l'Unterkunft (UK-07) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["unterkunft:schreibrechte"]` = « an ». Absente = AUS : la surcharge reste nulle, le standard juge. Client : `src/modules/unterkunft/ukSchreibRechte.js`, lu par `components/UnterkunftBereich.jsx`, `UnterkunftUebersicht.jsx`, `UnterkunftHaeuser.jsx`, `UnterkunftEntscheidung.jsx`.

**Profil** : Unterkunft-Profile (Verwaltung, Unterkunft) und wer in den Stammdaten das Schreibrecht « unterkunft » hat.

**Ce que fait la clé** : AN : la surcharge « unterkunft » des Stammdaten descend jusqu'aux onglets ; le profil qu'elle retire n'a plus le bouton. AUS : l'écran d'aujourd'hui.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'unterkunft:schreibrechte' where key = 'read_from';` — clé absente = AUS (carte relue toutes les 5 min). Aucune donnée écrite.

**Banc** : `src/modules/unterkunft/__tests__/uk07-schreibrechte-bis-zu-den-reitern.test.jsx`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
