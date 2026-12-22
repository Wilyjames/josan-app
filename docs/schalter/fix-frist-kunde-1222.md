# fix:frist_kunde_1222 — eine Frist für einen Kunden, neue Baustellen automatisch dabei (Audit 22.12, AU-9.6)

**Clé** : `read_from["fix:frist_kunde_1222"] = "an"` — **livrée AUS** (absente). Lue par le serveur (`zwilling_frist_setzen`, migration
20261222181000) et par le client (`src/lib/fristKunde1222.js`). Lot C2-PLAN-REGLER, 22.12.2026.

**Profil** : Geschäftsführung et Administrator, comme toute Frist (`zwilling_regler_leitung`, inchangé). Aucun droit neuf, aucune paie, aucun montant.

**Empfehlung: an**

## Pourquoi
Une Frist valait pour l'entreprise, une Baustelle ou un profil. Pour un client, il fallait la poser sur chaque Baustelle, et une nouvelle n'en héritait pas.

## Ce que fait la clé AN
- Une quatrième portée : le client. Ordre : profil, Baustelle, client, entreprise. Une Baustelle qui a sa propre Frist la garde.
- Le client d'une Baustelle est celui du Wochenplan, dans les semaines que l'app a déjà lues. Une nouvelle Baustelle suit son client dès qu'elle y est.
- Planspiel, réglages d'une Baustelle : « Nur diese Baustelle », « Alle von … », « Ganzer Betrieb ». L'essai additionne les Baustellen connues du client.
- Chaque geste s'écrit dans le Verlauf de l'app, comme avant.

## Limites
- Une Baustelle sans client dans le plan garde la Frist de l'entreprise.
- Les relances que le serveur envoie seul (Netz) ne lisent que la Frist de l'entreprise, comme déjà pour une Baustelle.

**Rückweg** : clé à « aus » ou absente → les trois portées d'hier ; une Frist de client déjà posée n'agit plus et peut toujours être enlevée.
Retrait complet : `supabase/rollback/20261222181000_frist_kunde_1222_inverse.sql` (les lignes restent, inactives).

## Standardwerte
Aucune : sans Frist de client, rien ne change.

**Banc** : `src/modules/planspiel1215/host/plan1222/regler/__tests__/audit-1222.test.js`, `audit-serveur-1222-pglite.test.js` ; UTC et Europe/Berlin.
