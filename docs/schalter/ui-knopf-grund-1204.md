# `ui:knopf_grund_1204` — le bouton refusé dit pourquoi, dans le Cockpit du Netz (S38) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["ui:knopf_grund_1204"]` = « an » (seule cette valeur). Absente, « aus », « AN » ou sans lecteur = AUS : le Cockpit d'hier à l'octet. Client seul : `src/lib/knopfGrund.js` (`KNOPF_GRUND_SCHALTER`, `knopfGrundAn`), lu par `src/modules/tagesbericht/components/NetzCockpit.jsx`.

**Profil** : Profile mit Zugang zum Netz-Cockpit.

**Ce que fait la clé** : AN : un bouton refusé du Cockpit du Netz porte la raison du refus. AUS : le Cockpit d'hier à l'octet.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'ui:knopf_grund_1204' where key = 'read_from';` — clé absente = AUS (carte relue toutes les 5 min). Aucune donnée écrite.

**Banc** : `src/__tests__/m9-knopf-grund/knopf-grund-1204.test.js` (+ bancs zwilling-*-aus).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
