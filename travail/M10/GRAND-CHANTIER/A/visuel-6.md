# Porte visuelle de l'intégration 6 — M10-V5 (T7, T12, G1-bis, T6a)

Branche `m10/a-visuel-6-1204` (worktree /home/user/wt/visuel-6), partie de origin/m10/a-integration-6-1204 @60d434c469.
Tête poussée : **@83a565627b** (origin/m10/a-visuel-6-1204).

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

## 3. Assertions AN remplacées (principe de la décision 65) — QUESTION à M10

Aucune assertion AUS touchée ; aucune borne relevée. Trois attentes « AN = rendu d'hier » remplacées par l'attente AN exacte du rendu premium :

### 3a. G1-bis : libellé du bouton

`zwilling-rejeu-global-1204-browser.test.js` ③ (AN, global) attendait `knopf: "▶ Simulieren"` (innerText du bouton après Abbrechen).
Sous la clé globale, le glyphe ▶ est devenu l'icône chevron (aria-hidden) → innerText `"Simulieren"`. J'ai remplacé l'attente par `"Simulieren"`
(même `toEqual` strict sur l'objet entier, commentaire renvoyant au principe de la décision 65). Rien d'autre dans ce banc n'est touché.
Sous AUS (bancs 1203 : `zwilling-rejeu-reglage-1203-browser`), « ▶ Simulieren » reste à l'identique et son assertion n'est pas touchée.
Si M10 préfère ne pas toucher ce banc : revenir au glyphe ▶ pour ce seul bouton (une ligne dans NetzRegelTest.jsx), au prix d'un emoji à l'écran.

### 3b. T7 `zwilling-funktion-regler-1204-aus.test.jsx` : formes cockpit_t9 et cockpit_alles

Le banc AUS de T7 rend le Cockpit sous 5 formes ; deux d'entre elles allument des clés AN d'AUTRES lots (T7 éteint) :
cockpit_t9 (clé T9) et cockpit_alles (toutes les clés du jumeau sauf T7 : T9, T10, G1-bis …). La fixture (base 0f97a0f99a) contient donc le rendu
d'hier de ces lots sous AN — rendu que les portes 5 et 6 ont rendu premium.
- cockpit_t9 → `4f102d6c78b7561fe2dff0e0ad56cbe5` = exactement la nouvelle empreinte AN de T9 de la décision 65 (même md5 que le banc de T9).
- cockpit_alles → `08a660b28851f5e1e55438bffb7a3001` ; vérifié contre la base int-6 (rendu serveur des deux) : même texte ligne à ligne
  (112 lignes, hors glyphes remplacés par des icônes) et mêmes 53 boutons/champs avec les mêmes attributs data-/aria-/disabled/title/type/value.
Mise en œuvre : `const ERWARTET = { ...BASIS.md5, cockpit_t9: …, cockpit_alles: … }` (commentaire → décision 65), utilisé aux 3 endroits où
`BASIS.md5[n]` était attendu ; la fixture JSON n'est pas touchée ; les formes cockpit, cockpit_steuerung, tab et rein restent la base à l'octet,
sous les 5 formes d'AUS. Même force d'assertion (md5 exact).

### 3c. Régression de la porte 5 corrigée (knopf-grund-1204, M9)

`knopf-grund-1204.test.js` compte dans NetzCockpit.jsx les 4 `title={…}` des boutons refusés : la porte 5 avait dédoublé le bouton
« Durchrechnen » de T9 (AN premium / AUS d'hier) → 5. Corrigé dans NetzCockpit.jsx (un seul bouton, style et icône selon la clé ; AUS : même
DOM qu'hier, `"▶ "` puis le libellé, mêmes deux nœuds texte). Le banc de M9 n'est pas touché ; il passe.

## 4. Bancs (tout via `banc.sh --seul`, TZ=UTC et TZ=Europe/Berlin)

| Groupe | UTC | Berlin |
|---|---|---|
| Porte visuelle 6 + 5 (Chromium, 390/1280 × clair/sombre, captures) | 8/8 | 8/8 |
| funktion-regler-1204-browser + kette-fusion-1204-browser | 3/3 | 3/3 |
| rejeu-global-1204-browser + rejeu-reglage-1203-browser (AUS : « ▶ Simulieren » intact) | 5/5 | 5/5 |
| eskalation / was-waere-komplett / lernen-komplett 1204-browser | 4/4 | 4/4 |
| 49 fichiers légers (tous les *-1204-aus/karte/test des lots T6a/T6b/T7/T9/T10/T11/T12/T16/T17/G1/G2, kette-fusion lib, knopf-grund, 1203-aus, netz-cockpit 1202, netz-leitstand, t45, design.schrift-einheitlich) | 469/470 (*) | 469/470 (*) |
| pglite (signal-regler, funktion-last, t11, vertretung, a16 wächter) | 76/76 | 76/76 |
| audit-schirm-rendu | 579/579 | 579/579 |
| build | 140 assets (MAX_ASSETS 140), EXIT 0 | — |

(*) le seul rouge : `schritt-steuerung-1204-aus` « AN (contre-épreuve) » — **rouge aussi sur la base int-6 @60d434c469** (vérifié, worktree de base) :
le lot T8 a remplacé son `<div data-anker=…schritt>` par `<section class="tb-schritt">` (sa propre porte visuelle, WIP) sans mettre à jour
son banc. T8 = A9, hors de mon périmètre : non touché. À transmettre à A9.
UTC : la ligne des légers a été relancée après le dernier commit (T7-aus + knopf-grund + was-waere-komplett-aus : 11/11) ; Berlin a tourné sur la tête finale.

## 5. Hors périmètre / hérité

- SignalReglerTeil.jsx : erreur eslint préexistante (no-useless-assignment `l`, ~l. 51) déjà sur la base int-6 : logique, non touchée.
- schritt-steuerung-1204-aus (T8) rouge sur la base : voir § 4.
- audit-schirm-rendu : vert cette fois (579/579).

## 6. Captures

/home/user/bus/travail/M10/captures-visuel-1204/{T7,T12,G1bis,T6a}/ (16 images chacun) : `<écran>-{vorher,nachher}-{390,1280}-{hell,dunkel}.png` ;
protocoles `protokoll-visuel-6-vorher.json` (52 défauts) et `protokoll-visuel-6-nachher.json` (0 défaut). Bus @2f9c5fee92 (coord/bus-1111).
Écrans : T7 funktion-zu / funktion-ergebnis ; T12 fusion-zu / fusion-ergebnis ; G1bis global-entwurf / global-ergebnis ; T6a regler-zu / regler-simuliert.

## État

Terminé. Branche poussée @83a565627b (contient visuel-5 @95bcb12168). Bus @2f9c5fee92.
Commits de la porte 6 : 29e34522cb (fusion visuel-5), e4733eb970 (restyle), 0da75571a1 (banc + scènes), 4ce447ffd6, 5b96b335b7, 83a565627b.
Nettoyage : instantanés retirés (visuel-6-vorher, int6-basis, v6-bilder, v6-dist). Restent les worktrees /home/user/wt/visuel-5 et /home/user/wt/visuel-6
(sources seulement, node_modules en lien) — à retirer après la fusion par A16b.

## Questions à M10

1. § 3a : accepter « Simulieren » (sans ▶) dans le banc AN du global (G1-bis), ou revenir au glyphe ?
2. § 3b : accepter les empreintes AN cockpit_t9 / cockpit_alles dans le banc AUS de T7 (principe de la décision 65) ?
3. § 4 : schritt-steuerung-1204-aus (T8/A9) rouge dès la base int-6 — à transmettre à A9.
