# Chaîne des migrations de la pose n — audit (fenêtre DOSSIER, 19.12.2026)

Généré par `node scripts/migrations-pose-n/audit.mjs --base HEAD --mit origin/reprise/rouges-403-1218 --mit origin/reprise/raccord-zwei-tabs-c1-1218 --mit origin/reprise/dossier-r6-zwei-tabs-1218 --rejouer` (lecture git seule, aucune base, aucun réseau).

- Base : `HEAD` @ 6c9373a01f
- + branche `origin/reprise/rouges-403-1218` @ 17df74ae46
- + branche `origin/reprise/raccord-zwei-tabs-c1-1218` @ 776343a956
- + branche `origin/reprise/dossier-r6-zwei-tabs-1218` @ 50213c418f
- Prod : registre `supabase/baseline/manifest-produktion.json` (à la base) — 1600 versions, dernière **20261218160000**.
- Nouvelles (hors registre de prod), dans l'ordre de pose : **23**

| # | Migration | Origine | Défauts |
|---|---|---|---|
| 1 | `20261218170000_v2_signal_marken.sql` | base | — |
| 2 | `20261218200000_v2_ueberwachung.sql` | base | — |
| 3 | `20261218450000_bereich_stopp.sql` | base | — |
| 4 | `20261218460000_jumeau_katalog_vertretungrpc.sql` | base | — |
| 5 | `20261218470000_abwesenheit_fremd_maid.sql` | base | — |
| 6 | `20261218490000_v2_entscheidungsdossier.sql` | base | — |
| 7 | `20261218500000_v2_ereignisse_r10.sql` | base | — |
| 8 | `20261218510000_v2_buero_offen.sql` | base | — |
| 9 | `20261218520000_v2_erinnerung_sofort_l3.sql` | base | — |
| 10 | `20261218525000_v2_befund_l2.sql` | base | — |
| 11 | `20261218530000_vernetzung_folgen_deutsch.sql` | base | — |
| 12 | `20261218531000_v2_klassen_nachtrag.sql` | base | — |
| 13 | `20261218540000_v2_dossier_wohnort.sql` | base | — |
| 14 | `20261218540100_v2_dossier_messung.sql` | base | — |
| 15 | `20261218540200_v2_dossier_vorpruefung.sql` | base | — |
| 16 | `20261218540300_v2_ticks_datum_sicher.sql` | base | — |
| 17 | `20261218550000_v2_dossier_zweiter.sql` | base | — |
| 18 | `20261218560000_fix_403_rest.sql` | reprise/rouges-403-1218 | 2 |
| 19 | `20261218570000_v2_dossier_zweiter_entscheider.sql` | base | — |
| 20 | `20261218580000_selbst_rueckgaengig_version.sql` | reprise/raccord-zwei-tabs-c1-1218 | 1 |
| 21 | `20261218581000_vernetzung_rueckgaengig_reservieren.sql` | reprise/raccord-zwei-tabs-c1-1218 | 1 |
| 22 | `20261218590000_v2_dossier_zwei_tabs.sql` | reprise/dossier-r6-zwei-tabs-1218 | 3 |
| 23 | `20261219503600_v2_chat_ereignis.sql` | base | 1 |

## Rejeu PGlite (inverse de chaque nouvelle migration, dans une transaction annulée)

Chaîne entière jouée (1623 migrations).

| Migration | Fonctions changées par la migration | Défauts au rejeu |
|---|---|---|
| `20261218170000_v2_signal_marken.sql` | 2 | — |
| `20261218200000_v2_ueberwachung.sql` | 4 | — |
| `20261218450000_bereich_stopp.sql` | 6 | — |
| `20261218460000_jumeau_katalog_vertretungrpc.sql` | 0 | — |
| `20261218470000_abwesenheit_fremd_maid.sql` | 1 | — |
| `20261218490000_v2_entscheidungsdossier.sql` | 8 | — |
| `20261218500000_v2_ereignisse_r10.sql` | 2 | — |
| `20261218510000_v2_buero_offen.sql` | 2 | — |
| `20261218520000_v2_erinnerung_sofort_l3.sql` | 2 | — |
| `20261218525000_v2_befund_l2.sql` | 2 | — |
| `20261218530000_vernetzung_folgen_deutsch.sql` | 0 | — |
| `20261218531000_v2_klassen_nachtrag.sql` | 0 | — |
| `20261218540000_v2_dossier_wohnort.sql` | 1 | — |
| `20261218540100_v2_dossier_messung.sql` | 4 | — |
| `20261218540200_v2_dossier_vorpruefung.sql` | 4 | — |
| `20261218540300_v2_ticks_datum_sicher.sql` | 4 | — |
| `20261218550000_v2_dossier_zweiter.sql` | 5 | — |
| `20261218560000_fix_403_rest.sql` | 9 | 1 |
| `20261218570000_v2_dossier_zweiter_entscheider.sql` | 1 | — |
| `20261218580000_selbst_rueckgaengig_version.sql` | 1 | — |
| `20261218581000_vernetzung_rueckgaengig_reservieren.sql` | 2 | — |
| `20261218590000_v2_dossier_zwei_tabs.sql` | 3 | — |
| `20261219503600_v2_chat_ereignis.sql` | 3 | — |

