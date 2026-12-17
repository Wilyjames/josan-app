# `perf:wochenplan_impakt_1216` — l'aperçu d'impact du Wochenplan sans recalcul de la semaine par case (clé client)

FIX-VITESSE, 16.12.2026 (audit 3 D3, point 8 de la mission). Clé client `read_from["perf:wochenplan_impakt_1216"]`.
Seul « an » allume ; toute autre valeur ou une erreur = AUS. Aucune migration, aucune donnée, aucune ligne de `legacy/App.jsx`.

## Le défaut (performance seulement)
`legacy/App.jsx` monte `ImpaktVorschau` et `WirkungVorab` sous chaque « + Mitarbeiter » (100 à 200 cases). À chaque
modification de la semaine, chaque case recalculait la semaine entière (`stundenWirkung` : weekAuslastung ×2,
weekEinsaetze ×2) et la file de décisions du profil ; chaque case injectait son `<style>`.

## Ce que fait la clé
| AUS (défaut) | AN |
|---|---|
| le calcul d'hier, case par case | mêmes chiffres : la base de la semaine une fois par objet semaine ; par case, la seule personne « comme si » sur son seul Kasten (repli sur le calcul d'hier si un nom du plan a déjà sa clé) ; la file de décisions une fois par (monde, profil), gardée 2 s ; un seul `<style>` (React 19, `href` + `precedence`) |

Mesuré (banc ④, toutes les cases, semaine neuve à chaque tour) : 15 Kästen × 7 jours × 6 personnes 463 → 10 ms ;
25 × 7 × 8 : 1 581 → 24 ms.

Allumer : `read_from["perf:wochenplan_impakt_1216"] = "an"`. Retour : la remettre à « aus » (ou l'ôter) ; effet au
prochain chargement de la carte, rien à nettoyer (les gardes vivent en mémoire de l'onglet).

## Bancs
- `src/__tests__/fix-vitesse-1216/wochenplan-impakt.test.jsx` : chemin court = calcul d'hier case par case (4 semaines inventées, dont une où la personne « comme si » est déjà au plan) ; base et file une fois ; AN = AUS au rendu hors `<style>` ; mesure. UTC et Europe/Berlin.
