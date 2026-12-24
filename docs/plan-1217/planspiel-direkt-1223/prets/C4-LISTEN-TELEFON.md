# C4 · Téléphone : Qualitäts-Cockpit, dates, pages trop longues (24.12.)
Branche `c4/h98-listen-telefon-1224` @ c17d21b415a, contient `c4/h98-naechste-1224` @ 802bae9121a et `c4/h98-listen-1224` @ e30e8ca0805. Aucune clé, aucune migration, aucun droit, aucune donnée changée. Entête, menu et barre du bas : rien.

**Texte coupé (360, 414 ; clair et sombre au 360)** : 0 au Qualitäts-Cockpit (38 au banc avant). Un titre ou un lieu trop long prend la ligne suivante. Même règle pour les autres listes « une ligne par chose » du Zwilling et pour les cartes fermées tout en bas.
À savoir : une ligne qui ne tient pas dépasse donc les 56 px de la règle « une ligne par chose » du 23.12., 19:40. Une ligne qui tient ne change pas.

**Mots et dates** : `plan:fahrzeug_bedarf` se lit « Fahrzeug benötigt », et les autres faits du plan en mots (Alle Aufgaben, Überwachung). Jours en 24.12.2026 : Alle Aufgaben, Überwachung, Ziele, Unbestätigt, Tafel du Gf-Cockpit. À l'affichage seulement, la donnée reste telle quelle.

**Hauteur à 360 (but : 6 240 px)**, monde inventé :
| Page | Noms courants | Noms très longs | Remarque |
|---|---|---|---|
| Baustellen-Postfach | 6 045 | 6 387 | parti des 6 958 de CSS-BUERO ; la recherche reste, les autres filtres s'ouvrent au toucher (« Filter (n) » dit combien sont posés) |
| Dokumente | 6 024 | 6 146 à 6 224 | la section « vor einer geplanten Schicht » était exclue de la boîte ; elle défile dès la deuxième carte |
| Qualitäts-Cockpit | 5 820 (qm), 5 828 (chefin) | 5 944 ; 6 469 avec cent lignes partout | chaque liste dans une boîte plus basse |
| Urlaub | | 4 690 | cent lignes par liste ; tenue par la boîte de CSS-BUERO |
| Alle Aufgaben | | 4 068 | idem |
| Überwachung | | 4 544 | idem |
| Medizinisch | | 2 060 | le banc n'a aucune pièce médicale : vérifié dans le code seulement, à remesurer en production |

Aussi : les boutons collants d'une carte ne couvrent plus son texte dans une liste qui défile ; les Funktionen de la Plansperre glissent en une rangée, la choisie reste visible.

**Réunion** : au pire un conflit sur `scripts/lib/css-kritisch-1221.gen.json` (généré) : `node scripts/c2-vitesse/css-kritisch.mjs --erneuern`.
La branche contient la fin du lot Rentabilität (2d0b4152b45).
Gardes remises au vert : `css-seitenweit` et `t3-zentrale-regeln` (deux lignes de t3-zentrale.css).

**Tests** : les séries ciblées sont vertes, et les deux rouges qui venaient de suite (`wortlaut-507`, `hotfix-ecrans-bureau-1111/lot1`) sont verts après la réunion. Série entière pas lancée ici (demande de COORD4) ; vrai téléphone : pas fait.
Images : `inventaire/listen-telefon-1224/`.

## Deuxième lot : LN-Bereich, Rechnungen, Fuhrpark, Unterkunft, Nachweise (profils LN, Teamleiter, Statistiker, QM, Fuhrpark, Unterkunft, Verwaltung)
Mesuré à 360 et en partie à 390, monde inventé, noms très longs, 60 à 100 lignes par liste. Le « avant » est la même mesure sur 5ccaf103d89.
| Page | Avant | Après |
|---|---|---|
| Unterkunft › Unterkünfte | 120 508 | 2 844 (390) |
| Unterkunft › Woche | 80 288 | 3 563 (390) ; les sept jours sur une rangée |
| Unterkunft › Übersicht | 35 339 | 4 826 (390) |
| Unterkunft › Bedarf | 21 544 | 6 205 (390), 6 300 (360) avec noms très longs |
| Unterkunft › Verträge | 15 710 | 4 185 (390) |
| Fahrgemeinschaft › Fahrten | 18 019 | 2 525 (390) |
| Leistungsnachweise › Woche | 27 247 | 3 497 |

