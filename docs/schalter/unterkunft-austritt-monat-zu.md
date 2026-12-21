# `unterkunft:austritt_monat_zu` — Austritt avec un lit dans un mois clos (UK-11) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["unterkunft:austritt_monat_zu"]` = « an ». Absente = AUS : exactement le refus d'aujourd'hui (tout ou rien). Client : `src/modules/unterkunft/repository.js` (retrait des lits à l'Austritt).

**Profil** : Unterkunft-Profile (Verwaltung, Unterkunft) und wer in den Stammdaten das Schreibrecht « unterkunft » hat.

**Ce que fait la clé** : AN : le lit du mois clos reste occupé et une cloche le nomme ; les autres lits se libèrent. AUS : le premier mois clos rencontré refuse le retrait entier.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'unterkunft:austritt_monat_zu' where key = 'read_from';` — clé absente = AUS (carte relue toutes les 5 min). Les lits déjà libérés le restent ; la cloche se lit et se ferme comme les autres.

**Banc** : `src/modules/unterkunft/__tests__/uk11-austritt-monat-geschlossen.test.js` ; `src/__tests__/m3-app-audit-uk/austritt-raeumt-bett-glocke.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
