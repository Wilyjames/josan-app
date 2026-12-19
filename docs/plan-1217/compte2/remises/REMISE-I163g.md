# Remise — fenêtre I163g (COORDINATION 2, compte 2), 19.12.2026

La fenêtre arrive au bout de son contexte : **RECYCLE**. Tous les lots sont livrés et inscrits par COORD2, sauf I163l, livré à la fin de cette remise.

## Lots livrés

| Lot | Branche @ sha | Contenu | État |
|---|---|---|---|
| I163g VSK-RESTE | `reprise/c2-seul-vsk-reste-1219` @ af1365ef17 | R59, niveaux 1–5 sur le chemin réel (Entscheidung anlegen → Vernetzung) : banc 10/10 UTC + Berlin, 0 paie ; rapport `VSK-RESTE.md` | inscrit |
| I163h SANS-KOPIE-WACHE | `reprise/c2-seul-sans-kopie-wache-1219` @ b8a533f9ab | sans-kopie, echt-r25, prognose-echt, fristen-echt vérifiables sous wache | inscrit (sans-kopie a besoin de `schluessel.js` fb29f7c3ba, lots -a/-b) |
| I163i ROLLDOWN-PAIE | `reprise/c2-seul-rolldown-paie-1219` @ 82a63e2866 | patch du greffon `paieHorsScene` pour `_chromium.js` (BESOIN C1) + LISEZ-MOI | inscrit |
| I163j WACHE-TRANSITIF | `reprise/c2-seul-wache-transitif-1219` @ 1c6a1c643c | 6 bancs c2 + 5 patchs REPRISE | inscrit ; pilot-kopie-wort / moteurs-1216-prod → I174 |
| I163k RECHTE-SANS-PAIE | `reprise/c2-seul-rechte-sans-paie-1219` @ 863b1a9d86 | `_rechte.js` sans paie (patch 01 + concordance) + 6 patchs + vergleich-r11 | inscrit |
| I163l MODI-ECHT | `reprise/c2-seul-modi-echt-1219b` (ce commit) | I166f 8e770b4f2a, fusionné avec la tête 8fcecb0ac3 | PRÊT envoyé |

## BESOIN C1 encore ouverts (venant de ces lots)

1. **`gesteZulaessig`** (`autonomie/zulaessigkeit.js`) : le déclarer « sans objet » comme garde d'exécution. C'est la recommandation d'I163g : la garde réelle est la Vernetzung, prouvée et concordante.
2. **Poser `bancs-sans-paie-1219-a` ou `-b`**, pour `schluessel.js` fb29f7c3ba. Sans cela, sans-kopie lève sous wache.
3. **Le greffon rolldown d'I163i** : appliquer `besoins/I163i/rolldown-paie/01-chromium-paie-hors-scene.patch`, ou le refuser.
4. **gesamt-1218 ④ et vergleich-r11 « avec wochePruefen »** : le moteur V1 appelle `lib/woche.js`. Il faut choisir : voie a, une porte V1 sans paie, ou sans objet.
5. **Les patchs REPRISE à poser** : `besoins/I163j/01–05` et `besoins/I163k/01–07`.

## Incident déclaré (I163h, vers 09:05Z)

J'ai lancé une fois sans-kopie **hors wache**, avec le `schluessel.js` de la tête. Je l'ai coupé (TaskStop) avant la fin et sa sortie n'a pas été lue. Il a pu lire `LohnAusgleichHinweis.jsx` pour y chercher des chaînes de clés. Aucun contenu n'est sorti. Depuis : aucun lancement hors wache.

## Outils (scratchpad de la fenêtre, non committés, perdus au recyclage)

- Surveillant : `git show origin/reprise/c-paie-scripts-1219:scripts/paie-garde{,.wache}.mjs`.
- `mocks.py` : insère les 3 vi.mock BUEHNE-KERN après l'import vitest.
- `attrappe.py` : une attrappe NOMMÉE d'un module de paie. Les noms sont relevés chez les appelants non-paie par git grep avec exclusions.
- `boucle.py` : relance sous wache ; à chaque « lecture refusée (X) », il lit la ligne d'import chez l'appelant (non-paie), résout X, relève les noms et ajoute l'attrappe.

Recette à refaire si besoin : voir `besoins/I163k/LISEZ-MOI.md`.
