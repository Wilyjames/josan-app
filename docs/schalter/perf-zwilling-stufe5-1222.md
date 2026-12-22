# `perf:zwilling_stufe5_1222` — « Stufe 5 erlaubt? » in einer Lesung für den ganzen Katalog statt je Zeile (clé serveur)

Empfehlung: an (C2-VITESSE-SERVEUR, 22.12 ; même sortie à l'octet, prouvé au banc)

**Profil** : Kein Bildschirm: schnellere Server-Lesung der Selbstständigkeit und der einheitlichen Stufen (gleiche Zahlen, Leistung). Rechte unverändert.

C2-VITESSE-SERVEUR (compte 2), 22.12.2026. Clé serveur `read_from["perf:zwilling_stufe5_1222"]`, lue par
`public.perf_zwilling_stufe5_1222_an()`. Seul « an » allume ; toute autre valeur = AUS. Migration
`supabase/migrations/20261222125400_perf_zwilling_stufe5_1222.sql`, **écrite seulement** (COORD2 la pose en staging, compare les
md5, puis la prod). Dépend de 20261222100000 et de 20261222122000 (P2).
Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne change AUCUN niveau ni plafond (paie, argent, ohne_deckel).

## Le défaut (performance seulement)
`zwilling_selbststaendigkeit_lesen` et `zwilling_autonomie_einheitlich` lisent tout le catalogue (≈ 1 500 lignes). Leurs deux fonctions
internes appellent `zwilling_stufe5_schwelle(id)` ligne par ligne, seulement pour savoir si elle rend quelque chose.

## Ce que fait la clé
| AUS (défaut) | AN |
|---|---|
| `zwilling_katalog_satz_1221()` et `zwilling_autonomie_stufen()` d'hier (+ la ligne d'aiguillage) | `zwilling_katalog_satz_1222()` et `zwilling_autonomie_stufen_1222()` (P2) : la même condition en semi-jointure |

Mesure (PGlite, monde inventé, clés de prod, `perf:zwilling_satz_1221` AN, Chefin, 16 paires alternées, toutes gagnées) :
| | UTC | Berlin |
|---|---|---|
| `zwilling_selbststaendigkeit_lesen` | 89 → 35 ms | 85 → 32 ms |
| `zwilling_autonomie_einheitlich` | 147 → 64 ms | 146 → 64 ms |

Les 4,0 s et 3,7 s relevées en prod sont un cumul, pris en partie avant `perf:zwilling_satz_1221`. En prod : nicht gemessen.

Allumer : `read_from["perf:zwilling_stufe5_1222"] = "an"` (après la migration). Retour : « aus » (effet immédiat) ; inverse SQL
`supabase/rollback/20261222125400_perf_zwilling_stufe5_1222_inverse.sql` (avant celui de P2).

Banc : `src/__tests__/c2-vitesse-serveur-1222/zwilling-stufe5-1222-pglite.test.js` (8 cartes de clés × 7 places des ancres). UTC et Europe/Berlin.