- Textes coupés : dates des champs (« Di., 15.12.… »), phrases de l'Eingang, « Vorschl-ag », « KW 53 », noms longs dans la Zeiterfassung.
- Semaines de la Buchhaltung Unterkunft : « KW 51/2026 » au lieu de « 2026-W51 ». Le fichier CSV ne change pas.
- Kosten & Erlöse : les deux graphiques gardent leur largeur et glissent ; les montants ne se superposent plus.
- Fuhrpark (onze pages) et Nachweise : déjà sous 6 240 px, aucun texte coupé.
- Resté : « + 68 » dans les Übergabe-Protokolle (FahrzeugAkte.jsx) devrait dire « + 68 weitere » ; deux gardes « ligne à ligne » figent ce fichier. À trancher par COORD4.
- Tests ciblés verts. Série entière et vrai téléphone : pas faits ici. Le sombre a été regardé sur Leistungsnachweise seulement pour ce lot.

## Lot 3 (24.12.) — 390 et 768, Medizinisch, une seule boîte

Branche `c4/h98-listen-telefon-1224` @ cbb7e24017e (réunion avec naechste b2f5617e3fc dedans).

- « + 68 weitere » dans FahrzeugAkte.jsx ; les deux gardes nomment la ligne et la raison.
- Anträge à 390 (Chefin, 80 lignes par liste) : 7311 → 6169 px ; Disposition 7230 → 6105.
- Medizin. Unterlagen (70 pièces inventées) : 2993 px à 390, 2624 à 768 ; à 768, « Öffnen » et la corbeille sont au même endroit pour chaque pièce.
- « Was jetzt zählt » à la tablette : la phrase passe à la ligne, elle n'est plus coupée.
- QM à 390 : 6307 → 6159.
- Unterkünfte, Verträge, Fahrten, Woche, Bedarf : seule reste `lange-liste` (A4), `uk-boxliste` est retirée ; aucune boîte dans une boîte. Au téléphone elle tient dès la 2e carte (3 maisons : 9508 → 4050).
- Buchhaltung Unterkunft, Wochenbedarf : marge intérieure, tableaux qui glissent au téléphone.
- Images : `inventaire/listen-telefon-1224/antraege-390-vorher-nachher.png`, `medizinisch-768-vorher-nachher.png`.

Tests visés verts (2274, puis 9284 sur 9285). Les deux fichiers rouges ne viennent pas de ce lot (voir plus bas). Série complète et vrai téléphone : pas faits ici.

### Pas à moi, à donner à quelqu'un
1. **La page Anträge se fige environ une minute** pour la Chefin avec 80 lignes par liste (mesuré aussi avant ce lot). Profil : `impaktDiff` (`src/modules/zwillingRegler/etape5/impakt.js:61`) refait la liste entière des faits pour chaque demande et chaque profil. Piste : calculer la liste une fois par monde, puis filtrer par profil.
2. `src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js` : ne sait pas lire l'écriture `do $kl$ …` de `20261224000500_adressen_gemeinsam_1224.sql`.
3. `src/lib/__tests__/ressourcen-css-1222.test.jsx` ④ : ZentraleBand.jsx a une ligne de plus que la prod h86 (fichier non touché ici).
4. Medizin. Unterlagen : la bande dit « Punkte warten 0 · ruhig » alors que la carte dessous compte 40 Schichten gefährdet.

## Lot 4 (24.12.) — la page Anträge ne se fige plus, la bande dit comme la carte

Branche `c4/h98-listen-telefon-1224` @ 6dd19e09d4d (naechste e95490ce4d8 réunie dedans).

- **Anträge (Chefin, 80 lignes inventées par liste, 390)** : `impaktDiff` calcule la file une fois par monde. Fil bloqué, deux mesures avant et deux après : 42,6 et 42,0 s → 5,2 et 4,7 s ; plus longue tâche 9,9 s → 0,5 s.
- Mêmes résultats à l'octet : 768 aperçus comparés à la fonction d'hier dans l'app (clés de la banque), 0 écart. Banc `impakt-einmal-1224`.
- **Medizin. Unterlagen** : la bande dit « Schichten gefährdet 40 · dringend », comme la carte. La même règle corrige Urlaub, Schulungen, Fahrgemeinschaft. Écrans de la paie : rien n'est repris. Banc `band-wie-karte-1224`. Image `medizinisch-bande-vorher-nachher.png`.
- Tests : 118 fichiers, 1590 tests verts sur la tête réunie ; fil bloqué relu sur cette tête : 6,3 s, tâche la plus longue 0,57 s. f2b-leitstand-1213 est rouge avec et sans ce lot (index des fiches pas refait). Pas de série complète, pas de vrai téléphone.
