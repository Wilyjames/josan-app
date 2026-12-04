# Porte visuelle de l'intégration 6 — M10-V5 (T7, T12, G1-bis, T6a)

Branche `m10/a-visuel-6-1204` (worktree /home/user/wt/visuel-6), partie de origin/m10/a-integration-6-1204 @60d434c469.
Tête poussée : voir « État » en bas (mis à jour à la fin).

Ordre de la propriétaire : tous les interrupteurs allumés, écran premium ; une fonctionnalité n'arrive en prod que si son écran est premium.
Règles tenues : présentation seulement (aucun calcul, donnée, droit, texte métier changé) ; sous AUS rien ne change (bancs *-aus à l'octet verts) ;
styles dans le composant du lot (aucun CSS commun, ni App.jsx/styles.js/roles.js/AuthGate.jsx) ; pas de lookbehind ; MAX_ASSETS 140 ; aucune borne relevée.
T8, T17, T16, T3 : non touchés (ils font leur porte eux-mêmes).

## 0. Base : fusion de la porte 5

La base int-6 ne contenait pas encore m10/a-visuel-5-1204 (@95bcb12168, décisions 65–66) ; les deux portes touchent les mêmes composants
(NetzRegelTest, NetzCockpit). Je l'ai fusionnée d'abord (29e34522cb) : un seul conflit, les `import` de NetzRegelTest.jsx (union : imports G1 + LinienIcon).
A16b peut donc fusionner visuel-6 seule (elle contient visuel-5) ; s'il fusionne aussi visuel-5, c'est un ancêtre : rien de plus.

## 1. Verdicts

| Écran | Fichier | Clé AN | Verdict |
|---|---|---|---|
| T7 carte « Funktion einstellen » | components/FunktionReglerKarte.jsx | clé du lot T7 | premium |
| T12 carte du Cockpit « Ablauf und Kette: eine Zeile » (fusion chaîne) | components/KetteFusionKarte.jsx | clé du lot T12 | premium |
| G1-bis carte globale « Einstellung testen » | components/NetzRegelTest.jsx (styles SG sous `zwilling:rejeu_global_1204`) | zwilling:rejeu_global_1204 | premium |
| T6a SignalReglerTeil (Schwellen in Tagen und Priorität) | components/SignalReglerTeil.jsx | clé du lot T6a | premium |

Mesures du banc (390/1280 × clair/sombre, clés de PROD + clé AN du lot) : APRÈS = 0 défaut sur les 32 vues (débordement, ≤ 2 graisses par carte,
case + libellé, colonnes, emoji, cibles ≥ 44 px, contraste AA).

## 2. Défaut → corrigé

| Écran | AVANT (protokoll-vorher) | APRÈS |
|---|---|---|
| T7 | emoji 👥 (en-tête) et ▶ (Durchspielen) ; 4 graisses (400 / 650 libellés / 700 phrase résumé / 800 titre) ; champs pleine largeur | icône au trait « users » dans une pastille ; chevron ; ✔/✖/↩ → icônes check/kreuz/zurueck ; 2 graisses (400 / --fw-text) ; formulaire sur --flaeche-hoch, champs nombres 8rem alignés à droite, boutons à la hauteur des champs (--tap) ; lignes de résultat séparées par --bd-soft |
| T12 | emoji 🔗 ; 3 graisses (400 / 700 / 800) | icône « link » dans une pastille ; cartes de lignes sur --flaeche-hoch avec filet d'accent --sp-1 ; dt en --t-klein --fw-text ; 2 graisses |
| G1-bis | emoji 🧪 ▶ ✔ ✖ ↩ ; 4 graisses (400/650/700/800) | en-tête premium (icône « einstellungen », chevron) aussi sous la clé globale ; Simulieren/Übernehmen/Verwerfen/Zurücksetzen avec icônes au trait ; h4 et « Alle anzeigen » en SG ; Abbrechen de la barre de progression en bouton avec icône ; formulaire 12rem ; 2 graisses |
| T6a | emoji ▶ ✔ ✖ ↩ ; 4 graisses (400/650/700/800, `<b>` en 800) ; boutons-pilules de 52 px ; champs nombres pleine largeur | en-tête repliable bouton transparent + chevron tourné ; boutons --tap avec icônes ; `<b>` → span --fw-text ; libellés --t-klein --fw-text ; champs 8rem à droite ; 2 graisses |

AUS : les helpers partagés reçoivent un style optionnel `undefined` sous AUS (aucun attribut posé) ; NetzRegelTest garde `S` à l'octet hors clé globale
(`const P = glob ? SG : S`). Les bancs *-aus des lots (md5) restent verts sans modification.

## 3. Assertion d'un autre lot touchée (une seule) — QUESTION

`zwilling-rejeu-global-1204-browser.test.js` ③ (AN, global) attendait `knopf: "▶ Simulieren"` (innerText du bouton après Abbrechen).
Sous la clé globale, le glyphe ▶ est devenu l'icône chevron (aria-hidden) → innerText `"Simulieren"`. J'ai remplacé l'attente par `"Simulieren"`
(même `toEqual` strict sur l'objet entier, commentaire renvoyant au principe de la décision 65). Rien d'autre dans ce banc n'est touché.
Sous AUS (bancs 1203 : `zwilling-rejeu-reglage-1203-browser`), « ▶ Simulieren » reste à l'identique et son assertion n'est pas touchée.
Si M10 préfère ne pas toucher ce banc : revenir au glyphe ▶ pour ce seul bouton (une ligne dans NetzRegelTest.jsx), au prix d'un emoji à l'écran.

## 4. Bancs

(voir section État)

## 5. Hors périmètre / hérité

- SignalReglerTeil.jsx : erreur eslint préexistante (no-useless-assignment `l`, ~l. 51) déjà sur la base int-6 : logique, non touchée.
- audit-schirm-rendu ⑨ (projekte/TrackerRegister) rouge déjà sur la base : hérité, pas de la porte.

## 6. Captures

/home/user/bus/travail/M10/captures-visuel-1204/{T7,T12,G1bis,T6a}/ : `<écran>-{vorher,nachher}-{390,1280}-{hell,dunkel}.png` + protocoles json.

## État

En cours : chaîne de bancs UTC/Berlin/build.
