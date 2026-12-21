# NEU-UNTEN-1221 — ce que les clés ajoutent passe en bas (C2-NEU-UNTEN, 21.12.2026)

Chef, mot pour mot : « Sur le téléphone, pourquoi la Lage ne commence pas par Kette der Stunde ? Et j'ai dit que tout ce
que les clés, toutes les informations qui sont données par toutes les clés qui sont allumées doivent être en bas de page,
pour que ça n'encombre pas ce qui était déjà là. »

Branche `c2/neu-unten-1221`, partie de `reprise/c2-hotfix-h75-1221` (prod h75, 6edd50ba60).

## Comment c'est relevé

- La **vraie app** : build local (clés Supabase bidon), coque réelle, monde de banc PGlite (`scripts/r33/boot-bank/welt.mjs`,
  données **inventées**), double PostgREST, aucun réseau.
- Outil : `scripts/c2-neu-unten/bank.mjs`. Pour chaque page (adresse `/<écran>`), profil, largeur et fuseau : la racine
  de la page, ses blocs dans l'ordre **visuel** (ancre, classe, titre, `order`), les chevauchements entre blocs, les
  défilements imbriqués, la largeur de page.
- « Toutes les clés de prod AN » : `docs/plan-1217/controle/CLES-PROD-1330.tsv` (« an ») ∪ `CLES-AN-PROD.txt` ∪ toutes
  les fiches `docs/schalter` « Empfehlung: an » (1 524 clés).
- « Écran d'origine » : le même banc avec `--leer` (read_from vide : toutes les clés absentes). Un bloc présent AN et
  absent `--leer` vient d'une clé.

## Point 1 — Téléphone : la Lage commence par la Kette der Stunde — `css:v2_lage_ordre_mobil_1221`

Fiche : `docs/schalter/css-v2-lage-ordre-mobil-1221.md` (AUS, Empfehlung: an). Code : `desktop1221.jsx`
(`ORDRE_MOBIL_CSS`) : les 7 règles `order` de `css:v2_lage_desktop_ordre_1221`, **sans** condition de largeur ; sous 64rem
la page (`lage.schirm`) et le bloc premium du Leitstand sont posés en colonne flex (mesuré : ils le sont déjà, `flex` /
`column`, donc `order` agit). Aucun `overflow` posé.

Mesuré (prod h75, 390, GF) : Gruß, puis le Leitstand qui commence par sa **tête** (« 60,5 Std. zu prüfen »), « Woche
nachspielen », et seulement ensuite la Kette der Stunde ; Josan, Lage V2, Zähler und Nenner, Stammdaten au milieu.

Après (clé AN), 390 et 1280, UTC et Europe/Berlin, GF et Einsatzleitung (8 cas) :

| Profil | Ordre de la page |
|---|---|
| GF | Gruß › **Leitstand : Kette der Stunde › tuiles › Bilanz › Regelschleife › Fakt/Prognose › … › tête « … Std. zu prüfen » › Woche nachspielen** › reste de la page › Josan › Lage V2 › Zähler und Nenner › Stammdaten › Mehr |
| Einsatzleitung | Gruß › Mein Regelkreis › Mein Zwilling … › Ketten › Fristen › Josan › Mehr |

- mêmes blocs AN et AUS dans les 4 cas comparés (aucun bloc perdu) ; 0 chevauchement ; 0 erreur de page ; page pas plus
  large que la fenêtre ; défilements : 2 conteneurs, comme la prod (aucun de plus).
- Banc unitaire : `src/modules/v2/ansicht/lage/__tests__/lage-ordre-mobil-1221.test.jsx` (AUS à l'octet, AN, feuille,
  contre-épreuves).

## Point 2 — Règle générale : ce que les clés ajoutent passe en bas — `css:neu_unten_1221`

Fiche : `docs/schalter/css-neu-unten-1221.md` (AUS, Empfehlung: an). Code : `src/lib/neuUnten1221.jsx`, posé par le fil
d'Ariane (`src/modules/navigation/NavFaden.jsx`, présent sur chaque page, 390 comme 1280 ; lignes 14 et 22 complétées,
aucune ligne ajoutée) ; Mein Zwilling n'a pas de fil d'Ariane : la même feuille y vient par la feuille V2
(`seitenDazu()`, `seiten1221.js`, une ligne complétée). `App.jsx` n'est PAS touché : 8 gardes exigent qu'il reste identique à leur base (essayé, rouges).
Méthode retenue : **`order` CSS ciblé par ancre**, dans le conteneur de page de la coque (`.content`, posé en colonne
flex) et, au 2e niveau, dans les conteneurs d'écran où une clé glisse un bloc en tête. Rien n'est retiré ni caché.

Relevé (profil Master, 1280, Berlin ; « origine » = `--leer`, aucune clé ; « clé » = présent seulement avec les clés de
prod AN). Ordre affiché = ordre visuel APRÈS (clé AN).

