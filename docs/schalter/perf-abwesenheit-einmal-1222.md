# `perf:abwesenheit_einmal_1222` — die genehmigten Abwesenheiten werden einmal je Abfrage gelesen, nicht je Person und Tag (clé serveur)

Empfehlung: an (C2-VITESSE-SERVEUR, 22.12 ; même réponse à l'octet, prouvé au banc)

**Profil** : Kein Bildschirm: schnellere Server-Lesung überall, wo « ist diese Person heute da? » gefragt wird (gleiche Antwort, Leistung). Rechte unverändert.

C2-VITESSE-SERVEUR (compte 2), 22.12.2026. Clé serveur `read_from["perf:abwesenheit_einmal_1222"]`, lue par
`public.perf_abwesenheit_einmal_1222_an()`. Seul « an » allume ; toute autre valeur = AUS. Migration
`supabase/migrations/20261222125300_perf_abwesenheit_einmal_1222.sql`, **écrite seulement** (COORD2 la pose en staging, compare les
md5, puis la prod). N'a d'effet que si `fix:eine_abwesenheit_1217` est AN (il l'est en prod).
Lohn/Projekte : manuell, auf Wunsch des Chefs — aucune paie lue ; le motif d'une absence n'est ni lu ni rangé (jours seuls).

## Le défaut (performance seulement)
`netz_zwilling_verlauf` ≈ 5,0 s en moyenne en prod, max 7,8 s, 11 délais dépassés en 7 jours (relevé COORD2, 22.12). Pour chaque fonction
et chaque jour, elle cherche le porteur et ses remplaçants présents : `buero_abwesend_am(personne, jour)` est appelée ≈ 800 fois, et chaque
appel relit et décompose TOUT `state:antraege` (`zwilling_abwesenheit_zeitraeume()`).

## Ce que fait la clé
| AUS (défaut) | AN |
|---|---|
| le corps de 20261217200400 (+ la ligne d'aiguillage) | `zwilling_abwesenheit_zeitraeume()`, la même fonction, appelée UNE fois par instruction ; ses périodes rangées par compte dans une variable locale à la transaction |

L'empreinte (instruction, appelant, écritures de la transaction sur app_config, app_state, profiles, mitarbeiter) fait relire dès qu'une de
ces tables est écrite. Fenêtre du Tagesbericht et statut du jour : lus à chaque appel, comme hier. Même refus 42501 pour un compte inactif.

Mesure (PGlite, monde inventé, clés de prod, Chefin, 17 fonctions, 56 affectations), `netz_zwilling_verlauf(28)`, même empreinte « stand » :
| `state:antraege` | AUS | AN |
|---|---|---|
| **4,9 Ko (taille de prod : 6 Ko)** | **3,0 s** | **1,5 s** |
| 42 Ko (150 demandes) | 11,3 s | ≈ 2,0 s |
| vide | 2,2 s | ≈ 1,8 s |

Le gain grandit avec la liste des demandes. En prod : nicht gemessen. Le reste du temps : le jugement de chaque sujet (`netz_motor_schutz`).

Allumer : `read_from["perf:abwesenheit_einmal_1222"] = "an"` (après la migration). Retour : « aus » (effet immédiat) ; inverse SQL
`supabase/rollback/20261222125300_perf_abwesenheit_einmal_1222_inverse.sql`.

Banc : `src/__tests__/c2-vitesse-serveur-1222/abwesenheit-einmal-1222-pglite.test.js` (personnes × 50 jours, 5 cartes de clés, listes
illisibles, écriture dans la même instruction, compte inactif, inverse). UTC et Europe/Berlin.
