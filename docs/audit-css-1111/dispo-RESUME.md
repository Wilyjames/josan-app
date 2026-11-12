# Audit CSS — profil Dispo (Einsatzleitung)

Base d'audit : `4fa6c6d13c + PATCH-App.jsx (arbre)` · généré le 2026-11-12T07:24:30.538Z. Mesure seule.
Matrice : 57 écrans/onglets/modales × 10 largeurs (320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920) × 2 thèmes (dunkel, hell). Tactile simulé jusqu'à 1180 px, souris au-delà.

## Couverture

| cases totales | passées | sans défaut | avec défaut | en erreur | manquantes |
|---|---|---|---|---|---|
| 1140 | 1140 | 429 | 711 | 0 | 0 |

Couverture : **1140/1140**.

## Défauts par critère

« cible<44 » est comptée à part en tactile (≤ 1180 px) et à la souris (> 1180 px) : la mesure reste à 44 px partout (Wortlaut 185), seule la lecture est séparée.

| critère | défauts | cases touchées | dont déjà corrigés ailleurs |
|---|---|---|---|
| cible<44 souris (> 1180) | 3988 | 342 | 0 |
| var-non-definie | 912 | 228 | 912 |
| cible<44 tactile (≤ 1180) | 852 | 160 | 0 |
| contraste | 376 | 110 | 0 |
| texte-deborde | 318 | 142 | 0 |
| sombre-casse | 2 | 2 | 0 |

`--slate`, `--t-basis`, `--line-soft`, `--st-err` : **corrigés par `m3/css-styles-1111` @e2e8eaedbb (non fondu)**, donc absents de la base d'audit — 912 défaut(s) marqués, pas à rouvrir. Les autres `var(--x)` mortes restent ouvertes.

## Les 15 défauts les plus répandus

La colonne « vu à l'œil » dit **À VÉRIFIER à l'œil** tant qu'aucune photo n'a confirmé le défaut : rien n'est tenu pour confirmé par son seul rang.

| # | sélecteur | critère | pire mesure | cases | écrans | porteur probable | vu à l'œil |
|---|---|---|---|---|---|---|---|
| 1 | `button[data-anker="nav.faden-gruppe"].nav-faden-teil` | cible<44 souris (> 1180) | « Qualitätsmanagement » 124x18 (souris) | 336 | 56 | src/modules/navigation/NavFaden.jsx, src/styles.js | confirmé (photo 01) — lien de fil d'Ariane réel, 124×18 px, cliquable |
| 2 | `button[data-anker="nav.favorit"].nav-faden-stern` | cible<44 souris (> 1180) | « ☆ » 28x18 (souris) | 336 | 56 | src/diagnose/schirme-nach-abbildung.json, src/diagnose/seiten-abdeckung.json | confirmé (photo 02) — étoile de favori de la même barre, 28×18 px |
| 3 | `tr > td.r > span` | contraste | « ✓ » 2.71:1 (seuil 4.5) rgb(42, 107, 69) sur rgb(21,27,36) | 270 | 5 | — | confirmé (photo 03) — ✓ vert d'état sur fond sombre, lisible seulement de près |
| 4 | `--slate` | var-non-definie | sans repli : .fuss-fremd ‹inline› | 228 | 57 | — | corrigé par m3/css-styles-1111 @e2e8eaedbb (non fondu) |
| 5 | `--t-basis` | var-non-definie | sans repli : .ze-abr-vor b, .ze-abr-end b ‹inline› | 228 | 57 | — | corrigé par m3/css-styles-1111 @e2e8eaedbb (non fondu) |
| 6 | `--line-soft` | var-non-definie | sans repli : .vb-kopf:hover ‹inline› | 228 | 57 | — | corrigé par m3/css-styles-1111 @e2e8eaedbb (non fondu) |
| 7 | `--st-err` | var-non-definie | sans repli : .macontent:not([data-ma-tab="heute"]):not([data-ma-tab="plan"]) .cak-ic.ton-kraftstoff ‹inline› | 228 | 57 | — | corrigé par m3/css-styles-1111 @e2e8eaedbb (non fondu) |
| 8 | `button[data-anker="kompass-aufgabe-oeffnen"].btn-prim` | cible<44 souris (> 1180) | « Öffnen » 74x36 (souris) | 168 | 7 | src/__tests__/mod-tutorial-1111/HORS-PERIMETRE-1111.md, src/__tests__/r3638-startseite-warm.test.jsx | **À VÉRIFIER à l'œil** |
| 9 | `button[data-anker="nav.link-kopieren"].nav-faden-link` | cible<44 souris (> 1180) | « 🔗Link kopieren » 97x18 (souris) | 160 | 56 | src/diagnose/schirme-nach-abbildung.json, src/diagnose/seiten-abdeckung.json | confirmé (photo 09) — bouton « copier le lien » réel, 97×18 px |
| 10 | `button[data-anker="kompass-aufgabe-vertagen"].btn-ghost` | cible<44 souris (> 1180) | « Vertagen » 90x38 (souris) | 154 | 7 | src/__tests__/mod-tutorial-1111/HORS-PERIMETRE-1111.md, src/__tests__/r3638-startseite-warm.test.jsx | **À VÉRIFIER à l'œil** |
| 11 | `div[data-anker="einsatzleiter-plan-semaine-naviguer"].wp > button` | texte-deborde | « ‹ » +6px (boite) | 108 | 9 | src/diagnose/abbildung-seiten.json, src/diagnose/seiten-abdeckung.json | **À VÉRIFIER à l'œil** |
| 12 | `button[data-anker="zentrale.planung.quartal"].zentrale-glied` | cible<44 souris (> 1180) | « Wochen-ÜbersichtMehrere Wochen auf einen » 132x34 (souris) | 90 | 15 | src/__tests__/hotfix-kraft-css-1111/browser/ma-eingang.jsx, src/__tests__/hotfix-team-css-1111/browser/kopfleiste.jsx | **À VÉRIFIER à l'œil** |
| 13 | `button[data-anker="zentrale.planung.notation"].zentrale-glied` | cible<44 souris (> 1180) | « Notation & StellungnahmeNotationen und S » 172x34 (souris) | 90 | 15 | src/__tests__/hotfix-kraft-css-1111/browser/ma-eingang.jsx, src/__tests__/hotfix-team-css-1111/browser/kopfleiste.jsx | **À VÉRIFIER à l'œil** |
| 14 | `button[data-anker="zentrale.planung.cockpit"].zentrale-glied` | cible<44 souris (> 1180) | « CockpitDer Tag auf einen Blick: Einsätze » 65x34 (souris) | 90 | 15 | src/__tests__/hotfix-kraft-css-1111/browser/ma-eingang.jsx, src/__tests__/hotfix-team-css-1111/browser/kopfleiste.jsx | **À VÉRIFIER à l'œil** |
| 15 | `button[data-anker="zentrale.planung.bilanz"].zentrale-glied` | cible<44 souris (> 1180) | « WochenbilanzWas die Woche ergeben hat. » 105x34 (souris) | 90 | 15 | src/__tests__/hotfix-kraft-css-1111/browser/ma-eingang.jsx, src/__tests__/hotfix-team-css-1111/browser/kopfleiste.jsx | **À VÉRIFIER à l'œil** |

