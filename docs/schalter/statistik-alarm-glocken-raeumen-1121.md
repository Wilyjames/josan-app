# `statistik:alarm_glocken_raeumen_1121` — les cloches « Wirtschaftlichkeit » s'éteignent avec leur fait (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["statistik:alarm_glocken_raeumen_1121"]` = « an ». Absente = AUS (nuit 21.11.2026). Client seul : `src/modules/statistik/alarmGlocken.js` (`ALARM_RAEUMEN_SCHALTER`, balai `raeumeAuf` sous le préfixe `stat-alarm:`).

**Profil** : Profile `statistiker` und `chefin` (Kennungen des Codes ; Empfänger der Glocken `stat-alarm:<profil>:<typ>:<baustelle>`).

**Ce que fait la clé** : AN : au geste « Rentabilität », une cloche d'alarme dont le fait a disparu (décision close, coût affecté, Erlös gesichert) est retirée en tâche de fond. Gardes : rien tant qu'une lecture manque, tant que le lot bouge, au-delà de 12 alarmes ; `statistik_lohn_vorlaeufig` n'est jamais balayé. AUS : rien de ce bloc n'agit.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'statistik:alarm_glocken_raeumen_1121' where key = 'read_from';` — clé absente = AUS (carte relue toutes les 5 min). Les cloches déjà retirées restent retirées (zurueckgezogen), aucune n'est reposée.

**Banc** : `src/modules/statistik/__tests__/nuit1121-alarm-glocken-raeumen.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
