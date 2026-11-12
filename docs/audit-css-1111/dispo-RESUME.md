# Audit CSS — profil Dispo (Einsatzleitung)

Base d'audit : `4fa6c6d13c + PATCH-App.jsx (arbre)` · généré le 2026-11-12T06:58:45.012Z. Mesure seule.
Matrice : 53 écrans/onglets/modales × 10 largeurs (320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920) × 2 thèmes (dunkel, hell). Tactile simulé jusqu'à 1180 px, souris au-delà.

## Couverture

| cases totales | passées | sans défaut | avec défaut | en erreur | manquantes |
|---|---|---|---|---|---|
| 1060 | 1060 | 413 | 647 | 0 | 0 |

Couverture : **1060/1060**.

## Défauts par critère

« cible<44 » est comptée à part en tactile (≤ 1180 px) et à la souris (> 1180 px) : la mesure reste à 44 px partout (Wortlaut 185), seule la lecture est séparée.

| critère | défauts | cases touchées | dont déjà corrigés ailleurs |
|---|---|---|---|
| cible<44 souris (> 1180) | 3700 | 318 | 0 |
| var-non-definie | 848 | 212 | 848 |
| cible<44 tactile (≤ 1180) | 758 | 148 | 0 |
| contraste | 336 | 70 | 0 |
| texte-deborde | 306 | 136 | 0 |
| sombre-casse | 2 | 2 | 0 |

`--slate`, `--t-basis`, `--line-soft`, `--st-err` : **corrigés par `m3/css-styles-1111` @e2e8eaedbb (non fondu)**, donc absents de la base d'audit — 848 défaut(s) marqués, pas à rouvrir. Les autres `var(--x)` mortes restent ouvertes.

## Les 15 défauts les plus répandus

La colonne « vu à l'œil » dit **À VÉRIFIER à l'œil** tant qu'aucune photo n'a confirmé le défaut : rien n'est tenu pour confirmé par son seul rang.

