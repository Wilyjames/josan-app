# Audit CSS — profil Dispo (Einsatzleitung)

Base d'audit : `4fa6c6d13c + PATCH-App.jsx (arbre)` · généré le 2026-11-12T08:11:52.399Z. Mesure seule.
Matrice : 73 écrans/onglets/modales × 10 largeurs (320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920) × 2 thèmes (dunkel, hell). Tactile simulé jusqu'à 1180 px, souris au-delà.

## Couverture

| cases totales | passées | sans défaut | avec défaut | en erreur | manquantes |
|---|---|---|---|---|---|
| 1460 | 1460 | 499 | 961 | 0 | 0 |

Couverture : **1460/1460**.

## Défauts par critère

« cible<44 » est comptée à part en tactile (≤ 1180 px) et à la souris (> 1180 px) : la mesure reste à 44 px partout (Wortlaut 185), seule la lecture est séparée.

| critère | défauts | cases touchées | dont déjà corrigés ailleurs |
|---|---|---|---|
| cible<44 souris (> 1180) | 4968 | 438 | 0 |
| cible<44 tactile (≤ 1180) | 1396 | 236 | 0 |
| var-non-definie | 1168 | 292 | 1168 |
| texte-deborde | 520 | 278 | 0 |
| contraste | 376 | 110 | 0 |
| sombre-casse | 2 | 2 | 0 |

`--slate`, `--t-basis`, `--line-soft`, `--st-err` : **corrigés par `m3/css-styles-1111` @e2e8eaedbb (non fondu)**, donc absents de la base d'audit — 1168 défaut(s) marqués, pas à rouvrir. Les autres `var(--x)` mortes restent ouvertes.

### « cible<44 » : sous le plancher de la souris, ou seulement sous celui du pouce

44 px est le plancher du **pouce**. À la souris, WCAG 2.5.8 pose **24 px**. La mesure reste à 44 px partout ; cette lecture dit seulement lesquelles sont petites même pour un curseur.

| | < 24 px | 24 à 43 px |
|---|---|---|
| **tactile** (≤ 1180) | 54 | 1342 |
| **souris** (> 1180) | 904 | 4064 |

Les 904 de la case « souris, < 24 px » sont les plus dures à défendre : elles ratent même le plancher du curseur. Les 4064 d'à côté ne manquent que le plancher du pouce, qui ne s'applique pas à cette largeur.

## Les 15 défauts les plus répandus

La colonne « vu à l'œil » dit **À VÉRIFIER à l'œil** tant qu'aucune photo n'a confirmé le défaut : rien n'est tenu pour confirmé par son seul rang.

