# Chaîne des migrations de la pose n — audit (fenêtre DOSSIER, 19.12.2026)

Généré par `node scripts/migrations-pose-n/audit.mjs --base f2434b4a77 --mit 4be991774b --rejouer` (lecture git seule, aucune base, aucun réseau).

- Base : `f2434b4a77` @ f2434b4a77
- + branche `4be991774b` @ 4be991774b
- Prod : registre `supabase/baseline/manifest-produktion.json` (à la base) — 1600 versions, dernière **20261218160000**.
- Nouvelles (hors registre de prod), dans l'ordre de pose : **9**

| # | Migration | Origine | Défauts |
|---|---|---|---|
| 1 | `20261218170000_v2_signal_marken.sql` | base | — |
| 2 | `20261218200000_v2_ueberwachung.sql` | base | — |
| 3 | `20261218450000_bereich_stopp.sql` | base | — |
| 4 | `20261218460000_jumeau_katalog_vertretungrpc.sql` | base | — |
| 5 | `20261218470000_abwesenheit_fremd_maid.sql` | base | — |
| 6 | `20261218531000_v2_klassen_nachtrag.sql` | base | — |
| 7 | `20261219506203_v2_ueberwachung_puls_gruppen.sql` | 4be991774b | 2 |
| 8 | `20261219506204_v2_signal_marken_serverzeit.sql` | 4be991774b | 1 |
| 9 | `20261219506206_zwilling_ereignis_frist_vorwaerts.sql` | 4be991774b | 2 |

## Rejeu PGlite (inverse de chaque nouvelle migration, dans une transaction annulée)

Chaîne entière jouée (1609 migrations).

| Migration | Fonctions changées par la migration | Défauts au rejeu |
|---|---|---|
| `20261218170000_v2_signal_marken.sql` | 2 | — |
| `20261218200000_v2_ueberwachung.sql` | 4 | — |
| `20261218450000_bereich_stopp.sql` | 6 | — |
| `20261218460000_jumeau_katalog_vertretungrpc.sql` | 0 | — |
| `20261218470000_abwesenheit_fremd_maid.sql` | 1 | — |
| `20261218531000_v2_klassen_nachtrag.sql` | 0 | — |
| `20261219506203_v2_ueberwachung_puls_gruppen.sql` | 1 | — |
| `20261219506204_v2_signal_marken_serverzeit.sql` | 1 | — |
| `20261219506206_zwilling_ereignis_frist_vorwaerts.sql` | 1 | — |

## Défauts (propriétaire)

« fusion (COORD) » = l'élément est sur la branche de la migration, il manque seulement à la base : à unir à la fusion. Sinon : l'auteur du commit qui a ajouté la migration.

| Migration | Point | Défaut | À faire par |
|---|---|---|---|
| `20261219506203_v2_ueberwachung_puls_gruppen.sql` | SANS_AUCH | dans la liste de sa branche, pas encore à la base (à unir à la fusion) | fusion (COORD) |
| `20261219506203_v2_ueberwachung_puls_gruppen.sql` | NACH | dans NACH de sa branche, pas à la base (à unir à la fusion) | fusion (COORD) |
| `20261219506204_v2_signal_marken_serverzeit.sql` | NACH | dans NACH de sa branche, pas à la base (à unir à la fusion) | fusion (COORD) |
| `20261219506206_zwilling_ereignis_frist_vorwaerts.sql` | SANS_AUCH | dans la liste de sa branche, pas encore à la base (à unir à la fusion) | fusion (COORD) |
| `20261219506206_zwilling_ereignis_frist_vorwaerts.sql` | NACH | dans NACH de sa branche, pas à la base (à unir à la fusion) | fusion (COORD) |

## À trancher (pas comptés comme défauts)

- `20261218470000_abwesenheit_fremd_maid.sql` : redéfinit (rejeu) app_state_ma_eintrag_eigen(jsonb,jsonb,text,text,jsonb) sans être dans SANS_AUCH — indice, g6-inverse tranche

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

### 20261218531000_v2_klassen_nachtrag.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ NACH

### 20261219506203_v2_ueberwachung_puls_gruppen.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : zwilling_ueberwachung_stand() ← 20261218200000_v2_ueberwachung.sql
- ✗ SANS_AUCH : dans la liste de sa branche, pas encore à la base (à unir à la fusion)
- ✗ NACH : dans NACH de sa branche, pas à la base (à unir à la fusion)

### 20261219506204_v2_signal_marken_serverzeit.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : v2_signal_marken_vorwaerts() ← 20261218170000_v2_signal_marken.sql
- · SANS_AUCH : absente (redéfinit v2_signal_marken_vorwaerts) — indice seulement, g6-inverse tranche
- ✗ NACH : dans NACH de sa branche, pas à la base (à unir à la fusion)

### 20261219506206_zwilling_ereignis_frist_vorwaerts.sql

- ✓ ordre : après 20261218160000 (prod)
- ✓ corps : zwilling_ereignis_melden(text,text,text,text,date) ← 20261213730700_n4_zwilling_ereignis_n3_material.sql
- ✗ SANS_AUCH : dans la liste de sa branche, pas encore à la base (à unir à la fusion)
- ✗ NACH : dans NACH de sa branche, pas à la base (à unir à la fusion)

