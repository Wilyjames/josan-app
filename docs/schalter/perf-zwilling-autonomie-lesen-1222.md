# `perf:zwilling_autonomie_lesen_1222` — die Autonomie-Tabelle liest die Stufen in einem Durchgang (clé serveur)

Empfehlung: an (C2-VITESSE-SERVEUR, 22.12 ; ordre COORD2 ; même sortie à l'octet, prouvé au banc)

**Profil** : Kein Bildschirm: schnellere Server-Lesung der Autonomie-Tabelle (Regler, Katalog-Vergleich ; gleiche Antwort, Leistung). Rechte unverändert.

C2-VITESSE-SERVEUR (compte 2), 22.12.2026. Clé serveur `read_from["perf:zwilling_autonomie_lesen_1222"]`, lue par
`public.perf_zwilling_autonomie_lesen_1222_an()`. Seul « an » allume ; toute autre valeur = AUS. Migration
`supabase/migrations/20261222124000_perf_zwilling_autonomie_lesen_1222.sql`, **écrite seulement**, posée APRÈS
20261222122000 (P2, dont elle réutilise `zwilling_autonomie_stufen_1222`).
Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne change AUCUN niveau (paie = 1, règle de paie = 2, Projekte, Stopp-Deckel).

## Le défaut (performance seulement)
Relevé des RPC sans argument (Chefin, Berlin, clés de prod) : `zwilling_autonomie_lesen` ≈ 144 ms au banc (≈ ×2 en prod),
dont `zwilling_autonomie_stufen()` ≈ 107 ms (`zwilling_stufe5_schwelle(id)` ligne par ligne).

## Ce que fait la clé
| AUS (défaut) | AN |
|---|---|
| corps de 20261214120800 (+ la ligne d'aiguillage) ; niveaux par `zwilling_autonomie_stufen()` | `zwilling_autonomie_lesen_1222` : même corps, niveaux par `zwilling_autonomie_stufen_1222()` (P2 : même stufe et même grenze, ligne à ligne) |

Mesure (PGlite, monde inventé grossi, clés de prod, Chefin, médiane de 5) : UTC **111 → 61 ms**, Berlin **115 → 58 ms** (relevé : 144 ms). Même sortie à l'octet.
En prod : nicht gemessen.

Allumer : `read_from["perf:zwilling_autonomie_lesen_1222"] = "an"` (après les migrations 20261222122000 et 20261222124000).
Retour : « aus » (effet immédiat) ; inverse SQL `supabase/rollback/20261222124000_perf_zwilling_autonomie_lesen_1222_inverse.sql`.

Banc : `src/__tests__/c2-vitesse-serveur-1222/zwilling-autonomie-lesen-1222-pglite.test.js` (8 cartes × 2 comptes × 3 jeux ;
mesure ; pose ×2 / inverse ×2). UTC et Europe/Berlin.
