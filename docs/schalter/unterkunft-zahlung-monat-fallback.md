# `unterkunft:zahlung_monat_fallback` — une échéance sans mois est jugée par le mois de `faelligAm` (UK-10 ①) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["unterkunft:zahlung_monat_fallback"]` = « an ». Absente = AUS : exactement le comportement d'aujourd'hui. Client : `src/modules/unterkunft/repository.js` (`ZAHLUNG_MONAT_FALLBACK_SCHALTER`, `zahlungMonat`).

**Profil** : Unterkunft-Profile (Verwaltung, Unterkunft) und wer in den Stammdaten das Schreibrecht « unterkunft » hat.

**Ce que fait la clé** : AN : encaisser, corriger ou supprimer une échéance sans mois dans un mois clos est refusé (mois de `faelligAm`). AUS : elle passe à travers le mois fermé, comme avant. Une échéance qui porte son mois n'est jamais concernée.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'unterkunft:zahlung_monat_fallback' where key = 'read_from';` — clé absente = AUS (carte relue toutes les 5 min). Aucune donnée écrite ; le refus cesse.

**Banc** : `src/modules/unterkunft/__tests__/uk10-ohne-monat-und-ohne-dublette.test.js` (« ÉTEINTS : exactement le comportement d'aujourd'hui »).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