## Défauts (propriétaire)

« fusion (COORD) » = l'élément est sur la branche de la migration, il manque seulement à la base : à unir à la fusion. Sinon : l'auteur du commit qui a ajouté la migration.

| Migration | Point | Défaut | À faire par |
|---|---|---|---|
| `20261218560000_fix_403_rest.sql` | NACH | dans NACH de sa branche, pas à la base (à unir à la fusion) | fusion (COORD) |
| `20261218560000_fix_403_rest.sql` | ETAT | fix:403_rest_1218 : entrée sur sa branche, pas à la base (à unir à la fusion) | fusion (COORD) |
| `20261218580000_selbst_rueckgaengig_version.sql` | NACH | dans NACH de sa branche, pas à la base (à unir à la fusion) | fusion (COORD) |
| `20261218581000_vernetzung_rueckgaengig_reservieren.sql` | NACH | dans NACH de sa branche, pas à la base (à unir à la fusion) | fusion (COORD) |
| `20261218590000_v2_dossier_zwei_tabs.sql` | SANS_AUCH | dans la liste de sa branche, pas encore à la base (à unir à la fusion) | fusion (COORD) |
| `20261218590000_v2_dossier_zwei_tabs.sql` | NACH | dans NACH de sa branche, pas à la base (à unir à la fusion) | fusion (COORD) |
| `20261218590000_v2_dossier_zwei_tabs.sql` | ETAT | fix:v2_dossier_zwei_tabs_1218 : entrée sur sa branche, pas à la base (à unir à la fusion) | fusion (COORD) |
| `20261219503600_v2_chat_ereignis.sql` | ETAT | zwilling:chat_ereignis_1219 lue par la migration, sans entrée ETAT-CIBLE | COMPTE2 @cc0e8ad3db (base) |
| `20261218560000_fix_403_rest.sql` | SANS_AUCH | redéfinit (rejeu) 9 fonction(s) ; dans la liste de sa branche, pas à la base (à unir à la fusion) | fusion (COORD) |

## À trancher (pas comptés comme défauts)

- `20261219503600_v2_chat_ereignis.sql` : zwilling_chat_ereignis_an() née ici, laissée par l'inverse
- `20261219503600_v2_chat_ereignis.sql` : zwilling_chat_ereignis_an() née ici, laissée par l'inverse (rejeu)

## Tranchés (banc g6)

- `20261218470000_abwesenheit_fremd_maid.sql` : g6-inverse-gardes vert sans elle (10/10 UTC+Berlin sur n-essai 2dabda9b7e, 19.12) : app_state_ma_eintrag_eigen vient de W4 (20261027035900/050000), hors du monde int5/int6 que SANS_AUCH protège ; son inverse rend l'état d'avant (rejeu).

## Détail par migration

### 20261218170000_v2_signal_marken.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : v2_signal_profil_meins(text) née ici, retirée par l'inverse
- ✓ corps : v2_signal_marken_vorwaerts() née ici, retirée par l'inverse
- ✓ NACH
- ✓ KLASSE : v2_signal_marken

### 20261218200000_v2_ueberwachung.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : v2_ueberwachung_an() née ici, retirée par l'inverse
- ✓ corps : zwilling_fakten_melden(text,text[],jsonb) ← 20261213730000_n4_zwilling_objekt_material.sql
- ✓ corps : zwilling_fakten_ende_setzen() née ici, retirée par l'inverse
- ✓ corps : zwilling_ueberwachung_stand() née ici, retirée par l'inverse
- ✓ SANS_AUCH : redéfinit zwilling_fakten_melden
- ✓ NACH
- ✓ ETAT : concept:v2_ueberwachung_1218
- ✓ KLASSE : zwilling_melde_puls
- ✓ R33 : lit une clé concept:v2_, nommée dans la liste de r33-recette

