# D1 — Zwilling « ultra premium » partout (13.12.2026)

Branche `z1/d1-premium-zwilling-1213`, partie de `z1/zwilling-fusion-1213` (fusionnée à nouveau en fin de lot, commit
`f4efe1d291`, 9 conflits résolus en gardant le code de la fusion ET la ligne premium).

**Clé** : `zwilling:premium_ueberall_1213`, ÉTEINTE par défaut. Fiche : `docs/schalter/zwilling-premium-ueberall-1213.md`.
Clé éteinte = rendu d'hier, au caractère près (banc `d1-premium-1213.test.jsx`, partie ②).
`src/App.jsx` : aucune ligne. `Lage.jsx` : non touché (md5 inchangé, rien à déclarer). Paie : rien touché. Aucune clé interdite.

## Le langage commun (posé tôt pour HOTFIX 3 et 4)

`src/modules/zwillingRegler/premium/` — `stil.js` (feuille `zp-`, jetons existants seulement, polices en `var(--fs-*)`),
`Teile.jsx` (pièces), `zahl.js` (calculs d'affichage), `schalter.js`.
Pièces : en-tête de section (marque · titre · phrase), **un** chiffre fort, chaîne/flux (noms repliés sous 560 px + légende),
statut par **forme + couleur** (cercle ok, triangle warn, losange danger, carré info, anneau offen, tiret « nicht gemessen »),
action principale unique (`ZpErst`), lignes repliables (`ZpZeile` + « mehr »), éléments calmes repliés (`ZpRuhig`),
état vide (`ZpLeer`), état d'échec avec « Erneut versuchen » (`ZpFehler`).
Règle tenue partout : une valeur non mesurée s'affiche « nicht gemessen », jamais 0.

## Écran par écran

Captures : `docs/z1-rapports/d1-captures/<écran>-avant|apres-<390|1440>-<l|d>.png` (clair/sombre). Débordement 0 sur toutes.

| Écran | Défauts AVANT (sans complaisance) | Fait | Commit |
|---|---|---|---|
| **MA · bande + tiroir Mein Zwilling** (`raccord7/MaZwilling.jsx`) | bande grise sans hiérarchie ; tiroir = liste plate, la tâche Schicht répétée dans « Aufgaben » ; « nicht lesbar » ressemblait à « rien » | bande avec statut + chiffre ; tiroir : action d'abord, doublon Schicht retiré, « nicht lesbar » = état non mesuré | `37f2898876` |
| **MA · Mein digitaler Zwilling** (`MeinZwillingPlatz.jsx`) | carte texte seule, pas d'action | en-tête commun + état calme élégant | `37f2898876` |
| **Verteilung** (`VerteilungRegler.jsx`) | carte en tableau dense ; chiffres en pastilles minuscules ; onglet Vertretung : toutes les cartes au même niveau | carte premium, chiffres forts (dont « Heute ohne Vertretung »), Vertretung en 3 groupes : brennt / geregelt / ohne (replié) ; portail unique gardé (n°301) | `205cf78f66`, `41f1b30b6f` |
| **Lage · Regelkreis + Gewicht** (`ProfilRegelkreis.jsx`, `ZwillingAccueil.jsx`) | 5 maillons au même poids, l'écart ne ressort pas ; Gewicht = trois chiffres équivalents | chaîne avec « ich », première action en tête, « Danach » en liste ; Gewicht : un seul chiffre fort (Anteil %) | `03ee0bfa9e` |
| **Ablauf-Kontrolle** | une ligne par Befund → doublons du même pas ; « Warum » sous chaque ligne | une ligne par Schritt (Befunde groupés), Warum replié dans « mehr » | `e3c78749a9` |
| **Vorausblick** | « ≈ 48 h » répété trois fois ; semaines en texte | la plus grande lücke en chiffre fort, tuiles KW, mesure partielle signalée | `b6b0a1a5a6` |
| **WirkungsRang, LehrenNebenan, Lücke/Vorschlag, Bilanz-Stunden, Radar** (r36) | mêmes axes répétés pour chaque candidat ; cartes creuses ; pas d'action évidente | axes du lieu dits une fois (« Für alle gleich an diesem Ort »), axes propres par candidat, action principale sur le rang 1 ; cartes compactes | `97bf258671` |
| **Bande du module** (`ZwillingModulBand.jsx`) | pastilles minuscules, texte gris continu | tuiles Punkte / Stunden im Spiel / nicht gemessen, Warum replié ; Lohn : ni heures, ni comptes, ni objets | `349ca4823b` |
| **Stimme + Stimme gesamt** | bulle de texte sans hiérarchie | barre de part, action d'abord avec « Warum : … » | `2a49b997bd` |
| **ImpaktVorschau** | options en paragraphes, personnes touchées noyées | résumé par statuts, options en lignes, puces « Bereich · was » | `a9e929dd83` |
| **Kompass** | liste uniforme, tâches vertagt mêlées, règles muettes invisibles | compte fort, tuiles Lücken, une ligne par tâche, vertagt repliés, règles muettes en statut « nicht gemessen » | `f015536b1d` |
| **Büro · Mein Zwilling** (hors Fokus) | titre répété deux fois ; vide = blanc ; erreur = texte brut | en-tête unique, vide élégant, échec avec « Erneut versuchen » ; le Fokus (HOTFIX 2) garde la priorité (banc) | `a281936bc5` |
| **Bilanz Woche** (`BilanzSchirm.jsx`) | chiffre-héros contestable, listes vides en blocs | 5 tuiles, listes vides en une ligne | `28609e9fdf` |
| **Leitstand** (`leitstand/Leitstand.jsx`, GF/Admin, avec `zwilling:leitstand_voll_1213`) | 2560 : 1218 px de haut (défilement) ; quatre tuiles rouges au même poids ; sept cartes-maillons chargées de pastilles « Soll » minuscules ; chaque exception avec deux gros boutons noirs → « Jetzt lösen » ×5 | période en sélecteur à droite ; Lücke seule en rouge, Engpass en orange, les deux autres neutres ; chaîne cliquable (forme+couleur, chiffre fort, perte), détail dessous ; trois colonnes en grand écran : exceptions (UNE action principale au rang 1, les autres en discret), poids des profils, conditions (« in Ordnung » repliées) | `0b96a66112` |
| **Mein Regelkreis complet** (`leitstand/ProfilZieleVoll.jsx`) | pastilles d'en-tête, liste « Jetzt zuerst » sans action principale, leviers en vrac | même langage que le Regelkreis de l'accueil : chiffre fort, chaîne avec SES maillons, « Jetzt zuerst », puis Ziele (seuil en méta) · Danach · Hebel en trois colonnes | `0b96a66112` |

Hors D1, non touchés : Kette der Stunde / Engpass (`StundenKette.jsx`, HOTFIX 1), « Was bei dir liegt » (HOTFIX 2),
Regler & Simulation (HOTFIX 3), `NetzSchrittErledigt`. Le Vertretungsplan lui-même n'a pas d'écran propre changé :
la Vertretung est couverte par l'onglet Verteilung et par Mein Zwilling.

Après la fusion de fin : ce que la fusion a ajouté (Vorschlag de Vertretung, « Entscheidung der Inhaberin », LV/inhabituel
du Vorausblick sous `zwilling:alle_sinne_1213`, `ma:zwilling_einfach_1213`, `concept_reste`) est gardé tel quel clé
premium éteinte. Clé premium allumée : le Vorausblick premium n'affiche pas encore l'enveloppe LV/inhabituel (à reprendre
si les deux clés s'allument ensemble) ; `ma:zwilling_einfach_1213` reste prioritaire (retour `null` avant le premium).

## Grand écran (LG 34" 21:9, 2560 × 1080) — exigence du 13.12

Fait dans le kit, sans `ui:responsive_gesamt` et sans toucher au bloc « WORTLAUT 489 » de `src/styles.js` :
grille à trois colonnes (`.zp-raster[data-drei]`, ≥ 1500 px de carte), listes hors grille sur deux colonnes (≥ 3 lignes),
tuiles peu nombreuses non étirées, chaîne cliquable, sélecteur à boutons (`ZpUmschalter`). Bilanz : les trois listes côte à côte.
Captures 2560×1080, 1920×1080, 1440, 390, clair et sombre, relues : `docs/z1-rapports/d1-captures/2560/` (Leitstand,
Mein Regelkreis complet, Bilanz, Kompass). Leitstand : 1090 px en 2560 (l'essentiel — tuiles, chaîne, exceptions — dans
1080) ; débordement 0 partout. Relus aussi en 2560 : Lage, Regelkreis, Ablauf-Kontrolle, Vorausblick, Verteilung, Mein Zwilling, Impakt, Band.
Vue Mitarbeiter (`MeinZwillingPlatz.jsx`, `raccord7/MaZwilling.jsx`) : rendue à J2 (HOTFIX 5) le 13.12, plus touchée depuis ;
J2 décide quoi garder de mes lignes MA.

## Tour 3 (13.12, après les messages de Z1)

- **Bloquant de la pose** (`6eef821b32`) : `premium/stil.js` n'a plus de couleur en dur ; le voile du tiroir prend
  `var(--schleier)`, son ombre un `color-mix` de `--schleier`. `hotfix-regler-1213` ⑤ et `d1-premium-1213` verts UTC et Berlin.
- **Règle tronquée lignes 66-68** (corrigée dans `0b96a66112`) et couleurs de la chaîne (`319ea02348`) : la valeur d'un
  maillon est verte s'il tient, ambre en retrait, rouge seulement en perte, gris pointillé si non mesurée, accent sur son
  propre maillon. Preuve par couleur calculée (Playwright, onglet Glieder de HF3) et captures `d1-captures/2560/zpkette-*`.
- **Banc neuf** dans `d1-premium-1213` : ZP_CSS lu de bout en bout (accolades et parenthèses équilibrées, chaque
  déclaration entière, aucune couleur en dur, plus de « valeur toujours rouge », les trois règles de couleur présentes).
- **Vorausblick premium + `zwilling:alle_sinne_1213`** (`0a0e44b487`) : enveloppe LV jusqu'à la fin du projet
  (erschöpft / Alarm / Prognose « geschätzt ») et inhabituel du Wochenplan, à côté des Nachweise sur grand écran ;
  « nicht gemessen » et « zu wenig Verlauf » dits comme tels. Clé éteinte : rien de plus (banc).
- **2560×1080 et 1920×1080** (`a2aee9cab6`) : captures clair et sombre de chaque écran Büro dans
  `d1-captures/2560/ecrans/` ; une ou deux tuiles restent compactes, trois et plus remplissent la largeur.
  Toutes à 1080 px de haut sauf la colonne Lage de la scène raccord7 (trois cartes empilées, dont « Was bei dir liegt » de HF2).
- `design.schrift-einheitlich` : laissé à t0 (`z1/rouge-t0-1213`) comme demandé ; je n'ai touché aucune taille.

## Bancs

- `src/modules/zwillingRegler/__tests__/d1-premium-1213.test.jsx` (pièces, chaque écran AN, AUS = rendu d'hier, App.jsx sans la clé, fiche présente).
- Bancs touchés modifiés : `design.klassen-existieren` (lit `r36/stil.js` + `premium/stil.js` — lève aussi un rouge z36 ancien),
  `lot5-aus-prod` (inventaire VerbundenKnopf + `premium/BandPremium.jsx`).
- Résultats après fusion : voir § Comptes.

## Rouges restants (pas les miens)

- `design.schrift-einheitlich` : px bruts dans `projekte/LnStandKarte.jsx`, `SollLvMatrix.jsx`, `LnVersandVorschauVoll.jsx`
  (hors Zwilling) et `zwillingRegler/components/StundenKette.jsx` (HOTFIX 1). Les fichiers de mon périmètre sont passés en `var(--fs-*)`.
- eslint : erreurs anciennes sur des lignes non touchées (MeinZwillingPlatz, MeinZwilling, VerteilungRegler, ImpaktVorschau,
  ZwillingModulBand, Vorausblick) ; aucune sur mes lignes.

## Comptes

Après fusion (`f4efe1d291`), 61 fichiers de banc (d1 + tous les bancs qui citent un fichier touché + `design.*`) :

| Fuseau | Fichiers | Tests |
|---|---|---|
| UTC | 59 verts, 2 rouges | 1571 verts, 4 rouges |
| Europe/Berlin | 59 verts, 2 rouges | 1571 verts, 4 rouges |

Les 4 rouges sont **identiques sur `origin/z1/zwilling-fusion-1213` seule** (vérifié dans un worktree de la base) :
`design.schrift-einheitlich` (px de la fusion : `VerteilungRegler.jsx` 28/24 px dans `.zvr-kennzahl`, `leitstand/*`) et
`concept-reste-1213-aus` ×3 (référence `fixtures/conceptReste-vorher.json` rendue avant « HF design » `50af87c793`, qui a
passé la bande en `var(--fs-*)`). Je n'ai ni affaibli ni régénéré ces références : c'est au lot HF design / C16 de les remettre d'aplomb.
Avant fusion, mes bancs étaient verts (n301 + d1 + verteilung + klassen : 66/66 UTC et Berlin).
