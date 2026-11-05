## 8 La lumière de la maison (das Licht des Hauses) : scène, or, rouge, matière, écriture, mouvement, nuit

La refonte ne change ni la palette, ni la police, ni les Zentralen : elle déplace la lumière. Aujourd'hui la page est éclairée partout pareil ; quand tout brille, rien n'est chaud, et quand tout est rouge, rien n'est urgent. Ce chapitre dit où vit le bleu nuit, où vit l'or, où le rouge a le droit d'exister, de quoi sont faites les surfaces, comment la maison écrit, comment elle bouge et comment elle se dessine la nuit. Tout passe par les 24 jetons de rôle du bloc P0 (`src/styles.js:9357-9497`) et par `src/styles/tokens.js` : aucune couleur neuve, aucune police neuve. Les lots sont au §8.14.

### 8.1 Le diagnostic mesuré

| Fait | Mesure | Où |
| --- | --- | --- |
| Deux masses navy par écran | barre 280 px + bande du Ressort 348 px de haut sur `d-plan.png` (y 129-477) : 39 % du viewport 1440 × 900 avant la première donnée ; Fuhrpark 11 tuiles sur trois rangées | `tokens.js:48`, `modulPremium.js:84`, `entwerfen-waerme` l.5, 11 |
| 11 pastilles rouges sur l'accueil | `d-lage.png` : 8 dans la barre (Unterkunft 3, Disposition 21, LN 8, Material 3, Kraftstoff 4, Kommunikation 12, Fuhrpark 1, Personal 2), 2 dans la Kopfleiste, 1 sur le J « 24 » ; le rouge est la couleur la plus fréquente de l'accueil | `styles.js:274`, `:11223` |
| Prénom salué deux fois côté MA | « GUTEN MORGEN / Fabian Nack » (`.ma-gruss` 10 px) puis H1 « Guten Morgen, Fabian » 48 px plus bas ; au bureau le H1 est seul | `styles.js:19556`, MA1, MAD1 |
| 6 aplats or sur le Zahlen-Cockpit | 4 « Öffnen » empilés, la tuile active, « Benachrichtigungen aktivieren » ; LN : le geste principal change d'habit d'un écran à l'autre | D01, D06 |
| Halo-cercle | `::before` 304 × 304 px, cercle or de nuit à 3 % et 12 %, sur chaque `.mod-kopf`, `.ln-kopf`, `.zentrale` | `zentraleV2.js:31` |
| 0 règle de squelette | `skelett` / `skeleton` : 0 dans `src/styles*` ; une carte en chargement montre vide ou « 0 » | `entwerfen-waerme` l.13 |
| 10 graisses pour 3 nommées | 300:1, 400:15, 500:14, 600:117, 650:35, 700:285, 750:3, 800:259, 850:1, 900:135 (plafond 135 : marge zéro) | `lesen-css-architektur` mesures 9-10 |
| 78 rayons, 309 ombres | trois systèmes (`--r`/`--r2`, `--r-s/m/l`, `--hg-r-*` ; `--sh`/`--sh2` définis trois fois) ; 874 déclarations d'ombre | mesures 21-22 ; `styles.js:81, 1208, 5601` |
| 40 seuils `@media` | 548 `@media` (620 ×118, 430 ×73, 640 ×40, 560 ×39, 820 ×34, 621 ×24) pour trois nommés | mesure 14 |
| Sombre en dur | 1 031 blocs `[data-theme=dark] .x`, 1 254 hex contre 448 `var()` ; filtre global `.wchip` ; 4 `!important` sur `th`/`td` ; sur K01 la scène navy se noie dans le fond | `styles.js:1664-1700`, mesure 11 |
| Un seul tempo | 113 transitions à .15 s, 47 à .13 s, 9 à 120 ms ; aucune entrée d'écran | mesure 22 |
| La fête | `.bday-banner` : dégradé or à trois arrêts, 900, défilement infini | `styles.js:1468` |

Mots servis : « très peu de couleurs » (08.10, charte 453 n°5 : « la gravité se dit par un point ou un filet, jamais par un aplat ») ; « tout doit vraiment être en dark mode, raffiné et premium » (03.11) ; le rejet de la couche « éclatante » (05.11) ; « l'accueil doit être chaleureux… c'est trop morose » (01.11).

### 8.2 Une scène bleu nuit par écran (eine Nachtblau-Szene je Schirm)

**La règle.** Un écran porte UNE masse bleu nuit en plus de la barre latérale : la coque (Ressort-Leiste 56 px bureau / 48 px téléphone, §3.3) OU la scène d'entrée (Ressortseite, ModulKopf d'un Ressort `einzeln`, Kopf MA). Jamais deux masses navy séparées par de l'ivoire ; le banc du §8.13 le compte.

