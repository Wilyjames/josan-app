# RENDU-2 ULTRA — vérification des corrections D2, D1, R3, R4 — 14.12.2026

Statut : **terminé**. Lecture seule. Aucun code modifié, aucun accès prod/staging, aucune clé allumée.
Bancs lancés dans une copie jetable (worktree local, supprimé, rien poussé).

## Branche lue
- Branche `z1/auto-geld-1214`, sha lu **`225cfb29a7af2a65eac949c22c6345ae8c15b90b`**.
- M = `supabase/migrations/20261214160000_geld_autopilot_lexoffice.sql`
- R = `supabase/rollback/20261214160000_geld_autopilot_lexoffice_inverse.sql`

## Verdict : **NON CONFORME** (un défaut bloquant, D3 ; tout le reste est fermé)
Les corrections de D2a, D2b, D1, R3 et R4 sont bonnes et vérifiées par les fonctions réelles. Mais **un changement fait clés AUS raccourcit l'opposition à zéro**, contrairement à ce qu'affirme M:30-31. Démontré ci-dessous (Q1, 2e partie).

## Bancs
- Banc de la branche, `src/__tests__/auto-geld-1214/` + `lexoffice-schon-da-1208` + `lexoffice-tankbeleg-1201` (8 fichiers) : **156/156 en UTC, 156/156 en Europe/Berlin**.
- Les deux bancs des autres lots ne sont pas affaiblis :
  - schon-da-1208 retire seulement 160000/160100 de son monde, car ils lisent les colonnes de 032000 que ce banc pose à part ;
  - tankbeleg-1201 ⑦ joue en plus les deux inverses AUTO-GELD, dans le bon ordre, avant les siens.
- Contre-épreuve ULTRA 2 : 8/8 en Europe/Berlin, monde complet. Elle passe par les **fonctions réelles** :
  - `kraftstoff_lexoffice_zurueckziehen`, `_eintragen`, `_betrag_folgen`, `_schon_da_melden` ;
  - le banc de la branche, lui, fait des UPDATE directs.

## Questions

### 1. D2a et D2b fermés ? **OUI**. Un changement fait clés AUS raccourcit-il l'opposition ? **OUI — défaut D3**
- **D2a rejoué.** Unité annoncée il y a 470 h, puis `zurueckziehen` (→ verworfen), puis `eintragen` avec un nouveau ticket (55.10, `f-neu`) :
  - `frist` posée ;
  - passage à +0 h : `{freigegeben:0, angekuendigt:1}` ;
  - passage à +71 h : 0 ;
  - passage à +73 h : 1, statut `wartet`, 55.10.
  - Lignes : M:167-174 (trg_97), M:197 (`h.gewarnt_am >= public.geld_lexoffice_frist_ab(b)`), M:314.
