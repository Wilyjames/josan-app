# schreib_quittung — fiche de préparation (aucun geste)

> T44.16 (16.11.2026, préparation ASM, aucun geste) : numéros de ligne lus sur asm/train-44 ; ils peuvent avoir bougé depuis.

Lu dans /root/v41b (branche asm/train-44), 2026-11-16. Prod : ligne `app_config` ABSENTE = AUS (sauf appareil avec `localStorage v2:schreib_quittung = "1"`).

## Où la clé est lue
- `src/data/backendFlag.js:62-63` — lecture groupée `app_config` (read_from, kv_spiegel, kollision_spur, **schreib_quittung**), relue toutes les 5 min (`sitzungsPoll`, l.76).
- `src/data/backendFlag.js:72` — `schreibQuittungTeamSetzen(valeur)`.
- `src/lib/storage.js:2704-2705` — `schreibQuittungAn()` : `"aus"` (équipe) freine tout ; sinon local `"1"` OU équipe `"an"` (et local ≠ `"0"`).
- Utilisé : `storage.js:1150` (l'intention naît au dépôt en file), `:2708` (en-tête), `:2716-2724` (quittances d'avance), `:2725-2730` (`quittungErledigt` avant rejeu).
- `src/supabase.js:942-960` — en-tête `x-schreib-intent` sur update/insert/upsert et RPC `app_state_eigen_schreiben*` ; RPC `schreib_quittung`.
- Serveur : `supabase/migrations/20261030400100_ext33_s03_schreib_quittung.sql` (table `schreib_quittungen`, `trg_97_schreib_quittung`, RPC) ; trigger refait avec `WHEN` (en-tête présent) dans `20261107100000…:159-165`. Le serveur ne lit PAS la ligne app_config : il réagit à l'en-tête seul.
- Lecture client autorisée : `20261105030300…weissliste.sql:74`.
- **Valeur qui allume : `"an"`** (chaîne JSON). `"aus"` = frein pour tous. Attention : `"ein"` = rien (traité comme absent).

## AUS → EIN
- Chaque écriture mise en file porte une intention ; le serveur pose une quittance dans la même transaction.
- Avant un rejeu (réponse perdue, borne 30 s, hors ligne), l'app demande « arrivée ? » ; oui → l'entrée sort de la file sans rejeu, plus de fausse « Kollision » avec soi-même.
- Qui le voit : tout utilisateur qui écrit (MA, TL, Büro, Dispo) ; visible surtout réseau lent/hors ligne (moins de faux conflits).

## Envoi / écriture ?
**OUI — ÉCRITURE** : nouvelles lignes `schreib_quittungen` à chaque écriture `app_state` portant l'en-tête ; la RPC efface les quittances > 1 jour de l'appelant ; la file locale peut sortir une entrée SANS la renvoyer.
→ **essai de geste R9 obligatoire** (M6, staging) :
1. Poser `"an"` ; recharger (ou attendre ≤ 5 min).
2. Une saisie normale : la requête porte `x-schreib-intent`, une ligne apparaît dans `schreib_quittungen` (même key/version).
3. Saisie avec réponse perdue (réseau coupé après envoi / lenteur) puis retour réseau : pas de « Kollision », valeur serveur reprise, file vide.
4. Saisie réellement non arrivée : rejeu normal.
5. Poser `"aus"` : plus d'en-tête, même avec `v2:schreib_quittung = "1"` local.

## Allumer / revenir
- Allumer : `insert into public.app_config (key, value) values ('schreib_quittung', '"an"'::jsonb) on conflict (key) do update set value = excluded.value;`
- Revenir (frein dur) : `update public.app_config set value = '"aus"'::jsonb where key = 'schreib_quittung';` puis, plus tard, `delete … where key = 'schreib_quittung';` (absent = local seul). Effet client ≤ 5 min ou au rechargement.

## Banc
- `src/__tests__/s03/s03-schreib-quittung-aktivierung.test.js` — lancé : **6/6 vert** (setter `schreibQuittungTeamSetzen`, lecture groupée).
- Aussi (non lancés) : `src/lib/__tests__/ext33-s03-schreib-quittung.test.js`, `src/__tests__/s03/s03-schreib-quittung-16-rollen-pglite.test.js`, `src/__tests__/l-storage-1111/pr-off-l-01-quittung-vorab.test.js`, `src/data/__tests__/r33-backendflag-spiegel-gebuendelt.test.js`.

## Doutes
- La migration 20261030400100 (+ 20261107100000 C) est-elle posée en prod ? À vérifier (lecture) avant. Sans elle : RPC absente → `quittungErledigt` rend false → rejeu d'avant (pas de casse, pas de gain).
- `src/__tests__/audit-e4/e4-rechte-realtime-pglite.test.js:50` pose `schreib_quittung = "ein"` (décor de banc) : NE PAS copier cette valeur, le client attend `"an"`.
- Coût : 1 insert de plus par écriture `app_state` portant l'en-tête.
