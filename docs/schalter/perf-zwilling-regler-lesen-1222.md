# `perf:zwilling_regler_lesen_1222` — die Regler-Seite zählt die Profil-Matrix in einem Durchgang (clé serveur)

Empfehlung: an (C2-VITESSE-SERVEUR, 22.12 ; ordre COORD2 ; même sortie à l'octet, prouvé au banc)

**Profil** : Kein Bildschirm: schnellere Server-Lesung der Regler-Seite (Selbstständigkeit, Planspiel, Leitstand ; gleiche Antwort, Leistung). Rechte unverändert.

C2-VITESSE-SERVEUR (compte 2), 22.12.2026. Clé serveur `read_from["perf:zwilling_regler_lesen_1222"]`, lue par
`public.perf_zwilling_regler_lesen_1222_an()`. Seul « an » allume ; toute autre valeur = AUS. Migration
`supabase/migrations/20261222122000_perf_zwilling_regler_lesen_1222.sql`, **écrite seulement** (COORD2 la pose en staging,
compare les md5, puis la prod).
Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne change AUCUN niveau (paie = 1, règle de paie = 2, Projekte, Stopp-Deckel).

## Le défaut (performance seulement)
`zwilling_regler_lesen` ≈ 329 ms en prod. Sa « matrix » (combien de lignes du catalogue par profil et par niveau) lit
`zwilling_autonomie_stufen()`, qui appelle `zwilling_stufe5_schwelle(id)` sur chaque ligne (fonction SQL SECURITY DEFINER,
jamais « inlinée »), puis `zwilling_zeile_profile(profile)` sur chacune des 1 535 lignes (130 valeurs distinctes).

## Ce que fait la clé
| AUS (défaut) | AN |
|---|---|
| `zwilling_regler_lesen` = corps de 20261217200000 (+ la ligne d'aiguillage) | `zwilling_regler_lesen_1222` : même corps, sauf la matrice |
| matrice : `zwilling_autonomie_stufen()` + profils ligne par ligne | `zwilling_autonomie_stufen_1222()` (même corps que 20261219670000, Stufe 5 en semi-jointure = la condition exacte de `zwilling_stufe5_schwelle`) ; comptes par (profile, stufe), profils une fois par groupe, mêmes sommes |

`zwilling_autonomie_stufen()` elle-même n'est pas touchée (lue par tout le Zwilling).

Mesure (PGlite, monde inventé grossi, carte de clés de la prod, Chefin, médiane de 5) : banc vitest UTC **112 → 37 ms**,
Berlin **160 → 42 ms** (≈ −67 à −74 %). Même sortie à l'octet. En prod : nicht gemessen.

Allumer : `read_from["perf:zwilling_regler_lesen_1222"] = "an"` (après la migration). Retour : « aus » (effet immédiat) ;
inverse SQL `supabase/rollback/20261222122000_perf_zwilling_regler_lesen_1222_inverse.sql`.

Banc : `src/__tests__/c2-vitesse-serveur-1222/zwilling-regler-lesen-1222-pglite.test.js` (8 cartes × 2 comptes × 3 jeux ;
zwilling_autonomie_stufen_1222 = zwilling_autonomie_stufen ligne à ligne ; mesure ; pose ×2 / inverse ×2). UTC et Europe/Berlin.
