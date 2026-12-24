# fix:frist_kunde_1222 — eine Frist für einen Kunden, neue Baustellen automatisch dabei (AU-9.6)

**Clé** : `read_from["fix:frist_kunde_1222"] = "an"` — **livrée AUS** (absente). Lue par le serveur (`zwilling_frist_setzen`, migration
20261224000200) et par l'app (`src/lib/fristKunde1222.js`). Écrite le 22.12., le geste ajouté le 24.12.2026 (LOTS-RESTES).

**Profil** : Geschäftsführung et Administrator, comme toute Frist. Aucun droit changé, aucune paie, aucun montant.

**Empfehlung: an** — après la migration.

## Pourquoi
Une Frist valait pour la Firma, une Baustelle ou un profil. Pour un client, il fallait la poser sur chaque Baustelle, et une nouvelle n'en héritait pas.

## Ce que fait la clé AN
- Zwilling-Steuerung, « Fristen », « Frist einstellen » : une quatrième Reichweite, « Kunde ». Quelques lettres, toucher le nom, Speichern.
- Ordre : Profil, Projekt (Baustelle), Kunde, Firma. Une Baustelle qui a sa propre Frist la garde.
- Le client d'une Baustelle est celui du Wochenplan, dans les semaines que l'app a déjà lues : aucune lecture de plus. Un nom absent du plan ne se garde pas.

## Limites
- Une Baustelle sans client dans le plan, ou dont la semaine n'est pas lue, garde la Frist de la Firma.
- Elle agit sur les échéances des Abläufe et sur les Ziele que l'app calcule. Les relances que le serveur envoie seul ne lisent que la Frist de la Firma, comme déjà pour une Baustelle.
- L'ancienne vue « Fristen » (sans zwilling:regler_premium_1213) montre une Frist de client, mais ne la règle pas.

**Rückweg** : « aus » ou absente → les trois portées d'hier ; une Frist de client déjà posée n'agit plus et peut toujours être enlevée.
Retrait complet : `supabase/rollback/20261224000200_frist_kunde_1224_inverse.sql` (les lignes restent, inactives).

**Remplace** 20261222181000 (jamais posée) : elle réécrivait la fonction entière et aurait effacé la garde des droits de 661000.

**Banc** : `src/lib/__tests__/frist-kunde-1224.test.jsx`, `src/lib/__tests__/frist-kunde-1224-pglite.test.js`.
