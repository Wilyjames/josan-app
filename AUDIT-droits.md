# AUDIT-droits — Rôles / droits / Verwaltung / Stammdaten (LAUF 4, auditeur adverse)

Cible : prod **a1f95e4a4** (train 22). Données inventées, PGlite seulement. Aucune correction (B corrige).
Hors champ (déjà couvert par coord/droits-fuites, 120000–120510 + 140300) : blobs MA (ist/conf/conf2/wa/verf/qualis/durchfuehrung),
médical state:verwaltung, cloches de pièces, glocke_zurueckziehen, team_kontakte, ma_dokumente_meta, erinnerungen.

## Tableau des constats

| # | Gravité | Où | Constat | Banc |
|---|---|---|---|---|
| A1 | **BLOQUANT (droits)** | `supabase/functions/admin-accounts/index.ts:302-311` (garde master limitée à invite/setRole/setDroles) ; `:670-684` resetPassword, `:686-701` setActive, `:703-735` delete | La Geschäftsführung (`sonder.vollzugriff`, sans `rechte.write`) pose un mot de passe de son choix sur le compte **Administrator**, le désactive ou le supprime. Avec le mot de passe elle se connecte en Administrator → `rechte.write`. Contraire à la décision du propriétaire du 27.10 (« modification des droits EXCLUSIVEMENT réservée à l'admin »), que la même fonction applique déjà à setDroles. | `bancs/a1-gf-uebernimmt-administrator.test.js` — **3 rouges** (resetPassword, setActive, delete), témoins verts (setDroles gardé ; GF sur un Teamleiter = 200) |

## Contrôles passés (catalogue PGlite, toutes migrations de a1f95e4a4 + droits par défaut Supabase)

- 776 fonctions SECURITY DEFINER dans public : **0 sans `search_path`** (`bancs/sql/secdef-ohne-search-path.sql`).
- Rôle `anon` : **0 table/vue** avec un privilège, **0 fonction** exécutable (`anon-tabellen.sql`, `anon-funktionen.sql`).
- Tables sans RLS ouvertes à authenticated : aucune ; vues en mode propriétaire : `ma_dokumente_meta`, `team_kontakte` (droits-fuites), `mitarbeiter_bewertung` (gardée par `authorize('bewertung.select')`).
- `profiles`, `role_permissions` : aucune policy d'écriture pour authenticated ; `rechte_setzen` exige `rechte.write` (administrator seul en prod) et refuse de le transmettre.
- SECURITY DEFINER exécutables sans aucun contrôle dans le corps : 27, lues — délégations (`schicht_*` → `rpc_schicht_antwort`) ou drapeaux ; `waechter_uhr_stand` / `push_kette_bereit` lisibles par toute session (état technique, mineur, à confirmer).

## Reste à lire
roles.js ↔ role_permissions ↔ Wortlaut (matrice 16 rôles), stammdaten/verwaltung RPC d'écriture, app_state_lesbar « sonst offen » pour les clés hors liste droits-fuites, modules schale/navigation/smart.