## Ce qui a été mesuré

**Écrans (35)** : abweichungen, abwesenheiten, antr, assistent, bilanz, cockpit, datencenter, dokumentation, durchfuehrung, fahrgemeinschaft, fzadac, fzereignis, fzfahrten, fzfuehrerschein, fzliste, fzpostfach, fzprotokoll, fzwartung, fzzuord, konto, lage, material, matverfolgung, monat, notation, plan, postfach, quartal, showroom, stamm, todos, todosall, unbest, unterkunft, wa

**Onglets internes (18)** : abwesenheiten›👥 Übersicht, abwesenheiten›🕐 Zeiterfassung, datencenter›Dokumente, datencenter›Dossiers, datencenter›Zu klären, durchfuehrung›✅ Durchführungs-Board, durchfuehrung›🕐 Zeiterfassung, fzzuord›Bedarf, fzzuord›Wochenrückblick, lage›Diese Woche, lage›Dieser Monat, lage›Heute, lage›Ohne Datum, lage›Später, postfach›Deckung, postfach›Eingang, postfach›Nach Zeitraum, postfach›Zu tun

**Modales et tiroirs (4)** : datencenter⧉fiche-document, fzliste⧉fahrzeug-frage, lage⧉recherche-globale, plan⧉frage-supprimer

## Ce qui n'a pas pu être mesuré, et pourquoi

Deux modales du plan hebdomadaire sont nommées dans le code (`plan.schicht-detail`, ouverte par l'ancre
`wochenplan.zelle.zusatz.detail` ; `kette.fenster`, ouverte par `kette.oeffnen`), mais **aucune de ces ancres
n'est dans le DOM de l'écran `plan` dans l'état de démonstration** : une sonde dédiée y a cherché
`detail|bogen|kette|dialog|fenster|sheet|zelle` et n'a trouvé **aucune** ancre. Elles ne sont donc pas
atteignables sans données de planning. Elles ne figurent pas dans la matrice, plutôt que d'y figurer en erreur
et de fausser la couverture. Les quatre modales mesurées sont celles que le profil ouvre réellement d'ici.

## Vérification à l'œil

Les familles de tête qui désignent un élément de l'écran ont été photographiées, l'élément entouré, puis
regardées une par une :

| # | ce qu'on voit | verdict |
|---|---|---|
| 1 | le lien de fil d'Ariane de la barre du haut, 124×18 px | **confirmé**, aucun faux positif |
| 2 | l'étoile de favori de la même barre, 28×18 px | **confirmé** |
| 3 | le ✓ vert d'état sur fond sombre, à 2,71:1 | **confirmé** : lisible seulement de près |
| 9 | le bouton « copier le lien » de la même barre, 97×18 px | **confirmé** |

Les mesures relevées sur la photo tombent exactement sur celles du tableau (124×18, 28×18), ce qui vérifie
la sonde en même temps que le défaut.

Rangs 4 à 7 : ce ne sont pas des éléments mais des **variables CSS** — il n'y a rien à photographier, et elles
sont de toute façon déjà corrigées par `m3/css-styles-1111` (non fondu).
Rangs 8 et 10 : le repère n'était pas visible sur leur photo, ils restent **À VÉRIFIER à l'œil**. Un défaut
qu'on n'a pas vu ne se déclare pas confirmé.

Toute la mesure a été refaite sous `vitest` (règle A …1mqz : un navigateur ne se lance que par vitest, dans un
arbre qui porte la garde navigateur). Les photos ont été reprises dans ce cadre : les dix familles de tête sont
**identiques** à celles déjà regardées, aux mêmes mesures. Les confirmations ci-dessus tiennent donc telles
quelles ; aucune ne vient de l'ancienne mesure lancée par `node`, qui est annulée.

Trois sélecteurs distincts du JSON (70 défauts sur 6 448) portent un `[masqué]` au milieu d'une ancre : le
masqueur commun masque aussi dans les sélecteurs, et deux de ces ancres contiennent le nom du produit, qui
figure dans la liste des noms surveillés. La mesure reste juste ; c'est l'élément qui est plus dur à retrouver.
Le détail et la correction proposée sont dans le rapport.
