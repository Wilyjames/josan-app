# T44.8 — Scanner v4 : supabase/functions/ et interrupteurs hors read_from (CTRL, 2026-11-16T11:12:03Z, code 8b2c35a640)

## 1. supabase/functions/ (8 fonctions edge ; lecture de app_config.read_from dans 5)
| clé | lu par | valeur qui allume | carte prod 07:20Z | VAGUES / INVENTAIRE | classement CTRL |
|---|---|---|---|---|---|
| `notify:id_stabil` | notify/index.ts:532 | "ein" | absente | V5 (125n) | déjà classée |
| `notify.ohne_recht_nur_eigene` | notify/index.ts:241, 402 (NOTIFY_OHNE_RECHT_SCHALTER) | "ein" | **absente** | **nulle part** | **NOUVELLE**. C'est un DROIT : sous EIN, un profil Dispo sans droit ne peut plus envoyer `ma:*` ni `konto:<autre>` en kritisch. Aucune fiche docs/schalter (seulement le banc zero-aus-edge-1111/aus04 et docs/AUDIT3-1113/a3-app.md). Reco : **44**, avec une fiche § Retour, en V5b au 44 |
| `admin.passwort_nur_rechte` | admin-accounts/index.ts:266, 976 | "ein" | "ein" (ALLUMÉE) | — | déjà en prod |
| `glocke_fremde_fest` | notify/index.ts:506 (propriété) | "ein" | "ein" (ALLUMÉE) | — | déjà en prod |
| `kraftstoff:alarm_server` | ks-schaetz-waechter (kern.js) | "an" | "an" (ALLUMÉE) | — | déjà en prod |
| `notifications:kv` | backfill/index.ts:813 | "aus" = mode | "aus" | — | mode de stockage, pas un allumage |
| domaines `planung`, `kraftstoff`, `ln`, `verwaltung`… | backfill, konfig | kv/dual/tables | — | — | modes de stockage (bloc APRÈS-43) |

## 2. Interrupteurs de BUILD (import.meta.env, cuits dans le paquet ; on ne les voit pas dans la carte)
| variable | lecteur | allume avec | effet (selon le code) |
|---|---|---|---|
| VITE_RECHTE_RT_SITZUNG | lib/rechte.js:214 | "an" | droits relus en temps réel pendant la session |
| VITE_RECHTE_MA_EIGENE | lib/rechte.js:60 | "an" | rechte_ma_eigene |
| VITE_DATUM_STRENG | lib/dates.js:719 | "an" | dates strictes |
| VITE_DUPLIKAT_NACH_SPEICHERN | lib/duplikationFrisch.js:77 | "1" | duplication après enregistrement |
| VITE_MA_SCHLANK | lib/maSchlank.js:9-28 | "an" / "aus" (secours) | coque MA allégée |
| VITE_LOHN_REVUE_LIB | lib/lohn.js:1073 | "an" | revue Lohn (A19, lecture seule) |
| VITE_VERTRAG_KOMMA | lib/vertrag.js:50 | "an" | virgule des contrats |
| VITE_DIAG_BACKFILL_TABLES | modules/diagnose/backfill.js:76 | "an" | phases 2-6 du backfill au diagnostic |
Ce sont des réglages, pas des interrupteurs : VITE_SUPABASE_*, VITE_UMGEBUNG, VITE_VAPID_PUBLIC_KEY, VITE_MS_*, VITE_SHAREPOINT_FILE_URL.
**Leur valeur en prod est INCONNUE de CTRL** : elle dépend du build, et le .env de prod n'est pas dans le dépôt. Pour connaître l'état, il faut lire l'env du build déployé (geste M4/propriétaire).

## 3. Autres lignes app_config (hors read_from)
- `rechte_nur_aktives_profil` : 20261031123730:116, allume avec 'true'/'an'/'on'/'1' (C14) ;
- `kollision_spur` : backendFlag.js:63/72 ;
- `kv_spiegel` : mode miroir ;
- `schreib_quittung` : backendFlag.js:63.
- **`edge_backfill_streng`** (ajout 11:18Z, trouvé par la 2e méthode M6 k142, manqué par CTRL : je ne cherchais `.eq("key", …)` que dans src/, pas dans supabase/functions/) : backfill/index.ts:137-140 et 202. Allume avec 'true'/'an'/'ein'/'on'/'1'. Sous EIN : \{loeschen:true\} est refusé (409), et la phase 2 saute les Konto-Bewegungen (frein DELETE/paie). Fiche docs/schalter/edge-backfill-streng.md. Recherche complète de `.eq("key"` dans supabase/functions : seulement `edge_backfill_streng` et `read_from`.
Leur valeur en prod n'est pas dans la carte 07:20Z : il faut une lecture seule de app_config, par M4.

## 4. Portes C15 (app_state_c15_schalter), d'après les migrations
14 portes : e16, e16_01, e18, e18_01, e19, e20, e21, e21_02, e22_12, e22_14, e23, e42_40, e42_42, e42_43. **e18_01 = V5b.12.** Les autres → T44.10 (M4).

## 5. waechter_uhr
Ligne `aktiv` lue par waechter_uhr_ticken() (20261108250500:223) et par la RPC waechter_uhr_stand : c'est un geste de table, pas une clé. Lié à L3 (T44.12).

Limite : l'analyse est par motifs sur le .ts (pas d'AST TypeScript). Une clé construite dans une fonction edge pourrait manquer.