- **D2b rejoué.** Unité annoncée il y a 80 h, puis `betrag_folgen('99.99')` → `{freigegeben:0, angekuendigt:1}`, statut `wartet_freigabe`.
- **D3 — BLOQUANT.** Deux cas démontrés :
  - *Montant :* unité annoncée il y a 80 h clés AN ; clé `autopilot:geld_1214` retirée ; `betrag_folgen('99.99')` (`geld_lexoffice_frist` : 0 ligne, M:161-162 `return null`) ; clés remises AN. Le **premier passage libère** : `{freigegeben:1}`, statut `wartet`, `betrag_gesendet` 99.99.
  - *Re-Prüfung :* même chose, clé `zwilling:autopilot_1214` retirée, avec `zurueckziehen` puis `eintragen` d'un AUTRE ticket (77.70, `f-autre`). Le premier passage après rallumage **libère** l'unité, avec des pièces et un montant jamais annoncés.
  - Cause : aucun mécanisme n'« annonce tout de nouveau » au rallumage. L'ancienne `gewarnt_am` reste ≥ `frist_ab` (M:197, M:314), parce que `frist_ab` n'a pas été posée clés AUS. Le commentaire M:30-31 est faux.
  - Correction proposée : garder dans `geld_lexoffice_hinweis`, au moment de l'annonce, une empreinte (md5 de to_jsonb) des colonnes matérielles déjà listées en M:168-169 (plus le statut), et exiger à la Freigabe que l'empreinte actuelle soit identique (dans le SELECT M:314 ET dans le WHERE de l'UPDATE M:322-323).
  - Cela ferme D3 sans rien écrire clés AUS, et ferme aussi R5 et R6.

### 2. trg_97 : sans effet clés AUS, sans DELETE, retiré par l'inverse, sans paie ni nom ? **OUI**
- Clés AUS : M:161-162 `if not public.geld_autopilot_an() then return null;`. Contre-épreuve, clé retirée + `betrag_folgen` : `geld_lexoffice_frist` inchangée ; l'écriture métier passe (12.34).
- Le déclencheur n'arrête jamais l'écriture : `AFTER UPDATE … return null` (M:183-184), avec `exception when others` → warning (M:175-176).
- Aucun DELETE ni TRUNCATE dans M ou R.
- Inverse :
  - R:18-24 `drop trigger if exists trg_97_geld_lexoffice_frist`, puis R:25-36 drop des 12 fonctions ;
  - contre-épreuve (inverse lot 2 puis lot 1) : le déclencheur est absent, aucune fonction `geld_lexoffice*` ou `geld_autopilot*` ne reste ;
  - les 4 tables du lot 1 (et `geld_autopilot_vormerkung` du lot 2) gardent toutes leurs lignes ; l'écriture ordinaire de belege marche ensuite.
- Paie : le déclencheur ne lit que `app_config` (M:161) et la ligne `old`/`new` de `kraftstoff_lexoffice_belege` (M:165-166). Il n'écrit que `lexoffice_id` et `frist_ab` (M:173).
- Nuance sur le nom : `to_jsonb(new)` contient `bezeichnung` (désignation, éventuellement un nom de contact). Elle est seulement comparée (M:168-170), ni stockée ni rendue.
- Définition mesurée : `CREATE TRIGGER trg_97_geld_lexoffice_frist AFTER UPDATE ON public.kraftstoff_lexoffice_belege FOR EACH ROW`.

### 3. L'Abgleich sans trouvaille relance-t-il le délai ? **NON** (comme voulu)
- Fonction réelle `kraftstoff_lexoffice_schon_da_melden(id, null, 'abgleich')` (20261208033000:147-148 : abgleich_am, abgleich_treffer=false et aktualisiert_am posés). Résultat : `abgleich_am = aktualisiert_am`, `geld_lexoffice_frist` 0 ligne, et le passage libère l'unité annoncée il y a 80 h (`{freigegeben:1}`).
- Ligne : M:168-169, la liste des colonnes ne contient ni `abgleich_am`, ni `abgleich_treffer`, ni `aktualisiert_am`.

### 4. D1 fermé ? **OUI**. R3 fermé ? **OUI**. R4 écrit ? **OUI**
- **D1 :** M:322-323, l'UPDATE relit l'Einspruch (`and not exists (select 1 from public.geld_lexoffice_einspruch e where e.lexoffice_id = r.id and e.aufgehoben_am is null)`).
- **R3 :** M:206 `and coalesce(b.betrag_manuell, b.betrag_aktuell) > 0`. Contre-épreuve : `betrag_folgen('abc')` met NULL ; unité annoncée il y a 80 h, délai passé → `{freigegeben:0}`, statut `wartet_freigabe`.
- **R4 :** écrit en M:56-57, R:3, dans le commentaire du lot 2 (20261214160100:37) et en tête de son inverse (`-- ORDRE : celui-ci AVANT l'inverse du lot 1`). Ordre joué dans la contre-épreuve et dans le banc tankbeleg-1201 ⑦.

## Remarques (non bloquantes, fermées par la même correction que D3)
- **R5 — M:175-176.** Si l'INSERT du repère échoue, le déclencheur avale l'erreur (warning). L'ancienne annonce reste alors valable : l'échec laisse passer au lieu de bloquer. → L'empreinte de D3 ferme ce cas.
- **R6 — M:311-323, course voisine de D1.** Une modification validée pendant le SELECT `for update of b skip locked` est revérifiée par Postgres sur la nouvelle version de la ligne. En revanche, la sous-requête sur `geld_lexoffice_frist` (via `frist_ab`, M:189) garde l'ancien instantané, et l'UPDATE ne relit que l'Einspruch. Fenêtre de quelques millisecondes ; ce cas n'est pas démontrable en pglite (une seule connexion). → L'empreinte vérifiée dans le WHERE de l'UPDATE ferme ce cas.

---

## Contre-vérification du correctif D3 (ordre DOK, SYNC 10:25Z) — `z1/auto-geld-1214` @ ed51a09b3b (correctif cdd86d6ee3)

### Verdict : **CONFORME** — D3 fermé ; R5 et R6 fermés par la même empreinte. Trois remarques non bloquantes (R7–R9).

### Ce qui a été lu
- Fichier lu : 20261214160000 (M) à ed51a09b3b.
- `geld_lexoffice_abdruck(b)` (M:220-225) : md5 du statut et des 8 colonnes matérielles. Ce sont exactement celles que surveille le déclencheur (M:194-195). Fonction definer, `search_path ''`, révoquée.
- L'annonce garde l'empreinte (M:359-361).
- `geld_lexoffice_gewarnt_am` exige l'empreinte identique ET `gewarnt_am ≥ frist_ab` (M:230-233). Le SELECT de la Freigabe passe par cette fonction.
- L'UPDATE revérifie l'empreinte sur la ligne qu'il modifie, `x` (M:381). C'est le point R6.
- **Liveness** : une empreinte qui ne correspond plus rend `gewarnt_am` nul. L'unité revient donc dans `v_neu` (M:338-339) et elle est annoncée de nouveau. Rien ne reste bloqué sans annonce.
- Comparé à ce qui part réellement chez Lexoffice (`kern.js:243` : numéro, `beleg_datum`, `betrag`, `kontakt_name`, pièces `datei_ids`) : montant, date, pièces et Bezeichnung sont dans l'empreinte. Exception : voir R7.
- Inverse : `drop function geld_lexoffice_abdruck` ajouté ; tables et lignes gardées.

### Contre-épreuve ULTRA 3 — fonctions RÉELLES, lecteur unique RÉEL (120400, sans le faux du banc)
Monde complet. Annonce posée dans le passé par le **vrai** passage (`geld_lexoffice_auto_freigeben(now() − 99 h)`). Résultat : **6/6 en UTC, 6/6 en Europe/Berlin.**
- **Témoin** : rien n'a changé, donc l'unité part au passage. La chaîne marche : le test n'est pas vide.
- **D3a** : clé `autopilot:geld_1214` retirée, puis `kraftstoff_lexoffice_betrag_folgen('99.99')`, puis clés rallumées.
  - 1er passage : `freigegeben 0`, `angekuendigt 1`.
  - +71 h : 0.
  - Après la nouvelle annonce + 73 h : part, `betrag_gesendet` 99.99.
- **D3b** : clé maîtresse retirée, puis `kraftstoff_lexoffice_zurueckziehen`, puis `kraftstoff_lexoffice_eintragen` d'un AUTRE ticket (77.70, `f-autre`), puis clés rallumées.
  - 1er passage : 0.
  - Après la nouvelle annonce + 73 h : part à 77.70.
- **R5** : clés AN, déclencheur `trg_97` désactivé (repère non écrit), puis `betrag_folgen` → 0. L'empreinte suffit.
- **A→B→A** (clés AUS, 99.99 puis retour à 41.70) : le contenu est identique à l'annonce, donc l'unité part à 41.70. C'est attendu : rien de non annoncé ne part.
- Bancs de la branche à ed51a09b3b (auto-geld-1214 ×4, schon-da-1208, tankbeleg-1201 ; 8 fichiers) : **166/166 en UTC, 166/166 en Europe/Berlin.**

### Remarques (non bloquantes)
- **R7 — `kontakt_name` hors de la ligne.**
  - Ce qui part est `coalesce(bezeichnung, kraftstoff_lexoffice_name(beleg_id))` (033000:66). Quand `bezeichnung` est nulle, le nom vient de l'état Kraftstoff, hors de `kraftstoff_lexoffice_belege` : ni le déclencheur ni l'empreinte ne le voient.
  - Ce n'est pas nouveau, c'est déjà le cas sur le chemin humain. L'annonce ne montre aucun nom, et `name_abweichend` bloque le cas divergent.
  - À savoir seulement.
- **R8 — compteur trompeur.** Le passage rend `angekuendigt = cardinality(v_neu)` (M:396), même quand la cloche du jour est déjà partie et que rien n'est enregistré (annonce reportée au lendemain, comportement voulu). C'est sans danger, car la Freigabe lit `geld_lexoffice_hinweis`. Mais le nombre affiché ou journalisé peut dire « annoncé » à tort. Correctif suggéré : compter les lignes réellement insérées.
- **R9 — banc.** Le commentaire « le lecteur unique d'AUTO n'est pas sur cette branche : un faux » est périmé depuis le merge 727ac4b981. Le faux `autopilot_darf` remplace le vrai dans le monde du banc. L'intégration avec le vrai lecteur n'y est donc pas jouée ; la contre-épreuve ci-dessus la joue (niveau par défaut : la Freigabe part).
- Note de pose : si une version antérieure de 160000 (sans la colonne `abdruck`) avait été posée quelque part, `create table if not exists` n'ajouterait pas la colonne. Selon DOK, rien n'est posé (POSE 3), donc rien à faire.
