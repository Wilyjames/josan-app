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
| S-PAIE-03 | `app_state_listen_wache` (trg_19) et `app_state_feldprojektion_garde` (trg_17) sur `state:antraege` | LENTEUR : 43 ms + 31 ms sur 97 ms pour UNE demande changée parmi 6 000 (≈ 1 Mo) | TROUVÉE, pas à moi : machinerie générale d'`app_state` → M2.s-index (via le chef) | banc `.rouge` `s-paie-03-antraege-schreiben-waechter.rouge.test.js` (S_PAIE_ROUGE=1 → code 1 : 94 ms, dont 72 pour les deux gardiens) |
| S-PAIE-04 | `state:zeitbefunde`, `state:monatsabschluss` lus en entier par un Mitarbeiter via `app_state_eigen_lesen` | FUITE retrouvée par mon balayage | DÉJÀ ÉCRITE : lot L, 20261111111700 et 111300 (branche a/lot-l-sicherheit-1111). Rien refait | — |
| S-PAIE-05 | `state:ist`, `conf`, `conf2`, `durchfuehrung`, `anwesen` écrits par Kraftstoff / Fuhrpark / Material / LN | droit d'écriture trop large | DÉJÀ ÉCRITE : lot L, 20261111111950 / 111960 (décision 18). Rien refait | — |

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
Posée nulle part. C'est A.mig qui pose.

## 6. Bancs
| banc | commande | code |
|---|---|---|
| `src/__tests__/m2-s-paie/s-paie-01-ist-garde-pglite.test.js` (3 tests) | `npx vitest run src/__tests__/m2-s-paie` | 0 |
| le même, sans la migration | `S_PAIE_ROT=1 npx vitest run src/__tests__/m2-s-paie` | 1 (③ tombe : voulu) |
| voisins : `audit-g2`, `ext20`, `srv-app-state-declencheurs`, `hygiene-base`, `w4/migrationen-versionen-eindeutig`, `w4/w4-reihenfolge-31-32-pglite` (14 fichiers, 149 tests) | `npx vitest run <ces chemins>` | 0 |
| `.rouge` S-PAIE-02 et S-PAIE-03 (sautés par défaut) | `S_PAIE_ROUGE=1 npx vitest run src/__tests__/m2-s-paie/*.rouge.test.js` | 1 (voulu : fautes ouvertes chez M2.s-droits / M2.s-index) |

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

## POINT D'ARRÊT (09:20Z)
Wagon 1 rendu à A. Ensuite (sans gros banc en boucle tant que la jauge est en alerte) : gardes `app_state_antraege_ma_garde`, `app_state_vorschuss_garde`, `lohnklaerung_nur_die_antwort` à volume ; miroirs `kvs_*` de la paie. Numéros libres : 20261111420100 à 420999.