| # | sélecteur | critère | pire mesure | cases | écrans | porteur probable | vu à l'œil |
|---|---|---|---|---|---|---|---|
| 1 | `button[data-anker="nav.faden-gruppe"].nav-faden-teil` | cible<44 souris (> 1180) | « Qualitätsmanagement » 124x18 (souris) | 432 | 72 | src/modules/navigation/NavFaden.jsx, src/styles.js | confirmé (photo 01) — lien de fil d'Ariane réel, 124×18 px, cliquable |
| 2 | `button[data-anker="nav.favorit"].nav-faden-stern` | cible<44 souris (> 1180) | « ☆ » 28x18 (souris) | 432 | 72 | src/modules/navigation/NavFaden.jsx | confirmé (photo 02) — étoile de favori de la même barre, 28×18 px |
| 3 | `--slate` | var-non-definie | sans repli : .fuss-fremd ‹inline› | 292 | 73 | — | corrigé par m3/css-styles-1111 @e2e8eaedbb (non fondu) |
| 4 | `--t-basis` | var-non-definie | sans repli : .ze-abr-vor b, .ze-abr-end b ‹inline› | 292 | 73 | — | corrigé par m3/css-styles-1111 @e2e8eaedbb (non fondu) |
| 5 | `--line-soft` | var-non-definie | sans repli : .vb-kopf:hover ‹inline› | 292 | 73 | — | corrigé par m3/css-styles-1111 @e2e8eaedbb (non fondu) |
| 6 | `--st-err` | var-non-definie | sans repli : .macontent:not([data-ma-tab="heute"]):not([data-ma-tab="plan"]) .cak-ic.ton-kraftstoff ‹inline› | 292 | 73 | — | corrigé par m3/css-styles-1111 @e2e8eaedbb (non fondu) |
| 7 | `tr > td.r > span` | contraste | « ✓ » 2.71:1 (seuil 4.5) rgb(42, 107, 69) sur rgb(21,27,36) | 270 | 5 | — | confirmé (photo 07) — ✓ vert d'état sur fond sombre, lisible seulement de près |
| 8 | `div[data-anker="einsatzleiter-plan-semaine-naviguer"].wp > button` | texte-deborde | « ‹ » +6px (boite) | 240 | 20 | src/legacy/App.jsx | **faux positif** — photo 08 agrandie : le chevron « ‹ » est entièrement peint et centré dans son bouton de 32×32, rien n'est coupé ni masqué. Les 6 px sont la boîte en ligne du glyphe, pas du texte perdu. |
| 9 | `button[data-anker="nav.link-kopieren"].nav-faden-link` | cible<44 souris (> 1180) | « 🔗Link kopieren » 97x18 (souris) | 236 | 72 | src/modules/navigation/NavFaden.jsx | confirmé (photo 09) — bouton « copier le lien » réel, 97×18 px |
| 10 | `button[data-anker="kompass-aufgabe-oeffnen"].btn-prim` | cible<44 souris (> 1180) | « Öffnen » 74x36 (souris) | 168 | 7 | src/components/Kompass.jsx, src/lib/tutorial/kapitel/chefin.js | **À VÉRIFIER à l'œil** |
| 11 | `button[data-anker="kompass-aufgabe-vertagen"].btn-ghost` | cible<44 souris (> 1180) | « Vertagen » 90x38 (souris) | 154 | 7 | src/components/Kompass.jsx, src/lib/tutorial/kapitel/chefin.js | **À VÉRIFIER à l'œil** |
| 12 | `button[data-anker="nav.faden-schirm"].nav-faden-teil` | cible<44 souris (> 1180) | « Wochenbilanz » 83x18 (souris) | 138 | 23 | src/modules/navigation/NavFaden.jsx, src/styles.js | **À VÉRIFIER à l'œil** |
| 13 | `button[data-anker="zentrale.planung.quartal"].zentrale-glied` | cible<44 souris (> 1180) | « Wochen-ÜbersichtMehrere Wochen auf einen » 132x34 (souris) | 114 | 19 | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx | **À VÉRIFIER à l'œil** |
| 14 | `button[data-anker="zentrale.planung.notation"].zentrale-glied` | cible<44 souris (> 1180) | « Notation & StellungnahmeNotationen und S » 172x34 (souris) | 114 | 19 | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx | **À VÉRIFIER à l'œil** |
| 15 | `button[data-anker="zentrale.planung.cockpit"].zentrale-glied` | cible<44 souris (> 1180) | « CockpitDer Tag auf einen Blick: Einsätze » 65x34 (souris) | 114 | 19 | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx | **À VÉRIFIER à l'œil** |

## Ce qui a été mesuré

**Écrans (35)** : abweichungen, abwesenheiten, antr, assistent, bilanz, cockpit, datencenter, dokumentation, durchfuehrung, fahrgemeinschaft, fzadac, fzereignis, fzfahrten, fzfuehrerschein, fzliste, fzpostfach, fzprotokoll, fzwartung, fzzuord, konto, lage, material, matverfolgung, monat, notation, plan, postfach, quartal, showroom, stamm, todos, todosall, unbest, unterkunft, wa

**Onglets internes (34)** : abwesenheiten›👥 Übersicht, abwesenheiten›🕐 Zeiterfassung, assistent›Aufträge, assistent›Favoriten, assistent›Heute, assistent›Unterhaltung, assistent›Verlauf, datencenter›Dokumente, datencenter›Dossiers, datencenter›Zu klären, durchfuehrung›✅ Durchführungs-Board, durchfuehrung›🕐 Zeiterfassung, fzzuord›Bedarf, fzzuord›Wochenrückblick, lage›Diese Woche, lage›Dieser Monat, lage›Heute, lage›Ohne Datum, lage›Später, material›Bestand & Radar, material›Material-Lage mit Verbrauch, material›Verlauf, material›Woche (bearbeiten), material›⚖️ Lager-Abgleich, material›📄 Mietmaterial, material›📉 Lage & Analyse, plan›Einstellungen, plan›Vergleich, plan›Vorschlag, plan›Zu tun, postfach›Deckung, postfach›Eingang, postfach›Nach Zeitraum, postfach›Zu tun

**Modales et tiroirs (4)** : datencenter⧉fiche-document, fzliste⧉fahrzeug-frage, lage⧉recherche-globale, plan⧉frage-supprimer

## Ce qui n'a pas pu être mesuré, et pourquoi

