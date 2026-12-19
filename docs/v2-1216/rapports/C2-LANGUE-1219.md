# C2-LANGUE (lot interne I10, compte 2) — langue de l'interface, 19.12.2026

Branche `reprise/c2-langue-1219`, depuis `origin/reprise/c2-integration-1219` @ 9f927aafe1.

## Déjà là (non refait)
- Dates TT.MM.JJJJ et domaines de Choix en mots allemands : C2-MAQUETTE (`choixWelt.js`).
- « Lokal einsetzbar » : C2-AUDIT-07.

## Ajouté
- `scripts/c2-langue/pruefen.mjs` : lit SEULEMENT les chaînes affichées (texte JSX, `title` / `aria-label` / `placeholder`,
  arguments de `tt()`, chaînes de `*Welt.js`, `anzeige()` / `texte()` / `satz()`, propriétés de texte, phrases de module)
  et cherche 7 fautes : FR, EN, CODE (code brut), ZITAT (« » ou “ ” au lieu de „ “), DATUM (AAAA-MM-JJ), STD (« h »), TERM
  (personal, fahrzeug, betten…). Exclus : commentaires, imports, comparaisons, `console.*`, `new Error`, clés internes d'un mot,
  CSS, clés de provenance (`quelle`, `herkunft`…), générateur de document `referenzen20.js` (écrit un .md de docs/).
- `scripts/c2-langue/dateien.txt` (généré par `--liste`) : 108 fichiers `.js/.jsx/.mjs` de
  `git diff --name-only origin/reprise/pose-1217-l...origin/reprise/c2-integration-1219`, sans tests.
- Banc `scripts/c2-langue/__tests__/pruefen.test.js` (12 cas) : `--check` vert = 0 faute ; chaque règle trouve sa faute ;
  rien hors écran n'est signalé.

## Fautes des fichiers c2 (corrigées)
| Fichier:ligne | Faute | Correction |
|---|---|---|
| `src/modules/v2/ansicht/lage/V2LageVoll.jsx:84` | ZITAT « Schichten prüfen » | „Schichten prüfen“ |
| `src/modules/v2/pilot/profilSchalter.js:85` | ZITAT "an" (deux fois) | „an“ |

Aucun banc ne verrouillait ces deux textes : aucun banc mis à jour.

## BESOIN COMPTE 1 (fichiers du compte 1 : zone §3, moteurs aktiviert, épingles — non touchés)
| Fichier:ligne | Faute | Proposition |
|---|---|---|
| `src/modules/v2/ansicht/lage/modell.js:147` | ZITAT « bereit » (règles du mode expert) | „bereit“ |
| `src/modules/v2/ausfuehrung/ausfuehren.js:72` | « Keine Tür des Moduls angeschlossen. » (image technique) | « Keine Schnittstelle des Moduls angeschlossen. » |
| `src/modules/v2/ausfuehrung/tore.js:104` | « Kein bestehender Autopilot-Geste » (die Geste) | « Keine bestehende Autopilot-Geste » |
| `src/modules/v2/ausfuehrung/tore.js:129` | « führt den bestehenden Geste aus » | « führt die bestehende Geste aus » |
| `src/modules/v2/ausfuehrung/tore.js:44` | CODE « TAUSCH_AUTO_FREIGEGEBEN = false » dans le grund | retirer la parenthèse technique |
| `src/modules/v2/autonomie/zulaessigkeit.js:49` | « Geste und eigene Schutzregel » (terme interne) | à revoir avec tore.js (même mot) |
| `src/modules/v2/autonomie/zulaessigkeit.js:134` | CODE « app_config read_from » si affiché | « Schalterkarte » |
| `src/modules/v2/anschluss/lage.js:60` | CODE « zwilling_selbststaendigkeit_lesen » dans `liest` | si affiché : « eigene Spur der Selbstständigkeit » |
| `src/modules/zwillingRegler/verhalten/planZwilling.js:179, 208, 296, 297, 308, 309, 319, 320, 331, 332, 343` (épinglé) | STD « h » | « Std. » |
| `src/legacy/App.jsx:6814` | STD « 24 h » | « 24 Std. » |
| `src/legacy/App.jsx:7793` | STD « h/W » (title) | « Std./Woche » |
| `src/legacy/App.jsx:7836` | STD « Ruhezeit unter 11 h » (title) | « 11 Std. » |
| `src/legacy/App.jsx:11828` | STD « h → … h » (title) | « Std. » |
| `src/legacy/App.jsx:11995` | STD « Tag und Nacht (12 h) » | « 12 Std. » |
| `src/legacy/App.jsx:14128` | STD « → … h » | « Std. » |
| `src/legacy/App.jsx:12915`, `:13128` | ZITAT « offen » | „offen“ |
| `src/legacy/App.jsx:14481` | ZITAT « eingereicht » | „eingereicht“ |

Non signalé exprès : `src/legacy/App.jsx:16909` et `:16195` (« Mindestvergütung 8 h ») sont des lignes de paie — intouchables.
Non signalé (pas l'interface) : `src/modules/v2/recette/**` (catalogue de recette en français), `propagation/ereignisse.js`
(`konzept:` = référence au concept), `anschluss/assistent.js` (listes de mots reconnus, en plusieurs langues),
`anschluss/quellen.js` (`lot:` / `pflicht:` = clés internes).
