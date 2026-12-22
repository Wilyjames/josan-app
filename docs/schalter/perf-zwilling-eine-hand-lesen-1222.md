# `perf:zwilling_eine_hand_lesen_1222` — die „eine Hand“ liest die Stufen der Anker in einem Durchgang (clé serveur)

Empfehlung: an (C2-VITESSE-SERVEUR, 22.12 ; ordre COORD2 ; même sortie à l'octet, prouvé au banc)

**Profil** : Kein Bildschirm: schnellere Server-Lesung der Stufen für Ketten, Modelle und Bandaktionen (Zwilling-Band ; gleiche Antwort, Leistung). Rechte unverändert.

C2-VITESSE-SERVEUR (compte 2), 22.12.2026. Clé serveur `read_from["perf:zwilling_eine_hand_lesen_1222"]`, lue par
`public.perf_zwilling_eine_hand_lesen_1222_an()`. Seul « an » allume ; toute autre valeur = AUS. Migration
`supabase/migrations/20261222125100_perf_zwilling_eine_hand_lesen_1222.sql`, **écrite seulement** (COORD2 la pose en staging,
compare les md5, puis la prod). Elle lit `zwilling_katalog_satz_1221()` (20261222100000, déjà en prod).
Ordre de pose de la pile C2-VITESSE-SERVEUR : 20261222122000 (P2) → 20261222123000 (P3) → 20261222125000 (P4) → 20261222125100 (P5) ;
20261222124000–124200 appartiennent à ROUGES p14-sql.
Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne change AUCUN niveau ni plafond (paie, Projekte, Stopp-Deckel, ohne_deckel).

## Le défaut (performance seulement)
Relevé des RPC sans argument (Chefin, Berlin, clés de prod) : `zwilling_eine_hand_lesen` ≈ 127–133 ms au banc (≈ ×2 en prod).
Pour chacune des 91 ancres (kette, modell, band) et le Dauerauftrag : `zwilling_eine_hand_stufe(id)` (→ `zwilling_selbst_stufe_mit` :
Bereich, `zwilling_selbst_wert` ×2, `zwilling_autonomie_grenze`, clés relues), puis encore `zwilling_autonomie_grenze(id)`.

## Ce que fait la clé
| AUS (défaut) | AN |
|---|---|
| corps de 20261213740400 (+ la ligne d'aiguillage) | `zwilling_eine_hand_lesen_1222` : Bereich et plafond lus dans `zwilling_katalog_satz_1221()` (prouvé égal ligne à ligne, ohne_deckel compris), `zwilling_selbst_wert` une fois par Bereich, clés une fois ; niveau recomposé avec les expressions de `zwilling_eine_hand_stufe` → `zwilling_autonomie_stufe` → `zwilling_selbst_stufe_mit`, recopiées |

Mesure (PGlite, monde inventé grossi, clés de prod, Chefin, médiane de 5) : UTC **80 → 39 ms**, Berlin **87 → 41 ms**
(relevé : 127–133 ms). Même sortie à l'octet. En prod : nicht gemessen.

Allumer : `read_from["perf:zwilling_eine_hand_lesen_1222"] = "an"` (après la migration). Retour : « aus » (effet immédiat) ;
inverse SQL `supabase/rollback/20261222125100_perf_zwilling_eine_hand_lesen_1222_inverse.sql`.

Banc : `src/__tests__/c2-vitesse-serveur-1222/zwilling-eine-hand-lesen-1222-pglite.test.js` (12 cartes de clés — autopilote,
Stufe 5, eigene, Stopp-Deckel, Regler, ohne_deckel, alle_sinne — × 2 comptes × 3 jeux ; mesure ; pose ×2 / inverse ×2). UTC et Europe/Berlin.
