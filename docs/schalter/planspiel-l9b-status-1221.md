# fix:planspiel_l9b_status_1221 — Planspiel · Terrain (« Der Mitarbeiter macht die Stunde ») : les confirmations lues dans la vue réelle (21.12.2026)

**Clé** : `read_from["fix:planspiel_l9b_status_1221"] = "an"` — AUS par défaut (absente), client seulement. Aucune migration. Clé fix : pas de ligne dans
`src/modules/v2/pilot/plan.js`. Lue par `src/modules/planspiel1215/host/TerrainOrt1221.jsx` (`statusAn`, littéral exact, seule la valeur « an » allume).
Effet seulement avec `planspiel:v2_terrain_ort_1221`, `concept:v2_ecran_terrain_1217`, `fix:planspiel_l9_ecrans_v2_1221` et
`fix:planspiel_l9_vue_reelle_1221` AN.

**Autorisation** : le Chef, 21.12 (relayé par COORD3) — « Même si ça touche la fiche de paie, on s'en fout. Tant que c'est dans le concept, ça doit
être accepté. » Entrée V2_HOSTS (`src/modules/v2/zeit/__tests__/zeit.test.js`) de `TerrainOrt1221.jsx`, cible ajoutée (import() dynamique, seulement
sous la clé) :
- `src/modules/v2/kern/appTor.js` (le client déposé par l'app, `appSupabase()` ; aucune paie, aucun import de supabase.js)

**Lecteur pur** `bestaetigungenLesen` : `app_state`, colonnes `key,value`, les 2 lignes `state:conf` et `state:conf2` seulement (lecture, aucun rpc,
aucune écriture, sans lib/storage.js). Valeur JSON texte ou objet. Une ligne absente, illisible, refusée (RLS), une panne ou aucun client déposé → null.

**Serveur, à vérifier en base par COORD2 (C2-L9B, 21.12)** :
- Table `public.app_state` (`key text primary key`, `value text`, baseline 20260717000000) : la valeur est un JSON en TEXTE ; le lecteur accepte
  texte JSON ou objet (jsonb). Les deux clés exactes : `state:conf` (v1) et `state:conf2` (tri-état). C'est l'écrivain KV de l'app (supabase.js lit
  ces clés sur `app_state` ou par la porte `kv_tabellen_lesen`, qui retombe sur le KV) ; aucune table miroir n'est lue ici.
- RLS attendue : la policy SELECT de `app_state` (`app_state_lesbar(key)`, dernière définition 20261103180000) doit rendre VRAI pour une session
  Leitung sur `state:conf` et `state:conf2` (branche `else coalesce(app_state_ma_lese_urteil, app_state_ma_lesen_urteil, app_state_lese_urteil, true)` :
  aucune de ces clés n'est paie ni personnel). Une session Mitarbeiter ne lit que sa part (refus de la ligne entière → « nicht gelesen », voulu).
- Si la RLS refuse la ligne entière à la Leitung, l'écran dit « nicht gelesen » (jamais un faux statut) : rien ne casse, mais §10.5 reste vide.
- Monde démo (DEV) : `storage.js` préfixe les clés `state:` ; ce lecteur lit les vraies clés, et le réseau y est coupé → « nicht gelesen ».

**Clé AUS** : la vue réelle de L9, à l'octet (« Bestätigung: nicht gelesen ») ; rien n'est lu ; R33 (recette.test.js) inchangé et vert.

**Clé AN** : statusVon = `statusFuer` sur ces lignes (via `wochenStatusOhnePaie`), pour §10.5 : chaque Schicht dit « Bestätigung: bestätigt / offen /
abgelehnt … », la carte TerrainMaKarte passe en « bereit ». Pendant la lecture : « werden gelesen ». Non lues → « nicht gelesen », jamais un faux statut.
Un ancien refus sans empreinte (jugé par la paie, `altesNeinNeuGefragt`) → « nicht gelesen ». Aucun motif, aucun montant, aucune minute.

**Module neutre `src/lib/schichtKern.js`** : `normFeld`, `normZeit`, `normOrt`, `fingerprint`, `gleicherFingerprint` (de lib/woche.js), `statusFuer`,
`leseLegacyConf`, `vergleicheSchnappschuss` (de bestaetigung/logic.js) — déplacés mot pour mot, réexportés à l'identique par les anciens fichiers ;
`wochenStatusKern` = le corps de wochenStatus mot pour mot (weekEinsaetze et altesNeinNeuGefragt injectés par logic.js). Les gardes de paie : intouchées.
Bancs d'égalité : `src/lib/__tests__/schicht-kern-1221b.test.js` (référence = l'ancien chemin, vraie paie, UTC et Europe/Berlin) et
`src/lib/__tests__/lohn-schicht-kern-1221.test.js` ③ (PAIE_ECHT=1 : nouveau chemin = ancien, à l'octet).

**Rückweg** : clé absente ou ≠ "an" → le rendu d'avant, à l'octet. Rien n'est écrit, aucune migration.
Bancs : `src/modules/planspiel1215/host/__tests__/terrain-ort-1221.test.jsx` (⑧), les deux bancs ci-dessus.

## Empfehlung

**Profil** : Leitung (wie der Planspiel-Lot `planspiel:v2_terrain_ort_1221`) ; keine neuen Rechte (Lesen nach RLS des Kontos).
**Empfehlung: an**, sobald die echte Ansicht (`fix:planspiel_l9_vue_reelle_1221`) an ist und der Server die Lesbarkeit von `state:conf`/`state:conf2` bestätigt.
**Standardwerte** : aucune valeur à poser (Quelle : `src/modules/planspiel1215/host/TerrainOrt1221.jsx`, seule la clé compte).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé n'affiche ni minutes ni montants ; la paie n'est ni lue ni changée.
