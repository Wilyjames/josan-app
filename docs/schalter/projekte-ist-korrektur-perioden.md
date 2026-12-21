# `projekte:ist_korrektur_perioden` — PN-19 · PJ-04 : les tableaux KW / Monat / Jahr suivent la correction Ist (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["projekte:ist_korrektur_perioden"]` = « an ». Absente = AUS. Client : `src/modules/projekte/logic.js` (`PN19_SCHALTER`, `periodenKorrigiert`).

**Profil** : Projektmanager / Geschäftsführung (Projekt-Ist, PDF an den Kunden).

**Ce que fait la clé** : AN : la correction d'heures par code (qui changeait seulement le total) est répartie sur les périodes au prorata des heures que ce code y avait ; un code sans heure au plan ne touche aucune période ; les heures sans code ne bougent pas. L'en-tête, le tableau par période et le PDF disent la même chose.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Retirer la clé : `perioden` rendues telles quelles (le total seul corrigé, comme avant). Rien en base.

**Banc** : `src/modules/projekte/__tests__/pn-19-ist-korrektur-perioden.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Heures de projet seulement ; aucun calcul de paie lu ni modifié.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
