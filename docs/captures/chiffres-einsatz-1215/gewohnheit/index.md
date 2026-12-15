# hotfix:chiffres_einsatz_1215 — la carte « Gewohnheit der Woche » (après hotfix:gewohnheit_ruhig_1215)

Monde factice de l'app (`?dev=dispo`, noms de démo de `src/lib/demoData.js`, inventés) + 7 semaines passées inventées
(même injection que scripts/gewohnheit-ruhig-1215), carte de prod du 15.12 après la pose (einsatz_ruhig et
gewohnheit_ruhig AN), horloge figée mardi 15.12.2026 14:30 Europe/Berlin, 127.0.0.1 seulement (0 requête ailleurs).
Clair seulement, 1440 et 390, clé AUS et AN. Script : `node scripts/chiffres-einsatz-1215/captures.mjs <sortie>`.

| | clé AUS | clé AN |
|---|---|---|
| ligne compacte (contexte) | « 12 ohne Gewohnheit (nicht gemessen) » | « 12 ohne Gewohnheit (11 Baustellen, 1 Person) — nicht gemessen » |
| tuile | « 12 nicht gemessen » | « 12 nicht gemessen (11 Baustellen, 1 Person) » |
| texte du détail | « gegen den Median … über ihrem Median » | « gegen ihren üblichen Wert (der Wert in der Mitte der letzten 8 Wochen mit Stunden, höchstens 8) » |
| liste | « +568 % · üblich 11 Std. » | « +568 % · üblich 11 Std. (aus 8 Wochen) » |

(L'unité « Std. » est déjà réécrite à l'écran dans ce monde ; la clé la corrige à la source, dans le Befund.)
Mise en page : aucune règle changée. 1440 : le Wochenplan descend de 0,95 rem (la phrase « Prognose » de la bande, plus
longue, passe sur deux lignes) ; 390 : 0 rem. Pas de défilement horizontal.

- `plan-<1440|390>-clair-<aus|an>.png` : l'écran à l'ouverture ;
- `plan-<1440|390>-clair-<aus|an>-gewohnheit-details.png` : la carte, Details ouverts.
