# fix:v2_erinnerung_version_1219 (proposition du compte 2 — à poser par le compte 1 sous `docs/schalter/fix-v2-erinnerung-version-1219.md` si le patch 04 est accepté)

**Profil** : kein eigener Bildschirm — nur der Server. Der Mitarbeiter und die Einsatzplanung sehen weiter ihre Erinnerung „Bestätigung offen", wenn die Antwort auf eine ältere Fassung der Schicht gegeben wurde (Funktion oder Treffpunkt seitdem geändert). Bisher (L3) verschwand die Erinnerung sofort, obwohl die Antwort nicht mehr zur Schicht passte.

**Clé** : `read_from["fix:v2_erinnerung_version_1219"]` = "an" (AUS par défaut), serveur seulement. Il faut aussi la clé de L3 (`concept:v2_erinnerung_sofort_1218`) : sans elle, le déclencheur ne lit rien.

**Empfehlung: an** — la règle verte du client (« bestätigt » ne vaut qu'à la version courante) vaut enfin aussi pour le retrait immédiat ; le sens est sûr : la clé ne peut que GARDER une cloche que L3 aurait retirée, jamais en retirer une de plus.

**Rückweg** : clé absente, illisible ou ≠ "an" → `v2_erinnerung_sofort_zurueckziehen()` fait exactement ce que L3 faisait (la ligne ajoutée ne lit que la clé). Retrait complet : `supabase/rollback/20261219506300_v2_erinnerung_version_server_inverse.sql` repose le corps de L3 à l'octet et retire les deux fonctions. Aucune donnée, aucune table : rien ne reste. Les cloches gardées seront retirées par le tick de 07:23 (rythme d'avant L3).

**Ce que fait la clé** (audit 12-33, A15 ②③ côté serveur, besoin I120b n° 04) : avant le juge de L3, les réponses (bestätigt, abgelehnt, pendeln) dont l'instantané `snap` dit une Funktion (`f` ↔ `schicht_zeilen.funktion`) ou un Treffpunkt (`t` ↔ `schichten.treffpunkt`) autre que le plan actuel sont lues « offen ». Réponse sans `snap`, Schicht introuvable : « nicht gelesen », comptée comme hier.
Limites écrites : Baustelle non lue au serveur (pas de colonne sûre) ; Uhrzeit ne périme pas une confirmation (ordre du 22.10) ; comparaison stricte (espaces et casse) — la normalisation du client (`lib/woche.js`) n'est pas lue : un écart ne fait que garder une cloche.

**Valeurs par défaut posées** : aucune.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune donnée de paie lue (ni `lohn*`, ni `zeitbefund`, ni motif `grund`).

**Droits** : les deux fonctions sont réservées à `service_role` (anon, Mitarbeiter, bureau : 42501) ; aucune porte de droits redéfinie ; un Mitarbeiter ne lit que ses propres cloches (RLS inchangée).

**Bancs** : `src/modules/v2/propagation/__tests__/erinnerung-version-506300-pglite.test.js` (UTC et Europe/Berlin).
