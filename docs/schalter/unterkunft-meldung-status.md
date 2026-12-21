# `unterkunft:meldung_status` — « Problem melden » de l'Unterkunft devient un cas suivi (M1.ba-01) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["unterkunft:meldung_status"]` = « an ». Absente = AUS : exactement le geste d'aujourd'hui (un Verlauf et trois cloches, pas de magasin). Client : `src/modules/unterkunft/problemFall.js` (`UK_PROBLEM_SCHALTER`, magasin `state:unterkunft_probleme`), `repository.js`, `components/UkProbleme.jsx`, `components/UnterkunftBereich.jsx`.

**Profil** : Unterkunft-Profile (Verwaltung, Unterkunft) und wer in den Stammdaten das Schreibrecht « unterkunft » hat. Meldende : Mitarbeiter.

**Ce que fait la clé** : AN : un problème signalé est stocké comme cas, peut être clos, et le MA le revoit. AUS : Verlauf et cloches seulement.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'unterkunft:meldung_status' where key = 'read_from';` — clé absente = AUS (carte relue toutes les 5 min). Les cas déjà stockés restent dans `state:unterkunft_probleme`, non lus.

**Banc** : `src/modules/unterkunft/__tests__/ba01-uk-problem-fall.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
