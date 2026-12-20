# fix:planspiel_keine_fakezahlen_1219 — Planspiel : aucun nombre de l'Übungswelt, à la source

**Clé** : `read_from["fix:planspiel_keine_fakezahlen_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (le Chef :
« rien d'inventé » ; règle « NE RIEN INVENTER » : chaque chiffre vient d'une donnée lue de l'app, sinon « nicht gelesen » /
« nicht gemessen »).
Lue par `src/modules/planspiel1215/host/leser.js` (`alleLesen`, dans la carte déjà lue par le Planspiel, `q.karte`) : AN, l'hôte
pose `PL_APP.lesen.ohneFakezahlen = true` ; la ville le lit par `PL.ohneFakezahlen()` (`docs/planspiel-1215/plan/p1b-app.js`) et
l'adaptateur par le même champ (`docs/planspiel-1215/adapter.js`) ; `host/planspiel.gen.js` régénéré par
`scripts/planspiel-1215/app-bauen.mjs`. Clé client seulement : aucune migration, aucune écriture, aucun réseau, aucune paie. Ne
dépend d'aucune autre clé (ni planspiel:spiegel_1217, ni planspiel:ohne_maquette_1218). HOTFIX sur la prod 4827b151a4.

**Relevé** (PLANSPIEL 19.12. 05:42Z, app réelle sur la boot-bank R33, carte prod) : un clic sur le pont « Die nächsten Tage »
(bed.gleis) traçait « 2 offen · 1 offen · 1 offen · 3 offen · 2 offen · 7 offen » — les nombres du monde factice
(`docs/planspiel-1215/daten.json`). Croisement QUELLEN (05:52Z) : la Kette factice sortait aussi par `p2-motor.js` (kette(),
ketteJetzt(), PL.kette() calculés sur WELT, bâtie depuis `A.kette().projekte`, en mode app aussi), les fiches, les histoires et
les couches `stadt/schicht-*`. Décision COORD 05:59Z : masquer À LA SOURCE.

**AN** (mode app) :
- **la source** — `adapter.js` : `welt()`, `goldwert()`, `gewicht()`, `zaehler()` rendent `null` ; `kette()` / `glied(n)` rendent
  la structure des 7 gares (nr, key, label, profil, modul : le dessin) SANS nombre — stunden, wirksam, verlust, luecke, engpass,
  stand, quelle à `null`, `projekte: []` (plus aucune « Baustelle A (erfunden) ») ; `bedingungen()` garde les mots
  (label, profil, regeln, einheit) avec `offen` et `stunden` à `null` ;
- **le moteur** — `p2-motor.js` : `kette()` et `ketteJetzt()` = la chaîne LUE par l'app (`PL.appKette`, Regelkreis du Leitstand) :
  une gare non lue reste `null` (« nicht gelesen »), aucun goulot, lücke ni budget inventés ; `gewichte()` et `schleife()`
  rendent `null` (ils ne tournent pas sur l'Übungswelt) ; le Soll réglé par la Leitung reste (réglage lu) ;
- **les « offen »** — `PL.bedOffen(b)` : le nombre LU par le miroir A5 (`PL.appBruecke`), sinon aucun (`p6-seite.js` bezuegeVon
  et « Heute offen », `p4-blatt.js` fiches, `p5-spiel.js` histoires) ;
- **le goulot non lu** — aucune gare mise en avant : `p3-karte.js` (ligne de la Störung vers la gare, « fehlt noch »),
  `p4-blatt.js` (boîte Regelkreis, état d'un Bahnhof), `p5-spiel.js` (histoires « Regelkreis », « Der Weg der Stunde »,
  « So liest du die Stadt »), `p6-seite.js` (Lage « Hier hakt es », liens org.vorschlag / org.haende) disent « nicht gelesen »,
  sans « null » ni plantage ; la Lage ne cite plus « Übungswelt · KW 51/2026 · Stand … » ;
- « Die 8 Bedingungen » et « 7 Bahnhöfe » restent : ce sont des nombres du concept, pas des mesures. Eskalation (SELBST 19.12, `lesen/regelkreis.js`) : lu mais sans Schritt → « keine geschützten Schritte gelesen » / « keine eigenen Ketten gelesen », jamais « 0 von 0 Schritten » ni « 0 Schritte » (non lu : « nicht gemessen », inchangé ; banc `lesen/__tests__/eskalation-leer-1219.test.js`).

**La fenêtre de chargement** (relevé PLANSPIEL 07:27Z, décision COORD « option 2 ») : `PlanspielTor` peint la ville
(`planspielStarten`) AVANT `appDatenLaden` ; la marque `PL_APP.lesen.ohneFakezahlen` n'arrivait qu'à la fin de TOUTES les
lectures — un clic pendant ce temps montrait encore « 2 offen … 7 offen » (bed.gleis) et « 280,5 · 211,5 » (org.sinne), et une
lecture tombée (`quellen = null`, `q = {}`) ne la posait jamais. Maintenant `appDatenLaden` lit la même clé dans la même carte
(`ohneFakezahlenAn()`, `host/schalter.js` : `schalterAn`, la carte que `quellenLesen` copie dans `q.karte`) AVANT
`await laden` et pose `PL_APP.ohneFakezahlen = true` (puis `neuMalen()`) ; la ville lit les deux (`PL.ohneFakezahlen()`,
`OHNE()` de l'adaptateur). AUS : rien n'est posé, et une marque d'une ouverture précédente est retirée. **2e hotfix** (accord
COORD 07:34Z) : restait la fenêtre du morceau `spaet.js` (chargé à la 1re ouverture de l'onglet, avant `appDatenLaden`) ; la
ville ne peut pas lire la carte elle-même (module généré : aucun import). `PlanspielTor.jsx` pose donc la même marque
AVANT `planspielStarten` : deux lignes existantes complétées, aucune ajoutée — l'import (`ohneFakezahlenAn`, sur la ligne de
l'import du pouls) et la marque (sur la ligne `const app = …`) ; bancs d'épingle puls-1218 et stadt-1217 : ces lignes nommées.
Clé AUS : rien n'est posé, la ville d'hier à l'octet. Plus aucune fenêtre.

**Rückweg** : clé absente ou ≠ "an" → l'adaptateur rend les fichiers tels quels et chaque branche ajoutée retombe sur
l'expression d'avant : la ville d'hier, à l'octet (gardes garde-aus-octet*).

**Banc** :
- `src/modules/planspiel1215/host/__tests__/fakezahlen-1219-alles-browser.test.js` — scène de l'hôte, Chromium, clés
  Planspiel/Leitstand de la carte de prod (`?prod=1`), 5 profils × 1280/390 : l'écran, CHAQUE fiche (`PL.ids()`), chaque
  question, chaque histoire proposée telle que le lecteur l'affiche, et le texte du canvas (fillText intercepté) contre la liste
  interdite (verboten-1215 sans « aufgehoben », les nombres de daten.json en « n Std. », « n offen », « n <Einheit> »,
  « Label (n) », le monde, l'or Z-MON-04, les compteurs) ; clé AUS : le banc voit encore ces nombres (il n'est pas aveugle) ;
- `src/modules/planspiel1215/host/__tests__/fakezahlen-1219-browser.test.js` — bed.gleis, org.voraus, Mitarbeiter, Bedingung ;
  ④ la fenêtre : lectures retardées de 15 s (`?langsam=15000`) et morceau `spaet.js` retardé de 3 s — clé AN, la marque est
  posée dès `spaet.js` chargé, AVANT la fin des lectures, et les clics pendant les lectures ne montrent aucun nombre de
  daten.json ; clé AUS, la ville d'hier pendant les lectures ; ④b (2e hotfix) `spaet.js` +15 s : la marque dès `PL_BEREIT`,
  aucun nombre de daten.json aux clics pendant le chargement ; ⑤ lectures en échec (`?kaputt=1`) : la clé tient ;
- l'app réelle : `scripts/planspiel-1219/echt-fakezahlen.mjs --karte PROD-CLES-0602.tsv` (build, boot-bank R33).

**Ohne Schalter, COORD** (relecture SELBST 19.12. 08:05Z, exceptions tranchées par COORD 08:07Z) : deux changements de ce
hotfix sont visibles en prod sans clé (concept:planspiel_1215 = "an"), et c'est voulu :
- (a) 74b06eb449 « FORME sans clé » (ordre COORD 01:33, le Chef juge la forme du Planspiel « honteuse ») : `plan-app.css` limité
  à `.pl.pl-in-app` (Planspiel seul, pas la feuille commune) — onglets en 4 colonnes au téléphone, cibles 2,75rem, panneau 52 %,
  sur-titres, coupure des lignes — et `host/einstellen/Einstellen.jsx` : couleurs grau et goldTief pour le contraste 4,5:1, nom
  qui passe à la ligne. Rückweg : revert du commit (aucune donnée, aucune migration).
- (b) A62, les clics volés dans la ville (f9a42d8938 et suite) : `pointer-events` sous `.pl-in-app`, `trefferOrt` en polygone,
  repli `genauer()` dans `p3-karte.js` ; actif aussi quand la couche Klickzonen est AUS. Preuve : klick 48/48 (390 + 1280, clic
  volé 0). Rückweg : revert des commits A62 (aucune donnée, aucune migration).