**La soudure.** Sur les écrans à Kopf propre (`EIGENER_KOPF`, `zentralen.js:242` : `lage`, `msgs`, `ln`, `fuel`, `unterkunft`, `material`, `matverfolgung`, plus Projekte et Material-QR), Ressort-Leiste et ModulKopf forment un seul bloc navy de 56 + 72 px : Leiste au-dessus (« ‹ Disposition », pastilles de texte, l'active en `--nacht-gold`), ModulKopf dessous réduit à 72 px (anneau 44 px en or de nuit, la phrase, deux gestes), fond `--navy` continu, aucun filet entre les deux, rayon 0 en haut et `--r-l` en bas. Jamais réduit à une ligne blanche. Ce qui part : le cercle (`zentraleV2.js:31`), les deux anneaux de fond (② du même fichier), l'ombre or à 48 px (l.30). Ce qui reste : l'anneau chiffré, la phrase, les deux gestes avec leur `title`, l'ancre du Kopf.

**La Lage** ne porte jamais de navy en tête : la salutation reste première et sur deux lignes ; les pastilles Lage · Josan-Assistent · Entscheidungen sont la Ressort-Leiste du Ressort Assistenz, posée SOUS la salutation, en ivoire sur ce seul écran (une Leiste navy sous un H1 de 30 px couperait la page).

**La Ressortseite** porte seule la scène pleine (icône 56, titre 26, phrase, tuiles avec compteur et phrase, puis faits ouverts, chiffres, trois dernières choses). Ses tuiles navy claires (`zentraleV2.js:50`) et la tuile active or de nuit sont l'exception nommée du banc.

| Écran (1440) | Aujourd'hui | Après |
| --- | --- | --- |
| Wochenplan | barre + bande 348 px | barre + Ressort-Leiste 56 px |
| Leistungsnachweise | barre + pastilles + Kopf navy ≈ 200 px | barre + bloc soudé 128 px |
| Kraftstoff (`einzeln`) | barre + ModulKopf | barre + ModulKopf 72 px sur sa page de Ressort |
| Fuhrpark › Fahrzeugliste | barre + bande 383 px (11 tuiles) | barre + Leiste défilable ; les 11 tuiles sur la Ressortseite |

Mot servi : « on doit facilement se repérer » (03.11) ; « voir tout son plan d'un coup d'œil » (01.11). Non-régression : chaque tuile, sous-titre `unter` et ancre `zentrale.<id>.<view>` existe encore (pastille avec `title`, ou tuile sur la Ressortseite) ; « Ressortband : volle Szene » rend la scène de 240 px à qui la veut (Q1). Coût : moyen. Lot : L4.

### 8.3 L'or à trois emplois (Gold in drei Ämtern)

Par écran, l'or (`--akzent` #B0893C ; `--nacht-gold` #C9A55C sur navy ; `--akzent` #D4BC85 en sombre) ne fait que trois choses :

1. **Le filet** (2 px, 1 px en sombre) : le trait sous l'onglet actif des Bereiche (40 px, le motif que le propriétaire a choisi), le liseré gauche de la carte-héros, la Frist qui se remplit, le trait de 3 px devant le nom d'une Baustelle. Jamais un rail, jamais un soleil (05.11).
2. **UN `btn-prim`** : le geste qui fait avancer l'écran (« + Baustelle », « Bestätigen », « Speichern », « Hochladen » côté MA). Il garde le dégradé de la marque (`styles.js:134`, `--gold` l.2166 : les deux dégradés non décoratifs de DESIGN-PREMIUM §8.4). Encre `--akzent-tinte` #221A08 : 5,32:1 sur #B0893C, 9,29:1 sur #D4BC85.
3. **Le chiffre héros ou la pastille active** en or-doux : fond `--akzent-weich` (#F4EBD6 / #26221A), texte `--akzent-tx` (#6F5926 / #D4BC85) : 5,65:1 clair, 8,54:1 sombre. Jamais `--akzent` comme texte sur une surface pâle (2,73:1, `styles.js:9411`).

**Les « Öffnen » répétés** gardent libellé, place et action ; ils passent en `btn-ghost` avec chevron, et la LIGNE entière devient cliquable sur 44 px (même nombre de clics, cible trois fois plus grande).

| Écran | Aplats or aujourd'hui | Après | Où va le geste |
| --- | --- | --- | --- |
| Zahlen-Cockpit | 6 | 1 : Push → or-doux ; 4 « Öffnen » → ghost + ligne 44 px ; tuile active → or-doux | mêmes `onClick`, mêmes ancres |
| Leistungsnachweise | 2 | 1 : « Rückgaben prüfen » reste `btn-prim` | « Zuordnung » en ghost |
| Plan MA | « Wecker laden » pleine largeur + Push | 0 sur Plan (ghost 44 px, §7) ; l'or vit sur Heute (« Hochladen ») | mêmes gestes |
| Lage | bannière Push or | or-doux, en fin de page (Q9) | `PushEinladung` inchangé |

Banc : ≤ 2 aplats or plein par capture (le `btn-prim` et, au plus, la pastille active de la Ressort-Leiste). Mot servi : « l'accent se mérite » (DESIGN-PREMIUM §1.1). Coût : petit par écran. Lots : L1 (Knopf), L15-L28.

### 8.4 Le rouge se mérite (Rot muss verdient sein)

Deux pastilles, dessinées par le Baustein `Zähler` et décidées par la fonction pure `src/lib/zaehler-ton.js`, qui ne lit que ce que la file (`lib/entscheidungen.js`) et les compteurs savent déjà :

- **Présence** : chiffre 11 px / `--fw-text` en `--tx-muted` sur `--flaeche-tief`, pilule 18 px, même place qu'aujourd'hui. Sur navy : `--nacht-dunst` sur `--nacht-elfenbein` à 8 % (à mesurer : color-mix).
- **Danger** : `--st-gefahr` en aplat, `--st-voll-tx` dessus (6,88:1 clair, 7,83:1 sombre), seulement si un fait de la Zentrale remplit une des quatre conditions, toutes lues dans des champs existants :

| Condition | Champ lu | Déjà calculé |
| --- | --- | --- |
| A · Frist dépassée | `frist < jetzt` | `entscheidungRang`, `entscheidungen.js:1086-1088` |
| B · Schicht unvollständig à moins de 48 h | le compte « n Schichten unvollständig » du Wochenplan, filtré sur `beginn − jetzt < 48 h` | la source du compte du §5.1 (fichier à nommer par L1 : à mesurer) |
| C · kritisch non pris en charge | `schwere === "rot"`, `impakt === "sicherheit"`, sans `uebernahmeAufgabe` | `entscheidungen.js:1402, 1422` |
| D · Schein abgelaufen avant l'Einsatz | `pflicht_vor_einsatz`, `ma_nicht_planbar`, `fuehrerschein_laeuft_ab` ; `nachweis_laeuft_ab` si l'expiration précède le prochain `beginn` | `entscheidungen.js:596, 298, 723, 683` |

**La table par Zentrale** (`ZENTRALEN`, `zentralen.js` ; `ziel` des règles, `entscheidungen.js:235-860`) :

| Zentrale (`id`) | Règles qui peuvent rendre « rot » (condition) | Sinon |
| --- | --- | --- |
| Disposition (`planung`, 7 modules) | `schicht_problem` (A, C), `einweisung_fehlt` (C, D), Schichten unvollständig (B) ; `dokument_auffaelligkeit` est `info` : jamais | présence |
| Leistungsnachweise (`ln`) | `ln_fehlt`, `ln_abgelehnt`, `ln_zuordnung_abweichung` (A) ; les cinq règles orange `ln_*` (A) | présence |
| Kraftstoff (`fuel`) | `kraftstoff_offen`, `beleg_fehlt` (A) | présence |
| Fuhrpark (11 modules) | `fuehrerschein_laeuft_ab` (D), `fahrzeug_tuev_laeuft_ab` (A) | présence |
| Unterkunft | `unterkunft_fehlt` (A ; B si l'Einsatz est à moins de 48 h) | présence |
| Fahrgemeinschaften | `fahrt_nach_planaenderung` (B) | présence |
| Material (2 modules) | `material_nicht_bereit` (B), `material_rueckgabe_ueberfaellig` (A) | présence |
| Lohn & Gehalt (4) | `lohn_ist_abweichung`, `monat_nicht_abschliessbar` (A) | présence |
| Controlling (`statistik`, 6) | aucune règle ne vise ces écrans | toujours présence |
| Koordination (7) | `aufgabe_ueberfaellig` (A), `bericht_kritisch` (C), `aufgabe_blockiert` (A) | présence |
| Kommunikation (7) | `schicht_unbestaetigt` (B), `abwesenheit_offen` (A), `lohn_abrechnung_ungesehen` (A) ; les messages non lus de `msgs` ne sont pas dans la file : chiffre gardé, Herkunft « Posteingang » | présence |
| Qualitätsmanagement (3) | `nk_wirksamkeit_offen` (C), `nk_frist_ueberschritten` (A) | présence |
| Projekte | aucune règle | toujours présence |
| Assistenz (lage, assistent, entscheidungen) | le compteur d'Entscheidungen est le `gesamt` de la file : danger si un fait remplit A ou C | présence |
| Protokoll & Archiv (4) | `bericht_kritisch` (C) seulement pour un profil dont `zielFuer` (l.1306) renvoie `berichte` ici | présence |
| Verwaltung & System (3) | aucune règle ; les alertes de System-Health gardent leur chiffre | toujours présence |
| Mein Konto (`team`) | aucune règle | toujours présence |
| Personal (7) | `ma_nicht_planbar`, `pflicht_vor_einsatz` (D), `kontrolle_offen`, `nachweis_laeuft_ab` (A, D) | présence |

**Source muette.** `zaehlerFuerMenue` rend `null` quand toutes les sources se taisent (`entscheidungen.js:1349-1368`) : la pastille écrit « — » en présence, `title` « nicht gemessen » ; quand une partie seulement se tait (`zaehlerUnvollstaendig`, l.1371), le chiffre s'écrit, le ton reste présence et le `title` nomme la source muette. Si une condition est vraie sur un fait mesuré, la pastille est rouge même si une autre source se tait : jamais un danger inventé, jamais un danger caché.

**Le rouge MA.** La carte « Nächste Schicht » reste rouge pour heute et morgen, bernstein à 2-3 jours, navy ensuite (`ma-start.js:358-368`, ordre du 01.11 : « Je préférais la couleur rouge d'avant. La couleur bleue est si monotone. »). C'est un rouge d'imminence : jeton `--held-rot` (= `C.bordeaux` #7F1D1D dans les deux thèmes, texte `--st-voll-tx` clair dessus 10,02:1), distinct de `--st-gefahr` (§5.11).

Mot servi : « très peu de couleurs » (08.10), « jamais un zéro inventé ». Non-régression : chaque compteur garde son chiffre, sa place et son `title` ; une pastille de danger reste rouge. Coût : petit (fonction pure testée, `menueZentralen.js`, la ligne d'App.jsx des badges `NAVG`). Lots : L1, L9 (Arbeitsvorrat, Zähler-Bank).

### 8.5 La matière (das Material)

| Matière | Clair | Sombre | Emploi |
| --- | --- | --- | --- |
| **Papier** | `--grund` #FAF8F4 plat (le dégradé de `.app-bg`, `styles.js:2166`, reste ; rien ne s'ajoute) | `--grund` #141922 | fond de page |
| **Carte** | `--flaeche` #FFFFFF, haarlinie `color-mix(in srgb, var(--tinte) 8 %, transparent)`, rayon `--r-m` (16 px par alias), aucune ombre | `--flaeche` #1B222D, même haarlinie (à mesurer), aucune ombre | `.sec`, `.kpi`, `.mcard`, Zeile, Tafel |
| **Carte-héros** (une par écran) | `--flaeche`, ombre longue `--sh-2`, rayon `--r-l` 20 px, filet or 2 px à gauche | `--flaeche-hoch` #232C39, pas d'ombre, lumière intérieure `inset 0 1px 0 color-mix(var(--akzent) 8 %)` | Nächster Schritt, « Heute im Einsatz », Nächste Schicht MA, ModulKopf |

Paliers du sombre : #141922 (papier) / #1B222D (carte) / #232C39 (ce qui monte : héros, modale, Werkbank) ; #161C26 pour ce qui rentre (tête collante, zébrage). En clair la hauteur se porte par l'ombre, en sombre par la surface (DESIGN-PREMIUM §3), sans exception. Ombres : `--sh-1/2/3` seulement (`styles.js:5610-5612`) ; `--hg-sh-*`, `--sh`, `--sh2` deviennent des alias (§9, jamais un retrait : DESIGN-PREMIUM §10.3) ; d26 compte les ombres littérales à cliquet (309, elles ne peuvent que baisser). Survol d'une carte cliquable : l'ombre s'allonge (`--sh-1` → `--sh-2`, 120 ms), jamais de translation ; le `translateY(-1px)` de DESIGN-PREMIUM §5 reste dans la couche legacy et n'entre dans aucun Baustein. Mot servi : « Höhe entsteht durch lange, weiche Schatten » (HAUT §1.1) ; « la carte est trop espacée pour rien, ça fait grossier » (03.11) : padding `--sp-4`, tête d'Abschnitt 40 px (§6). Coût : moyen. Lots : L0 (alias), L2, L3.

### 8.6 La typographie (die Schrift)

**Inter seule** (`FONT_STACK`, `tokens.js:35`). Les 24 polices de Mein Konto et les 9 crans de 80 à 200 % restent (Wortlaut 202, 12.09 : « agrandir et baisser la taille à volonté de la police… seul le master peut changer ces détails pour toute l'app ») ; le réglage est par appareil et pose `--fs-*` en ligne sur la racine (`ui-schrift.js:95-130`) : tout grandit ensemble, la barre comprise.

**Quatre graisses**, selon la charte 453 §3 et les jetons P0 (`styles.js:9391`) :

| Graisse | Jeton | Emploi |
| --- | --- | --- |
| 400 | nue | le corps : phrases, cellules, aides, `unter` d'une tuile, Fußnote |
| 600 | `--fw-text` | texte fort, titres d'Abschnitt et d'écran courants, boutons, pastilles, sourcils, nom de Baustelle |
| 800 | `--fw-stark` | chiffres héros, titres de Kopfzeile et de scène (26-30 px), anneau du ModulKopf |
| 900 | `--fw-zahl` | réservé au chiffre héros de la Lage ; jamais en littéral (plafond 135, marge zéro), seul `var(--fw-zahl)` est permis |

Interdits dans les couches neuves : 500, 650, 700, 750, 850 ; toute taille hors `--fs-*` ; 700 ou 900 sur un texte (453 n°3). Les 35 « 650 » de `hautDeGamme.js` et les 285 « 700 » vivent dans la couche legacy gelée. Ne pas écrire « Inter 400-700 » : c'est la charte 453 qui fait foi, HAUT §1.3 lui cède.

**Capitales** uniquement pour les sourcils (11 px / 600 / +0,08 em, `--tx-muted` ou `--akzent-tx`, comme `.sx-eyebrow`, `startseiteReal.js:176`) et les titres d'Abschnitt (c'est un Wortlaut : 107 des 114 `<Sec t>` sont en versales). Tuiles, boutons, pastilles en minuscules. **Chiffres tabulaires** seulement dans les colonnes (heures, montants, compteurs, KW) ; un chiffre héros est proportionnel et serré (−0,02 em, `.sx-stat-n` l.81).

**Les six rôles** `--t-display` 22 / `--t-titel` 19 / `--t-kopf` 15 / `--t-text` 13 / `--t-klein` 12 / `--t-mikro` 10 restent la seule échelle de rôle ; `--t-display`, déclaré et jamais cité (mesure 18), devient le chiffre d'une Kennzahl `karte`. Les H1 de scène citent `--fs-4xl` / `--fs-5xl` par `clamp()` comme `.sx-gruss` (l.44). Interlignes `--lh-eng` 1,25 / `--lh-text` 1,5 / `--lh-lesen` 1,6.

| Pièce | Aujourd'hui | Après |
| --- | --- | --- |
| Titre de `Sec` | 13 px / 650 / +0,075 em, icône dans un carré beige | Abschnitt : 11 px / 600 / +0,08 em, icône au trait 16 dans une tuile 24 |
| Titre de scène (`.zentrale-titel`, `.mod-kopf-titel`) | `--fs-4xl` / 700 | `--fs-4xl` / 800 / −0,02 em |
| Chiffre de l'anneau du ModulKopf | `--fs-3xl` / 300 (`zentraleV2.js:38`) | `--fs-3xl` / 800, anneau 44 px |
| `btn-prim` | 900 / `--fs-lg` (`styles.js:134`) ; 650 dans le Kopf | 600 / `--t-text`, 40 px bureau, 44 px téléphone |
| Sourcil de Kopfzeile | 700 / +0,16 em (`zentraleV2.js:34`) | 600 / +0,08 em |
| Pastille de compteur | 900 (`styles.js:274`) | 600, tabulaire |
| H1 et chiffres héros de la Lage | `clamp(28px, 3.4vw, 40px)` / 800 ; `.sx-stat-n` 800 | inchangés (900 reste une réserve, pas un ordre) |
| Heure et rôle du Kasten | — | 14 px / 600 tabulaire ; 11 px / 600 à chasse fixe (§5.5) |

Mot servi : « Typografische Hierarchie statt Fettdruck » (HAUT §1.3) ; « cohérence absolue » (08.10). Non-régression : aucun libellé réécrit, aucune clé `tt` touchée ; les tables legacy gardent leurs graisses jusqu'à leur migration en Tafel. Coût : petit par Baustein. Lots : L0, L1-L3, L15-L28.

### 8.7 Les icônes (die Symbole)

**Un registre au trait.** `LinienIcon` (52 noms, `src/modules/gemeinsam/LinienIcon.jsx`) devient le registre `Symbol` (~90 noms, trait 1,75 px, coins ronds, `currentColor`, tailles 16 / 20 / 24 / 32) ; `I.*` (28 SVG, `App.jsx:830`) et `DtIcon` (12) restent exportés comme alias vers le même dessin : aucun import ne casse, les 429 bancs `renderToStaticMarkup` rendent. Les 18 Zentralen portent déjà leur nom au trait (`linie: "fuel"`, `"truck"`, `"bett"`, `"auto"`, `"plan"`, `"verlauf"`, `"box"`, `"calc"`, `"chart"`, `"cockpit"`, `"chat"`, `"schild"`, `"doc"`, `"stern"`, `"check"`, `"einstellungen"`, `"person"`, `"users"`) : barre, Ressort-Leiste et Ressortseite ne rendent que `linie` ; les 17 emoji `ic` (✅ deux fois) restent dans la table (n°60) et ne s'affichent plus à une position d'icône. Idem `DROLE_IC` (`roles.js:61`, 15 emoji de profil) : le menu du compte montre l'avatar et le profil en texte.

**Emoji → Symbol, aux positions d'icône seulement.** 2 748 emoji dans les modules et 587 dans App.jsx (P10). Un registre `EMOJI_ZU_SYMBOL` (📋 → `liste`, 🗂 → `ordner`, 🔎 → `suche`, ⛽ → `tank`, 🚐 → `bus`, 🏠 → `haus`, 🗓 → `kalender`, 📜 → `rolle`, 📦 → `box`…) s'applique là où l'emoji est un icône (`empty-ic`, `ic:`, titres de `sec-h`, tuiles, pastilles d'Anträge) et jamais dans le texte libre (chat, Schwarzes Brett, noms saisis). Pas un lot unique de 3 335 occurrences : Ressort par Ressort dans L15-L28, compté par d26 (emoji-icônes à cliquet). Les 9 pastilles d'Anträge passent au jeu `MaIcon` étendu (L13).

**Les boutons sociaux** du Profil MA (Facebook, Instagram, TikTok aux couleurs des marques) deviennent trois glyphes monochromes navy sur liseré, mêmes URL (§7). Mot servi : « ça c'est affreux » (03.11) ; « professionnelle » (453 n°17). Coût : moyen (registre), petit par Ressort. Lots : L1, L13, L15-L28.

### 8.8 Le mouvement (die Bewegung)

**Trois tempos**, déjà déclarés : `--tr-fix` 120 ms (survol, pression), `--tr` 170 ms (pastilles, focus, trait d'onglet), `--tr-ein` 200 ms (dépliage, Blatt) ; `--tr-slow` 220 ms reste pour les surfaces qui le citent depuis le 05.09. Courbe unique `cubic-bezier(.2,.7,.3,1)` (`styles.js:9365`). **Six mouvements nommés**, écrits une fois dans `src/styles/grund/bewegung.css` :

| Mouvement | Quoi | Durée | Propriété |
| --- | --- | --- | --- |
| Erscheinen | entrée d'un écran : le CONTENU seul fond, la coque ne bouge jamais | 160 ms | `opacity` |
| Heben | survol d'une carte ou d'une ligne cliquable : l'ombre s'allonge | 120 ms | `box-shadow` |
| Drücken | pression d'un bouton | 120 ms | `transform: scale(.985)` sur le bouton seul |
| Gleiten | Seitenblatt, Blatt, tiroir du Kasten | 180 ms | `transform` du panneau, `opacity` du voile |
| Zeichnen | la coche se dessine (`stroke-dashoffset`) sur une case validée du Wochenplan et sur Bestätigen MA ; l'anneau or respire une fois à l'arrivée sur une ligne (420 ms, 453 n°4) ; la pastille n/m pulse une fois à la confirmation | 240 / 420 ms | `stroke-dashoffset`, `box-shadow` |
| Leeren | « tout est fait » : la liste se vide ligne par ligne puis l'okrow apparaît | 170 + 240 ms | `height`, `opacity` |

**Interdits** : cascade d'entrée, `document.startViewTransition`, toute transition de la coque (Leiste, Kopfleiste, Ressort-Leiste, Daumenleiste), `transform` sur une case de la grille du Wochenplan (374) et sur toute barre collée (n°301, n°438), la coche dessinée sur les `input[type=checkbox]` natifs des 48 modules (elle exige `appearance: none` partout : régression large pour un gain micro), le reflet qui traverse un squelette (dégradé), toute animation qui pousse (compte à rebours, série).

**`prefers-reduced-motion`** : la garde globale (`styles.js:2059`) reste ; en plus `--tr-fix` et `--tr-ein` tombent à 0 ms, Erscheinen devient une opacité seule de 120 ms, l'anneau qui respire devient un anneau fixe de 2 s, Zeichnen montre la coche sans la tracer ; `prefers-reduced-data` coupe les mêmes choses (§9). Mot servi : « micro-interactions premium » (08.10) ; « nie transform » sur les barres (HAUT §1.7) ; « rapide » (100-200 écrans par jour : une cascade est une latence). Non-régression : aucun geste ne dépend d'une animation ; les bancs reduced-motion restent verts. Coût : petit. Lots : L0, L8 (coche des Kästen), L12 (Bestätigen MA).

### 8.9 Les moments du jour (die Tageszeiten) et la fête discrète

Cinq salutations horaires existent (`App.jsx:964`) et rien ne change ensuite. Une fonction pure `src/lib/smart/moment.js(date, faits, schicht)` rend un `tagesphase` en LECTURE SEULE, jamais une écriture, jamais un « Tag abschließen » :

| Moment | Condition | Sous la salutation |
| --- | --- | --- |
| Morgen-Brief | avant 11 h, aucune pastille de danger | trois lignes 15 px / 400 : « Heute arbeiten 4 Leute auf 4 Baustellen. 5 Punkte warten auf dich. Zuerst : Bestätigungen nachfassen (14). » |
| Tag | le reste du jour | la carte Nächster Schritt (§6) |
| Feierabend | ≥ 17 h ou file du jour vide | okrow calme (`--st-ok-fl`, liseré `--st-ok`) : « Heute erledigt : 8 Aufgaben, 11 Nachweise · Morgen wartet : Rheinbrücke 06:00 », ou « nicht gemessen » |
| Freitag | vendredi après la dernière Schicht planifiée (`data.weeks` ; sans droit `plan` : « nicht gemessen ») | carte ivoire filet or « Die Woche ist geschafft », trois chiffres réels 28 px / 800 |
| Alles erledigt | file vide | « Alles erledigt — nächste Frist : Mo 08:00 » |

Côté MA, le moment se calcule sur la Schicht, pas sur l'horloge (équipe de nuit : « Feierabend » à 06:15, pas à 17 h) : « Morgen : Neustadt 08:00 — gute Nacht, Fabian. » Désactivable dans Mein Konto (« Tagesworte : an · aus »). Aucun confetti, aucune série, aucun compte à rebours ; les compteurs diminuent, ils n'augmentent jamais pour pousser. Verset du jour : Q11 seulement, rien de dessiné ici.

**La fête discrète.** Anniversaire MA : carte ivoire filet or, gâteau au trait 24 px, « Alles Gute zum Geburtstag, Fabian ! » 17 px / 600, le texte existant (`App.jsx:19775`) 15 px / 400, un bouton ghost « Danke » qui la ferme pour la journée. Côté Dispo, la ligne existante (`App.jsx:6328`) devient une ligne douce de la Lage « Heute hat Milan Geburtstag » avec « Gratulieren » (ouvre Mitteilungen). Le `.bday-banner` (`styles.js:1468`) reste dans la couche legacy gelée et n'est plus monté par la coque neuve ; texte et gratulation automatique restent. Mot servi : « L'accueil doit être chaleureux… qui donne envie » (01.11) ; « Belohnung für getane Arbeit — kein Konfetti » (HAUT §1.5). Coût : petit. Lots : L10, L12.

### 8.10 Les squelettes, les états vides, les messages (Skelett, Leer, Meldung)

**Squelettes** de la même géométrie que l'état plein (457 : la page ne saute pas) : lignes 56 px, chiffre 40 px, anneau 44 px, blocs `--flaeche-tief` rayon `--r-s`, pulsation d'OPACITÉ .55 → .85 en 1,2 s (aucun dégradé : plafond 178, marge 1), `aria-busy="true"` et « wird geladen » pour les lecteurs d'écran. Portée du socle : la Lage (Nächster Schritt, « Heute im Einsatz », « Jetzt erledigen »), le ModulKopf partagé, Heute MA (carte Nächste Schicht, « Jetzt zu tun »), les Kennzahlen `karte` et `ring`. Pour les 48 modules : une convention `<Skelett wie="zeile|karte|zahl">`, posée écran par écran (L15-L28). Si une source se tait, la carte rend « nicht gemessen » avec son grund (`lage-dim-nicht`, `Lage.jsx:66`), jamais « 0 ».

**États vides.** Les 15 variantes (`sm-leer`, `qmu-leer`, `kvb-leer`…) se ramènent au Baustein `Leer` : icône au trait 32 px `--tx-muted`, phrase factuelle 15 px / 400 (« Heute ist niemand eingeplant. »), UN geste or-doux (« Woche planen »), un lien secondaire (« Letzte Woche ansehen »), fond `--flaeche-tief`, bord pointillé `--linie-stark`, hauteur fixe ≥ 120 px ; `grund` obligatoire (`nicht-geladen` ≠ `nicht-gemessen` ≠ leer : `null` n'est pas `[]`). Chaque vide garde sa phrase (clé `tt`) ; on ajoute un geste, on ne retire rien.

**Messages.** Quatre gabarits dans `src/lib/ton.js` : Erfolg (« Gespeichert. » + nom de l'objet, okrow, 3 s) ; Abgelehnt, erklärt (« Noch nicht möglich : die Schicht hat keinen Nachweis. » + geste de sortie « Nachweis anfordern », 6 s ou fermé) ; Warnung (ambre, « Der Plan wird erst Freitag sichtbar. », 6 s) ; Info (`--st-info-fl`, « Stand 08:18 · offline », 4 s). `.toasts` est déjà en bas à droite (`styles.js:171`, au-dessus de la `.tabbar` MA) et y reste : marge de 88 px pour le J (bureau `right: 88px` ; téléphone `bottom` = Daumenleiste + 12 px, à gauche du J), un toast visible à la fois, pile ≤ 3, le plus ancien part en fondu 160 ms, `pointer-events: none` conservé (Wortlaut 473). Le `title` d'un bouton désactivé dit la phrase du toast ; jamais un code d'erreur à l'écran (Diagnose, « Details »). **La carte d'arrivée de la cloche** (`NotificationBell.jsx:265`, aujourd'hui un bloc « 8 neue Benachrichtigungen » qui couvre « Link kopieren » sur D01) devient une LIGNE de 320 px sous la cloche, 9 s, fermée par Échap, jamais un voile. Mot servi : « le refus s'explique » (11.08) ; « messages bien rédigés », « rassurante » (08.10). Coût : petit. Lots : L1 (Leer), L2 (Skelett), L3 (Meldung), L11 (cloche).

### 8.11 Le thème sombre dessiné (das gezeichnete Dunkel)

Le sombre n'est pas une inversion : c'est un dessin avec ses paliers. Tout vit dans `src/styles/grund/tokens.css` (le seul fichier à hexadécimaux : clair, `[data-theme=dark]`, `prefers-color-scheme` pour « Standard = système ») ; AUCUN `[data-theme=dark]` dans `src/bausteine/` ni `src/zentralen-css/` (banc d26). Les valeurs sont celles de `tokens.js` et du bloc P0.

| Surface | Clair | Sombre | Note |
| --- | --- | --- | --- |
| Coque (barre, Daumenleiste, Kopf MA) | #0C1826 | #0C1826 | ne bascule pas (`--coque-*`, DESIGN-PREMIUM §12, banc p3.coque) |
| Ressort-Leiste, Ressortseite, ModulKopf soudé | #0C1826 (`--navy`) | #13233A (`C.shell2`) + liseré 1 px #3A4656 en bas | la scène ne se noie plus dans le fond (K01) ; tuiles de Ressortseite #1B324E |
| Papier / carte / ce qui monte / ce qui rentre | #FAF8F4 / #FFFFFF / #FFFFFF + `--sh-3` / #F1ECE2 | #141922 / #1B222D / #232C39 / #161C26 | `--grund`, `--flaeche`, `--flaeche-hoch`, `--flaeche-tief` |

**L'or de nuit.** `--akzent` = #D4BC85 ; `btn-prim` sombre = or de nuit + encre #221A08 : le dégradé de la marque n'est pas remplacé, ses deux arrêts citent `var(--akzent-hell)` et `var(--akzent)` (alias dans `tokens.css`, `--akzent-hell` = `C.primSoft` en clair) et basculent avec le thème : plafond 178 intact. Filets or de nuit à 60 % (`color-mix`), or-doux #26221A avec texte #D4BC85. Jamais #B0893C sur une surface sombre (K01 montre le bouton or du clair resté tel quel).

**Les états** : danger #E39A96 sur #2A1614, présence #9AA4B2 sur #232D3A, ok #8FD19E sur #16261A, warn #D9A05B sur #2E2213, info #9CC0EA sur #16212E (`styles.js:9484-9488`). Kasten unvollständig sombre : fond #2A1416 (`C.nachtRot`), liseré #C2635F (§5.5), texte #F2B8B8. **Le focus** : `--fokus` #D4BC85, anneau 2 px décalé de 2 px sur tout élément interactif, scène comprise (où `--nacht-creme` sert aujourd'hui, `zentraleV2.js:44`) : une seule règle.

**Ce qui est retiré** (par `scripts/stil/legacy-css.mjs` à la génération de `legacy.css`, le texte de `styles.js` ne change pas) : le halo (`zentraleV2.js:31`, retiré à la source dans la couche), le filtre `[data-theme=dark] .wchip{filter}` (`styles.js:1700`, déjà neutralisé pastille par pastille par `dunkel.js:16`), les quatre `!important` sur `th`/`td` (`styles.js:1673-1674` ; `thead th` cite déjà `--flaeche-tief`, l.9710). Plafond 99 → 95, les deux domiciles (`DESIGN-PREMIUM.md` §8.2, `p2.phasec-premium:942`) dans le même commit. `dunkel.js` reste tel quel tant que la couche legacy vit.

**Table de contraste** (ratios WCAG calculés sur les hex de `tokens.js` et du bloc P0 ; seuil 4,5 pour tout texte, 3,0 pour un liseré ou un anneau ; « à mesurer » quand la paire dépend d'un `color-mix`) :

| État / pièce | Taille | Clair → ratio | Sombre → ratio |
| --- | --- | --- | --- |
| Texte principal sur papier / carte / ce qui monte | 13-15 px | #1A2738 sur #FAF8F4 **14,23** ; #FFFFFF **15,09** | #E4EAF2 sur #141922 **14,56** ; #1B222D **13,21** ; #232C39 **11,64** |
| Texte secondaire `--tx-muted` sur carte | 12 px | #5F656F / #FFFFFF **5,87** | #9AA4B2 / #1B222D **6,34** |
| Sourcil 10-11 px sur ce qui rentre / ce qui monte | 10-11 px | #5F656F / #F1ECE2 **4,99** ; / #FFFFFF **5,87** | #9AA4B2 / #161C26 **6,91** ; / #232C39 **5,59** |
| Or de texte sur papier | 11-13 px | #6F5926 / #FAF8F4 **6,32** | #D4BC85 / #141922 **9,51** |
| Or de texte sur or-doux (pastille active, chiffre héros) | 11-28 px | #6F5926 / #F4EBD6 **5,65** | #D4BC85 / #26221A **8,54** |
| Encre sur `btn-prim` | 13 px | #221A08 / #B0893C **5,32** | #221A08 / #D4BC85 **9,29** |
| Texte et phrase de la Ressort-Leiste | 13 px | #EFE6CE / #0C1826 **14,37** ; #B9C2D0 **9,96** | #EFE6CE / #13233A **12,70** ; #B9C2D0 **8,80** |
| Pastille active de la Leiste (navy sur or de nuit) | 13 px | #0C1826 / #D4BC85 **9,65** | #13233A / #D4BC85 **8,52** |
| Sourcil or sur scène (`--nacht-gold`) | 10 px | #C9A55C / #0C1826 **7,68** | #C9A55C / #13233A **6,79** |
| Pastille de présence | 11 px | #5F656F / #F1ECE2 **4,99** | #9AA4B2 / #232D3A **5,52** |
| Pastille de danger (aplat) | 11 px | #FFFFFF / #A2332F **6,88** | #141922 / #E39A96 **7,83** |
| Marke gefahr / warn / ok / info (encre sur sa surface) | 11 px | **5,82** / **5,64** / **5,29** / **5,12** | **7,63** / **6,74** / **8,88** / **8,63** |
| Liseré ambre / vert du Kasten (seuil 3,0) | 3 px | #8A5119 / #FFFFFF **6,42** ; #376E44 **6,04** | #D9A05B / #1B222D **6,95** ; #8FD19E **8,97** |
| Liseré bordeaux du Kasten | 3 px | #7F1D1D / #FCEEEE **8,88** | #C2635F / #2A1416 **4,29** ; sur carte #1B222D **3,99** |
| Texte du Kasten unvollständig (« 2 fehlt ») | 11 px | #7F1D1D / #FCEEEE **8,88** | #F2B8B8 / #2A1416 **10,18** ; jamais #C2635F en texte (3,99 < 4,5) |
| Carte rouge MA (`--held-rot`), texte ivoire | 13-17 px | #FFFFFF / #7F1D1D **10,02** | idem **10,02** (même jeton) |
| Anneau de focus sur papier / carte / coque | 2 px | #B0893C **3,05** / **3,24** ; #D4BC85 sur #0C1826 **9,65** | #D4BC85 **9,51** / **8,63** / **9,65** |
| Filet or 2 px sur carte (seuil 3,0) | 2 px | #B0893C / #FFFFFF **3,24** | #D4BC85 à 60 % sur #1B222D : à mesurer |
| Haarlinie (`--tinte` 8 %), lumière intérieure (`--akzent` 8 %), liseré de Leiste #3A4656 sur #13233A (**1,65**) | 1 px | décoratifs, aucune information portée | à mesurer (color-mix) |

Deux lignes demandent attention : le liseré bordeaux sombre #C2635F tient le seuil d'un liseré (4,29 / 3,99) mais ne doit JAMAIS écrire du texte (le texte prend `--st-gefahr` #E39A96, 7,83 sur papier) ; l'anneau de focus clair #B0893C tient 3,05 sur le papier, le chiffre d'aujourd'hui, inchangé. Le banc (C) remesure ces paires sur `tokens.css` (sonde a9) avant de poser ; toute paire « à mesurer » passe au navigateur (`scripts/design-haut/messen.cjs`) avant d'entrer dans un Baustein.

Mot servi : « tout doit vraiment être en dark mode, raffiné et premium » (03.11). Non-régression : le clair ne bouge pas d'un pixel (les jetons clairs citent `C`, égalité prouvée par le banc p0) ; Hell / Dunkel et les deux thèmes restent ; `dunkel.js` est conservé. Coût : petit (jetons), moyen (coque). Lots : L0, L4, L5a.

### 8.12 L'impression (der Druck)

Le bloc `@media print` existant (`styles.js:9501-9517`) remet les 24 jetons en clair et `styles.js:896` masque `.side`, `.mainbar`, `.toasts`. La couche neuve ajoute : les scènes navy et la Ressort-Leiste ne s'impriment pas (sinon une page bleu nuit pleine sort de l'imprimante de chantier), ni la Werkbank, les tiroirs, les Blätter, la bande Josan ; `--sh-1/2/3` valent `none` ; les filets or deviennent `--linie-stark` (le PDF d'un Leistungsnachweis ne porte pas d'or) ; chaque état est rendu par un MOT et un glyphe en plus de la couleur (« unvollständig », « bestätigt » : le papier de chantier est souvent en noir et blanc, §5.9). Le banc impression (L5a) rend Wochenplan, Leistungsnachweise et Lohn-Monat en `media: print` et compte zéro surface navy, zéro ombre, un mot par état. Coût : petit. Lots : L0, L5a, L8.

### 8.13 Le banc de la lumière (die Licht-Bank)

`scripts/design-haut/messen.cjs` (Playwright, 15 écrans × clair / sombre × 1440 / 390) est étendu en `scripts/design-haut/licht.cjs` : par capture et par thème, `page.evaluate` relève les éléments visibles d'au moins 32 × 32 px et leur `background-color` calculé, puis compte :

| Mesure | Seuil | Comment |
| --- | --- | --- |
| Surfaces navy (#0C1826, #13233A, #1B324E) | ≤ 1 bloc soudé en plus de la barre latérale | rectangles fusionnés par adjacence |
| Aplats or plein (#B0893C, #D4BC85, #C9A55C en fond) | ≤ 2 | exceptions nommées par capture : tuiles d'une Ressortseite, pastille active de la Leiste |
| Pastilles rouges (`--st-gefahr` en fond) | = le nombre de Zentralen pour lesquelles `zaehler-ton` renvoie `gefahr` sur le jeu de données de la démo | la fonction pure appelée dans le même `evaluate` |
| Prénom salué | = 1 dans le DOM visible de la coque et de la tête | `textContent` |
| Graisses | aucune valeur hors 400 / 600 / 800 / 900 dans un nœud de Baustein | `getComputedStyle` |

Rouge, le banc nomme la capture, le thème et la règle fautive : c'est lui qui aurait arrêté `kopfPremium.js` le 05.11. Il tourne sur les deux coques ; seule la coque 2026 est bloquante. Coût : petit. Lot : L5a.

### 8.14 Lots et bancs touchés

| Lot | Ce chapitre y met | Fichiers | Bancs à réviser | Critère de rendu | Taille |
| --- | --- | --- | --- | --- | --- |
| L0 Grund | `tokens.css` (clair, sombre, système, print), alias `--r`→`--r-m`, `--sh`→`--sh-2`, `--hg-*`, `--akzent-hell`, `--held-rot` ; `bewegung.css` ; `legacy-css.mjs` neutralise le filtre `.wchip` et les 4 `!important` | `src/styles/grund/*`, `scripts/stil/legacy-css.mjs`, `DESIGN-PREMIUM.md` §8.2 | `p2.phasec-premium:942` (99 → 95), `p0.design-premium`, `_kaskade.js` (`@layer`) | 0 hex hors `tokens.css` ; les 30 contrastes P0 égaux aux valeurs lues | moyen |
| L1 Bausteine A | Knopf (600, 40 / 44 px, `scale(.985)`), Marke, Zähler + `zaehler-ton.js` (table §8.4, tests : source muette → présence), Symbol + registre, Leer | `src/bausteine/*`, `src/lib/zaehler-ton.js` | `charte4b`, bancs des badges `NAVG` | pastilles rouges = dangers réels sur la démo | moyen |
| L2 Bausteine B | Kennzahl, Skelett (opacité), Abschnitt (11 / 600), Zeile, Karte / Karte-Held | `src/bausteine/*` | les 65 fichiers d'épingles `.sec-*` (remplacés par d26 pour la feuille neuve) | squelette = hauteur pleine ± 0 px ; ombres `--sh-*` seules | moyen |
| L3 Bausteine C | Meldung (`ton.js`, 88 px, pile ≤ 3), Dialog / Blatt (Gleiten) | `src/bausteine/*`, `src/lib/ton.js` | `wortlaut-473` | aucun toast sur le J aux deux largeurs | petit |
| L4 Schale | une scène par écran, soudure 56 + 72, halo retiré, Leiste sombre #13233A + liseré, Lage sans scène, focus or de nuit | `src/schale/*`, `ZentraleBand.jsx`, `src/styles/zentraleV2.js`, `menueZentralen.js` | `ln-navigation-bleibt-fest`, `p3.coque`, `agenten-responsive-shell` | banc de la lumière vert sur 69 écrans × 2 thèmes | grand |
| L5a Bancs | `licht.cjs`, banc impression, sonde a9 sur `tokens.css`, d26 (graisses, rayons, ombres, emoji-icônes à cliquet) | `scripts/design-haut/*`, `src/__tests__/d26.*` | aucun | verts sur la coque `alt`, bloquants en `2026` | moyen |
| L8 Wochenplan III | coche dessinée (Zeichnen), glyphes SVG, print du plan | `wochenplanZeilen.js`, `DispoFalten.jsx` | `wochenplan-schirm-bank.mjs` | aucun `transform` dans `.wm-*` | moyen |
| L10 Lage | `moment.js` (lecture seule, tests midi / minuit / fuseau), Morgen-Brief, Feierabend, Freitag, fête Dispo, Push en fin de page | `Lage.jsx`, `startseiteReal.js`, `src/lib/smart/moment.js` | `r3638-startseite-warm`, `wortlaut-556` | prénom = 1 ; « nicht gemessen » quand `data.weeks` manque | moyen |
| L12 MA I | salutation une fois (H1 de Heute), `--held-rot`, Bestätigen avec coche, moment sur la Schicht, anniversaire en carte ivoire, squelettes de Heute, J au-dessus de la barre | `src/modules/ma/*`, `src/styles/ma*.js`, App.jsx l.19530-22132 | `r3637-ma-plan-schirm`, `design-0311/ma-plan-design`, `hotfix-0311-ma-woche` | MA1 / MAD1 : prénom = 1, rouge = la carte seule | grand |
| L13 MA II | Anträge au trait (`MaIcon`), boutons sociaux monochromes | `src/modules/ma/*` | bancs du Profil MA | 0 emoji-icône sur Anträge et Profil | moyen |
| L15-L28 | or à trois emplois, emoji→Symbol, Abschnitt, Leer, squelettes par convention, `src/zentralen-css/<ressort>.css` | `src/modules/<ressort>/**` | les bancs du Ressort | ≤ 2 aplats or par capture ; emoji-icônes en baisse | moyen par Ressort |

Ce chapitre ajoute des jetons et des alias, jamais un retrait (DESIGN-PREMIUM §10.3) ; la couche neuve n'ajoute aucun hex hors `tokens.css`, aucun `!important`, aucun dégradé, aucun 900 littéral ; quand un lot en retire (L0 : −4 `!important`), il met à jour le document et le banc dans le même commit.
