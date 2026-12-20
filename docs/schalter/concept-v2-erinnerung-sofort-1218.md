# concept:v2_erinnerung_sofort_1218 — V2 · une réponse reçue retire tout de suite les relances devenues inutiles (concept §12.3 règle 4 ; audit, lot L3 option 3 ; plan 1217, V2-TERRAIN)

**Clé** : `read_from["concept:v2_erinnerung_sofort_1218"] = "an"` — AUS par défaut. Serveur seulement (`public.v2_erinnerung_sofort_an()`,

**Profil** : kein Bildschirm — Server-Auslöser (`supabase/migrations/20261218520000_v2_erinnerung_sofort_l3.sql`); wirkt nur auf die Glocke dessen, der die Erinnerung bekommen hat (Mitarbeiter, Einsatzplanung): eine erledigte Erinnerung verschwindet sofort.
migration `20261218520000_v2_erinnerung_sofort_l3.sql`).

**Rückweg** : clé ≠ "an" → le déclencheur sur `app_state` (clé `state:conf2`) sort tout de suite, sans lire aucune source : les relances
sont retirées comme hier, au seul tick quotidien (07:23 Berlin). Inverse : `supabase/rollback/20261218520000_v2_erinnerung_sofort_l3_inverse.sql`
(déclencheur et deux fonctions retirés ; les retraits faits restent).

**Ce que fait la clé AN** : à chaque écriture de `state:conf2` (une réponse « bestätigt » / « abgelehnt »), la MÊME règle de fin que les deux
ticks (bestaetigung_erinnern et bestaetigung_einsatzplanung_erinnern, corps de 20261130198600) — « plus rien d'ouvert pour cette personne / cette
semaine → zurückziehen » — sur les mêmes sources et le même juge (`bestaetigung_offen_anwesend`). Familles : `bestaetigung-erinnerung:*` (chez le MA)
et `bestaetigung-ep:*` (chez l'Einsatzplanung).
- Il ne fait QUE retirer : aucune cloche posée, aucun étage avancé, aucun envoi (de nuit non plus).
- Source illisible ou toute erreur : rien n'est retiré ET l'écriture de conf2 passe toujours (banc : juge absent, state:wa cassé).

**Limite connue (décision COORD 21:31)** : une réponse donnée sur une VERSION DÉPASSÉE de la Schicht compte comme répondue — le serveur ne lit
pas la version de la confirmation (« Version der Bestätigung: nicht gelesen »). La comparer demanderait la formule d'empreinte du plan, dans un
fichier qui ne se lit pas ; aucune écriture dans conf2 n'est faite pour la contourner.

Banc : `src/modules/v2/propagation/__tests__/erinnerung-sofort-l3-pglite.test.js`. Aucune paie.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: aus** — Server-Auslöser mit Migration; allumage-pose-m l. 24: wartet auf die Entscheidung der Koordination.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
