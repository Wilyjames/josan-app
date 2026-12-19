# `unterkunft:miete_anteilig` — le loyer au jour près, selon le cycle (UK-05) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["unterkunft:miete_anteilig"]` = « an » (effet à partir du 01.12.2026). Absente, ou avant le 01.12.2026 = AUS : exactement le centime d'aujourd'hui. Client : `src/modules/unterkunft/logic.js` (lecteur pur `src/lib/schalterKarte.js`) — `sollKostenMonat` et ses lecteurs (paiements, Statistik, Aufteilung, Dokumentation).

**Profil** : Unterkunft-Profile (Verwaltung, Unterkunft) und wer in den Stammdaten das Schreibrecht « unterkunft » hat. Gelesen auch von Statistik.

**Ce que fait la clé** : AN : le Soll, le plan de paiement et le livre comptent les JOURS selon `zyklus` (semaine, nuit, mois entamé). AUS : loyer mensuel entier.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'unterkunft:miete_anteilig' where key = 'read_from';` — clé absente = AUS (carte relue toutes les 5 min). Les échéances déjà planifiées gardent leur montant écrit ; les Soll recalculés reviennent au mois entier.

**Banc** : `src/modules/unterkunft/__tests__/uk05-miete-am-tag-und-nach-zyklus.test.js` (« ÉTEINT : exactement le centime d'aujourd'hui »).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
