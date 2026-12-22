# css:v2_titel_normal_1222 — Titel in Kraftstoff, Unterkunft und Material in normaler Schreibung statt VERSALIEN (V2-Stil)

**Clé** : `read_from["css:v2_titel_normal_1222"] = "an"` — livrée **AUS**. Client seulement : aucune migration, aucune écriture,
aucune lecture en base, aucun réseau. TEXTE AFFICHÉ SEUL : `src/lib/titelV2_1222.js` (`TITEL_V2`, `normalTitel`), appliquée par
`tt()` et `ttSatz()` (`src/i18n.js`, deux lignes complétées), par où passent ces titres. Clé relue au plus une fois par seconde.
Lot C2-CSS-RESSOURCEN P5 (compte 2, 22.12.2026), demande de COORD2 (« titres en MAJUSCULES dans le texte des modules : style V2 »).

**Profil** : Kraftstoff-Manager, Unterkunft, Materialwirtschaft, Geschäftsführung, Administrator ; Mitarbeiter (Material :
« Noch bei mir », « Mein Verlauf », « Übergabe am Einsatzort bestätigen » ; Kraftstoff : « Meine Woche »). Kein neues Recht,
kein Lohn, kein Betrag.

**Empfehlung: an**

## Was die Clé AN ändert (nur die Groß-/Kleinschreibung von 65 Titeln)

| Vorher | AN |
|---|---|
| « ANFRAGEN — FREIGABE », « FREIGEGEBEN — BELEG NOCH NICHT DA », « MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG », « ABGESCHLOSSEN », « ZUGEORDNET » … (Kraftstoff, 27) | « Anfragen — Freigabe », « Freigegeben — Beleg noch nicht da », « Mitarbeiter-Konten — Salden & Aufrechnung » … |
| « GEMELDETE PROBLEME », « UNTERKÜNFTE », « VERTRÄGE », « REGELN » … (Unterkunft, 9) | « Gemeldete Probleme », « Unterkünfte », « Verträge » … |
| « MATERIAL-POSTFACH », « ARTIKEL IM LAGER », « JOURNAL — MATERIALBEWEGUNGEN », « ARCHIV » … (Material, 29) | « Material-Postfach », « Artikel im Lager », « Journal — Materialbewegungen » … |

Eine feste Tabelle (Text genau → Text in normaler Schreibung, von Hand : Substantive bleiben groß). Nur die Schreibung ändert
sich (banc ③ : `Wert.toUpperCase() === Schlüssel`) ; jeder andere Text bleibt, wie er ist.
**Absichtlich nicht** : « LÖSCHEN », « ZURÜCKSETZEN », « STORNIEREN » (Wörter, die zur Bestätigung ABGETIPPT werden), Formate (« JJJJ-MM-TT »,
« M-XXXXXX »), Produktnamen (« ATWS SE »). Baustellennamen in Versalien (« KARLSRUHE GBF ») sind Stammdaten, kein Modultext.
Gleiche Titel anderswo (« REGELN » in Fahrgemeinschaft · Statistik, « ARCHIV » im GF-Cockpit und bei Teamleiter) werden mit
umgestellt : dieselbe Kartenüberschrift, derselbe Stil.

## Rückweg
**Rückweg** : remettre la clé à « aus » (ou la retirer) : au plus une seconde après, chaque titre reprend ses majuscules ;
`tt`, `ttSatz` et `normalTitel` rendent chaque texte tel quel (banc ①). Rien n'est écrit en base : aucune donnée, aucun stockage,
aucune migration à défaire.

Valeurs par défaut : aucune valeur à poser (source : `src/lib/titelV2_1222.js`).

## À allumer avec
Seule. Va bien avec `css:v2_kraftstoff_1222`, `css:v2_unterkunft_1222`, `css:v2_material_1222` (titres de carte V2).

## Fichiers
- `src/lib/titelV2_1222.js` — table, clé, `normalTitel`.
- `src/i18n.js` — `tt` et `ttSatz` passent par `normalTitel` (AUS : identité) ; import sur la ligne de `LANG`.
- `src/__tests__/m3-fix-tranche1-1208.test.js` (n°14) — le garde lisait `function tt(str) { return str; }` à la lettre ; il
  accepte la nouvelle ligne ET vérifie désormais l'identité par le comportement (`tt("Menü schließen")`, chaque titre de la
  table, clé AUS) : la garantie (« tt est l'identité aujourd'hui ») est gardée, vérifiée sur la valeur et non plus sur le texte.

## Bancs
- `src/lib/__tests__/titel-normal-1222.test.js` : ① AUS (absente, « aus », « AN », true, vide, lecteur qui lève) : tout tel quel ;
  ② AN : chaque titre de la table, le reste (mots à recopier, formats) tel quel ; ③ la table ne change que la casse et chaque
  clé est un texte réel des modules (pas d'entrée morte).
- Bancs lecteurs de `i18n.js` (115 fichiers, 2 020 tests) verts.
- Vraie app (scripts/c2-css-ressourcen/releve.mjs, banc PGlite, données inventées) : Kraftstoff, Unterkunft, Material, chaque
  onglet, 390 / 1280 AN : 0 erreur, 0 défilement en largeur.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie ou les projets.