| Page (adresse) | Contenu d'origine (reste en haut, dans son ordre) | Ajouté par une clé (passe en bas) | Clé (famille) |
|---|---|---|---|
| Lage (`/lage`) | en-tête (remplacé par le Gruß), Heute im Einsatz, Deine Aufgaben, « Mehr » | Leitstand (**reste en tête**, ordre du Chef, point 1) ; Planspiel · Ausnahmen, Übung mit der Vorwoche, Monat, Regelkreis, Mein Zwilling (accueil), Ablauf-Kontrolle, Engpass, Ereignis, Vorausblick, Machbarkeit, Prognose, Vergleichsbasen, Ketten, Fristen, Radar, Heute auf den Baustellen (V2) ; puis Josan, Lage V2, Zähler und Nenner, Stammdaten ; « Mehr » en dernier | `zwilling:*`, `planspiel:*`, `concept:v2_*`, `smart.*` |
| Mein Zwilling (`/mein_zwilling`) | — (écran venu d'une clé) ; module « Mein digitaler Zwilling » pris comme base | Heute zuerst, Libell, V2 « Meine Aufgaben », Quellen, « Auch in deiner Liste » → après le module | `concept:v2_*`, `zwilling:*` |
| Wochenplan (`/plan`) | onglets Disposition, le plan (barre d'outils, bannières, Josan-Frage, Planungsassistent, recherche, semaine) | bandeau Zwilling du module, V2 Zeit + 3 sections V2 + Wochenplan-Band + Libell + Quellen, Zwilling Plan-Karten ; dans le plan : « Plan noch nicht gesendet », « Diese Woche prüfen », Vorschau (Impakt), Autopilot | `zwilling:*`, `concept:v2_*`, `planspiel:*`/autopilot |
| Bestätigung (`/unbest`) | onglets, Dispoteam, Stand, tableau | bandeau Zwilling ; dans le tableau : « Vor Montag » | `zwilling:*` |
| Durchführung (`/durchfuehrung`) | onglets, Dispoteam, volet, Board | bandeau Zwilling ; dans le Board : Abgleich Plan/Ist | `zwilling:*` |
| Fuhrpark (`/fzliste`) | onglets, recherche, liste | bandeau Zwilling, Zwilling Fuhrpark (« … Fahrer brauchen eine Entscheidung »), T45 GF-Abteilungssteuerung | `zwilling:*`, `t45:*` |
| Material (`/material`) | onglets, module Material | bandeau Zwilling ; dans le module : Zwilling Material | `zwilling:*` |
| Unterkunft (`/unterkunft`) | onglets, écran Unterkunft | bandeau Zwilling ; dans l'écran : Zwilling Unterkunft | `zwilling:*` |
| Kraftstoff (`/fuel`) | onglets, écran Kraftstoff | bandeau Zwilling | `zwilling:*` |
| Anträge (`/antr`) | onglets, Dispoteam, Anträge, Tausch/Vorschuss | bandeau Zwilling, Zwilling Anträge (« … Tauschantrag wartet ») | `zwilling:*` |
| Personal · Dokumente (`/dokumente`) | onglets, recherche, tableaux | bandeau Zwilling, Zwilling Nachweise | `zwilling:*` |
| QM (`/qmcockpit`) | onglets, QM-Übersicht | bandeau Zwilling | `zwilling:*` |
| Verwaltung & System · Stammdaten (`/stamm`) | onglets, ArbZG-Regelung, Stammdaten | bandeau Zwilling, « Planung nach Vertrag » ; dans les Stammdaten : Zwilling Stamm | `zwilling:*`, `fix:*` |
| toutes | — | bande « Josan denkt mit » de fin de page (`josan-band-ende`) : toujours la dernière | `smart.*` |

**Remplacements (restent à leur place, signalés)** : une clé remplace l'écran d'origine, elle n'ajoute pas seulement.
- Lage : le Gruß (`entlasten.gruss`) remplace l'en-tête `lage.kopf`.
- Unterkunft, Material, Kraftstoff : la barre d'onglets de la coque (`zentrale-glieder` : « Entscheidung & Bedarf »,
  « Anfragen & Ausgabe », Planung / Lager…) remplace celle d'origine.
- Kraftstoff : l'écran (« Neu von Mitarbeitern », Postfach / Ausgabe) remplace le Kraftstoff-Leitstand d'origine.
- Unterkunft : l'écran à onglets (neue Anfragen, gemeldete Probleme, Entscheidung) remplace l'écran d'origine.
- Mein Zwilling : la page entière vient d'une clé ; ses onglets (Mein Zwilling / Planspiel) restent en tête.

**Bancs (vraie app, Master)** : 13 pages × {390, 1280} × {UTC, Europe/Berlin} (52 cas) :
- ordre respecté partout (aucun bloc d'origine après un bloc ajouté) ;
- mêmes blocs avec et sans la clé (1280 Berlin et 390 Berlin, 13 pages) — Mein Zwilling 390 : un lien « mehr » de plus
  dans « Auch in deiner Liste » côté AN (chargement), rien de perdu ;
- 0 chevauchement, 0 erreur de page, aucune page plus large que la fenêtre ;
- défilements : la page et le menu latéral, comme sans la clé (aucun second défilement).
- en plus, GF et Einsatzleitung, 390 Berlin, Lage / Mein Zwilling / Wochenplan : ordre respecté, 0 chevauchement,
  0 erreur.
Captures : `scripts/c2-neu-unten/bank.mjs --aus` (non versionnées).