### 20261218450000_bereich_stopp.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : zwilling_bereich_stopp_an() née ici, retirée par l'inverse
- · corps : vernetzung_stufe(text,text,text,text,text,int) rendue par RENOMMAGE (corps d'avant gardé sous un autre nom) — non comparable à l'octet ici, le banc de la migration tranche
- ✓ corps : zwilling_bereich_stopp_setzen(text,text) née ici, retirée par l'inverse
- ✓ corps : zwilling_bereich_stopp_aufheben(text,text) née ici, retirée par l'inverse
- ✓ corps : zwilling_bereich_stopp_lesen() née ici, retirée par l'inverse
- ✓ SANS_AUCH : redéfinit vernetzung_stufe
- ✓ NACH
- ✓ ETAT : planspiel:pupitre_stopp_1217
- ✓ KLASSE : zwilling_bereich_stopp

### 20261218460000_jumeau_katalog_vertretungrpc.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ NACH

### 20261218470000_abwesenheit_fremd_maid.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ NACH
- ✓ ETAT : fix:abwesenheit_fremd_maid_1218

### 20261218490000_v2_entscheidungsdossier.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : v2_dossier_an() née ici, retirée par l'inverse
- ✓ corps : v2_dossier_paie(text) née ici, retirée par l'inverse
- ✓ corps : v2_dossier_verbotene_schluessel(jsonb) née ici, retirée par l'inverse
- ✓ corps : v2_dossier_zeile(public.zwilling_entscheidungen) née ici, retirée par l'inverse
- ✓ corps : zwilling_entscheidung_speichern(text,text,jsonb,jsonb,jsonb) née ici, retirée par l'inverse
- ✓ corps : zwilling_entscheidung_entscheiden(text,text,text,uuid) née ici, retirée par l'inverse
- ✓ corps : zwilling_entscheidung_verwerfen(text,text) née ici, retirée par l'inverse
- ✓ corps : zwilling_entscheidungen_lesen(text) née ici, retirée par l'inverse
- ✓ NACH
- ✓ ETAT : concept:v2_dossier_1218
- ✓ KLASSE : zwilling_entscheidungen
- ✓ R33 : lit une clé concept:v2_, nommée dans la liste de r33-recette

### 20261218500000_v2_ereignisse_r10.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : v2_ereignisse_r10_an() née ici, retirée par l'inverse
- ✓ corps : v2_ereignisse_r10_ticken(timestamptz) née ici, retirée par l'inverse
- ✓ NACH
- ✓ ETAT : concept:v2_ereignisse_r10_1218
- ✓ R33 : lit une clé concept:v2_, nommée dans la liste de r33-recette

### 20261218510000_v2_buero_offen.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : v2_zwilling_echt_an() née ici, retirée par l'inverse
- ✓ corps : zwilling_buero_offen_lesen() née ici, retirée par l'inverse
- ✓ NACH
- ✓ ETAT : concept:v2_zwilling_echt_1218
- ✓ R33 : lit une clé concept:v2_, nommée dans la liste de r33-recette

### 20261218520000_v2_erinnerung_sofort_l3.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : v2_erinnerung_sofort_an() née ici, retirée par l'inverse
- ✓ corps : v2_erinnerung_sofort_zurueckziehen() née ici, retirée par l'inverse
- ✓ NACH
- ✓ ETAT : concept:v2_erinnerung_sofort_1218
- ✓ R33 : lit une clé concept:v2_, nommée dans la liste de r33-recette

### 20261218525000_v2_befund_l2.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : v2_befund_l2_an() née ici, retirée par l'inverse
- ✓ corps : v2_befund_l2_ticken(timestamptz) née ici, retirée par l'inverse
- ✓ NACH
- ✓ ETAT : concept:v2_befund_l2_1218
- ✓ R33 : lit une clé concept:v2_, nommée dans la liste de r33-recette

### 20261218530000_vernetzung_folgen_deutsch.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ NACH

### 20261218531000_v2_klassen_nachtrag.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ NACH

### 20261218540000_v2_dossier_wohnort.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : v2_dossier_verbotene_schluessel(jsonb) ← 20261218490000_v2_entscheidungsdossier.sql
- ✓ SANS_AUCH : redéfinit v2_dossier_verbotene_schluessel
- ✓ NACH
- ✓ ETAT : v2audit:g6_wohnort_1218

### 20261218540100_v2_dossier_messung.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : v2_dossier_messung_an() née ici, retirée par l'inverse
- ✓ corps : v2_dossier_messung_zeile(public.zwilling_entscheidung_messungen) née ici, retirée par l'inverse
- ✓ corps : zwilling_entscheidung_messen(text,text,text,text,text) née ici, retirée par l'inverse
- ✓ corps : zwilling_entscheidung_messungen_lesen(text[]) née ici, retirée par l'inverse
- ✓ NACH
- ✓ ETAT : v2audit:g3_messung_1218
- ✓ KLASSE : zwilling_entscheidung_messungen

### 20261218540200_v2_dossier_vorpruefung.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : v2_dossier_vorpruefung_an() née ici, retirée par l'inverse
- ✓ corps : v2_dossier_vorgeprueft(text) née ici, retirée par l'inverse
- ✓ corps : zwilling_entscheidung_vorpruefen(text,jsonb) née ici, retirée par l'inverse
- ✓ corps : zwilling_entscheidung_entscheiden(text,text,text,uuid) ← 20261218490000_v2_entscheidungsdossier.sql
- ✓ SANS_AUCH : redéfinit zwilling_entscheidung_entscheiden
- ✓ NACH
- ✓ ETAT : v2audit:g7_vorpruefung_1218
- ✓ KLASSE : zwilling_entscheidung_vorpruefungen

### 20261218540300_v2_ticks_datum_sicher.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : v2_ts_oder_null(text) née ici, retirée par l'inverse
- ✓ corps : v2_datum_oder_null(text) née ici, retirée par l'inverse
- ✓ corps : v2_ereignisse_r10_ticken(timestamptz) ← 20261218500000_v2_ereignisse_r10.sql
- ✓ corps : v2_befund_l2_ticken(timestamptz) ← 20261218525000_v2_befund_l2.sql
- ✓ SANS_AUCH : redéfinit v2_ereignisse_r10_ticken, v2_befund_l2_ticken
- ✓ NACH

### 20261218550000_v2_dossier_zweiter.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : v2_dossier_zweiter_an() née ici, retirée par l'inverse
- ✓ corps : v2_dossier_zweite_zeile(public.zwilling_entscheidung_zweite) née ici, retirée par l'inverse
- ✓ corps : zwilling_entscheidung_zweiter_setzen(text,uuid) née ici, retirée par l'inverse
- ✓ corps : zwilling_entscheidungen_meine() née ici, retirée par l'inverse
- ✓ corps : zwilling_entscheidung_zweite_lesen(text[]) née ici, retirée par l'inverse
- ✓ NACH
- ✓ ETAT : v2audit:k1_zweiter_1218
- ✓ KLASSE : zwilling_entscheidung_zweite

### 20261218560000_fix_403_rest.sql

- ✓ ordre : après 20261218160000 (prod)
- ✗ NACH : dans NACH de sa branche, pas à la base (à unir à la fusion)
- ✗ ETAT : fix:403_rest_1218 : entrée sur sa branche, pas à la base (à unir à la fusion)

### 20261218570000_v2_dossier_zweiter_entscheider.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : zwilling_entscheidung_zweiter_setzen(text,uuid) ← 20261218550000_v2_dossier_zweiter.sql
- ✓ SANS_AUCH : redéfinit zwilling_entscheidung_zweiter_setzen
- ✓ NACH

### 20261218580000_selbst_rueckgaengig_version.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : zwilling_selbststaendigkeit_zuruecknehmen(int,text,int) née ici, retirée par l'inverse
- ✗ NACH : dans NACH de sa branche, pas à la base (à unir à la fusion)

### 20261218581000_vernetzung_rueckgaengig_reservieren.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : zwilling_auftrag_rueckgaengig_reservieren(uuid) née ici, retirée par l'inverse
- ✓ corps : zwilling_auftrag_rueckgaengig_abschliessen(uuid,boolean,text) née ici, retirée par l'inverse
- ✗ NACH : dans NACH de sa branche, pas à la base (à unir à la fusion)

### 20261218590000_v2_dossier_zwei_tabs.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : v2_dossier_zwei_tabs_an() née ici, retirée par l'inverse
- ✓ corps : zwilling_entscheidung_reservieren(text,text) née ici, retirée par l'inverse
- ✓ corps : zwilling_entscheidung_entscheiden(text,text,text,uuid) ← 20261218540200_v2_dossier_vorpruefung.sql
- ✗ SANS_AUCH : dans la liste de sa branche, pas encore à la base (à unir à la fusion)
- ✗ NACH : dans NACH de sa branche, pas à la base (à unir à la fusion)
- ✗ ETAT : fix:v2_dossier_zwei_tabs_1218 : entrée sur sa branche, pas à la base (à unir à la fusion)
- ✓ KLASSE : zwilling_entscheidung_reservierung

### 20261219503600_v2_chat_ereignis.sql

- ✓ ordre : après 20261218160000 (prod)
- · corps : zwilling_chat_ereignis_an() née ici, LAISSÉE par l'inverse — à trancher (g6 N3 BLEIBEN), pas compté comme défaut
- ✓ corps : zwilling_ereignis_profile(text) ← 20261213170000_zwilling_concept_reste.sql
- ✓ corps : zwilling_ereignis_titel(text,date) ← 20261213170000_zwilling_concept_reste.sql
- · SANS_AUCH : absente (redéfinit zwilling_ereignis_profile, zwilling_ereignis_titel) — indice seulement, g6-inverse tranche
- ✓ NACH
- ✗ ETAT : zwilling:chat_ereignis_1219 lue par la migration, sans entrée ETAT-CIBLE
- ✓ ETAT : zwilling:alt_rueckbau_1213