Deux modales du plan hebdomadaire sont nommées dans le code (`plan.schicht-detail`, ouverte par l'ancre
`wochenplan.zelle.zusatz.detail` ; `kette.fenster`, ouverte par `kette.oeffnen`), mais **aucune de ces ancres
n'est dans le DOM de l'écran `plan` dans l'état de démonstration** : une sonde dédiée y a cherché
`detail|bogen|kette|dialog|fenster|sheet|zelle` et n'a trouvé **aucune** ancre. Elles ne sont donc pas
atteignables sans données de planning. Elles ne figurent pas dans la matrice, plutôt que d'y figurer en erreur
et de fausser la couverture. Les quatre modales mesurées sont celles que le profil ouvre réellement d'ici.

## Vérification à l'œil

Les familles de tête qui désignent un élément ont été photographiées, l'élément entouré, puis regardées une
par une :

| # | ce qu'on voit | verdict |
|---|---|---|
| 1 | le lien de fil d'Ariane de la barre du haut, 124×18 px | **confirmé** |
| 2 | l'étoile de favori de la même barre, 28×18 px | **confirmé** |
| 7 | le ✓ vert d'état sur fond sombre, à 2,71:1 | **confirmé** : lisible seulement de près |
| 8 | le chevron « ‹ » de navigation de semaine, 32×32 px | **faux positif** |
| 9 | le bouton « copier le lien » de la même barre, 97×18 px | **confirmé** |

Les mesures relevées sur la photo tombent exactement sur celles du tableau (124×18, 28×18, 97×18), ce qui
vérifie la sonde en même temps que le défaut.

**Le faux positif du rang 8**, dit avec sa raison : la photo agrandie montre le chevron entièrement peint et
centré dans son bouton de 32×32. Rien n'est coupé, rien n'est masqué, il n'y a pas d'ellipse. Les 6 px que la
sonde relève sont la boîte en ligne du glyphe, plus large que la boîte de contenu du bouton — ce n'est pas du
texte perdu. Le critère vise le texte tronqué ; ici il n'y en a pas.

Rangs 3 à 6 : ce ne sont pas des éléments mais des **variables CSS** — il n'y a rien à photographier, et elles
sont de toute façon déjà corrigées par `m3/css-styles-1111` (non fondu).

Rang 10 : **À VÉRIFIER à l'œil**, et je dis pourquoi plutôt que de trancher. L'élément existe — la sonde le
mesure deux fois de suite à 74×36 — mais il vit dans un conteneur qui défile tout seul : `scrollIntoView`
déplace ce conteneur sans amener le repère dans la fenêtre photographiée, et la photo revient sans repère sur
trois passes. J'avais d'abord cru à un repère effacé par un re-rendu ; j'ai fait redessiner le repère juste
avant la photo, il était toujours là — donc l'explication était fausse, et c'est bien un problème de cadrage.
Un défaut qu'on n'a pas vu ne se déclare ni confirmé ni faux positif.

## Comptage de `var-non-definie`

Les 1 168 ne sont pas une propagation : `var-non-definie` n'est relevée qu'à la **première largeur de chaque
passe**. Vérifié sur les données plutôt que supposé — `--slate` apparaît 292 fois = 73 vues × 4 passes
(hell et dunkel, tactile et souris). Quatre variables × 292 = 1 168.

## Ce que le masquage abîme encore

Mesuré après la refonte du masquage commun (`@2bdbb4f645`, texte entier masqué, marque lue dans `brand.js`) :

| | avant | après |
|---|---|---|
| moignons (`[masqué]` collé à des lettres) | 398 | **60** |
| sélecteurs abîmés | 3 (80 défauts) | **2** (50 défauts) |
| porteurs abîmés | 0 | **0** |
| textes masqués en entier | 222 | **494** |

La refonte fait le gros du chemin et rien ne fuit — les deux portes sont vertes. Ce qui reste tient en deux
points, dits ici pour que personne ne les redécouvre : les 60 moignons se ramènent à **cinq formes**, toutes
de la même sorte, un nom collé à un suffixe (un chiffre, un mot) ; la règle du texte remplacé en entier ne
s'applique donc pas aux formes collées. Et les deux sélecteurs restants portent chacun un mot qui est une
ancre de l'app : l'exemption « vocabulaire de l'app » n'est pas dans cette version. Le diff est sur cette
branche, `scripts/m3-css/vocabulaire-app-selecteurs.diff`.

Une mesure dont le texte est masqué en entier se lit comme « masqué » et ne trompe personne. Un moignon, lui,
se lit comme une mesure et ne dit plus rien : c'est pour ça qu'on les compte.
