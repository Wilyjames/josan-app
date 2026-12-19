# `ui:fehlerzustand` — l'état d'erreur au lieu de la liste vide ou du « 0 » quand une lecture tombe (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["ui:fehlerzustand"]` = « an ». Absente = AUS : à l'identique (T28, 13.11.2026). Client seul, plusieurs lecteurs : `src/modules/gemeinsam/LeerZustand.jsx`, `src/modules/gemeinsam/LeereListeOderFehler.jsx`, `src/modules/koordination/components/GfCockpit.jsx`, `src/modules/ma-design/MaHeute.jsx`, Statistik › Kosten (liste complète : `grep -rn "ui:fehlerzustand" src`).

**Profil** : Alle Profile (jedes Écran, das eine Liste oder eine Geldzahl aus einer Lesung zeigt).

**Ce que fait la clé** : AN : quand la vraie lecture tombe (lib/leseFehler.js), l'écran dit l'erreur au lieu de « Noch keine … » et « nicht gemessen » au lieu de « 0,00 € ». AUS : à l'identique.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'ui:fehlerzustand' where key = 'read_from';` — clé absente = AUS (carte relue toutes les 5 min). Aucune donnée écrite.

**Banc** : `src/modules/statistik/__tests__/t28-statistik-gf-fehlerzustand.test.jsx` (« AUS = à l'identique »).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