| # | sélecteur | critère | pire mesure | cases | écrans | porteur probable | vu à l'œil |
|---|---|---|---|---|---|---|---|
| 1 | `button[data-anker="nav.faden-gruppe"].nav-faden-teil` | cible<44 souris (> 1180) | « Qualitätsmanagement » 144x18 (souris) | 312 | 52 | src/modules/navigation/NavFaden.jsx, src/styles.js | **À VÉRIFIER à l'œil** |
| 2 | `button[data-anker="nav.favorit"].nav-faden-stern` | cible<44 souris (> 1180) | « ☆ » 28x57 (souris) | 312 | 52 | src/diagnose/schirme-nach-abbildung.json, src/diagnose/seiten-abdeckung.json | **À VÉRIFIER à l'œil** |
| 3 | `tr > td.r > span` | contraste | « ✓ » 2.71:1 (seuil 4.5) rgb(42, 107, 69) sur rgb(21,27,36) | 270 | 5 | — | **À VÉRIFIER à l'œil** |
| 4 | `--slate` | var-non-definie | sans repli : .fuss-fremd ‹inline› | 212 | 53 | — | corrigé par m3/css-styles-1111 @e2e8eaedbb (non fondu) |
| 5 | `--t-basis` | var-non-definie | sans repli : .ze-abr-vor b, .ze-abr-end b ‹inline› | 212 | 53 | — | corrigé par m3/css-styles-1111 @e2e8eaedbb (non fondu) |
| 6 | `--line-soft` | var-non-definie | sans repli : .vb-kopf:hover ‹inline› | 212 | 53 | — | corrigé par m3/css-styles-1111 @e2e8eaedbb (non fondu) |
| 7 | `--st-err` | var-non-definie | sans repli : .macontent:not([data-ma-tab="heute"]):not([data-ma-tab="plan"]) .cak-ic.ton-kraftstoff ‹inline› | 212 | 53 | — | corrigé par m3/css-styles-1111 @e2e8eaedbb (non fondu) |
| 8 | `button[data-anker="nav.link-kopieren"].nav-faden-link` | cible<44 souris (> 1180) | « 🔗Link kopieren » 144x36 (souris) | 144 | 52 | src/diagnose/schirme-nach-abbildung.json, src/diagnose/seiten-abdeckung.json | **À VÉRIFIER à l'œil** |
| 9 | `button[data-anker="kompass-aufgabe-oeffnen"].btn-prim` | cible<44 souris (> 1180) | « Öffnen » 74x36 (souris) | 144 | 6 | src/__tests__/mod-tutorial-1111/HORS-PERIMETRE-1111.md, src/__tests__/r3638-startseite-warm.test.jsx | **À VÉRIFIER à l'œil** |
| 10 | `button[data-anker="kompass-aufgabe-vertagen"].btn-ghost` | cible<44 souris (> 1180) | « Vertagen » 90x38 (souris) | 132 | 6 | src/__tests__/mod-tutorial-1111/HORS-PERIMETRE-1111.md, src/__tests__/r3638-startseite-warm.test.jsx | **À VÉRIFIER à l'œil** |
| 11 | `div[data-anker="einsatzleiter-plan-semaine-naviguer"].wp > button` | texte-deborde | « ‹ » +6px (boite) | 96 | 8 | src/diagnose/abbildung-seiten.json, src/diagnose/seiten-abdeckung.json | **À VÉRIFIER à l'œil** |
| 12 | `button[data-anker="zentrale.planung.plan"].zentrale-glied` | cible<44 souris (> 1180) | « WochenplanDie Woche planen: Baustellen,  » 95x34 (souris) | 78 | 13 | src/__tests__/hotfix-kraft-css-1111/browser/ma-eingang.jsx, src/__tests__/hotfix-team-css-1111/browser/kopfleiste.jsx | **À VÉRIFIER à l'œil** |
| 13 | `button[data-anker="zentrale.planung.quartal"].zentrale-glied` | cible<44 souris (> 1180) | « Wochen-ÜbersichtMehrere Wochen auf einen » 132x34 (souris) | 78 | 13 | src/__tests__/hotfix-kraft-css-1111/browser/ma-eingang.jsx, src/__tests__/hotfix-team-css-1111/browser/kopfleiste.jsx | **À VÉRIFIER à l'œil** |
| 14 | `button[data-anker="zentrale.planung.notation"].zentrale-glied` | cible<44 souris (> 1180) | « Notation & StellungnahmeNotationen und S » 172x34 (souris) | 78 | 13 | src/__tests__/hotfix-kraft-css-1111/browser/ma-eingang.jsx, src/__tests__/hotfix-team-css-1111/browser/kopfleiste.jsx | **À VÉRIFIER à l'œil** |
| 15 | `button[data-anker="zentrale.planung.cockpit"].zentrale-glied` | cible<44 souris (> 1180) | « CockpitDer Tag auf einen Blick: Einsätze » 65x34 (souris) | 78 | 13 | src/__tests__/hotfix-kraft-css-1111/browser/ma-eingang.jsx, src/__tests__/hotfix-team-css-1111/browser/kopfleiste.jsx | **À VÉRIFIER à l'œil** |

## Ce qui a été mesuré

**Écrans (35)** : abweichungen, abwesenheiten, antr, assistent, bilanz, cockpit, datencenter, dokumentation, durchfuehrung, fahrgemeinschaft, fzadac, fzereignis, fzfahrten, fzfuehrerschein, fzliste, fzpostfach, fzprotokoll, fzwartung, fzzuord, konto, lage, material, matverfolgung, monat, notation, plan, postfach, quartal, showroom, stamm, todos, todosall, unbest, unterkunft, wa

**Onglets internes (18)** : abwesenheiten›👥 Übersicht, abwesenheiten›🕐 Zeiterfassung, datencenter›Dokumente, datencenter›Dossiers, datencenter›Zu klären, durchfuehrung›✅ Durchführungs-Board, durchfuehrung›🕐 Zeiterfassung, fzzuord›Bedarf, fzzuord›Wochenrückblick, lage›Diese Woche, lage›Dieser Monat, lage›Heute, lage›Ohne Datum, lage›Später, postfach›Deckung, postfach›Eingang, postfach›Nach Zeitraum, postfach›Zu tun

**Modales et tiroirs (0)** : —

