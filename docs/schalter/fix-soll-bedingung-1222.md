# fix:soll_bedingung_1222 — das Ziel einer Bedingung (Unterkunft, Fahrt, Material …) lässt sich wieder einstellen

**Clé** : `read_from["fix:soll_bedingung_1222"] = "an"` — livrée **AUS** (absente). Lue par le serveur (`zwilling_soll_setzen`, migration
20261222171000) et par le client (`src/modules/planspiel1215/host/plan1222/regler/lesen.js`, `bedingungSollAn`). Lot C2-PLAN-REGLER, 22.12.2026.

**Profil** : Geschäftsführung et Administrator (`zwilling_darf_regeln`, inchangé). Aucun droit neuf, aucune paie, aucun montant.

**Empfehlung: an**

## Pourquoi
Depuis `zwilling:q1_konzept_1213` (an en prod), le serveur refuse tout Ziel « bedingung:* » (23514), faute de mesure. Il en a pourtant une :
la file des cas. Le concept (§4) veut un Ziel réglable pour chaque boucle.

## Ce que fait la clé AN
Le Ziel d'une Bedingung est accepté si la file des cas a été relue par le Büro dans les 35 derniers jours ; sinon refusé comme avant.
L'écran Regler existant et la ville du Planspiel (« Einstellen », Regelkreis) l'ouvrent aussi. Chaque geste s'écrit dans `zwilling_soll_verlauf`.
L'écran Regler existant en profite aussi. Chaque geste s'écrit dans `zwilling_soll_verlauf`.

## Rückweg
**Rückweg** : clé à « aus » ou absente → refus d'hier. Un Ziel déjà posé reste, « zuruecksetzen » reste permis.
Retrait complet : `supabase/rollback/20261222171000_plan_regler_bedingung_soll_1222_inverse.sql`.

**Banc** : `src/modules/planspiel1215/host/plan1222/regler/__tests__/serveur-1222-pglite.test.js`.
