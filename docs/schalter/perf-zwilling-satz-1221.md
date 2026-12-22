# `perf:zwilling_satz_1221` — Selbstständigkeit und einheitliche Autonomie lesen den Katalog in einer Abfrage (clé serveur)

Empfehlung: an (C2-VITESSE, 22.12 ; même sortie à l'octet, prouvée au banc)

**Profil** : Kein Bildschirm: schnellere Server-Lesung der Selbstständigkeit und der Autonomie (gleiche Ausgabe, Leistung). Rechte unverändert.

C2-VITESSE (compte 2), 22.12.2026, demande du Chef « la rapidité du serveur ». Clé serveur `read_from["perf:zwilling_satz_1221"]`,
lue par `public.perf_zwilling_satz_1221_an()`. Seul « an » allume ; toute autre valeur = AUS.
Migration `supabase/migrations/20261222100000_perf_zwilling_satz_1221.sql`, **écrite seulement** (COORD2 l'applique et mesure).
Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne change aucune Stufe, aucun plafond, aucun droit ; elle lit plus vite.

## Le défaut (performance seulement)
Prod, 21.12 au soir (appel direct) : `zwilling_selbststaendigkeit_lesen` ≈ 1 390 ms, `zwilling_autonomie_einheitlich` ≈ 556 ms.
* `zwilling_selbststaendigkeit_lesen` appelait `zwilling_selbst_bereich(id)` sur les 765 lignes « aktion » du catalogue, puis
  `zwilling_selbst_vorschau()` l'appelait encore 765 fois avec `zwilling_autonomie_grenze(id)` : ≈ 2 300 appels de fonctions
  SECURITY DEFINER (jamais « inlinées », replanifiées à chaque appel).
* `zwilling_autonomie_einheitlich` (branche `zwilling:einheitlich_ensemble_1217`, AN en prod) appelait encore
  `zwilling_netz_stufe(id)` (plpgsql) sur les 1 535 lignes.

## Ce que fait la clé
| AUS (défaut) | AN |
|---|---|
| les corps d'hier (20261219650000, 20261217100000), à l'octet | même sortie, à l'octet ; Bereich, plafond et Stufe du Netz de tout le catalogue lus par `zwilling_katalog_satz_1221()` (une requête, mêmes expressions, réglages lus une fois) |

Mesure (PGlite, arbre entier, monde inventé grossi par `scripts/c2-vitesse/gross.mjs`, clés de prod AN, compte Chefin, médiane de 5) :

| RPC | AUS | AN |
|---|---|---|
| `zwilling_selbststaendigkeit_lesen` | 463–538 ms | **81–85 ms** |
| `zwilling_autonomie_einheitlich` | 326–339 ms | **109–121 ms** |

En prod : nicht gemessen (COORD2 mesure après la pose).

Allumer : `read_from["perf:zwilling_satz_1221"] = "an"` (après application de la migration).
Retour : la remettre à « aus » (ou l'ôter) ; effet immédiat, rien à nettoyer. Inverse SQL :
`supabase/rollback/20261222100000_perf_zwilling_satz_1221_inverse.sql` (corps d'hier, trois fonctions neuves retirées).

Banc : `src/__tests__/c2-vitesse-1221/zwilling-satz-1221-pglite.test.js` (8 cartes de clés : AN = AUS à l'octet ; le satz =
les trois fonctions ligne par ligne ; AN plus rapide ; inverse au caractère). UTC et Europe/Berlin.
Relevé : `docs/plan-1217/compte2/VITESSE-1221.md`.
