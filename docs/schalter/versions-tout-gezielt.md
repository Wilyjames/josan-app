# `versions_tout:gezielt` — le premier filet ne relit plus ce qui n'a pas bougé (hotfix 15.11 wochenplan-schnell ②) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["versions_tout:gezielt"]` = « an ». Absente = AUS : au 1er filet, relecture complète comme avant. Client seul : `src/lib/versionsTout.js` (`SCHALTER_GEZIELT`).

**Profil** : Alle Profile (Netzfilet beim Start).

**Ce que fait la clé** : AN : au 1er filet (T+2 min), une clé du démarrage absente du relevé (marge 10 min) n'est plus relue. Une lecture tombée (`gefallen`, copie de l'appareil), un relevé plein ou sans version → relecture complète. AUS : relecture complète.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'versions_tout:gezielt' where key = 'read_from';` — clé absente = AUS (carte relue toutes les 5 min). Aucune donnée écrite.

**Banc** : `src/__tests__/hotfix-1115-wochenplan-schnell/s2b-copie-appareil.test.js` ; base `src/__tests__/m8-n453-lenteur-aus/_basis/versionsTout.basis.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
