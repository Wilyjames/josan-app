# CSS des pages V2 — relevé visuel (C2-CSS-PAGES-V2, compte 2, 21.12.2026)

Demande : le Chef juge les pages V2 « horribles ». La Lage (`css:v2_lage_seite_1221`) et « Heute zuerst »
(`css:v2_mz_heute_1221`) sont refaites ; ce relevé couvre **toutes les autres pages V2** (passation C3, point 8).

**Méthode.** Chromium, prod 7ddc0be2d0, scène `src/modules/v2/ansicht/__tests__/_seiten1221Buehne.js` : les VRAIS hôtes V2,
toutes les clés V2 des fiches `docs/schalter` AN (Lage et MZ refaites comprises), **données inventées** (copie ;
`concept:v2_echte_daten_1217` éteinte, rien n'est lu), profil chefin, 390 et 1280 px, clair. Mesures automatiques
(`MESSEN`) : défilement en largeur, texte écrasé (un mot par ligne), mot coupé, colonne étroite (< 110 px sur ≥ 4 lignes),
débordement hors carte, double défilement, lignes répétées, chiffres non alignés, tailles des titres. Puis lecture des captures.
Limite : la copie (fiktiv) ; les écrans « echt » (EchtKrise, EchtVergleich …) partagent les mêmes classes `.v2e-*`, la
correction (portée par `data-anker` de la section) s'y applique aussi, mais ils ne sont pas photographiés ici.

## Défaut commun à presque toutes les pages (cause n°1 de « horrible »)
- **Hiérarchie inversée** : titre de carte (h3) en 13 px (14 à 390), mais paragraphes sans classe et listes à puces en taille
  de base **16 px** → le contenu crie plus fort que son titre ; mélange 11/12/13/16/17/24 px dans une même carte.
- **Listes** sans retrait ni écart réguliers (puces à 2,5 rem, interligne variable).
- **Écarts entre cartes irréguliers** (12, 16, 28 px) : la marge de la marque « neu · V2 » reste alors que la marque est cachée.
- **Lignes « étiquette / valeur »** (`.v2e-vgl-zeile`, flex `space-between`) : à 390 l'étiquette se casse à côté d'une valeur
  courte (« Std. möglich, wenn | bestätigt … 48 Std. »), chaque ligne a sa propre largeur de colonne.
- **Chiffres** : pas de chiffres tabulaires hors `<table>` ; « 141 von 151 » passe à la ligne.

## Page par page

| Page (hôte) | 390 | 1280 | Défauts | Paquet |
|---|---|---|---|---|
| **Szenarien + Krise** (Zwilling-Steuerung › Szenarien : V2Szenarien, Krise 16:40, Verlauf des Dossiers, Belastungsprobe, Machbarkeitsnachweis, Fristen) | 10 284 px de haut | 6 455 px | hiérarchie inversée (listes du Nachweis en 16 px sous un titre de 13 px) ; **Verlauf des Dossiers écrasé à 390** : 3 colonnes de 54 à 77 px, « Verantwortlich festlegen » sur 6–7 lignes (5 textes mesurés) ; **identifiant technique « Dossier ent-ca5b98e28accb546 » à l'écran** ; Fristen : 3 tuiles sur 2 colonnes (une seule tuile sur la 2e ligne), heure « 18:00 Uhr (14.12.) » sur 2 lignes ; écarts 12/28 px ; « Kopie · nichts wird gespeichert » 3× et « Simulation … » 3× sur la même page | P1 |
| **Dossier** (« Was wäre, wenn? », V2Dossier — aussi ouvert depuis Lage et Wochenplan) | 3 415 | 2 375 | titres « 1 · Bedarf » 13 px, lignes Baustelle 16 px ; « Verdikte im Einzelnen » plus gros que les titres ; « 6 · Warum? » : sous-titres 17 px gras | P1 |
| **Ziele** (Zwilling-Steuerung › Ziele, V2Steuerung) | 1 936 | 1 002 | h3 en deux tailles (12 et 13 px) dans la même page ; texte 16 px | P1 |
| **Vergleich** (V2Vergleich + Choix + Strategie + Tranche) | 6 858 | 3 106 | à 390 colonne d'étiquette instable (« Kosten je / Posten », « Neu / berechnet ») ; note « Ein Preis steht hier nur … » hors carte ; « 32 Std. / 48 Std. » non alignés ; « Mehr Dienst möglich » 4×, « keine Preisquelle gelesen » 3× ; écarts 12/28 px | P2 |
| **Selbst** (Autonomie : Fälle, Katalog-Vergleich, Überwachung) | 1 863 | 1 684 | cartes repliées (« alle Bereiche · 0 am Server · 2 … ») avec un vide sous le résumé ; résumé (16 px) plus gros que les titres (13 px) ; « Befunde: nicht gelesen » 16 px | P2 |
| **Pilot** (Pilot + Nutzen) | 13 496 | 7 055 | listes « Sofort anhalten » et « Umfang » en 16 px, titres 13 px ; colonne « Schalter an » : « 141 von / 151 » ; à 390 « 2026-12-18 » et « Fahrgemeinschafts-Vorschlag » coupés en plein mot ; « · sieht heute nicht: 30 Schalter » 2× ; h3 en 3 tailles (13 / 16 / 18,7 px) | P2 |
| **Wochenplan · Zeit** (V2WochenplanBand + Zeit) | 1 949 | 1 334 | faits « Wirkung / Meldung / Eingang » en 16 px sous des titres de section 12 px ; listes 16 px ; bandeau « Kopie … » 2× | P3 |
| **Terrain · MA** (V2TerrainMa, app MA) | 896 | 727 | « Team-Chat » coupé à 390 ; h4 12 px sous h3 15 px | P3 |
| **Ergebnis** (V2Ergebniskontrolle) | 1 893 | 1 029 | écarts 12/14 px ; texte 16 px | P3 |
| **Stadt** (V2StadtSchicht, Planspiel/Stadt) | 757 | 585 | rien de grave mesuré | P3 |
| **Ausführung** (V2Ausführung) | 194 | 165 | vide sur la copie (« Entscheidungen nicht gelesen ») : rien à juger sans données réelles | — |
| Lage (déjà refaite) | — | — | à 1280, en tête : « Bestätigung nicht gemessen » écrasé dans une colonne de 66 px (9 lignes pour « Ausführung nicht gemessen · Nachweise … ») — tête = clé `fix:v2_lage_kopf_raster_1221` (COORD3), signalé, non touché | — |
| Mein Zwilling (déjà refait) | — | — | hors relevé | — |

Captures du relevé (avant = prod) : celles des bancs de chaque paquet, `docs/captures/css-v2-1221/pN/*-vorher-*.png`.
Mesures brutes : `docs/captures/css-v2-1221/releve-mesures.json`.

## Paquets (une clé AUS par paquet, style seul, `src/modules/v2/ansicht/seiten1221.js`, posé par `V2Stil`)
- **P1** `css:v2_krise_szenarien_dossier_1221` — Szenarien, Krise, Dossier, Ziele — branche `c2/css-v2-p1-1221`.
- **P2** `css:v2_vergleich_selbst_pilot_1221` — Vergleich, Selbst, Pilot (+ Nutzen) — branche `c2/css-v2-p2-1221`.
- **P3** `css:v2_wochenplan_terrain_ergebnis_1221` — Wochenplan/Zeit, Terrain · MA, Ergebnis, Stadt — branche `c2/css-v2-p3-1221`.
P2 et P3 partent de P1 (même fichier et même ligne de `V2Stil`) : à poser dans l'ordre P1 → P2 → P3.

Non traité (texte, pas style) : répétitions du bandeau « Kopie … » et « Simulation … » (une par carte-hôte : chaque hôte pose le
sien), « Mehr Dienst möglich » répété par variante (une ligne par variante, voulu).
