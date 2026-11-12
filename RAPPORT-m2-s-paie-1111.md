# RAPPORT M2.s-paie — serveur de la paie et du temps (11.11.2026)

Branche `m2/s-paie-1111`, née de `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09.
Domaines : lohn, zeitbefund, abwesenheit, antraege, bestaetigung. Tout est prouvé en local (vitest + pglite). Aucune lecture du staging ni de la prod.

## 1. Inventaire (base reconstruite, 742 migrations + droits de production)
- 398 tables, 6 vues, 570 policies, 1196 index, 1359 fonctions.
- Mes domaines : 58 tables, ~230 fonctions, 2 vues (`urlaub_stand` security_invoker, rien à dire).
- Ce que l'app appelle VRAIMENT dans mes 5 modules : 7 RPC (`meine_lohnabrechnungen`, `lohn_klaerung_nummer_vergeben`, `ma_status_melden`, `ma_status_lesen`, `woche_bestaetigen`, `schicht_bestaetigen/ablehnen/pendeln`, `eigene_mitarbeiter_id`), 4 lectures de table (`schichten`, `zuweisungen`, `ma_checkin_status`, `app_config`), 1 insertion (`planungs_faelle`). Tout le reste passe par `app_state` (36 clés de paie/temps).

## 2. Fautes (une ligne par faute)
| n° | Objet | Faute | État | Preuve |
|---|---|---|---|---|
| S-PAIE-01 | `app_state_ist_pruefung_garde` (trg_15z, `state:ist`) | LENTEUR : la garde visite toutes les cases à chaque écriture, et pour chaque case changée d'une session Dispo redéroule tout l'ancien document (changées × toutes) | **CORRIGÉE** — migration 20261111420000 (greffe, même jugement) | banc `s-paie-01-ist-garde-pglite.test.js` : rouge sans (code 1), vert avec (code 0) |
| S-PAIE-02 | policy `app_state_einfuegen` (INSERT) | Un profil qui ÉCRIT une clé sans la LIRE peut la CRÉER quand elle n'existe pas encore. Mesuré : le Teamleiter (schreiben.lohn, sans lohn.select) insère `state:azkkorrektur`, `state:azkeinstellungen`, `state:monatsabschluss` ; l'UPDATE, lui, rend 0 ligne | TROUVÉE, pas corrigée par moi : policy générale d'`app_state` → M2.s-droits (via le chef). Fermer = réduire un droit → interrupteur AUS | banc `.rouge` `s-paie-02-insert-ohne-lesen.rouge.test.js` (S_PAIE_ROUGE=1 → code 1) |
| S-PAIE-03 | `app_state_listen_wache` (trg_19) et `app_state_feldprojektion_garde` (trg_17) sur `state:antraege` | LENTEUR : 72 ms sur 94 ms pour UNE demande changée parmi 6 000 (≈ 1 Mo) | ÉTUDIÉE par M2.s-index (09:26Z) : aucune réécriture ne garde exactement le même jugement ; correction STRUCTURELLE (`state:antraege` en lignes, plus une valeur de 1 Mo) → propriétaire du module antraege, M1.c-antraege | banc `.rouge` `s-paie-03-antraege-schreiben-waechter.rouge.test.js` (S_PAIE_ROUGE=1 → code 1) |
| S-PAIE-04 | `state:zeitbefunde`, `state:monatsabschluss` lus en entier par un Mitarbeiter via `app_state_eigen_lesen` | FUITE retrouvée par mon balayage | DÉJÀ ÉCRITE : lot L, 20261111111700 et 111300 (branche a/lot-l-sicherheit-1111). Rien refait | — |
| S-PAIE-05 | `state:ist`, `conf`, `conf2`, `durchfuehrung`, `anwesen` écrits par Kraftstoff / Fuhrpark / Material / LN | droit d'écriture trop large | DÉJÀ ÉCRITE : lot L, 20261111111950 / 111960 (décision 18). Rien refait | — |
| S-PAIE-06 | `app_state_ma_einblenden` (part du Mitarbeiter remise dans la valeur entière, par `app_state_eigen_schreiben`) | LENTEUR QUADRATIQUE : liste à id refondue élément par élément (`aus := aus || …` recopie tout le tableau à chaque tour). Un Mitarbeiter qui dépose UNE demande dans `state:antraege` : 1 000 demandes 0,4 s · 2 000 → 1,6 s · 4 000 → 6,4 s · 6 000 → 15,7 s. Au-delà de quelques milliers, le dépôt dépasse le délai d'une requête | **CORRIGÉE** — migration 20261111420100 (greffe, même résultat) | banc `s-paie-06-ma-einblenden-pglite.test.js` : 3 000 triplets identiques à l'octet, vraie porte identique ; rouge sans (code 1), vert avec (code 0) |
| S-PAIE-07 | tables miroir `ist_zeiten`, `zeitbefunde`, `lohn_klaerungsfaelle` | DROIT TROP LARGE : écrites et SUPPRIMÉES en REST (relevé de M2.s-droits, rejoué) alors que seul le serveur les remplit ; le miroir est lu (`kvl_zeilen`, garde de `state:ist`) ; le Mitarbeiter réécrit sa ligne `ist_zeiten` à côté de la garde | **CORRIGÉE derrière interrupteur AUS** — migration 20261111420200, fiche `docs/schalter/paie-spiegel-nur-server.md` | banc `s-paie-07-spiegel-nur-server-pglite.test.js` : AUS = matrice d'avant case pour case ; EIN = plus aucune écriture directe, lecture inchangée, miroirs toujours remplis ; rouge sans (code 1) |
| S-PAIE-08 | `app_state_eigen_mischen` (la part « teile » renvoyée par une session, fondue dans la valeur entière : `state:sonstige_antraege`, `fuelreq`, `fuhrpark`, `notation`, `verwaltung`) | LENTEUR QUADRATIQUE : `vmap := vmap || …` et `res := res || …` recopient objet et tableau à chaque élément. La fonction seule : 500 entrées 127 ms · 1 000 → 365 ms · 2 000 → 1 277 ms | **CORRIGÉE** — migration 20261111420300 (greffe, même résultat) | banc `s-paie-08-eigen-mischen-pglite.test.js` : 5 specs réelles × 250 entrées identiques (ou même erreur), vraie porte identique ; 2 000 entrées 1 181 → 226 ms ; rouge sans (code 1) |
| S-PAIE-09 | `app_state_pfad_ohne` (moteur des règles « ohne » : montants d'autrui cachés à la lecture, remis du serveur à l'écriture ; appelé une fois par chemin) | LENTEUR QUADRATIQUE : branche liste, l'entrée d'avant cherchée en relisant TOUTE la liste pour chaque entrée, et sortie recopiée à chaque entrée ; branche objet, sortie recopiée à chaque clé. Un Teamleiter qui change UN champ d'un Antrag dans `state:sonstige_antraege` : 1 000 → 3,9 s · 2 000 → 15 s | **CORRIGÉE** — migration 20261111420400 (greffe, même résultat) | banc `s-paie-09-pfad-ohne-pglite.test.js` : tous les chemins « ohne » réels × 14 valeurs au hasard, lecture et écriture, identiques (ou même erreur) ; vraie porte Teamleiter identique ; règle de `sonstige_antraege` sur 2 000 Anträge 15 337 → 605 ms ; rouge sans (code 1) |
| S-PAIE-10 | `app_state_vorschuss_garde` (trg_17) et `app_state_ma_tausch_garde` (trg_15), à chaque écriture de `state:sonstige_antraege` | LENTEUR QUADRATIQUE : l'entrée d'avant cherchée en relisant la liste pour chaque entrée ; « un Vorschuss accordé ne sort pas » et « Tausch nouveau ? » relisent une liste entière par entrée. Les deux gardes seules, dépôt d'un Mitarbeiter dans 2 000 Anträge : 1 331 ms | **CORRIGÉE** — migration 20261111420500 (greffe, même jugement) | banc `s-paie-10-sonstige-gardes-pglite.test.js` : 240 écritures au hasard × 4 rôles, même acceptation ou même erreur (157 ok, 76 refus Vorschuss, 7 refus Tausch) ; 2 000 Anträge 1 331 → 76 ms ; rouge sans (code 1) |

Pas une faute (vérifié, laissé) :
- `state:zeitbefunde` et le statut de `state:monatsabschluss` lus par tous les profils Dispo : c'est la décision W4 du 27.10 (« heures et sources pour tous »), et par analogie avec les décisions 13 et 19 (« on ne cache rien »).
- Les policies `*_kein_loeschen` sont RESTRICTIVE : aucun DELETE sur les clôtures (`monatsabschluesse`, `wochen_abschluesse`, `buero_monatsabschluss`, leurs journaux).
- Aucune fonction de mes domaines n'est exécutable par `anon` ; toutes les SECURITY DEFINER ont un `search_path` fixé.
- Idempotence : `woche_bestaetigen` et `schicht_*` passent par `log_event` + `event_idempotenz` (rejeu = `bereits_verarbeitet`) ; `lohn_klaerung_nummer_vergeben` rend le même numéro pour le même cas (verrou consultatif par mois) ; `ma_status_melden` est un upsert qui ne réécrit jamais une heure déjà posée.
- Index des filtres envoyés par l'app : `schichten.source_key` (unique), `zuweisungen (schicht_id, mitarbeiter_id)` (unique), `ma_checkin_status (profile_id, zuweisung_ref)` (clé), `ma_checkin_status.updated_at` (tri de `ma_status_lesen`) : tous présents.

## 3. Chiffres avant / après (PGlite : la FORME du travail, pas les ms du staging)
S-PAIE-01 — écriture de `state:ist` (20 000 cases ≈ 800 Ko), session Dispo, par la vraie porte (UPDATE REST, tous les déclencheurs) :
| cas | avant | après |
|---|---|---|
| 1 case changée | 250 ms | 104 ms |
| 30 cases changées | 3 434 ms | 119 ms |
| 30 cases neuves | 3 358 ms | 117 ms |
Même jugement : 400 écritures tirées au hasard (graine fixe ; Mitarbeiter, Dispo avec et sans `sonder.zeit_abrechnen` ; les 5 refus de la garde, Meldung gardée 22 fois, 39 déplacements purs) → même code, même message, même valeur écrite dans les deux mondes ; plus 60 écritures par la vraie porte.

## 4. Mesures brutes (base à volume : 300 Mitarbeiter, clés de 0,1 à 1 Mo)
- Matrice 16 rôles × 36 clés (lesbar / schreibbar / part) : faite ; les seuls écarts sont S-PAIE-02, -04, -05.
- INSERT d'une clé ABSENTE, par rôle (droits de production) : `state:azkkorrektur`, `state:azkeinstellungen`, `state:monatsabschluss` → OK pour administrator, geschaeftsfuehrung, lohn ET teamleiter ; 42501 pour les autres. UPDATE des mêmes clés par le Teamleiter : 0 ligne.
- Écriture REST d'une case, tous déclencheurs (ms PGlite) : antraege 97 · zeitbefunde 26 · lohn 24 · lohnklaerung 9 · sonstige_antraege 15 · conf2 39 · ist 183 (avant S-PAIE-01) · monatsabschluss 14.
- Lectures : `app_state_eigen_lesen` Mitarbeiter — antraege 67, conf2 67, ist 30 ; `meine_lohnabrechnungen` 2 ; `lohnmonat_geschlossen` 7 ; `lohn_klaerung_nummer_vergeben` 6.

## 5. Migrations (plage 20261111420000–420999)
| numéro | sujet | interrupteur |
|---|---|---|
| 20261111420000 | S-PAIE-01 : la garde de `state:ist` ne parcourt que les cases changées (greffe) | aucun : rien n'est réduit, aucun calcul changé (prouvé par le banc) |
| 20261111420100 | S-PAIE-06 : `app_state_ma_einblenden`, la liste à id en une requête (greffe) | aucun : même résultat à l'octet (prouvé par le banc) |
| 20261111420200 | S-PAIE-07 : policies RESTRICTIVE INSERT/UPDATE/DELETE sur les 3 miroirs + `s_paie_spiegel_rest_offen()` | **`read_from.paie_spiegel_nur_server`**, AUS par défaut (fiche `docs/schalter/paie-spiegel-nur-server.md`) |
| 20261111420300 | S-PAIE-08 : `app_state_eigen_mischen`, branche liste sans recopie (greffe, 7 motifs) | aucun : même résultat (prouvé par le banc) |
| 20261111420400 | S-PAIE-09 : `app_state_pfad_ohne`, table id → entrée d'avant bâtie une fois, sorties sans recopie (greffe, 3 motifs) | aucun : même résultat, mêmes refus (prouvé par le banc) |
| 20261111420500 | S-PAIE-10 : `app_state_vorschuss_garde` + `app_state_ma_tausch_garde`, tables d'ids bâties une fois (greffes, 4 + 2 motifs) | aucun : même jugement (prouvé par le banc) |
Posée nulle part. C'est A.mig qui pose.

## 6. Bancs
| banc | commande | code |
|---|---|---|
| `src/__tests__/m2-s-paie/s-paie-01-ist-garde-pglite.test.js` (3 tests) | `npx vitest run src/__tests__/m2-s-paie` | 0 |
| le même, sans la migration | `S_PAIE_ROT=1 npx vitest run src/__tests__/m2-s-paie` | 1 (③ tombe : voulu) |
| voisins : `audit-g2`, `ext20`, `srv-app-state-declencheurs`, `hygiene-base`, `w4/migrationen-versionen-eindeutig`, `w4/w4-reihenfolge-31-32-pglite` (14 fichiers, 149 tests) | `npx vitest run <ces chemins>` | 0 |
| `.rouge` S-PAIE-02 et S-PAIE-03 (sautés par défaut) | `S_PAIE_ROUGE=1 npx vitest run src/__tests__/m2-s-paie/*.rouge.test.js` | 1 (voulu : fautes ouvertes chez M2.s-droits / M2.s-index) |
| `s-paie-08-eigen-mischen-pglite.test.js` | `npx vitest run src/__tests__/m2-s-paie/s-paie-08-eigen-mischen-pglite.test.js` | 0 ; `S_PAIE_ROT=1` → 1 (voulu) |
| `s-paie-09-pfad-ohne-pglite.test.js` (4 tests) | `npx vitest run src/__tests__/m2-s-paie/s-paie-09-pfad-ohne-pglite.test.js` | 0 ; `S_PAIE_ROT=1` → 1 (③ : 13 832 ms contre 14 311, voulu) |
| `s-paie-10-sonstige-gardes-pglite.test.js` (3 tests) | `npx vitest run src/__tests__/m2-s-paie/s-paie-10-sonstige-gardes-pglite.test.js` | 0 ; `S_PAIE_ROT=1` → 1 (② : 1 390 ms contre 1 405, voulu) |

## RENDU — wagon 1 (S-PAIE-01)
- Branche : `m2/s-paie-1111` — tête : voir `git log -1` (commit « wagon 1 »).
- Sur `origin/coord/train-ecrans-5` : devant 494, derrière 0 (la branche part de la candidate du train 30 @2a8b95bc09, pas encore poussée sur le train ; mes commits propres : 2).
- `git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` : propre (aucun conflit).
- Fichiers (tous neufs) : `supabase/migrations/20261111420000_s_paie_01_ist_garde_nur_geaenderte_zellen.sql` · `src/__tests__/m2-s-paie/` (3 bancs) · `RAPPORT-m2-s-paie-1111.md`.
- Bancs joués : `npx vitest run src/__tests__/m2-s-paie` → code 0 (3 verts, 4 sautés = les `.rouge`) ; `S_PAIE_ROT=1 …` → code 1 (voulu) ; voisins (audit-g2, ext20, srv-app-state-declencheurs, hygiene-base, w4/migrationen-versionen-eindeutig, w4/w4-reihenfolge-31-32-pglite : 14 fichiers, 149 tests) → code 0.
- Migration : 20261111420000 (à poser par A.mig, staging puis prod). Greffe sur `app_state_ist_pruefung_garde` ; aucune donnée touchée ; idempotente.
- Interrupteur : aucun (rien n'est réduit, aucun calcul changé : prouvé par 400 + 60 écritures jugées à l'identique).
- À SAVOIR pour l'assembleur : le banc de A `w4/w4-reihenfolge-31-32-pglite` et le registre `ausstehend` du manifeste ne connaissent pas encore 420000 ; ils sont verts ici sans y toucher. Le lot L (111950) réécrit `app_state_dispo_schreib_urteil`, pas ma fonction : pas de collision.
- Fautes pour d'autres : S-PAIE-02 → M2.s-droits, S-PAIE-03 → M2.s-index (bancs `.rouge` sur cette branche).

## 7. Vérifié sans faute (lecture, pas de banc lourd — jauge du compte en alerte)
- `woche_bestaetigen` : la boucle part de `zuweisungen_mitarbeiter_idx` (un seul Mitarbeiter), le filtre de semaine (`extract(isoyear/week)`) ne s'applique qu'à ses propres Schichten : pas d'index à ajouter.
- `meine_lohnabrechnungen` : lit `state:lohn` entier (7 200 lignes mesurées : 2 ms). Acceptable ; à revoir seulement si la clé grossit d'un ordre de grandeur.
- FK sans index des tables lohn_* / urlaub_* / sonstige_antraege / zeitbefunde (53, presque toutes `created_by`/`*_von` → profiles) : l'app ne filtre jamais par ces colonnes (elle lit par `app_state`), et aucun DELETE n'est permis sur ces tables. Pas une lenteur réelle ; pas de migration.
- Le lot L (a/lot-l-sicherheit-1111) ne touche pas `app_state_ist_pruefung_garde` : la greffe 420000 ne collisionne pas avec lui.

## 8. Commits
Mes deux commits poussés (80476d90d5, e75cc620c1) portent une ligne de co-auteur avec un nom de modèle : consigne du chef reçue après coup (03:52Z relayée, lue 09:06Z). Ils ne sont PAS réécrits (pas de force-push). Les commits suivants n'en portent plus.

## POINT D'ARRÊT
Wagon 1 (S-PAIE-01, migration 20261111420000) RENDU au chef par le bus à 04:18Z (id 20261111T041820Z-M2_s-paie-M2_chef-serveur-1tmw), tête e75cc620c1, banc vert, aucun interrupteur, aucun calcul de paie changé. Fautes S-PAIE-02 (→ M2.s-droits) et S-PAIE-03 (→ M2.s-index) prouvées par bancs `.rouge`, transmises dans le même RENDU.
Arrêté : le profilage des écritures « part » du Mitarbeiter (`app_state_eigen_schreiben` sur antraege, conf2, ist, sonstige_antraege) — trop lourd pour la jauge (coupé à 30 min). Reprise possible quand la jauge revient (20:00Z) : brouillon prêt hors dépôt.
Reste à regarder ensuite : gardes `app_state_antraege_ma_garde`, `app_state_vorschuss_garde`, `lohnklaerung_nur_die_antwort` à volume ; miroirs `kvs_*` de la paie.

### Relève annulée (09:13Z)
L'ordre « sauvegarde et arrête-toi » venait d'un chef serveur en doublon ; M2 (coordinateur, session vérifiée dans annuaire/M2.md) l'a annulé : je reste M2.s-paie et je continue.

## RENDU — wagon 1 (S-PAIE-01), à A (ordre de M2, 09:13Z)
- Train 30 (`origin/coord/train-ecrans-5` @7e8b6d789) fusionné par merge (4a2d4ba22), sans conflit. Après fusion : derrière 0.
- Bancs rejoués sur la tête fusionnée : `npx vitest run src/__tests__/m2-s-paie` → 0 ; `S_PAIE_ROT=1 … s-paie-01-ist-garde-pglite.test.js` → 1 (voulu) ; `w4/migrationen-versionen-eindeutig` + `w4/w4-reihenfolge-31-32-pglite` → 0.
- Migration : 20261111420000 (greffe sur `app_state_ist_pruefung_garde`, idempotente, aucune donnée touchée). Aucun interrupteur. Aucun calcul de paie changé, aucun droit réduit.

## 9. Reçu d'autres fenêtres
- M2.s-realtime (INFO, 09:11Z) : `src/modules/lohn/repository.js:103` (tUpsertConfig) écrit `app_config.lohn_konfig` en entier ; deux postes Lohn qui changent deux réglages en même temps, et le second efface le premier dans le miroir `app_config`. C'est du JS du module lohn : propriétaire M1.c-lohn1/2, pas moi. Côté serveur, le modèle de lecture reste le KV versionné (`state:lohnkonfig`, compare-and-swap) : rien à corriger en SQL.

## RENDU — wagon 2 (S-PAIE-06)
- Migration : 20261111420100 (greffe du bloc « ids » de `app_state_ma_einblenden`, idempotente, aucune donnée touchée, droits inchangés ; motif absent → P0001, rien changé).
- Effet : même résultat à l'octet ; aucun droit, aucun calcul de paie → aucun interrupteur.
- Gain (PGlite) : un dépôt de demande par un Mitarbeiter, la fonction seule à 6 000 demandes 15,7 s ; le banc ③ (3 000 demandes, vraie porte) exige après ≤ 1/5 d'avant : vert.
- Bancs, codes nus :
  `npx vitest run src/__tests__/m2-s-paie` → 0 (6 verts, 4 sautés = `.rouge`)
  `S_PAIE_ROT=1 npx vitest run src/__tests__/m2-s-paie/s-paie-06-ma-einblenden-pglite.test.js` → 1 (voulu)
  voisins du chemin d'écriture Mitarbeiter (droits-fuites, k1, k4/material-rueckgabe, miet-material, sans-collision, lot-b-1111, umzug-u6/d6-ma-eigen, ma-heute-srv, umzug/kern-eigen-wache, qcm/los-r1b-urlaubkonto, lot-c : 57 fichiers, 631 tests) → 1, seul rouge `droits-fuites/b1-kosten-perf-pglite` (banc de TEMPS de la lecture, sous charge parallèle) ; rejoué seul deux fois → 0 et 0.

## RENDU — wagon 3 (S-PAIE-07)
- Migration : 20261111420200 — policies RESTRICTIVE (INSERT, UPDATE, DELETE) sur `ist_zeiten`, `zeitbefunde`, `lohn_klaerungsfaelle`, jugées par `s_paie_spiegel_rest_offen()`. Idempotente, aucune donnée touchée.
- Interrupteur : `read_from.paie_spiegel_nur_server`, AUS par défaut = rien ne change (prouvé case pour case). EIN retire des écritures REST directes qu'aucun écran n'utilise (liste par rôle dans la fiche). A bascule après preuve en staging.
- Effet sur la paie : aucun calcul changé ; EIN protège les données de temps contre l'écriture et la suppression hors du chemin gardé.
- Bancs, codes nus : `npx vitest run src/__tests__/m2-s-paie src/__tests__/w4/migrationen-versionen-eindeutig.test.js src/__tests__/w4/w4-reihenfolge-31-32-pglite.test.js src/__tests__/droits-fuites/matrix-16-pglite.test.js` → 0 (21 verts, 4 sautés = `.rouge`) ; `S_PAIE_ROT=1 npx vitest run src/__tests__/m2-s-paie/s-paie-07-spiegel-nur-server-pglite.test.js` → 1 (voulu).

## RENDU — wagon 4 (S-PAIE-08 + S-PAIE-09), à M2.chef-serveur (ordre de le propriétaire 10:00Z) et A
- Migrations : 20261111420300 (`app_state_eigen_mischen`), 20261111420400 (`app_state_pfad_ohne`). Greffes sur le corps en place, motifs mot pour mot (sinon P0001, rien changé), idempotentes, aucune donnée touchée. Interrupteur : aucun (rien réduit, aucun calcul changé).
- Bancs : s-paie-08 code 0, rouge 1 ; s-paie-09 code 0, rouge 1.
- Chiffres : mischen 2 000 entrées 1 181 → 226 ms ; règle « ohne » de `sonstige_antraege` 2 000 Anträge 15 337 → 605 ms.
- Manifeste « ausstehend » : 420000, 420100, 420200, 420300, 420400 — posées nulle part, A.mig pose.

## RENDU — wagon 5 (S-PAIE-10)
- Migration 20261111420500 : greffes sur `app_state_vorschuss_garde` et `app_state_ma_tausch_garde`. Idempotente, aucune donnée touchée. Interrupteur : aucun.
- Banc s-paie-10 : 0 ; rouge 1. Les deux gardes seules, 2 000 Anträge : 1 331 → 76 ms.
- Manifeste « ausstehend » : + 420500.

## Bancs voisins (11.11, après 420400 et 420500)
- 136 fichiers qui passent par les règles « ohne » (`eigen_lesen` / `eigen_schreiben` / `pfad_ohne`) : 134 verts, **2 rouges** (code 1) — `lot-c/eigen-lesen-schnell-pglite.test.js` ④ et `lot-f-lesen-1111/eigen-viele-eintraege-pglite.test.js` ②. Les deux sont **verts sans 420400** (code 0, rejoué seuls, migration retirée puis remise).
  Cause : ils mesurent que LEUR raccourci est plus rapide que le chemin d'avant par `app_state_pfad_ohne` ; 420400 rend ce chemin d'avant linéaire (lot-f : AUS 194 ms → ≈ 72 ms ; EIN reste ≈ 90 ms). Résultats identiques (leurs tests d'égalité restent verts) ; seule la comparaison de vitesse tombe. Rien n'est plus lent qu'avant. Je ne touche pas leurs bancs (pas mes fichiers, on ne monte pas une borne) → décision au chef : 420400 attend, ou les propriétaires de lot C / lot F mesurent leur « vorher » sans la greffe S-PAIE-09.
- 36 fichiers qui passent par `state:sonstige_antraege` et ses gardes : 36 verts, 876 tests, code 0.

## POINT D'ARRÊT (après wagon 5)
Wagons 1–5 rendus (420000–420500). Ouvert : 420400 face aux bancs lot-c ④ / lot-f ② (ci-dessus, décision du chef). Ma liste de lenteurs de la paie et du temps est vide : `state:lohnklaerung` (Einsatzleitung) est sans faute (25P02 de ma mesure = mon décor ; 42501 réel ; réponse correcte 32 ms). Numéros libres : 20261111420600 à 420999. Brouillons hors dépôt (scratchpad de session : copies de corps SQL et scripts de mesure, rien de livrable). La place peut être rendue à M2.


### (point d'arrêt après wagon 3)
Wagons 1, 2, 3 rendus à A (420000, 420100, 420200). Mesure après 420100 : dépôt d'une demande par un Mitarbeiter dans 6 000 demandes ≈ 15 s → 285 ms (vraie porte). Reste : `state:sonstige_antraege` déposé par un Mitarbeiter = 3,2 s à 2 000 entrées (chemin « teile » / `app_state_eigen_mischen`, pas le même que 420100) ; `state:lohnklaerung` écrit par l'Einsatzleitung (une 25P02 vue dans ma mesure, à reproduire proprement). Numéros libres : 20261111420300 à 420999.

### (point d'arrêt après wagon 2)
Wagons 1 (420000) et 2 (420100) rendus à A. Ensuite, toujours sans gros banc en boucle : `state:sonstige_antraege` déposé par un Mitarbeiter = 2,9 s à 2 000 entrées (dont ≈ 1,2 s pour `trg_15_app_state_ma_tausch` + `trg_17_app_state_vorschuss`) — à mesurer après 420100 ; `state:lohnklaerung` écrit par l'Einsatzleitung (réponse) : une erreur 25P02 vue dans ma mesure, à reproduire proprement ; miroirs `kvs_*`. Numéros libres : 20261111420200 à 420999.
### (ancien point d'arrêt, 09:20Z)
Wagon 1 rendu à A. Ensuite (sans gros banc en boucle tant que la jauge est en alerte) : gardes `app_state_antraege_ma_garde`, `app_state_vorschuss_garde`, `lohnklaerung_nur_die_antwort` à volume ; miroirs `kvs_*` de la paie. Numéros libres : 20261111420100 à 420999.
