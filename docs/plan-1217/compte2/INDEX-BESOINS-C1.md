# INDEX DES BESOINS DU COMPTE 1 : tous les patchs du compte 2, par pose (C2-INDEX-BESOINS-C1, lot I58, 19.12.2026)

C'est l'index **unique** des patchs que le compte 2 livre au compte 1. Il est vérifié sur les têtes actuelles des poses.
Il remplace la lecture une à une des branches `reprise/c2-*`. Chaque paquet garde son LISEZ-MOI : c'est la référence pour le détail et les preuves.

- **Recensement** : `git ls-remote origin 'refs/heads/reprise/c2-*'` (133 têtes), plus le bus `reprise/plan-1217`. On y a lu tous les fichiers sous
  `docs/plan-1217/compte2/{besoins,patchs-*,langue-patches}/`. Quand un même chemin existe dans plusieurs branches, c'est le **dernier commit
  qui l'a touché** qui fait foi (colonne « source »). Résultat : 113 patchs ou diffs (78 au lot I58, 4 variantes au lot I69, 29 neufs au lot I79, 2 variantes au lot I84), **0 patch recensé hors index** (ligne « hors index » de la matrice, §6).
- **Vérification** : `git apply --cached --check` dans un index jetable, sans arbre de travail ni ref touchés. La base de chaque vérification est la tête
  de la pose, plus les branches c2 « avant » fusionnées par `git merge-tree`, plus les patchs « après » déjà posés. Si le patch ne passe pas, on essaie
  `-R` (déjà posé), puis `--3way`. Un patch dont la déclaration (`T("type"`, `export …`) est déjà dans le fichier, ou dont ≥ 80 % des lignes y
  sont déjà, est marqué « doublon ? ».
- **Refaire la vérification** : `node scripts/c2-besoins/index.mjs --fetch --ecrire`. Le script réécrit les tableaux entre les marques
  `<!-- c2-index:… -->` ; le reste de ce fichier est écrit à la main. Avec `--check`, il rend le code 1 si l'index est périmé.
- **Paie** : aucun fichier de paie n'est ouvert. Le script contrôle seulement les **chemins** visés par chaque patch. Résultat : **0 défaut**,
  aucun patch ne vise un fichier de paie.
- **Formats** : les patchs `sql-correctifs`, `js-correctifs` et `pose-m-bloquant` sont des `git format-patch` (`git am`, auteur COMPTE2). Les autres sont des
  `git diff` (`git apply`). Après une série, il faut régénérer les fichiers générés par leurs scripts : `node scripts/zwilling-fichen-index.mjs`,
  `node scripts/messung-schalter-manifest.mjs` et `node scripts/v2-registre/registre.mjs`.

**Légende des statuts.** « s'applique » : `apply --check` passe. « s'applique (3way) » : passe seulement en 3 voies. « sans objet (déjà posé) » :
le patch inverse passe. « doublon ? » : passe, mais le contenu est déjà là. « conflit » : ne passe pas. « limité à : X » veut dire que seul le
fichier X bloque : ce sont souvent les **lignes-registres** NACH / SANS_AUCH, à reposer à la main, sur une seule ligne. « base … → mesuré sur la tête
seule » : la fusion des branches « avant » est en conflit dans l'index jetable (conflits résolus à la main dans le document de la série) ; le statut
est alors mesuré sur la tête seule. « sans X (ne passe pas) » : la dépendance X ne passe pas sur cette tête ; le statut est mesuré sans elle.
**En gras** : un statut décidé à la lecture (doublon ou sans objet), affiché avant le statut mesuré.

---

## 1. Pose l (prod) : `reprise/pose-1217-l` et `f2434b4a77` (hotfix lookbehind)

À poser seulement si la prod doit être corrigée **avant** la pose m. Les poses m et n contiennent l, et toutes les deux contiennent f2434b4a77.
Si 04l et 05l sont posés en l, **ne pas reposer** sql-04 et sql-05 en m : les migrations sont identiques, seules les lignes NACH et SANS_AUCH diffèrent.

<!-- c2-index:pose-l -->
| # | ordre de pose sur n | patch | source (branche @ tête (commit du fichier)) | but | bancs | dépendances | statut pose-1217-l (prod) | statut f2434b4a77 (l + hotfix lookbehind) |
|---|---|---|---|---|---|---|---|---|
| 1 | — | `besoins/sql-correctifs/pose-l/04l-F39-B1-ueberwachung-puls-sur-pose-l.patch` | c2-f44-variante-l-1219 @cb26896356 (8854ee019e) | F39 B1 : la surveillance liste un groupe mesuré (pouls écrit) sans fait — migration 20261219506203 + inverse | f39-b1 (pglite), NACH/SANS_AUCH | aucune (variante prod de sql-04) | s'applique | s'applique |
| 2 | — | `besoins/sql-correctifs/pose-l/05l-F39-B2-marken-serverzeit-sur-pose-l.patch` | c2-f44-variante-l-1219 @cb26896356 (8854ee019e) | F39 B2 : les 4 marques V2 prennent l'heure du serveur — migration 20261219506204 + inverse | f39-b2 (pglite) | après sql-04l | s'applique | s'applique |
| 2.5 | — | `besoins/sql-correctifs/pose-l/07l-F44-ereignis-frist-vorwaerts-sur-pose-l.patch` | c2-f44-variante-l-1219 @cb26896356 (a046d8d1cf) | F44 en prod : la frist ne recule plus, un fait fermé ne se rouvre pas (20261219506206) — SANS clé, visible dès la pose (07l-DECISION-COMPTE-1.md) | voir 07l-DECISION-COMPTE-1.md | après 04l, 05l ; l'un OU l'autre avec sql-07 ; y fondre porte-objekt-art-null (D7) | s'applique | s'applique |
| 3 | — | `besoins/js-correctifs/01-F39-B3-betrag-text.patch` | c2-patchs-js-1219 @9822f93cfb (85cc069a49) | F39 B3 : « EUR 480 », « € 480 », « 480 Euro » ne passent plus le filtre d'argent (anschluss/sicht.js) | geld-sicht-relecture (5 it.fails → it), keine-paie, design.klassen | aucune ; vaut aussi pour m et n | s'applique | s'applique |
| 4 (fac.) | — | `langue-patches/01-v2-lage-modell-zitat.patch` | c2-langue-patches-1219 @d032535807 (d032535807) | Langue : guillemets allemands „bereit“ (lage/modell.js:147) | lage-voll-1218, lage-kopf-details-1218, libellen-1218… | aucune | s'applique | s'applique |
| 5 (fac.) | — | `langue-patches/02-v2-ausfuehren-schnittstelle.patch` | c2-langue-patches-1219 @d032535807 (d032535807) | Langue : « Keine Schnittstelle des Moduls » (ausfuehren.js:72) | ausfuehren, ausfuehrer-v5 | aucune | s'applique | s'applique |
| 6 (fac.) | — | `langue-patches/03-v2-tore-geste.patch` | c2-langue-patches-1219 @d032535807 (d032535807) | Langue : « die Geste » (tore.js:44,104,129) | tore, zulaessigkeit | aucune | s'applique | s'applique |
| 7 (fac.) | — | `langue-patches/04-app-std-zitat.patch` | c2-langue-patches-1219 @d032535807 (d032535807) | Langue : « 24 Std. », « Std./Woche » dans App.jsx (jeton App.jsx) | voir lg-05 | AVEC lg-05 (sinon 7 bancs App.jsx rouges) | s'applique | s'applique |
| 8 (fac.) | — | `langue-patches/05-banc-rueckbau-app-sprache.patch` | c2-langue-patches-1219 @d032535807 (d032535807) | Banc : les 7 bancs « App.jsx = base » acceptent les 14 lignes de langue | einsatz-ruhig, gewohnheit-ruhig, chiffres-einsatz, hotfix-wochenplan… | après lg-04 (obligatoire avec) | s'applique | s'applique |
| 9 (fac.) | — | `besoins/index-trous/sg-0506l-signalplan-rechnung-auftrag-pose-l.patch` | c2-index-besoins-1219 @0b91e62c81 (51f1019247) | rechnung_offen + auftrag_geaendert (still, sans Frist, manuel) sous concept:v2_events_factures_1219 (AUS) + banc ⑨ en liste fermée + ⑨bis (AUS/AN) | signale1216 76/76 + 2 voisins 25/25, UTC et Berlin (avant : 2 rouges, ⑨ et abdeckung ③) | puis `node scripts/signale-1216/abdeckung-pruefen.mjs` (K6-abdeckung.md généré) | s'applique | s'applique |
<!-- /c2-index:pose-l -->

## 2. Pose m : `reprise/pose-1218-m`

Ordre : le bloquant d'abord (bm-01 **obligatoire avant la prod de m**), puis le SQL (chaîne 01→05, qui exige la migration 540300 de
`reprise/dossier-540300-1218`, absente de m), puis le JS, puis les fiches et les raccords.
js-01 et les patchs de langue sont décrits dans la section de la pose l ; ils s'appliquent aussi en m.

<!-- c2-index:pose-m -->
| # | ordre de pose sur n | patch | source (branche @ tête (commit du fichier)) | but | bancs | dépendances | statut pose-1218-m |
|---|---|---|---|---|---|---|---|
| 1 | — | `besoins/pose-m-bloquant/01-stil-aria-disabled.patch` | c2-patch-bloquant-m-1219 @d1805cee7b (c8d92e5e63) | BLOQUANT prod m : V2E_CSS sans règle hors clé ; règle aria-disabled dans V2Z_CSS | warum-dossier-aus-1218 4/4, stil-ohne-schluessel 5/5, zwilling-*-1218, keine-paie 224 | aucune ; OBLIGATOIRE avant la prod de m | sans objet (déjà posé) |
| 2 | — | `besoins/pose-m-bloquant/02-gefahr.patch` | c2-patch-bloquant-m-1219 @d1805cee7b (4932e2de99) | InnenAnsicht « gefahr » sans lookbehind, égal à l'ancien motif (fuzz 300 000) | gefahr-gleich-angeklebt 2/2, lookbehind-gleich-1218, innen-ansicht 37/37 | après bm-01 | s'applique |
| 3 | — | `besoins/pose-m-bloquant/03-gen-lookbehind.patch` | c2-patch-bloquant-m-1219 @d1805cee7b (4932e2de99) | fiche.gen.json#verboten sans lookbehind (ohne-lookbehind.cjs) — 2,6 Mo | fiche 25/25, fiche-ohne-maquette 3/3 | après bm-02 | s'applique — sans bm-01 (ne passe pas) |
| 4 | — | `besoins/pose-m-bloquant/04-garde-json.patch` | c2-patch-bloquant-m-1219 @d1805cee7b (4932e2de99) | Garde hf-ios étendue aux *.gen.json, littéraux joints, \u003c | hf-ios/garde-statique 4/4 | APRÈS bm-03 (sans 03 : rouge voulu) | s'applique — sans bm-01 (ne passe pas) |
| 5 | — | `besoins/sql-correctifs/01-F40-S1-dossier-grund.patch` | c2-f44-variante-l-1219 @cb26896356 (1ed5362366) | F40 S1 : motif d'absence sous `grund` refusé dans un dossier stocké — 20261219506200 | f40-s1 pglite + parité JS/SQL 8 cas | 540300 (reprise/dossier-540300-1218) | s'applique |
| 5.5 | — | `besoins/sql-correctifs-m/01m-F40-S1-dossier-grund-sur-m.patch` | c2-patchs-en-chaine-m-1219 @3ab7c0b25e (22a3ee766f) | F40 S1 régénéré sur m par EN-CHAINE-M (lot en cours, non touché ici) | voir branche c2-patchs-en-chaine-m-1219 | REMPLACE sql-01 sur m | conflit — limité à : g6-inverse-gardes-1204-pglite.test.js, vertretung-pglite.test.js (le reste s'applique) |
| 6 | — | `besoins/sql-correctifs/02-F40-S2-r10-schicht-offen.patch` | c2-f44-variante-l-1219 @cb26896356 (1ed5362366) | F40 S2 : schicht_offen refermé même > 12 Std. après la fin — 20261219506201 | f40-s2 pglite | EXIGE 540300 ; après sql-01 | s'applique |
| 7 | — | `besoins/sql-correctifs/03-F40-S3-l2-konflikt.patch` | c2-f44-variante-l-1219 @cb26896356 (1ed5362366) | F40 S3 : un konflikt n'ouvre plus « Funktion ungedeckt » — 20261219506202 | f40-s3-l2-pglite 3 | EXIGE 540300 ; après sql-02 | s'applique |
| 8 | — | `besoins/sql-correctifs/04-F39-B1-ueberwachung-puls.patch` | c2-f44-variante-l-1219 @cb26896356 (8854ee019e) | F39 B1 (chaîne m) — même migration que sql-04l | f39-b1 pglite | après sql-03 ; PAS si sql-04l est posé en l | s'applique |
| 9 | — | `besoins/sql-correctifs/05-F39-B2-marken-serverzeit.patch` | c2-f44-variante-l-1219 @cb26896356 (8854ee019e) | F39 B2 (chaîne m) — même migration que sql-05l | f39-b2 pglite | après sql-04 ; PAS si sql-05l est posé en l | s'applique |
| 9.5 | — | `besoins/sql-correctifs/pose-m/08m-banc-7-ereignis-nach-661000-sur-pose-m.patch` | c2-essai-m-sql-1219 @7c7a71b4b7 (07534f63b8) | Banc 7-ereignis après 661000 sur m (C2-ESSAI-M-SQL I83) : 200000 seul suffit à ⑥ ; 506203 gardé pour l'ordre inverse strict | 7-ereignis ⑥ 16/16 ; série SQL m 76/76 (UTC, Berlin) | après la chaîne SQL m (540300, 01m, 02→05) | s'applique |
| 10 | — | `besoins/js-correctifs/02-F40-B1B2B4-isotag-berlin.patch` | c2-patchs-js-1219 @9822f93cfb (88e7ef7af0) | F40 B1/B2/B4 : lundi ISO UTC rangé au jour de Berlin (Schichten, Wochenplan, Berichte, messages…) | relecture-pose-m B1 B2 B4 | aucune | s'applique |
| 11 | — | `besoins/js-correctifs/03-F40-B3-compteurs-ma.patch` | c2-patchs-js-1219 @9822f93cfb (88e7ef7af0) | F40 B3 : un compte MA ne reçoit plus les compteurs de toute l'équipe | relecture-pose-m B3 | m seule ; sur n : js-03b | s'applique |
| 12 | — | `besoins/js-correctifs/04-ZUGANG-dossierwarum-0px.patch` | c2-patchs-js-1219 @9822f93cfb (317f31a0e4) | ZUGANG : DossierWarum padding-left « 0rem » | zugang-c1-1219-chromium | aucune | s'applique |
| 13 | — | `besoins/js-correctifs/05-ZUGANG-pi-pfad.patch` | c2-patchs-js-1219 @9822f93cfb (dfb7b7b663) | ZUGANG : fil « Stadt › … » sans 0px en ligne (classe .pi-pfad) | zugang-c1-planspiel-1219-chromium | aucune | s'applique |
| 14 | — | `besoins/js-correctifs/06-ZUGANG-einstellen-kontrast-marge.patch` | c2-patchs-js-1219 @9822f93cfb (dfb7b7b663) | ZUGANG : contraste Einstellen #6b6252 (5.10:1) au lieu de #9a9183 (2.64:1) — VISIBLE, sans clé | zugang-c1-planspiel, einstellen-1215, einstellen-*-1217 | aucune ; décision D1 | s'applique |
| 15 | — | `besoins/js-correctifs/07-ZUGANG-pl-zu-2_75rem.patch` | c2-patchs-js-1219 @9822f93cfb (317f31a0e4) | ZUGANG : « × » de la fiche à 2.75rem au téléphone (plan-app.css + planspiel.gen.js régénéré) | zugang-c1-planspiel, design-1218 ⑤ | aucune | s'applique |
| 16 | — | `besoins/js-correctifs/08-ZWEITABS-dossier-r6-ordre-orphelin.patch` | c2-patchs-js-1219 @9822f93cfb (dfb7b7b663) | Dossier R6 : refus serveur du 2e choix → plus d'ordre Vernetzung orphelin | dossier-r6-zwei-tabs-pglite ① | aucune | s'applique |
| 17 | — | `besoins/pose-n/01-r2-lagekopf-nachweise-nenner.patch` | c2-patchs-pose-n-1219 @e038b136e6 (e038b136e6) | R2 : en-tête Lage « Nachweise 0 Std. von 96 Std. » / « nicht gelesen » | c2-r2-nachweise-nenner-1219 (neuf) | aucune ; vaut m et n | s'applique |
| 18 | — | `besoins/pose-n/02-r3-tranche-telefon.patch` | c2-patchs-pose-n-1219 @e038b136e6 (e038b136e6) | R3 : « Erste Tranche » en cartes au téléphone (≤ 40rem) | c2-r3-tranche-telefon-1219-chromium (neuf) | aucune ; vaut m et n | s'applique |
| 19 | — | `besoins/nurselbst/1-nurselbst-m1-m9.patch` | c2-patch-nurselbst-1219 @a69aaedfac (587771acaa) | nurSelbst : les 9 lecteurs Innen ne montrent à un MA que ce qui est à lui | sicht-ma-innen | aucune | s'applique |
| 20 | — | `besoins/nurselbst/2-nurselbst-p1-b1.patch` | c2-patch-nurselbst-1219 @a69aaedfac (587771acaa) | nurSelbst : profil/kern.js (P1) et berichte.js (B1) | sicht-ma-innen | après ns-1 | s'applique |
| 21 | — | `besoins/index-trous/ns-4m-bancs-sicht-ma-innen-pose-m.patch` | c2-index-besoins-1219 @0b91e62c81 (51f1019247) | Variante m de ns-4 : banc sicht-ma-innen seul (.fails retirés, cas « siens » et « bureau ») ; la partie planspiel est SANS OBJET en m (liste.js = pose n) | sicht-ma-innen : 18 rouges sans ns-1/ns-2 → 32/32 avec, UTC et Berlin | branche c2-sicht-ma-1219 (fusion propre avec m) + ns-1 + ns-2 | s'applique |
| 22 | — | `besoins/manifeste-v2/01-collecteur-manifeste.patch` | c2-manifeste-v2-1219 @2cbe0c2900 (9d47c1a84b) | Collecteur du manifeste : +65 clés (1178 → 1243) ; schalterManifest.json régénéré | messung-schalter-manifest --pruefen | aucune ; sur n → fp-00 | s'applique |
| 23 | — | `besoins/manifeste-v2/02-fiches-empfehlung-rueckweg.patch` | c2-manifeste-v2-1219 @2cbe0c2900 (9d47c1a84b) | 26 fiches : 21 « Empfehlung: an », 5 « aus », 7 lignes Rückweg | — | indépendant de mv-01 ; sur n → fp-00 | s'applique |
| 24 | — | `besoins/verantwortlich-kriseChronik-pose-m.patch` | c2-403-relance-n2-1219 @258c99bea4 (ed3e45d052) | F37 : branchement de KriseVerantwortlich dans KriseChronik (+6 lignes, clé AUS = base) | verantwortlich ① + Chromium (branche c2-audit-revue-1219) | fichiers ansicht/verantwortlich/ de reprise/c2-audit-revue-1219 | s'applique |
| 25 | — | `besoins/index-trous/zu-02m-ziel-haus-pose-m.patch` | c2-index-besoins-1219 @0b91e62c81 (51f1019247) | Variante m de zu-01 + zu-02 : ziel/hausregeln.js et haus/hausSchalter.js (repris à l'octet de c2-ziel-haus), fiche concept-v2-ziel-haus-1219 (pose m), zielUebung → sucheFuer(), banc ziel-haus-m-1219 | ziel-haus-m-1219 : 1 rouge (③ branchement) → 5/5 ; + zwilling/__tests__ = 110/110 ; v2 keine-paie, ziel, personal/reinheit, hf-ios = 320/320 ; UTC et Berlin ; lint 0 | aucune ; puis régénérer fichenIndex.json (fiche neuve). Vaut aussi pour n (check OK, bancs non joués sur n) | s'applique |
| 26 | — | `besoins/index-trous/sg-0506m-signalplan-rechnung-auftrag-pose-m.patch` | c2-index-besoins-1219 @0b91e62c81 (51f1019247) | Variante m de sg-05/06 (⑨ de m porte aussi entscheidung_auftrag) : mêmes entrées, banc ⑨ en liste fermée + ⑨bis | signale1216 + voisins 120/120, UTC et Berlin (avant : 2 rouges) | puis `node scripts/signale-1216/abdeckung-pruefen.mjs` | s'applique |
| 27 | — | → lg-01…lg-05 | — | Langue 01–05 (si non posés en l) | voir pose l | base de preuve = m @ cea0b203ea | voir la ligne d'origine |
| 30 | 1 | `besoins/langsam/P2-ausfuehrung-import.patch` | c2-patchs-langsam-1219 @2afa5af7ce (82d1efe7b0) | LANGSAM P2 : Ausführung charge l'exécuteur au premier geste — affiché 17 701 → 2 404 ms | mesures/P2-01-*.json, DOM identique | ordre LANGSAM 1 | s'applique |
| 31 | 2 | `besoins/langsam/P1-stadt-vorladen.patch` | c2-patchs-langsam-1219 @2afa5af7ce (82d1efe7b0) | LANGSAM P1 : Planspiel — ville, données et fiche préchargées au repos (host/vorladen.js) — ZONE PLANSPIEL | mesures/P1-*.json | avec ls-p1g | s'applique |
| 32 | 3 (avec 2) | `besoins/langsam/P1-garde-puls.patch` | c2-patchs-langsam-1219 @2afa5af7ce (82d1efe7b0) | LANGSAM P1 : garde du pouls (le préchargement ne part qu'au repos) | mesures/P1c-*.json | OBLIGATOIRE avec ls-p1 | s'applique |
| 33 | — (ne pas poser) | `besoins/langsam/P5-innen-parallel.patch` | c2-patchs-langsam-1219 @2afa5af7ce (82d1efe7b0) | LANGSAM P5 : la vue intérieure part avec son lecteur — Baustelle öffnen 2 853 → 1 704 ms — ZONE PLANSPIEL | mesures/P5-4-*.json | ordre LANGSAM 3 ; sur n → ls-p5n | s'applique |
| 34 | — (ne pas poser) | `besoins/langsam/P4-pupitre-gen.patch` | c2-patchs-langsam-1219 @2afa5af7ce (82d1efe7b0) | LANGSAM P4 : Steuerpult — pupitre.gen.json lu pendant la lecture — 19 881 → 10 815 ms — ZONE PLANSPIEL | mesures/P4-6-*.json | ordre LANGSAM 4 ; sur n → ls-p4n | s'applique |
| 35 | 6 | `besoins/langsam/P7-krise-cache.patch` | c2-patchs-langsam-1219 @2afa5af7ce (82d1efe7b0) | LANGSAM P7 : Krise — comparatif des plans calculé une fois — tâches longues 608 → 449 ms | mesures/P7-2-*.json, p7-sorties avant/après | ordre LANGSAM 5 | s'applique |
| 36 | — | `besoins/zugang-rouges/01-V2Krise-ZugangC1Stil.patch` | c2-essai-n-plus-2-1219 @5efb4134d7 (b663d4fc7a) | ZUGANG-ROUGES : <ZugangC1Stil /> dans V2Krise (cibles 2.75rem de Krise) + garde warum-fahrten ③ + GEMELDET_KRISE vidée | zugang-c1 chromium, warum-fahrten-1218 ③ | avec la fusion de c2-zugang-c1-1219 | s'applique |
| 37 | — | `besoins/paie-jsx-m/1-lage-port-sur-m.patch` | c2-patchs-en-chaine-m-1219 @3ab7c0b25e (22a3ee766f) | 1-lage-port reposé sur m (EN-CHAINE-M) | lage-rechnen-gleich-1219 | LOT EN-CHAINE-M (non touché ici) ; doublon de pj-1 / pj-t4 | s'applique |
<!-- /c2-index:pose-m -->

## 3. Pose n : `reprise/pose-1218-n-essai`

D'abord le **préalable dn-00** : les fusions c2 de `POSE-N-DELTA-C2.md` (branche `reprise/c2-controle-pose-n-1219`). Les raccords (rc-*) et
les patchs rp-* ont été prouvés sur la pose n **avec** ce delta. Dans l'index jetable, la fusion du delta est en conflit (il faut résoudre les
conflits à la main) ; ces patchs sont donc mesurés sur la tête seule, et les conflits affichés sont attendus tant que le delta n'est pas posé.
La pose n ne contient **pas** la pose m (16 commits de m absents de n). Les correctifs de m (bm-*, js-*, pn-01/02, langue) passent aussi sur n :
voir la matrice (§6).

<!-- c2-index:pose-n -->
| # | ordre de pose sur n | patch | source (branche @ tête (commit du fichier)) | but | bancs | dépendances | statut n @e1a1bffb40 (tête du brief I79) | statut n @18ee6e1b94 (tête du jour, I130) |
|---|---|---|---|---|---|---|---|---|
| 0 | — | `reprise/c2-integration-1219`, `reprise/c2-rouges-base-1219`, `reprise/c2-recette-an-1219`, `reprise/c2-pilot-p3-1219`, `reprise/c2-168-appelant-1219` | — | PRÉALABLE : fusions de POSE-N-DELTA-C2 (c2-integration, c2-rouges-base, c2-recette-an, c2-pilot-p3, c2-168-appelant ; conflits résolus comme le document) | voir POSE-N-DELTA-C2.md | — | — | — |
| 1 | — | `besoins/sql-correctifs/06-F49-BK1-zweiter-nicht-entscheider.patch` | c2-f44-variante-l-1219 @cb26896356 (8854ee019e) | F49 B K1 : la personne qui a décidé ne peut pas être « second responsable » — 20261219506205 | b-k1-zweiter-entscheider-pglite | 550000 | conflit — limité à : vertretung-pglite.test.js (le reste s'applique) | **SANS OBJET : 20261218570000_v2_dossier_zweiter_entscheider déjà dans n** (mesuré : conflit — limité à : vertretung-pglite.test.js (le reste s'applique)) |
| 2 | — | `besoins/sql-correctifs/07-F44-ereignis-frist-vorwaerts.patch` | c2-f44-variante-l-1219 @cb26896356 (8854ee019e) | F44 : la frist d'un événement ne recule plus, un fait fermé ne se rouvre pas — 20261219506206 (porte prod 730700) | zwei-tabs-c2-server-1219-pglite (2 it.fails) | « après 06 » dans le LISEZ-MOI ; 06 sans objet → à poser seul ; y fondre porte-objekt-art-null | conflit — limité à : f44-ereignis-frist-pglite.test.js, 7-ereignis-start-pglite.test.js, g6-inverse-gardes-1204-pglite.test.js, vertretung-pglite.test.js, chat-ereignis-503600-pglite.test.js, material-objekt-1213-pglite.test.js (le reste s'applique) | conflit — limité à : f44-ereignis-frist-pglite.test.js, 7-ereignis-start-pglite.test.js, g6-inverse-gardes-1204-pglite.test.js, vertretung-pglite.test.js, chat-ereignis-503600-pglite.test.js, material-objekt-1213-pglite.test.js (le reste s'applique) |
| 3 | — | `besoins/porte-objekt-art-null.patch` | c2-403-relance-n2-1219 @258c99bea4 (c7795625ac) | Porte 730700 : objekt_art NUL → 22023 (et non 23502) — 2 mots, à FONDRE dans la migration de sql-07 | relecture-sql-c2-1219-pglite (it.fails) | sql-07 (même redéfinition) | texte (à fondre) — pas un patch autonome (à fondre / résolution de fusion) | texte (à fondre) — pas un patch autonome (à fondre / résolution de fusion) |
| 4 | — | `besoins/pose-n/03-f50-dossier-buero-garde.patch` | c2-patchs-pose-n-1219 @e038b136e6 (e038b136e6) | F50 : garde nichtBuero avant toute RPC du dossier (10 lieux) — plus de 403 latents | c2-f50-buero-garde-1219 (neuf) | n seule (zweiter.js absent de m) | conflit — limité à : c2-f50-buero-garde-1219.test.js, speicher.js, zweiter.js (le reste s'applique) | conflit — limité à : c2-f50-buero-garde-1219.test.js, speicher.js, zweiter.js (le reste s'applique) |
| 5 | — | → pn-01, pn-02 | — | R2/R3 (mêmes patchs qu'en m, si m n'est pas fusionnée dans n) | voir pose m | aucune | voir la ligne d'origine | voir la ligne d'origine |
| 6 | — | `besoins/js-correctifs/03b-F40-B3-compteurs-ma-sur-planspiel3.patch` | c2-patchs-js-1219 @9822f93cfb (dfb7b7b663) | F40 B3 sur planspiel3 (bureau qui a choisi une personne compris) | relecture-pose-m B3 | n (contient planspiel3-f43) ; remplace js-03 | sans objet (déjà posé) | sans objet (déjà posé) |
| 7 | — | → js-01, js-02, js-04…js-08 | — | Correctifs JS (mêmes patchs qu'en m, si m n'est pas fusionnée dans n) | voir pose m | aucune | voir la ligne d'origine | voir la ligne d'origine |
| 8 | — | → bm-01…bm-04 | — | Bloquant m (mêmes patchs, s'appliquent aussi sur n) | voir pose m | ordre 01→04 | voir la ligne d'origine | voir la ligne d'origine |
| 9 | 14.1 | `besoins/fiches-pose-n/00-manifeste-v2-sur-pose-n.patch` | c2-fiches-pose-n-1219 @b447f18723 (b447f18723) | mv-01 + mv-02 reposés sur n (collecteur + 21 fiches) | messung-schalter-manifest --pruefen | remplace mv-01/mv-02 sur n | s'applique | s'applique |
| 10 | 14.2 | `besoins/fiches-pose-n/01-fiches-neuves.patch` | c2-fiches-pose-n-1219 @b447f18723 (ae060459aa) | 4 fiches neuves (clés lues sans fiche) | c2-fichen/pruefen --alle | après fp-00 | s'applique | s'applique |
| 11 | 14.3 (--exclude des 5 fiches conformes) | `besoins/fiches-pose-n/02-fiches-c2-et-pruefen-alle.patch` | c2-fiches-pose-n-1219 @b447f18723 (ae060459aa) | pruefen.mjs --alle + 5 fiches c2 complétées | c2-fichen/__tests__/alle (neuf) | après fp-01 | s'applique | conflit — limité à : concept-v2-audit-10-4-1219.md, concept-v2-audit-18-20-1219.md, concept-v2-maxalter-1219.md, concept-v2-population-1219.md, concept-v2-ressource-rueckkehr-1219.md (le reste s'applique) |
| 12 | 14.4 | `besoins/fiches-pose-n/03-fiches-compte1.patch` | c2-fiches-pose-n-1219 @b447f18723 (b447f18723) | 589 lignes **Rückweg** copiées d'une phrase de la même fiche (que des ajouts) | controle-patchs.py | après fp-02 | s'applique | s'applique — sans fp-02 (ne passe pas) |
| 13 | — | `besoins/fiches-pose-n/04-generes.patch` | c2-fiches-pose-n-1219 @b447f18723 (b447f18723) | Générés : fichenIndex.json, schalterManifest.json, offen-pose-n.json | --pruefen des 3 scripts | après fp-03 ; ou régénérer par script | conflit — limité à : fichenIndex.json, schalterManifest.json (le reste s'applique) | conflit — sans fp-02 (ne passe pas) ; limité à : fichenIndex.json, schalterManifest.json (le reste s'applique) |
| 14 | — | `besoins/raccords-pose-n/04-signale-audit12.patch` | c2-raccords-c1-1219 @9c68d4e0bc (9c68d4e0bc) | Raccord clé 4 audit_12 : v2Signale → signaleNachAudit12, ereignisseRejeu | voir LISEZ-MOI raccords | APRÈS dn-00 | conflit — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; limité à : audit12-1219.test.js (le reste s'applique) | conflit — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; limité à : signale.js (le reste s'applique) |
| 15 | — | `besoins/raccords-pose-n/19-echt-neuberechnen.patch` | c2-raccords-c1-1219 @9c68d4e0bc (9c68d4e0bc) | Raccord clé 19 : laufAbschliessen → neuBewertungMerken (16.8) | anschluss/__tests__ neuberechnen | après rc-04 | conflit — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; sans rc-04 (ne passe pas) ; limité à : neuberechnen-1219.test.js (le reste s'applique) | s'applique — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; sans rc-04 (ne passe pas) |
| 16 | — | `besoins/raccords-pose-n/21-banc-signal-eintraege.patch` | c2-raccords-c1-1219 @9c68d4e0bc (9c68d4e0bc) | Banc signal-eintraege-1219 : les 4 types SONT dans signalPlan.js (= besoins-02) | signal-eintraege-1219 19/19 | DOUBLON de c2-rouges-pose-n-1219 @ 882827996b : prendre l'un OU l'autre | s'applique — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; sans rc-04, rc-19 (ne passe pas) | **DOUBLON avec c2-rouges-pose-n 882827996b** (mesuré : s'applique — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; sans rc-04 (ne passe pas)) |
| 17 | — | `besoins/raccords-pose-n/22-signale-zyklus.patch` | c2-raccords-c1-1219 @9c68d4e0bc (9c68d4e0bc) | Raccord clé 22 : markenAusSpuren dans v2Signale (= besoins-15 rebasé) | zyklus-1219 | après rc-04 | conflit — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; sans rc-04, rc-19 (ne passe pas) ; limité à : signale.js (le reste s'applique) | conflit — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; sans rc-04 (ne passe pas) ; limité à : signale.js (le reste s'applique) |
| 18 | — | `besoins/raccords-pose-n/27-zusatz-fuehrerscheine.patch` | c2-raccords-c1-1219 @9c68d4e0bc (9c68d4e0bc) | Raccord clé 27 : zusatzLesen porte fuhrpark.fuehrerscheine (= besoins-16) | zusatz-fuehrerscheine-1219 | aucune | s'applique — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule | s'applique — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule |
| 19 | — | `besoins/raccords-pose-n/40-tagesbericht-audit104.patch` | c2-raccords-c1-1219 @9c68d4e0bc (9c68d4e0bc) | Raccord clé 40 : MeinZwilling via mitAudit104 (« Heute zuerst ») | audit-10-4 | APRÈS dn-00 | conflit — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; limité à : audit-10-4.test.jsx (le reste s'applique) | conflit — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; limité à : index.js, mz-1218.test.jsx, zeit.test.js (le reste s'applique) |
| 20 | — | `besoins/raccords-pose-n/45-appstand-relecture.patch` | c2-raccords-c1-1219 @9c68d4e0bc (9c68d4e0bc) | Raccord clé 45 : relecture réussie confirme l'heure (appStand + QuellenBand) (= besoins-13 rebasé) | appstand-relecture, maxalter-band | APRÈS dn-00 | conflit — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; limité à : QuellenBand.jsx, maxalter-band-1219.test.js (le reste s'applique) | conflit — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; limité à : QuellenBand.jsx, maxalter-band-1219.test.js (le reste s'applique) |
| 21 | — | `patchs-rouges-pose-n/01-sicht-reel-anschluss.patch` | c2-a-ids-1219 @e8cab19fcc (f4dce5438b) | sicht-1218 ④ : ansicht/zwilling/reel.js lit par anschluss (V2-RACCORD) | sicht-1218 17/17 (avec rp-02) | APRÈS dn-00 ; avec rp-02 | conflit — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; limité à : zwilling-reel-1219.test.jsx, reel.js (le reste s'applique) | conflit — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; limité à : sicht.js, zwilling-reel-1219.test.jsx, reel.js (le reste s'applique) |
| 22 | — | `patchs-rouges-pose-n/02-sicht-zwilling-echt-montagVon.patch` | c2-a-ids-1219 @e8cab19fcc (f4dce5438b) | sicht-1218 ④ : ansicht/zwilling/echt.js montagVon (DOSSIER) | sicht-1218 | après rp-01 | s'applique — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; sans rp-01 (ne passe pas) | s'applique — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; sans rp-01 (ne passe pas) |
| 23 | — | `besoins/05-signalplan-rechnung-offen.patch` | c2-besoins-1219 @6416bc0060 (43bfe069b8) | signalPlan : rechnung_offen (still, sans Frist, manuel) | signalPlan-1216 | décision D12 | s'applique | **BLOQUÉ : signalPlan-1216 ② « ≥ 90 % des types ont un pas » tombe à 106/119 = 0,891 (0,906 avant) — décision D12** (mesuré : s'applique) |
| 24 | — | `besoins/06-signalplan-auftrag-geaendert.patch` | c2-besoins-1219 @6416bc0060 (43bfe069b8) | signalPlan : auftrag_geaendert (still, sans Frist, manuel) | signalPlan-1216 | après sg-05 ; décision D12 | s'applique | **BLOQUÉ avec sg-05 (même garde ②) — décision D12** (mesuré : s'applique) |
| 25 | — | `besoins/paie-jsx/1-lage-port.patch` | c2-bancs-paie-coupe-1219 @0124fb722e (69fdb2e0c1) | Port lageRechnenPort : V2LageKopf/V2LageVoll ne tirent plus leitstandPremium par import | lage-rechnen-gleich-1219 (neuf), keine-paie, montages-c2 | c2-integration (dans dn-00) | s'applique (3way) — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule | s'applique (3way) — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule |
| 26 | — | `besoins/paie-jsx/2-keine-paie-jsx.patch` | c2-bancs-paie-coupe-1219 @0124fb722e (69fdb2e0c1) | Garde keine-paie-jsx stricte | keine-paie-jsx-1219 | PLUS TARD : quand keine-paie-jsx-1219 n'a plus d'it.fails (sinon 49 rouges) | s'applique | conflit — limité à : keine-paie.test.js (le reste s'applique) |
| 27 | — | `besoins/nurselbst/3-nurselbst-l1-liste.patch` | c2-patch-nurselbst-1219 @a69aaedfac (587771acaa) | nurSelbst : liste.js (L1a/L1b) — pose n seulement | sicht-ma-planspiel | après ns-1/ns-2 ; conflits d'en-tête sur la NOUVELLE n (planspiel3) → PLANSPIEL-3 | conflit — sans ns-1, ns-2 (ne passe pas) ; limité à : liste.js (le reste s'applique) | conflit — sans ns-1, ns-2 (ne passe pas) ; limité à : liste.js (le reste s'applique) |
| 27.5 | — | `besoins/nurselbst/4-bancs-sicht-ma.patch` | c2-patch-nurselbst-1219 @a69aaedfac (587771acaa) | Bancs sicht-ma (innen + planspiel) — pose n, avec ns-3 | sicht-ma-innen, sicht-ma-planspiel | après ns-3 ; même sort que ns-1…3 sur la nouvelle n (PLANSPIEL-3) | conflit — sans ns-1, ns-2, ns-3 (ne passe pas) ; limité à : sicht-ma-innen.test.js, sicht-ma-planspiel.test.js (le reste s'applique) | conflit — sans ns-1, ns-2, ns-3 (ne passe pas) ; limité à : sicht-ma-innen.test.js, sicht-ma-planspiel.test.js (le reste s'applique) |
| 28 | — | `besoins/stil-cle/fusion-zugang-c1-resolution.diff` | c2-essai-n-plus-1219 @830bb310fd (3c916207e1) | Résolution de conflit pour fusionner c2-zugang-c1 sur n (pas un patch autonome) | zugang-1219 7/7 | à la fusion de reprise/c2-zugang-c1-1219 / c2-stil-cle-1219 | texte (à fondre) — pas un patch autonome (à fondre / résolution de fusion) | texte (à fondre) — pas un patch autonome (à fondre / résolution de fusion) |
| 29 | — | → kc-m | — | F37 (version pose-l) — sur n : ni l'une ni l'autre version ne s'applique, à rebaser | voir kc-m | c2-audit-revue-1219 | voir la ligne d'origine | voir la ligne d'origine |
| 30 | — | `besoins/f55/01-signale-chat-problem.patch` | c2-a54-1219 @dc1bca2297 (ab0fdae686) | F55 : planspiel lesen/signale.js EREIGNIS_ALT + chat_problem sous zwilling:chat_ereignis_1219 (AUS → weg) — ZONE PLANSPIEL | signale.test 1 rouge → 27/27 ; 28/29 lecteurs (lot6 préexistant) | après 503600 (dans n) ; l'un OU l'autre avec f55-s | s'applique | sans objet (déjà posé) |
| 31 | — | `besoins/f55-signale/01-f55-signale-503600.patch` | c2-patchs-en-chaine-1219 @d22dca66a7 (8742386ffa) | F55 variante banc seul : signale.test nomme 503600 (SPAETER), la référence d'hier reste 170000 | signale.test | DOUBLON de f55-01 (même rouge) : l'un OU l'autre | **ALTERNATIVE à f55-01** (mesuré : s'applique) | **ALTERNATIVE à f55-01** (mesuré : conflit — limité à : signale.test.js (le reste s'applique)) |
| 32 | — | `besoins/paie-jsx-n/1-lage-port-sur-n.patch` | c2-patchs-en-chaine-1219 @d22dca66a7 (8742386ffa) | 1-lage-port reposé sur n (EN-CHAINE-N : montages-c2 contexte 7c62bc90a8, empreintes relevées sur n) | lage-rechnen-gleich-1219 (empreintes n) | LOT EN-CHAINE-N (non touché ici) ; remplace pj-1 sur n | s'applique | s'applique (3way) |
| 33 | — | `besoins/168-purete/19-echt-neuberechnen-pur.patch` | c2-168-appelant-1219 @1e0c4e75f3 (b30bb7cef4) | Raccord 19 version pure (neuBewertung168 n'importe que vertraege.js ; pose par neuberechnenEinrichten) = rc-19 + 19bis | purete-168-1219 (609 cas × 6 × 4), zeit.test | APRÈS dn-00 ; REMPLACE rc-19 (ou : rc-19 puis p168b, même arbre) | conflit — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; limité à : neuberechnen-1219.test.js (le reste s'applique) | s'applique — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule |
| 34 | — | `besoins/168-purete/19bis-echt-pose.patch` | c2-168-appelant-1219 @1e0c4e75f3 (b30bb7cef4) | La ligne de pose seule, à la suite de rc-19 | idem | après rc-19 ; PAS avec p168 | conflit — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; sans rc-04, rc-19 (ne passe pas) ; limité à : echt.js (le reste s'applique) | s'applique — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; sans rc-04 (ne passe pas) |
| 35 | — (ne pas poser) | `besoins/delta-n/d1-pilot-vergleich-tag.patch` | c2-corrige-delta-n-1219 @a463b2d3c3 (a463b2d3c3) | D-1 : la carte Pilot compare V1/V2 par anschluss/vergleichTag.js (lauf + echteVerdikte), LAUF_LESER +1 | relecture-delta-n-1219 D-1 (it.fails → it), vergleich-r11 ③ | sur c2-essai-n-plus-1219 + I64 2e03e0c140 (ou une tête qui les contient) | **NE PAS POSER : essais c2-essai-n-plus-* arrêtés (C1 ne prend que des branches « correctif seul »)** (mesuré : conflit — fusion en conflit : reprise/c2-essai-n-plus-1219 → mesuré sur la tête seule ; limité à : relecture-delta-n-1219.test.jsx, vergleich-r11-1219.test.js, echt.js (le reste s'applique)) | **NE PAS POSER : essais c2-essai-n-plus-* arrêtés (C1 ne prend que des branches « correctif seul »)** (mesuré : conflit — fusion en conflit : reprise/c2-essai-n-plus-1219 → mesuré sur la tête seule ; limité à : sicht.js, relecture-delta-n-1219.test.jsx, vergleich-r11-1219.test.js, echt.js (le reste s'applique)) |
| 36 | — | `besoins/defauts-essai-n/1-fiches-profil-compte1.patch` | c2-bancs-uniques-1219 @d6e8e83f61 (8af77792f2) | Les 2 lignes **Profil** de concept-v2-parallel-1218 et concept-v2-vertraege-echt-1218 (dernier rouge de pilot-173-174 ; D4) | pilot-173-174 ① | aucune | s'applique | conflit — limité à : concept-v2-parallel-1218.md, concept-v2-vertraege-echt-1218.md (le reste s'applique) |
| 37 | — | `besoins/defauts-essai-n/2-fiche-bestaetigung-rueckweg-compte1.patch` | c2-bancs-uniques-1219 @d6e8e83f61 (8af77792f2) | Fiche concept-v2-bestaetigung-verantwortlich-1219 : ligne Rückweg | c2-fichen/pruefen | aucune | s'applique | conflit — limité à : concept-v2-bestaetigung-verantwortlich-1219.md (le reste s'applique) |
| 38 | — | `besoins/defauts-essai-n/3-porte-zwilling-sicht-compte1.patch` | c2-bancs-uniques-1219 @d6e8e83f61 (477f40eaea) | sicht-1218 ④ : porte anschluss/zwillingTor.js pour ansicht/zwilling/echt.js et reel.js | zwilling-tor-1219 (neuf), sicht-1218 | APRÈS dn-00 ; ALTERNATIVE à rp-01 + rp-02 (même rouge) : l'une OU l'autre | **ALTERNATIVE à rp-01/rp-02** (mesuré : conflit — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; limité à : reel.js (le reste s'applique)) | **ALTERNATIVE à rp-01/rp-02** (mesuré : conflit — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; limité à : sicht.js, reel.js (le reste s'applique)) |
| 39 | 14.5 | `besoins/annexe-profils/01-profils-A.patch` | c2-annexe-profils-1219 @c225985c2e (89d8b213f6) | 22 lignes **Profil** prouvées par le code (classe A de l'annexe 1) — que des ajouts, ligne 3 de chaque fiche | pruefen --alle --check --offen | après fp-00…03 (+ générés régénérés) | s'applique | s'applique — sans fp-02 (ne passe pas) |
| 40 | — | `besoins/annexe-profils/02-generes.patch` | c2-annexe-profils-1219 @c225985c2e (89d8b213f6) | Générés : offen-pose-n.json (22 Profil en moins), fichenIndex.json | idem | après ap-01 ; ou régénérer par script | conflit — limité à : offen-pose-n.json, fichenIndex.json (le reste s'applique) | conflit — sans fp-02 (ne passe pas) ; limité à : offen-pose-n.json, fichenIndex.json (le reste s'applique) |
| 41 | — | `besoins/sql-correctifs-n/01-F40-S1-dossier-grund.patch` | c2-patchs-en-chaine-1219 @d22dca66a7 (8742386ffa) | F40 S1 régénéré sur n (d740) par EN-CHAINE-N (lot en cours, non touché ici) | voir branche c2-patchs-en-chaine-1219 | REMPLACE sql-01 sur n | conflit — limité à : f40-s1-dossier-grund-pglite.test.js, g6-inverse-gardes-1204-pglite.test.js, vertretung-pglite.test.js, f40-s1-grund.test.js, speicher.js (le reste s'applique) | conflit — limité à : f40-s1-dossier-grund-pglite.test.js, g6-inverse-gardes-1204-pglite.test.js, vertretung-pglite.test.js, f40-s1-grund.test.js, speicher.js (le reste s'applique) |
| 42 | — | `besoins/sql-correctifs-n/02-F40-S2-r10-schicht-offen.patch` | c2-patchs-en-chaine-1219 @d22dca66a7 (8742386ffa) | F40 S2 régénéré sur n (d740) par EN-CHAINE-N (lot en cours, non touché ici) | voir branche c2-patchs-en-chaine-1219 | REMPLACE sql-02 sur n | conflit — sans sqln-01 (ne passe pas) ; limité à : f40-s2-r10-pglite.test.js, g6-inverse-gardes-1204-pglite.test.js, vertretung-pglite.test.js (le reste s'applique) | conflit — sans sqln-01 (ne passe pas) ; limité à : f40-s2-r10-pglite.test.js, g6-inverse-gardes-1204-pglite.test.js, vertretung-pglite.test.js (le reste s'applique) |
| 43 | — | `besoins/sql-correctifs-n/03-F40-S3-l2-konflikt.patch` | c2-patchs-en-chaine-1219 @d22dca66a7 (8742386ffa) | F40 S3 régénéré sur n (d740) par EN-CHAINE-N (lot en cours, non touché ici) | voir branche c2-patchs-en-chaine-1219 | REMPLACE sql-03 sur n | conflit — sans sqln-01, sqln-02 (ne passe pas) ; limité à : f40-s3-l2-pglite.test.js, g6-inverse-gardes-1204-pglite.test.js, vertretung-pglite.test.js (le reste s'applique) | conflit — sans sqln-01, sqln-02 (ne passe pas) ; limité à : f40-s3-l2-pglite.test.js, g6-inverse-gardes-1204-pglite.test.js, vertretung-pglite.test.js (le reste s'applique) |
| 44 | — | `besoins/sql-correctifs-n/04-F39-B1-ueberwachung-puls.patch` | c2-patchs-en-chaine-1219 @d22dca66a7 (8742386ffa) | F39 B1 régénéré sur n (d740) par EN-CHAINE-N (lot en cours, non touché ici) | voir branche c2-patchs-en-chaine-1219 | REMPLACE sql-04 sur n | conflit — sans sqln-01, sqln-02, sqln-03 (ne passe pas) ; limité à : f39-b1-ueberwachung-pglite.test.js, g6-inverse-gardes-1204-pglite.test.js, vertretung-pglite.test.js (le reste s'applique) | conflit — sans sqln-01, sqln-02, sqln-03 (ne passe pas) ; limité à : f39-b1-ueberwachung-pglite.test.js, g6-inverse-gardes-1204-pglite.test.js, vertretung-pglite.test.js (le reste s'applique) |
| 45 | — | `besoins/sql-correctifs-n/05-F39-B2-marken-serverzeit.patch` | c2-patchs-en-chaine-1219 @d22dca66a7 (8742386ffa) | F39 B2 régénéré sur n (d740) par EN-CHAINE-N (lot en cours, non touché ici) | voir branche c2-patchs-en-chaine-1219 | REMPLACE sql-05 sur n | conflit — sans sqln-01, sqln-02, sqln-03, sqln-04 (ne passe pas) ; limité à : f39-b2-marken-pglite.test.js, vertretung-pglite.test.js (le reste s'applique) | conflit — sans sqln-01, sqln-02, sqln-03, sqln-04 (ne passe pas) ; limité à : f39-b2-marken-pglite.test.js, vertretung-pglite.test.js (le reste s'applique) |
| 46 | — | `besoins/sql-correctifs-n/07-F44-ereignis-frist-vorwaerts.patch` | c2-patchs-en-chaine-1219 @d22dca66a7 (8742386ffa) | F44 régénéré sur n (d740) par EN-CHAINE-N (lot en cours, non touché ici) | voir branche c2-patchs-en-chaine-1219 | REMPLACE sql-07 sur n | conflit — sans sqln-01, sqln-02, sqln-03, sqln-04, sqln-05 (ne passe pas) ; limité à : f44-ereignis-frist-pglite.test.js, 7-ereignis-start-pglite.test.js, g6-inverse-gardes-1204-pglite.test.js, vertretung-pglite.test.js, chat-ereignis-503600-pglite.test.js, material-objekt-1213-pglite.test.js (le reste s'applique) | conflit — sans sqln-01, sqln-02, sqln-03, sqln-04, sqln-05 (ne passe pas) ; limité à : f44-ereignis-frist-pglite.test.js, 7-ereignis-start-pglite.test.js, g6-inverse-gardes-1204-pglite.test.js, vertretung-pglite.test.js, chat-ereignis-503600-pglite.test.js, material-objekt-1213-pglite.test.js (le reste s'applique) |
| 47 | 4 | `besoins/langsam-n/P5n-innen-parallel-sur-n.patch` | c2-index-besoins-1219 @0b91e62c81 (deaf1006f7) | Variante n de LANGSAM P5 (même effet : la vue du domaine part avec son lecteur ; table des vues préchargée) — contexte MONTAGES de n — ZONE PLANSPIEL | innen-1218 13, innen-motor-1218 21, innen-browser-1218 8 (+1 skipIf RELEVES), planspiel-1215 14, planspiel-1215-browser 5, garde-aus-octet ×4, keine-paie 345, garde-statique 4 ; UTC et Berlin ; mesures langsam-n/ | ordre LANGSAM sur n : P2 (3way) → P1 + garde → ls-p5n → ls-p4n → P7 (chaîne vérifiée) | conflit — limité à : appDaten.jsx, innenMotor.jsx (le reste s'applique) | **CONFLIT sur 18ee6e1b94 : à rebaser par le lot d'origine (fichiers bougés chez C1)** (mesuré : conflit — limité à : appDaten.jsx, innenMotor.jsx (le reste s'applique)) |
| 48 | 5 | `besoins/langsam-n/P4n-pupitre-gen-sur-n.patch` | c2-index-besoins-1219 @0b91e62c81 (62ba97da92) | Variante n de LANGSAM P4 (pupitre.gen.json et ausfuehren.js par import() ; relevé lu en parallèle de pultRohLesen, que la Zentrale E6 garde tel quel) — ZONE PLANSPIEL | pupitre-1217 10, -motor 13, -regeln 17, -stopp 8, lesen-pur-1218 4, zentrale 9, zentrale-ansicht 5, stufe-v1-pglite 22, keine-paie 345, garde-statique 4 ; stufe-v1 1 rouge PRÉEXISTANT sur n nu (liste identique) ; mesures langsam-n/ | après ls-p5n (indépendants, aucun fichier commun) | conflit — sans ls-p5n (ne passe pas) ; limité à : pupitreDaten.js (le reste s'applique) | s'applique — sans ls-p5n (ne passe pas) |
| 49 | 7 | `besoins/garde-cycles/01-fix403-paresseux-stammdatenTabellen.patch` | c2-garde-cycles-1219 @2befb5fa92 (f6aa71ae57) | Cycle lage · init_plausibilitaet → init_logic$17 : stammdatenTabellen importe fix403 paresseusement (await import) | c2-cycles/cycles-scenes-1219 9/9 (liste des cas connus vidée), fix-403-client, 14 bancs stammdatenTabellen | aucune (garde de reprise/c2-garde-cycles-1219) | s'applique | s'applique |
| 50 | 8 | `besoins/en-chaine-n2/01-stil-aria-disabled.patch` | c2-patchs-en-chaine-1219 @d22dca66a7 (d22dca66a7) | EN-CHAINE-N2 01 (= bm-01) : règle aria-disabled hors clé, sur n | stil-ohne-schluessel 5/5 | ordre 01 → 02 → 03 (git am) ; doublon de bm-01 sur n | s'applique | **SANS OBJET sur 18ee6e1b94 : déjà dans la tête (apply -R)** (mesuré : sans objet (déjà posé)) |
| 51 | 9 | `besoins/en-chaine-n2/02-lage-port-sur-n2.patch` | c2-patchs-en-chaine-1219 @d22dca66a7 (d22dca66a7) | EN-CHAINE-N2 02 : lageRechnenPort, empreintes régénérées sur n (HTML avant/après identiques) | lage-rechnen-gleich-1219, montages-c2-1219 | après n2-01 ; remplace pj-n / pj-1 sur n | s'applique | s'applique (3way) — sans n2-01 (ne passe pas) |
| 52 | 10 | `besoins/en-chaine-n2/03-595600-commentaire-r33.patch` | c2-patchs-en-chaine-1219 @d22dca66a7 (d22dca66a7) | EN-CHAINE-N2 03 : migration 595600, commentaire « sous sa propre clé V2 » (corps et inverse inchangés) | r33-recette-pglite 3/5 → 5/5 | après n2-02 | s'applique | **SANS OBJET sur 18ee6e1b94 : repris par C1 — 595600:4 dit « clé client v2_zwei_tabs_c2_1219 » ; r33-recette-pglite 5/5 sur la tête nue** (mesuré : conflit — sans n2-01 (ne passe pas) ; limité à : 20261218595600_zwilling_ereignis_frist_vorwaerts.sql (le reste s'applique)) |
| 53 | 11 | `besoins/rouges-poses-pures/01-zone-interdite-warum-echt-mz.patch` | c2-rouges-poses-pures-1219 @2d4293adfa (9f81ae4244) | warum-1218 ⑥, ecrans-echt-1218 ⑤, mz-1218 ⑥ : App.jsx comparé sans ses compléments nommés | attendu 14/14, 21/21, 29/29 — NON PROUVÉ par c2 (zone interdite), preuve au compte 1 | aucune | s'applique | **SANS OBJET sur 18ee6e1b94 : repris par C1 — fusion 136 (9f4a02591a) ; warum-1218 15/15, ecrans-echt-1218 22/22, mz-1218 30/30 sur la tête nue** (mesuré : conflit — limité à : warum-1218.test.jsx, ecrans-echt-1218.test.jsx, mz-1218.test.jsx (le reste s'applique)) |
| 54 | 12 | `besoins/rouges-poses-pures/02-hors-zone-rueckbau-ecrans172.patch` | c2-rouges-poses-pures-1219 @2d4293adfa (9f81ae4244) | hotfix-wochenplan-1215/rueckbau.js retire les compléments nommés (6 bancs 1215) + ecrans-172-1217 ⑤ | PROUVÉ UTC et Berlin (pose n pure et m) | aucune ; vaut aussi pour m | s'applique | **SANS OBJET sur 18ee6e1b94 : repris par C1 — 276014a48f ; ecrans-172-1217 rouge pour une AUTRE cause (V2Krise.jsx:15 « supabase », A61)** (mesuré : conflit — limité à : ecrans-172-1217.test.jsx (le reste s'applique)) |
| 55 | 13 | `besoins/rouges-poses-pures/03-banc-chiffres-einsatz-f16.patch` | c2-rouges-poses-pures-1219 @2d4293adfa (2d4293adfa) | chiffres-einsatz-1215 : compléments F16/F29 nommés (useC2Quellen.js 144 lignes) | chiffres-einsatz-1215 | après rpp-02, avec la branche c2-rouges-poses-pures (useC2Quellen.js) | s'applique | s'applique (3way) — sans rpp-02 (ne passe pas) |
| 56 | 14 | `besoins/rouges-poses-pures/04-banc-terrain-app.patch` | c2-rouges-poses-pures-1219 @2d4293adfa (2d4293adfa) | terrain-1218 : App.jsx via appOhneErgaenzungen | terrain-1218 | avec _appErgaenzungen.js de la branche c2-rouges-poses-pures | s'applique | **SANS OBJET sur 18ee6e1b94 : repris par C1 — c20cacb520 ; terrain-1218 25/25 sur la tête nue** (mesuré : conflit — limité à : terrain-1218.test.jsx (le reste s'applique)) |
| 57 | 15 | `besoins/annexe-profils/03-profils-B-vers-A.patch` | c2-annexe-profils-1219 @c225985c2e (62cfa0e3a4) | 66 lignes **Profil** de la classe B prouvées et passées en A (annexe I75) — que des ajouts aux fiches | preuves-pruefen.mjs (7329 preuves), pruefen --alle --check --offen | après ap-01/ap-02 ; puis RÉGÉNÉRER (messung-schalter-manifest, zwilling-fichen-index, pruefen --offen-schreiben) puis ap-04 | s'applique — sans ap-02 (ne passe pas) | s'applique — sans fp-02, ap-02 (ne passe pas) |
| 58 | 16 (après régénération) | `besoins/annexe-profils/04-generes.patch` | c2-annexe-profils-1219 @c225985c2e (62cfa0e3a4) | Générés : offen-pose-n.json, fichenIndex.json (après ap-03) | --pruefen des scripts | après ap-03 et la régénération ; ou régénérer par script | conflit — sans ap-02 (ne passe pas) ; limité à : offen-pose-n.json, fichenIndex.json (le reste s'applique) | conflit — sans fp-02, ap-02 (ne passe pas) ; limité à : offen-pose-n.json, fichenIndex.json (le reste s'applique) |
| 59 | 17 (avant --tests) | `besoins/registre/01-fiches-profil-parallel-vertraege.patch` | c2-preuves-registre-n-1219 @70aa71a330 (0b50836aed) | Lignes **Profil** de concept-v2-parallel-1218 et concept-v2-vertraege-echt-1218 (pilot-173-174 16/17 → 17/17) | pilot-173-174 17/17 UTC+Berlin ; registre tests-c2-{utc,berlin}.txt (68 bancs) | AVANT registre --tests ; même effet que de-1 (l'un OU l'autre) | s'applique | **CONFLIT sur 18ee6e1b94 : à rebaser par le lot d'origine (fichiers bougés chez C1)** (mesuré : conflit — limité à : concept-v2-parallel-1218.md, concept-v2-vertraege-echt-1218.md (le reste s'applique)) |
| 60 | — | `besoins/appelants-a/01-assistent-rahmen.patch` | c2-appelants-a-1219 @9534a7b60c (9534a7b60c) | A5 : le cadre 15.3 affiché par Josan (anschluss/assistent.js via gedaechtnis/rahmenLeser.js) | raccord-rahmen-a5-1219 2/2, lot5-signale-assistent-1218 17/17 | avec la branche c2-appelants-a-1219 (rahmenLeser.js) | s'applique | s'applique |
| 61 | — | `besoins/defauts-essai-n/04-warum-dossier-aus-base.patch` | c2-bancs-uniques-1219 @d6e8e83f61 (16a26fc6fb) | Base de warum-dossier-aus-1218 : `<style>` + .v2e-knopf[aria-disabled] (+33 octets, 76a0f941e5) | warum-dossier-aus-1218 | aucune | s'applique | s'applique |
| 62 | — | `besoins/vague6/01-innenMotor-quellen-wort.patch` | c2-relecture-vague6-1219 @e319c59dc6 (ade899d1e0) | V6-2 : un mot pour autopilotStufen, netzVerlauf, schalter (QUELLEN de innen/ablauf.js) — ZONE PLANSPIEL | montagen-1218 ④ | avec n° 47 | conflit — limité à : innenMotor.jsx (le reste s'applique) | conflit — limité à : innenMotor.jsx (le reste s'applique) |
| 63 | — | `besoins/vague6/02-banc-it-fails-ohne-ablauf-leser.patch` | c2-relecture-vague6-1219 @e319c59dc6 (ade899d1e0) | V6-1 : banc (it.fails) des 6 types sans Ablauf sans lecteur — ZONE PLANSPIEL | vague6-ohne-ablauf-leser-1219 | avant v6-03 | s'applique | s'applique |
| 64 | — | `besoins/vague6/03-sechs-leser-ohne-ablauf.patch` | c2-relecture-vague6-1219 @e319c59dc6 (e319c59dc6) | V6-1 : 6 lecteurs pour les types sans Ablauf, sous leurs clés (signalOhneAblauf.js) — ZONE PLANSPIEL | signal-ohne-ablauf, vague6-ohne-ablauf-6-1219 | après v6-02 | conflit — limité à : planspiel-innen-signale-ohne-ablauf-1218.md, signal-ohne-ablauf.test.js, signalOhneAblauf.js, signale.js (le reste s'applique) | sans objet (déjà posé) |
| 65 | — | `besoins/fiches-empfehlung/01-audit-terrain-empfehlung.patch` | c2-rueckweg-fiches-1219 @642784811d (642784811d) | Fiche concept:v2_audit_terrain_1218 : « Empfehlung: an » (PROPOSITION à valider par V2-TERRAIN) + Rückweg | c2-fichen/pruefen | si V2-TERRAIN confirme « an » | s'applique | s'applique |
| 66 | — | `besoins/rueckweg-fiches/01-fiches-fix-compte1.patch` | c2-rueckweg-fiches-1219 @642784811d (68fca61b00) | Fiches fix-* A16, A20, A39 du compte 1 : Rückweg (app identique, rien en base) | c2-fichen/pruefen 6/7 → 7/7 | aucune | conflit — limité à : fix-planspiel-namen-recht-1219.md, fix-quellen-widerspruch-1219.md, fix-schluss-veraltet-1219.md (le reste s'applique) | s'applique |
| 67 | — (ne pas poser) | `besoins/rueckweg-fiches/02-alarm-vorrang-c2-corrige-delta-n.patch` | c2-rueckweg-fiches-1219 @642784811d (68fca61b00) | Fiche alarm-vorrang-1219 (c2-corrige-delta-n) : « app identique » | c2-fichen/pruefen | avec c2-corrige-delta-n-1219 | **NE PAS POSER : alarm_vorrang doublon d'I94, accepté par C1 (n°114)** (mesuré : conflit — limité à : concept-v2-alarm-vorrang-1219.md (le reste s'applique)) | **NE PAS POSER : alarm_vorrang doublon d'I94, accepté par C1 (n°114)** (mesuré : conflit — limité à : concept-v2-alarm-vorrang-1219.md (le reste s'applique)) |
| 68 | 18 | `besoins/rouges-tete/01-lot6-apptor-chathost.patch` | c2-besoins-rouges-tete-1219 @2d2841c7e3 (2d2841c7e3) | lot6-konvergenz : supabase.js et FaulerBildschirm.jsx → kern/appTor.js (A61), useC2Quellen → chatHost (banc seul) | lot6-konvergenz-1218 9/10 → 10/10, zeit 33/33 | aucune (I126) | conflit — limité à : lot6-konvergenz-1218.test.js (le reste s'applique) | s'applique |
| 69 | 19 | `besoins/rouges-tete/02-zeit-audit13-widerspruchLage.patch` | c2-besoins-rouges-tete-1219 @2d2841c7e3 (2d2841c7e3) | zeit-audit13 ⑥ : quellen/widerspruchLage.js permis comme importeur d'audit13 (banc seul) | zeit-audit13-1219 | MÊME LIGNE que reprise/c2-seul-zeitband-1219 (940368998b) : garder les deux exceptions — version fusionnée prouvée : besoins/index-chaine/rt-02-zeitband-fusion.diff (I130) | conflit — limité à : zeit-audit13-1219.test.js (le reste s'applique) | s'applique |
| 70 | 20 | `besoins/defauts-c1/01-paie-code-casse.patch` | c2-patchs-c1-defauts-1219 @0800c4e915 (0800c4e915) | chiffres-einsatz ⑤ : la garde de paie devient sensible à la casse ([lL]ohn|LOHN) — signalOhneAblauf n'est pas de la paie | chiffres-einsatz-1215 19/20 → 20/20, paie-code-casse-1219 3/3, paie-code-temoin 2/2 | aucune (I123) | s'applique | s'applique |
| 71 | 21 | `besoins/rouges-n2-neufs/01-ergebnis-garde-ohne-baenke.patch` | c2-rouges-n2-neufs-1219 @31288db696 (31288db696) | ergebnis-1218 ① (E7/F12) : le garde des importeurs ne descend plus dans __tests__ (zone interdite) | ergebnis-1218 4/5 → 5/5, contre-épreuve | aucune (I101) | s'applique | s'applique |
| 72 | 22 | `besoins/rouges-n2-neufs/02-pt409-statt-40001-entscheidung-selbst.patch` | c2-rouges-n2-neufs-1219 @31288db696 (31288db696) | wortlaut-532 ⑪ : 3 RPC (580000, 590000) lèvent PT409 au lieu de 40001 (CPU 21.10) — migration 20261219506300 + inverse, clients | wortlaut-532-stammdaten-fiche 16/17 → 17/17, pt409-statt-40001 4/4, g6-inverse-gardes 10/10, vertretung-pglite 24/24 | après sqln-01…07 (plage 5063xx) | conflit — limité à : g6-inverse-gardes-1204-pglite.test.js (le reste s'applique) | s'applique |
| 73 | 23 | `besoins/saut-m-n/01-inverse-581000-spur.patch` | c2-saut-m-vers-n-1219 @68b2b68a71 (68b2b68a71) | inverse 581000 : garder les ordres « rueckgaengig_laeuft » dans zwilling_auftraege_laeuft_vorher avant de les rabattre (F48) | saut-exerce-pglite (audit/bancs-saut-m-n) | aucune ; (a)/(b) à trancher par C1 (I118) | s'applique | s'applique |
| 74 (fac.) | 24 (facultatif) | `besoins/saut-m-n/02-581000-not-valid.patch` | c2-saut-m-vers-n-1219 @68b2b68a71 (68b2b68a71) | 581000 : contrainte NOT VALID + lock_timeout, VALIDATE dans 20261218581001 (fichiers .sql du dossier, à copier) | saut-exerce-pglite banc V | AVEC les deux .sql 581001 (migration + inverse) ; listes NACH/SANS_AUCH à suivre | s'applique | s'applique |
| 75 | 27.5 (après ap-05s, refait par reste.py) | `besoins/fiches-reste/01-fiches-compte1.patch` | c2-seul-fiches-reste-1219 @43dace724e (43dace724e) | 18 fiches du compte 1 au format §2bis ; 2 clés fausses (plan-woche-archivieren, autopilot-planung) | c2-fichen/pruefen | avec reprise/c2-seul-fiches-reste-1219 ; relire concept-v2-buero-listen (Empfehlung) (I125) | conflit — limité à : concept-v2-buero-listen-1219.md, fix-planspiel-namen-recht-1219.md, fix-quellen-widerspruch-1219.md, fix-schluss-veraltet-1219.md, fix-v2-dossier-garde-1219.md, fix-v2-eskalation-katalog-1219.md, fix-v2-leitung-kennung-1219.md, fix-v2-signal-domaenen-1219.md, fix-v2-signal-was-text-1219.md, perf-planspiel-vorladen-1219.md, planspiel-ablauf-innen-1218.md (le reste s'applique) | s'applique |
| 76 | 27.6 (régénérer les générés) | `besoins/fiches-reste/02-generes.patch` | c2-seul-fiches-reste-1219 @43dace724e (43dace724e) | fichenIndex / schalterManifest régénérés après fr-01 | c2-fichen/pruefen | après fr-01 ; en cas de conflit : régénérer par les scripts | conflit — sans fr-01 (ne passe pas) ; limité à : schalterManifest.json, fichenIndex.json (le reste s'applique) | conflit — limité à : schalterManifest.json, fichenIndex.json (le reste s'applique) |
| 77 | 27 | `besoins/annexe-profils/05-profils-serveur-stichprobe.patch` | c2-annexe-profils-1219 @c225985c2e (c225985c2e) | 10 lignes Profil tirées de la garde SQL (I110) | preuves-pruefen | après ap-04 | s'applique — sans ap-02, ap-04 (ne passe pas) | s'applique — sans fp-02, ap-02, ap-04 (ne passe pas) |
| 78 (fac.) | 28 (proposition) | `besoins/annexe-profils/05-ohne-wirkung-vorschlag.patch` | c2-annexe-profils-1219 @c225985c2e (c225985c2e) | 7 lignes Profil « ohne Wirkung » / « kein Profil » — PROPOSITION à relire | — | après ap-05s | s'applique — sans ap-02, ap-04 (ne passe pas) | **CONFLIT sur 18ee6e1b94 (planspiel-ablauf-innen, planspiel-liste, zwilling-verteilung) : proposition à refaire** (mesuré : conflit — sans fp-02, ap-02, ap-04 (ne passe pas) ; limité à : planspiel-ablauf-innen-1218.md (le reste s'applique)) |
| 79 | 29 (après régénération) | `besoins/annexe-profils/05-generes.patch` | c2-annexe-profils-1219 @c225985c2e (c225985c2e) | offen-pose-n.json régénéré (17 manques Profil en moins) | — | après ap-05s (+ ap-05o) | conflit — sans ap-02, ap-04 (ne passe pas) ; limité à : offen-pose-n.json (le reste s'applique) | conflit — sans fp-02, ap-02, ap-04, ap-05o (ne passe pas) ; limité à : offen-pose-n.json (le reste s'applique) |
| 80 | — | `besoins/audit-final-reste/01-signale-audit12-zyklus.patch` | c2-besoins-audit-final-1219 @636453fdb2 (636453fdb2) | anschluss/signale.js : ereignisseRejeu avant dossiersBilden, signaleNachAudit12, abschluss (sous clé AUS) | voir LISEZ-MOI I120 | APRÈS la fusion de reprise/c2-seul-zyklus-traeger-1219 | s'applique | s'applique |
| 81 | 30 | `besoins/audit-final-reste/02-quellenband-zustaendig.patch` | c2-besoins-audit-final-1219 @636453fdb2 (636453fdb2) | QuellenBand : « Zuständig für den Wochenplan: Einsatzleitung » (un profil, sous clé AUS) | voir LISEZ-MOI I120 | aucune | s'applique | s'applique (3way) |
| 82 | — | `besoins/a54/01-a06-5-lage.patch` | c2-besoins-rouges-tete-1219 @2d2841c7e3 (aae4a12beb) | A06-5 : V2LageVoll « überfällig seit … · zuständig unbekannt » (clé AN), à l'octet AUS | lage-a54-1219 3/3, lage-voll-1218 17/17 | APRÈS reprise/c2-seul-a54-appelants-1219 | s'applique | s'applique |
| 83 | — | `besoins/a54/02-5-3-audit16.patch` | c2-besoins-rouges-tete-1219 @2d2841c7e3 (aae4a12beb) | 5.3 : anschluss/audit16.js (zone interdite) | audit16-a54-1219 2/2, audit16-1218 11/11 | après a54-01 | s'applique | s'applique |
| 84 | — | `besoins/a54/03-audit54-liste-appelants.patch` | c2-seul-a06-6-1219 @502ebd7a4f (502ebd7a4f) | audit54.test : la liste des appelants permis gagne audit16 et V2LageVoll | audit54 17/17 | après a54-01, a54-02 ; EXIGE aussi reprise/c2-seul-a06-6-1219 (V2Tafel dans la liste) | s'applique | s'applique |
| 85 (fac.) | — | `besoins/audit-10-4/01-banc-host.patch` | plan-1217 @071b8fed50 (b5b9ff1976) | banc Chromium 10.4 : la clé suite AN prouvée (facultatif : sans lui le banc reste vert) | banc chromium 10.4 7/7 | AVEC reprise/c2-seul-audit-10-4-1219b (I112) — sa fusion sur 18ee6e1b94 est en CONFLIT (HeuteZuerst.jsx:22, akteur.js de C1) : branche à rafraîchir | s'applique | conflit — fusion en conflit : reprise/c2-seul-audit-10-4-1219b → mesuré sur la tête seule ; limité à : heute-zuerst-host-1219-chromium.test.js (le reste s'applique) |
| 86 | 31 | `besoins/choix-tor/01-choix-par-anfrageTor.patch` | plan-1217 @071b8fed50 (cd423299dc) | faisable-1219 l.168 : l'écran choix passe par anfrageTor.js (option 1, liste fermée) | faisable-1219, c2-maquette-choix | décision C1 (option 1) (I105) | s'applique | s'applique (3way) |
| 87 | 32 | `besoins/lookbehind-gen/01-gen-vor-gruppe.patch` | plan-1217 @071b8fed50 (cd423299dc) | fiche.gen.json#verboten : préfixe vor-Gruppe au lieu du préfixe consommant (régression de notre patch 03 du n°78) | lookbehind-gen-gleich-1219 0/5 → 5/5 | puis régénérer : node scripts/planspiel-1215/fiche-auszug.cjs --nur-verboten (I105) | conflit — limité à : ohne-lookbehind.cjs (le reste s'applique) | s'applique |
| 88 | 9.1 (avec n2-02) | `besoins/index-chaine/n2-02b-keine-paie-cliquet.patch` | c2-index-besoins-1219b @f310a4b4a7 (f310a4b4a7) | keine-paie : V2LageKopf.jsx et V2LageVoll.jsx retirés de ROUGE_JSX_19_12 (n2-02 les libère de la paie ; le cliquet l'exige) | keine-paie 428/431 → 430/431 (reste zweiterStand, préexistant) | AVEC n2-02 (sans lui : rouge voulu du cliquet) (I130) | conflit — limité à : keine-paie.test.js (le reste s'applique) | s'applique |
| 89 | 27.5 (remplace fr-01 si ap-05s est posé) | `besoins/index-chaine/fr-01-sur-ap05s.patch` | c2-index-besoins-1219b @f310a4b4a7 (f310a4b4a7) | fr-01 refabriqué par reste.py APRÈS ap-05s : mêmes lignes ajoutées (diff des « + » triés = vide) | c2-fichen/pruefen | après ap-05s ; l'un OU l'autre avec fr-01 (I130) | conflit — limité à : concept-v2-buero-listen-1219.md, fix-planspiel-namen-recht-1219.md, fix-quellen-widerspruch-1219.md, fix-schluss-veraltet-1219.md, fix-v2-dossier-garde-1219.md, fix-v2-eskalation-katalog-1219.md, fix-v2-leitung-kennung-1219.md, fix-v2-signal-domaenen-1219.md, fix-v2-signal-was-text-1219.md, perf-planspiel-vorladen-1219.md, planspiel-ablauf-innen-1218.md (le reste s'applique) | s'applique |
| 90 | 27.7 | `besoins/index-chaine/fr-03-a53-rueckweg.patch` | c2-index-besoins-1219b @f310a4b4a7 (f310a4b4a7) | fiche fix-v2-a53-rueckweg-1219 (C1, 283cdf3072) au format §2bis : Rückweg « app identique » + rien en base, valeurs par défaut | pruefen 6/7 → 7/7 (avec c2-seul-fiches-reste) | avec reprise/c2-seul-fiches-reste-1219 (I130) | conflit — limité à : fix-v2-a53-rueckweg-1219.md (le reste s'applique) | s'applique |
| 91 | — | `besoins/index-chaine/rt-02-zeitband-fusion.diff` | c2-index-besoins-1219b @f310a4b4a7 (f310a4b4a7) | Résolution prouvée rt-02 × c2-seul-zeitband : la ligne ⑥ garde widerspruchLage ET V2ZeitBand | zeit-audit13-1219 10/10 (UTC, Berlin) | à la fusion de reprise/c2-seul-zeitband-1219 après rt-02 (I130) | texte (à fondre) — pas un patch autonome (à fondre / résolution de fusion) | texte (à fondre) — pas un patch autonome (à fondre / résolution de fusion) |
<!-- /c2-index:pose-n -->

## 4. Hors pose : outils et branches du compte 2

<!-- c2-index:hors-pose -->
| # | patch | source | but | base | statut sur la base |
|---|---|---|---|---|---|
| 1 | `besoins/manifeste-v2/03-c2-allumage-pruefen.patch` | c2-manifeste-v2-1219 @2cbe0c2900 (9d47c1a84b) | Outil ALLUMAGE : compte les clés comme le collecteur patché | `reprise/c2-allumage-ordre-1219` | s'applique |
| 3 | `besoins/zielUebung-sucheFuer.patch` | c2-petits-correctifs-1219 @b7684880d0 (b7684880d0) | zielUebung → sucheFuer() (version prouvée sur c2-integration) — avec la fusion c2 ; sinon zu-02m | `reprise/c2-integration-1219` | s'applique |
| 4 | `besoins/ziel-haus-1219-exclusion.patch` | c2-petits-correctifs-1219 @b7684880d0 (b7684880d0) | Banc ziel-haus-1219 : exclusion de zielUebung.js retirée | `reprise/c2-integration-1219` | s'applique |
| 5 | `besoins/langsam/P3-innen-import-NE-PAS-APPLIQUER.patch` | c2-patchs-langsam-1219 @2afa5af7ce (82d1efe7b0) | LANGSAM P3 : NE PAS APPLIQUER (+0,8 s mesuré) — gardé pour la preuve | `reprise/pose-1218-m` | **NE PAS POSER : +0,8 s mesuré (LANGSAM P3)** (mesuré : s'applique) |
| 6 | `besoins/paie-jsx/1-c2-sorties-faul-supabase.patch` | c2-403-relance-n2-1219 @258c99bea4 (ccaea04456) | paie-jsx : les 6 dernières sorties c2 (FaulerBildschirm, supabaseKarte.js) — 11 écrans libérés | `reprise/c2-paie-jsx-1219` | s'applique |
| 7 | `besoins/paie-jsx/2-lage-port-T4.patch` | c2-403-relance-n2-1219 @258c99bea4 (ccaea04456) | paie-jsx T4 : lageRechnenPort (V2LageKopf, V2LageVoll) — même port que pj-1 / pj-m / pj-n | `reprise/c2-paie-jsx-1219` | s'applique |
| 8 | `besoins/paie-jsx/9-keine-paie-jsx-DERNIER.patch` | c2-403-relance-n2-1219 @258c99bea4 (ccaea04456) | paie-jsx DERNIER : keine-paie.test.js étendu aux .jsx | `reprise/c2-paie-jsx-1219` | s'applique |
| 2 | `besoins/pose-n/04-recette-pose-n-bekannt-r2-r3.patch` | c2-patchs-pose-n-1219 @e038b136e6 (e038b136e6) | Recette pose n : R2/R3 retirés des constats BEKANNT | `reprise/c2-recette-pose-n-1219` | conflit — limité à : c2-recette-pose-n-1219-chromium.test.jsx (le reste s'applique) |
<!-- /c2-index:hors-pose -->

## 5. Série `besoins/00–16` (C2-BESOINS, F28) : état sur les trois poses

Cette série a été écrite sur pose-l @6a43136fc0, avec les branches c2 citées, ou sur c2-integration. Sur n, la plupart des patchs sont déjà
posés ou ont été remplacés par les raccords. Il reste **05 et 06** (`rechnung_offen`, `auftrag_geaendert`), qui ne sont dans aucune pose : en l et m, ce sont les variantes sg-l et sg-m ;
en n, ils sont bloqués (D12). 14/14b est **sans objet** : le montage est déjà fait autrement dans n (§9 c).

<!-- c2-index:serie-besoins -->
| n° | patch | source | but | branche c2 fusionnée dans la base jetable | l | m | n |
|---|---|---|---|---|---|---|---|
| 00 | `besoins/00-banc-signalplan-cles-c2.patch` | c2-besoins-1219 @6416bc0060 (43bfe069b8) | Banc signalPlan ⑨/⑩ : liste fermée des types C2, chacun sous SA clé | — | s'applique | conflit — limité à : signalPlan-1216.test.js (le reste s'applique) | conflit — limité à : signalPlan-1216.test.js (le reste s'applique) |
| 01 | `besoins/01-signalplan-c2-signale-vague1.patch` | c2-besoins-1219 @6416bc0060 (43bfe069b8) | 4 types C2 recopiés dans signalPlan.js | `reprise/c2-signale-1219` | s'applique — fusion en conflit : reprise/c2-signale-1219 → mesuré sur la tête seule | s'applique (3way) — fusion en conflit : reprise/c2-signale-1219 → mesuré sur la tête seule ; sans bs-00 (ne passe pas) | doublon ? — sans bs-00 (ne passe pas) ; déclaration déjà là : T("team_posten_ohne_loesung" |
| 02 | `besoins/02-banc-c2-signale-apres-01.patch` | c2-besoins-1219 @6416bc0060 (43bfe069b8) | Banc signal-eintraege : les 4 types y sont | `reprise/c2-signale-1219` | conflit — fusion en conflit : reprise/c2-signale-1219 → mesuré sur la tête seule ; limité à : signal-eintraege-1219.test.js (le reste s'applique) | conflit — fusion en conflit : reprise/c2-signale-1219 → mesuré sur la tête seule ; sans bs-00 (ne passe pas) ; limité à : signal-eintraege-1219.test.js (le reste s'applique) | **remplacé par rc-21** (mesuré : s'applique — sans bs-00 (ne passe pas)) |
| 03 | `besoins/03-signalplan-v2-pilot-anhalten.patch` | c2-besoins-1219 @6416bc0060 (43bfe069b8) | v2_pilot_anhalten | — | s'applique | s'applique — sans bs-00 (ne passe pas) | doublon ? — sans bs-00 (ne passe pas) ; déclaration déjà là : T("v2_pilot_anhalten" |
| 04 | `besoins/04-signalplan-v2-vergleich-abweichung.patch` | c2-besoins-1219 @6416bc0060 (43bfe069b8) | v2_vergleich_abweichung | — | s'applique | s'applique — sans bs-00 (ne passe pas) | doublon ? — sans bs-00 (ne passe pas) ; déclaration déjà là : T("v2_vergleich_abweichung" |
| 05 | `besoins/05-signalplan-rechnung-offen.patch` | c2-besoins-1219 @6416bc0060 (43bfe069b8) | rechnung_offen | — | s'applique | s'applique — sans bs-00 (ne passe pas) | **BLOQUÉ (D12) ; l/m : sg-l / sg-m** (mesuré : s'applique — sans bs-00 (ne passe pas)) |
| 06 | `besoins/06-signalplan-auftrag-geaendert.patch` | c2-besoins-1219 @6416bc0060 (43bfe069b8) | auftrag_geaendert | — | s'applique | s'applique — sans bs-00 (ne passe pas) | **BLOQUÉ (D12) ; l/m : sg-l / sg-m** (mesuré : s'applique — sans bs-00 (ne passe pas)) |
| 07 | `besoins/07-signalplan-chat-problem.patch` | c2-besoins-1219 @6416bc0060 (43bfe069b8) | chat_problem | — | s'applique | s'applique — sans bs-00 (ne passe pas) | sans objet (déjà posé) — sans bs-00 (ne passe pas) |
| 08 | `besoins/08-signalplan-stammdaten-unvollstaendig.patch` | c2-besoins-1219 @6416bc0060 (43bfe069b8) | stammdaten_unvollstaendig | — | s'applique | s'applique — sans bs-00 (ne passe pas) | sans objet (déjà posé) — sans bs-00 (ne passe pas) |
| 09 | `besoins/09-signalplan-quelle-veraltet.patch` | c2-besoins-1219 @6416bc0060 (43bfe069b8) | quelle_veraltet | — | s'applique | s'applique — sans bs-00 (ne passe pas) | sans objet (déjà posé) — sans bs-00 (ne passe pas) |
| 10 | `besoins/10-registre-cles-1219.patch` | c2-besoins-1219 @6416bc0060 (43bfe069b8) | registre.mjs reconnaît les clés _121x | — | s'applique | s'applique | conflit — limité à : registre.mjs (le reste s'applique) |
| 11 | `besoins/11-ansicht-v2SichtbarFuer.patch` | c2-besoins-1219 @6416bc0060 (43bfe069b8) | schalter.js ré-exporte v2SichtbarFuer | `reprise/c2-pilot-profil-1219` | s'applique — fusion en conflit : reprise/c2-pilot-profil-1219 → mesuré sur la tête seule | s'applique — fusion en conflit : reprise/c2-pilot-profil-1219 → mesuré sur la tête seule | conflit — limité à : schalter-profil-c2-1219.test.js, schalter.js (le reste s'applique) |
| 12 | `besoins/12-quellenband-maxalter.patch` | c2-besoins-1219 @6416bc0060 (43bfe069b8) | QuellenBand lit maxalter.gen.json | `reprise/c2-maxalter-1219` | s'applique | s'applique | conflit — limité à : concept-v2-maxalter-1219.md, QuellenBand.jsx, maxalter-band-1219.test.js, maxAlter.js, maxalter-1219.test.js (le reste s'applique) |
| 13 | `besoins/13-appstand-relecture.patch` | c2-besoins-1219 @6416bc0060 (6416bc0060) | appStand : relecture réussie confirme l'heure | `reprise/c2-maxalter-1219` | s'applique | s'applique | **remplacé par rc-45** (mesuré : s'applique — sans bs-12 (ne passe pas)) |
| 14 | `besoins/14-lage-stammqualitaet.patch` | c2-besoins-1219 @6416bc0060 (6416bc0060) | « Vom Büro zu erfassen » sous la Lage | — | **SANS OBJET : montage déjà fait par C2-MONTAGES-C2 F33 @7c62bc90a8 (stammDazu, stammHost.jsx) — dans n et c2-integration ; m n'a ni le module stammqualitaet ni tafelDazu (vient avec la fusion c2)** (mesuré : conflit — limité à : V2LageKopf.jsx, tafel-1219.test.jsx (le reste s'applique)) | **SANS OBJET : montage déjà fait par C2-MONTAGES-C2 F33 @7c62bc90a8 (stammDazu, stammHost.jsx) — dans n et c2-integration ; m n'a ni le module stammqualitaet ni tafelDazu (vient avec la fusion c2)** (mesuré : conflit — limité à : V2LageKopf.jsx, tafel-1219.test.jsx (le reste s'applique)) | **SANS OBJET : montage déjà fait par C2-MONTAGES-C2 F33 @7c62bc90a8 (stammDazu, stammHost.jsx) — dans n et c2-integration ; m n'a ni le module stammqualitaet ni tafelDazu (vient avec la fusion c2)** (mesuré : conflit — limité à : V2LageKopf.jsx (le reste s'applique)) |
| 14b | `besoins/14b-lage-stammqualitaet-sur-c2-integration.patch` | c2-besoins-1219 @6416bc0060 (6416bc0060) | idem, contexte c2-integration | `reprise/c2-integration-1219` | **SANS OBJET : montage déjà fait par C2-MONTAGES-C2 F33 @7c62bc90a8 (stammDazu, stammHost.jsx) — dans n et c2-integration ; m n'a ni le module stammqualitaet ni tafelDazu (vient avec la fusion c2)** (mesuré : conflit — limité à : V2LageKopf.jsx, tafel-1219.test.jsx (le reste s'applique)) | **SANS OBJET : montage déjà fait par C2-MONTAGES-C2 F33 @7c62bc90a8 (stammDazu, stammHost.jsx) — dans n et c2-integration ; m n'a ni le module stammqualitaet ni tafelDazu (vient avec la fusion c2)** (mesuré : conflit — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; limité à : V2LageKopf.jsx, tafel-1219.test.jsx (le reste s'applique)) | **SANS OBJET : montage déjà fait par C2-MONTAGES-C2 F33 @7c62bc90a8 (stammDazu, stammHost.jsx) — dans n et c2-integration ; m n'a ni le module stammqualitaet ni tafelDazu (vient avec la fusion c2)** (mesuré : conflit — fusion en conflit : reprise/c2-integration-1219 → mesuré sur la tête seule ; limité à : V2LageKopf.jsx (le reste s'applique)) |
| 15 | `besoins/15-signale-zyklus-marken.patch` | c2-besoins-1219 @6416bc0060 (6416bc0060) | v2Signale : markenAusSpuren | `reprise/c2-signale-cycle-1219` | s'applique — fusion en conflit : reprise/c2-signale-cycle-1219 → mesuré sur la tête seule | conflit — fusion en conflit : reprise/c2-signale-cycle-1219 → mesuré sur la tête seule ; limité à : signale.js (le reste s'applique) | **remplacé par rc-22** (mesuré : conflit — limité à : signale.js (le reste s'applique)) |
| 16 | `besoins/16-zusatz-fuehrerscheine.patch` | c2-besoins-1219 @6416bc0060 (6416bc0060) | zusatzLesen : fuhrpark.fuehrerscheine | `reprise/c2-stammqualitaet-1219` | s'applique — fusion en conflit : reprise/c2-stammqualitaet-1219 → mesuré sur la tête seule | s'applique — fusion en conflit : reprise/c2-stammqualitaet-1219 → mesuré sur la tête seule | **remplacé par rc-27** (mesuré : s'applique) |
<!-- /c2-index:serie-besoins -->

## 6. Matrice : chaque patch sur les quatre têtes

<!-- c2-index:matrice -->
| patch | pose-1217-l (prod) @975579de5c | f2434b4a77 (l + hotfix lookbehind) @f2434b4a77 | pose-1218-m @cff1236f3d | n @e1a1bffb40 (tête du brief I79) @e1a1bffb40 | n @436faa2846 (tête d'I108) @436faa2846 | n @18ee6e1b94 (tête du jour, I130) @18ee6e1b94 |
|---|---|---|---|---|---|---|
| sql-04l | s'applique | s'applique | conflit | conflit | conflit | conflit |
| sql-05l | s'applique | s'applique | conflit‡ | conflit‡ | conflit‡ | conflit‡ |
| sql-07l | s'applique | s'applique | conflit‡ | conflit‡ | conflit‡ | conflit‡ |
| js-01 | s'applique | s'applique | s'applique | sans objet (déjà posé) | sans objet (déjà posé) | sans objet (déjà posé) |
| lg-01 | s'applique | s'applique | s'applique | s'applique | sans objet (déjà posé) | sans objet (déjà posé) |
| lg-02 | s'applique | s'applique | s'applique | s'applique | conflit | conflit |
| lg-03 | s'applique | s'applique | s'applique | s'applique | conflit | conflit |
| lg-04 | s'applique | s'applique | s'applique | s'applique | s'applique | s'applique |
| lg-05 | s'applique | s'applique | s'applique | s'applique | s'applique | s'applique |
| sg-l | s'applique | s'applique | conflit | conflit | conflit | conflit |
| bm-01 | conflit | conflit | sans objet (déjà posé) | s'applique | sans objet (déjà posé) | sans objet (déjà posé) |
| bm-02 | conflit‡ | conflit‡ | s'applique | s'applique | sans objet (déjà posé) | sans objet (déjà posé) |
| bm-03 | conflit‡ | conflit‡ | s'applique‡ | s'applique | sans objet (déjà posé)‡ | sans objet (déjà posé)‡ |
| bm-04 | s'applique‡ | s'applique‡ | s'applique‡ | s'applique | sans objet (déjà posé)‡ | sans objet (déjà posé)‡ |
| sql-01 | s'applique | s'applique | s'applique | conflit | conflit | conflit |
| sql-02 | s'applique | s'applique | s'applique | conflit‡ | conflit‡ | conflit‡ |
| sql-03 | s'applique | s'applique | s'applique | conflit‡ | conflit‡ | conflit‡ |
| sql-04 | s'applique | s'applique | s'applique | conflit‡ | conflit‡ | conflit‡ |
| sql-05 | s'applique | s'applique | s'applique | conflit‡ | conflit‡ | conflit‡ |
| sql-01m | conflit | conflit | conflit | conflit | conflit | conflit |
| js-02 | conflit | conflit | s'applique | sans objet (déjà posé) | sans objet (déjà posé) | sans objet (déjà posé) |
| js-03 | conflit | conflit | s'applique | conflit | conflit | conflit |
| js-04 | s'applique | s'applique | s'applique | sans objet (déjà posé) | sans objet (déjà posé) | sans objet (déjà posé) |
| js-05 | conflit | conflit | s'applique | sans objet (déjà posé) | sans objet (déjà posé) | sans objet (déjà posé) |
| js-06 | s'applique | s'applique | s'applique | sans objet (déjà posé) | sans objet (déjà posé) | sans objet (déjà posé) |
| js-07 | conflit | conflit | s'applique | sans objet (déjà posé) | conflit | conflit |
| js-08 | conflit | conflit | s'applique | conflit | conflit | conflit |
| pn-01 | conflit | conflit | s'applique | sans objet (déjà posé) | sans objet (déjà posé) | sans objet (déjà posé) |
| pn-02 | conflit | conflit | s'applique | sans objet (déjà posé) | sans objet (déjà posé) | sans objet (déjà posé) |
| ns-1 | conflit | conflit | s'applique | conflit | conflit | conflit |
| ns-2 | conflit‡ | conflit‡ | s'applique | conflit‡ | conflit‡ | conflit‡ |
| ns-4m | s'applique | s'applique | s'applique | conflit‡ | conflit‡ | conflit‡ |
| mv-01 | conflit | conflit | s'applique | conflit | conflit | conflit |
| mv-02 | conflit | conflit | s'applique | conflit | conflit | conflit |
| kc-m | s'applique (3way) | s'applique (3way) | s'applique | conflit | conflit | conflit |
| zu-02m | conflit | conflit | s'applique | s'applique | s'applique | s'applique |
| sg-m | conflit | conflit | s'applique | conflit | conflit | conflit |
| ls-p2 | conflit | conflit | s'applique | s'applique (3way) | conflit | conflit |
| ls-p1 | s'applique‡ | s'applique‡ | s'applique | s'applique | s'applique‡ | s'applique‡ |
| ls-p1g | s'applique‡ | s'applique‡ | s'applique | s'applique | s'applique‡ | s'applique‡ |
| ls-p5 | conflit‡ | conflit‡ | s'applique | s'applique | conflit‡ | conflit‡ |
| ls-p4 | s'applique‡ | s'applique‡ | s'applique | s'applique | conflit‡ | conflit‡ |
| ls-p7 | s'applique‡ | s'applique‡ | s'applique | s'applique | s'applique‡ | s'applique‡ |
| zr-01 | s'applique | s'applique | s'applique | conflit† | conflit† | conflit† |
| pj-m | s'applique | s'applique | s'applique | conflit | conflit | conflit |
| sql-06 | conflit | conflit | conflit | conflit | conflit | conflit |
| sql-07 | conflit | conflit | conflit | conflit | conflit | conflit |
| pa-0 | texte (à fondre) | texte (à fondre) | texte (à fondre) | texte (à fondre) | texte (à fondre) | texte (à fondre) |
| pn-03 | conflit | conflit | conflit | conflit | conflit | conflit |
| js-03b | conflit | conflit | conflit | sans objet (déjà posé) | sans objet (déjà posé) | sans objet (déjà posé) |
| fp-00 | conflit | conflit | conflit | s'applique | s'applique | s'applique |
| fp-01 | s'applique‡ | s'applique‡ | s'applique‡ | s'applique | s'applique | s'applique |
| fp-02 | conflit‡ | conflit‡ | conflit‡ | s'applique | conflit | conflit |
| fp-03 | conflit‡ | conflit‡ | conflit‡ | s'applique | s'applique‡ | s'applique‡ |
| fp-04 | conflit‡ | conflit‡ | conflit‡ | conflit | conflit‡ | conflit‡ |
| rc-04 | conflit† | conflit† | conflit† | conflit† | conflit† | conflit† |
| rc-19 | conflit†‡ | conflit†‡ | conflit†‡ | conflit†‡ | s'applique†‡ | s'applique†‡ |
| rc-21 | conflit†‡ | conflit†‡ | conflit†‡ | s'applique†‡ | s'applique†‡ | s'applique†‡ |
| rc-22 | conflit†‡ | conflit†‡ | conflit†‡ | conflit†‡ | conflit†‡ | conflit†‡ |
| rc-27 | s'applique† | s'applique† | s'applique† | s'applique† | s'applique† | s'applique† |
| rc-40 | conflit† | conflit† | conflit† | conflit† | conflit† | conflit† |
| rc-45 | conflit† | conflit† | conflit† | conflit† | conflit† | conflit† |
| rp-01 | conflit† | conflit† | conflit† | conflit† | conflit† | conflit† |
| rp-02 | conflit†‡ | conflit†‡ | conflit†‡ | s'applique†‡ | s'applique†‡ | s'applique†‡ |
| sg-05 | s'applique | s'applique | s'applique | s'applique | s'applique | s'applique |
| sg-06 | s'applique | s'applique | s'applique | s'applique | s'applique | s'applique |
| pj-1 | s'applique (3way) | s'applique (3way) | conflit† | s'applique (3way)† | s'applique (3way)† | s'applique (3way)† |
| pj-2 | s'applique‡ | s'applique‡ | s'applique‡ | s'applique | conflit | conflit |
| ns-3 | conflit‡ | conflit‡ | conflit | conflit‡ | conflit‡ | conflit‡ |
| ns-4 | conflit‡ | conflit‡ | conflit‡ | conflit‡ | conflit‡ | conflit‡ |
| f55-01 | s'applique | s'applique | s'applique | s'applique | sans objet (déjà posé) | sans objet (déjà posé) |
| f55-s | s'applique | s'applique | s'applique | s'applique | conflit | conflit |
| pj-n | conflit | conflit | conflit | s'applique | s'applique (3way) | s'applique (3way) |
| p168 | conflit† | conflit† | conflit† | conflit† | s'applique† | s'applique† |
| p168b | conflit†‡ | conflit†‡ | conflit†‡ | conflit†‡ | s'applique†‡ | s'applique†‡ |
| dn-d1 | conflit | conflit | conflit | conflit† | conflit† | conflit† |
| de-1 | conflit | conflit | conflit | s'applique | conflit | conflit |
| de-2 | conflit | conflit | conflit | s'applique | conflit | conflit |
| de-3 | conflit† | conflit† | conflit† | conflit† | conflit† | conflit† |
| ap-01 | s'applique (3way)‡ | s'applique (3way)‡ | s'applique (3way)‡ | s'applique | s'applique‡ | s'applique‡ |
| ap-02 | conflit‡ | conflit‡ | conflit‡ | conflit | conflit‡ | conflit‡ |
| sqln-01 | conflit | conflit | conflit | conflit | conflit | conflit |
| sqln-02 | conflit‡ | conflit‡ | conflit‡ | conflit‡ | conflit‡ | conflit‡ |
| sqln-03 | conflit‡ | conflit‡ | conflit‡ | conflit‡ | conflit‡ | conflit‡ |
| sqln-04 | conflit‡ | conflit‡ | conflit‡ | conflit‡ | conflit‡ | conflit‡ |
| sqln-05 | conflit‡ | conflit‡ | conflit‡ | conflit‡ | conflit‡ | conflit‡ |
| sqln-07 | conflit‡ | conflit‡ | conflit‡ | conflit‡ | conflit‡ | conflit‡ |
| ls-p5n | conflit | conflit | conflit | conflit | s'applique | conflit |
| ls-p4n | conflit‡ | conflit‡ | conflit‡ | conflit‡ | s'applique | s'applique‡ |
| sc-0 | texte (à fondre) | texte (à fondre) | texte (à fondre) | texte (à fondre) | texte (à fondre) | texte (à fondre) |
| sql-08m | s'applique | s'applique | s'applique | conflit | conflit | conflit |
| gc-01 | conflit | conflit | conflit | s'applique | s'applique | s'applique |
| n2-01 | conflit | conflit | sans objet (déjà posé) | s'applique | sans objet (déjà posé) | sans objet (déjà posé) |
| n2-02 | conflit‡ | conflit‡ | conflit‡ | s'applique | s'applique (3way)‡ | s'applique (3way)‡ |
| n2-03 | conflit‡ | conflit‡ | conflit‡ | s'applique | conflit‡ | conflit‡ |
| rpp-01 | conflit | conflit | s'applique | s'applique | conflit | conflit |
| rpp-02 | s'applique | s'applique | s'applique | s'applique | conflit | conflit |
| rpp-03 | s'applique | s'applique | s'applique | s'applique | s'applique‡ | s'applique (3way)‡ |
| rpp-04 | conflit | conflit | s'applique | s'applique | conflit | conflit |
| ap-03 | s'applique‡ | s'applique‡ | s'applique‡ | s'applique‡ | s'applique‡ | s'applique‡ |
| ap-04 | conflit‡ | conflit‡ | conflit‡ | conflit‡ | conflit‡ | conflit‡ |
| reg-01 | conflit | conflit | conflit | s'applique | conflit | conflit |
| aa-01 | s'applique | s'applique | s'applique | s'applique | s'applique | s'applique |
| de-4 | s'applique | s'applique | s'applique | s'applique | s'applique | s'applique |
| v6-01 | conflit | conflit | conflit | conflit | conflit | conflit |
| v6-02 | s'applique | s'applique | s'applique | s'applique | s'applique | s'applique |
| v6-03 | conflit | conflit | conflit | conflit | sans objet (déjà posé) | sans objet (déjà posé) |
| fe-01 | conflit | conflit | s'applique | s'applique | s'applique | s'applique |
| rf-01 | conflit | conflit | conflit | conflit | s'applique | s'applique |
| rf-02 | conflit | conflit | conflit | conflit | conflit | conflit |
| rt-01 | conflit | conflit | conflit | conflit | s'applique | s'applique |
| rt-02 | conflit | conflit | conflit | conflit | s'applique | s'applique |
| dc-01 | s'applique | s'applique | s'applique | s'applique | s'applique | s'applique |
| rn-01 | s'applique | s'applique | s'applique | s'applique | s'applique | s'applique |
| rn-02 | conflit | conflit | conflit | conflit | s'applique | s'applique |
| sm-01 | conflit | conflit | conflit | s'applique | s'applique | s'applique |
| sm-02 | conflit | conflit | conflit | s'applique | s'applique | s'applique |
| fr-01 | conflit | conflit | conflit | conflit | conflit | s'applique |
| fr-02 | conflit‡ | conflit‡ | conflit‡ | conflit‡ | conflit‡ | conflit |
| ap-05s | conflit‡ | conflit‡ | conflit‡ | s'applique‡ | s'applique‡ | s'applique‡ |
| ap-05o | conflit‡ | conflit‡ | conflit‡ | s'applique‡ | s'applique‡ | conflit‡ |
| ap-05g | conflit‡ | conflit‡ | conflit‡ | conflit‡ | conflit‡ | conflit‡ |
| af-01 | s'applique | s'applique | s'applique | s'applique | s'applique | s'applique |
| af-02 | s'applique | s'applique | s'applique | s'applique | s'applique | s'applique (3way) |
| a54-01 | s'applique | s'applique | s'applique | s'applique | s'applique | s'applique |
| a54-02 | s'applique | s'applique | s'applique | s'applique | s'applique | s'applique |
| a54-03 | s'applique | s'applique | s'applique | s'applique | s'applique | s'applique |
| a104-01 | s'applique | s'applique | s'applique | s'applique | s'applique | conflit† |
| ct-01 | conflit | conflit | conflit | s'applique | s'applique (3way) | s'applique (3way) |
| lbg-01 | conflit | conflit | conflit | conflit | s'applique | s'applique |
| n2-02b | conflit‡ | conflit‡ | conflit‡ | conflit | conflit | s'applique |
| fr-01r | conflit‡ | conflit‡ | conflit‡ | conflit | conflit | s'applique |
| fr-03 | conflit | conflit | conflit | conflit | conflit | s'applique |
| rt-02z | texte (à fondre) | texte (à fondre) | texte (à fondre) | texte (à fondre) | texte (à fondre) | texte (à fondre) |
| bs-00 | s'applique | s'applique | conflit | conflit | conflit | conflit |
| bs-01 | s'applique† | s'applique† | s'applique (3way)†‡ | doublon ?‡ | doublon ?‡ | doublon ?‡ |
| bs-02 | conflit† | conflit† | conflit†‡ | s'applique‡ | s'applique‡ | s'applique‡ |
| bs-03 | s'applique | s'applique | s'applique‡ | doublon ?‡ | doublon ?‡ | doublon ?‡ |
| bs-04 | s'applique | s'applique | s'applique‡ | doublon ?‡ | doublon ?‡ | doublon ?‡ |
| bs-05 | s'applique | s'applique | s'applique‡ | s'applique‡ | s'applique‡ | s'applique‡ |
| bs-06 | s'applique | s'applique | s'applique‡ | s'applique‡ | s'applique‡ | s'applique‡ |
| bs-07 | s'applique | s'applique | s'applique‡ | sans objet (déjà posé)‡ | sans objet (déjà posé)‡ | sans objet (déjà posé)‡ |
| bs-08 | s'applique | s'applique | s'applique‡ | sans objet (déjà posé)‡ | sans objet (déjà posé)‡ | sans objet (déjà posé)‡ |
| bs-09 | s'applique | s'applique | s'applique‡ | sans objet (déjà posé)‡ | sans objet (déjà posé)‡ | sans objet (déjà posé)‡ |
| bs-10 | s'applique | s'applique | s'applique | conflit | conflit | conflit |
| bs-11 | s'applique† | s'applique† | s'applique† | conflit | conflit | conflit |
| bs-12 | s'applique | s'applique | s'applique | sans objet (déjà posé) | conflit | conflit |
| bs-13 | s'applique | s'applique | s'applique | s'applique | s'applique‡ | s'applique‡ |
| bs-14 | conflit | conflit | conflit | conflit | conflit | conflit |
| bs-14b | conflit | conflit | conflit† | conflit† | conflit† | conflit† |
| bs-15 | s'applique† | s'applique† | conflit† | conflit | conflit | conflit |
| bs-16 | s'applique† | s'applique† | s'applique† | s'applique | s'applique | s'applique |

† base fusionnée (branches « avant ») en conflit : mesuré sur la tête seule. ‡ une dépendance (« après ») ne passe pas : mesuré sans elle.

Têtes vérifiées : `reprise/pose-1217-l` @975579de5c · `reprise/hotfix-lookbehind-1218` @f2434b4a77 · `reprise/pose-1218-m` @cff1236f3d · `e1a1bffb40` @e1a1bffb40 · `436faa2846` @436faa2846 · `18ee6e1b94` @18ee6e1b94.
Défauts paie : aucun (aucun patch ne vise un fichier de paie).
Patchs recensés hors index : aucun.
<!-- /c2-index:matrice -->

## 7. Doublons et sans-objet (lecture)

| cas | ce qu'il faut faire |
|---|---|
| **sql-06** (F49 B K1) et la pose n | **Sans objet** : `20261218570000_v2_dossier_zweiter_entscheider` est déjà dans n. Ne pas poser 506205 ; poser sql-07 seul (ses conflits sont limités aux lignes-registres). |
| **sql-04l / sql-05l** contre **sql-04 / sql-05** | Même migration (506203, 506204) en deux variantes : l'une **ou** l'autre. 04l/05l pour corriger la prod maintenant ; 04/05 à la suite de la chaîne m. |
| **rc-21** (raccords) contre **c2-rouges-pose-n @882827996b** | Même changement du banc `signal-eintraege-1219` (les 4 types sont dans signalPlan.js). Prendre **l'un ou l'autre**. Si c2-rouges-pose-n est fusionnée, rc-21 est sans objet. |
| **besoins-02 / 13 / 15 / 16** sur n | Remplacés par rc-21, rc-45, rc-22 et rc-27 (rebasés sur n). Ne pas poser les anciens sur n. |
| **besoins-01, 03, 04, 07, 08, 09, 12** sur n | Déjà là : le compte 1 les a recopiés dans signalPlan.js ou QuellenBand. 03 et 04 sont des « doublons ? » (l'entrée `T("…"` existe, retouchée). Ne pas reposer. |
| **mv-01 / mv-02** (manifeste-v2) sur n | Remplacés par **fp-00**, qui reprend les deux patchs sur n. |
| **js-03** contre **js-03b** | js-03 pour m ; js-03b pour n (planspiel3-f43 inclus). Pas les deux. |
| **14** / **14b** | **Sans objet** : le montage est déjà dans n par C2-MONTAGES-C2 (`stammDazu`) ; en m, il arrive avec la fusion c2 (§9 c). |
| **kc-m** contre **kc-l** (verantwortlich-kriseChronik) | kc-m pour m, kc-l pour l. Sur n, aucun des deux ne passe : à rebaser. |
| **porte-objekt-art-null** | Ce n'est pas un patch autonome : c'est 2 mots à fondre dans la migration de sql-07 (une seule redéfinition de la porte 730700). |
| **stil-cle/fusion-zugang-c1-resolution.diff** | Résolution de conflit, à utiliser au moment de fusionner `c2-zugang-c1-1219` ou `c2-stil-cle-1219` sur n. |
| **pj-2** (keine-paie-jsx) | Plus tard : tant que `keine-paie-jsx-1219` garde des `it.fails`, il mettrait 49 bancs au rouge. |
| **pn-04**, **mv-03** | Patchs d'outils du compte 2 (branches c2), pas des poses. |
| **sql-07l** contre **sql-07** (et sqln-07) | Même migration 506206 : en l (prod, sans clé, D7) **ou** à la suite de la chaîne m/n. |
| **f55-01** contre **f55-s** | Même rouge (signale.test, 503600) : f55-01 corrige l'app (EREIGNIS_ALT + chat_problem sous clé), f55-s ne change que le banc. **L'un ou l'autre** ; le compte 2 recommande f55-01 (la liste suit la migration). |
| **de-3** contre **rp-01 + rp-02** | Même rouge (sicht-1218 ④) : de-3 ouvre une porte `anschluss/zwillingTor.js` ; rp-01/02 font passer echt/reel par anschluss. **L'un ou l'autre.** |
| **p168** contre **rc-19 (+ p168b)** | p168 = rc-19 version pure ; ou rc-19 puis p168b (même arbre, vérifié par `cmp` dans 168-purete/LISEZ-MOI). |
| **pj-1 / pj-t4 / pj-m / pj-n** | Le même port `lageRechnenPort.js` en quatre contextes : **une seule version par pose** (m : pj-m ; n : pj-n ; base paie-jsx : pj-t4). pj-9 remplace pj-2. |
| **sql-01m**, **sqln-01…07** contre **sql-01…07** | Régénérations d'EN-CHAINE-M/N : sur m et n, elles remplacent les originaux (statuts au §2 et au §3). |
| **ap-01/02** et **de-1** | Complémentaires : de-1 = les 2 Profil de pilot-173-174 ; ap-01 = 22 autres Profil (classe A). Aucune fiche commune. |
| **zu-02m** contre **zu-01 + zu-02** | L'un **ou** l'autre : zu-02m si la pose ne reçoit pas c2-ziel-haus ; zu-01 + zu-02 avec la fusion c2 (c2-integration). zu-01 seul sur m **casse le build** (import absent). |
| **ns-4m** contre **ns-4** | ns-4m en m (innen seul) ; ns-4 en n avec ns-3. |
| **sg-l / sg-m** contre **besoins 00 + 05 + 06** | sg-l/sg-m remplacent la série 00 → 05/06 en l et m (00 ne passe plus sur m). |
| **design.klassen-existieren (pose n)** | Déjà corrigé par le compte 1 dans n (« P · H6 ») : aucun patch. |

## 8. Décisions demandées au compte 1 — avec la RECOMMANDATION du compte 2

Le compte 1 tranche. Chaque recommandation tient sur une ligne : ce qu'on recommande, sa raison, sa source.

| n° | décision | recommandation du compte 2 · raison · source |
|---|---|---|
| D1 | **Contraste d'Einstellen visible en prod** (js-06) : `#9a9183` → `#6b6252` (2.64:1 → 5.10:1), sans clé | **Poser js-06 tel quel** : 2.64:1 est sous le seuil WCAG AA de 4.5:1 ; c'est un bug pur, et une clé laisserait le défaut actif (AUS = illisible) · js-correctifs/LISEZ-MOI ligne 6 |
| D2 | **Hôtes Supabase dans le build factice** (2 hôtes réels sortent) | **Oui aux deux** : recette à 4 variables à l'adresse morte, et `buildPruefen` qui échoue sur une recette mixte. Sinon la règle « 0 hôte réel » des briefs ne peut pas tenir dans un conteneur qui porte les variables · garde-hotes/README.md « À décider » |
| D3 | **`gate-sweep.json` et ses `(?<!ge)`** | **Laisser hors garde** (bm-04 ne lit que les `*.gen.json`) : c'est un texte de critères jamais compilé (registerLaden.js n'a aucun `RegExp`) ; le scanner donnerait un faux positif · pose-m-bloquant/LISEZ-MOI §04 |
| D4 | **Fiches sans Profil / Empfehlung** (1005 fiches, 82 clés sans fiche) | **Écrire d'abord les 2 lignes `**Profil** :`** de concept-v2-parallel-1218 et concept-v2-vertraege-echt-1218 (dernier rouge de pilot-173-174), puis l'annexe 1 par lots. Profil = droits, Empfehlung = état de la prod : seul le compte 1 peut les écrire · ROUGES-POSE-N.md ; fiches-pose-n/ANNEXE-1 |
| D5 | **39 points d'AUDIT-REVUE-1219 sans trace** | **Trier en une passe dans REPONSES.md** (accepté / différé pose n / refusé, une ligne chacun). Commencer par 04-05 n° 3 (la phrase des 72 h est encore dans toutes les branches) et 14-15 n° 6 (déjà servi par lg-02/lg-03) · AUDIT-REVUE-1219 §(c) |
| D6 | **Migration 540300 (DOSSIER) en m** | **Poser 540300 en m avant sql-01…03** : sql-02/03 reprennent son corps à l'identique. Sans elle, il faudrait les régénérer sur 500000/525000 et perdre le correctif F45 · sql-correctifs/LISEZ-MOI « À savoir » 1 |
| D7 | **F44 change la porte prod `zwilling_ereignis_melden`** | **Accepter sql-07 en y fondant porte-objekt-art-null** (une seule redéfinition de 730700) : la frist qui recule et le fait fermé qui se rouvre sont des pertes de données entre deux appareils · sql-correctifs/LISEZ-MOI 4 ; porte-objekt-art-null.patch |
| D8 | **Prod l maintenant ou attendre m** (F39 B1/B2/B3) | **Attendre m** si la pose m part sous 48 h (une seule chaîne, pas de doublon 04l/05l) ; sinon **04l + 05l + js-01 en l** et ne pas reposer 04/05 en m · §1 et §7 de cet index |
| D9 | **Migration chat 20261219503600** | **Poser la migration, laisser la clé `zwilling:chat_ereignis_1219` AUS** jusqu'à la recette : le signal `chat_problem` est déjà dans n, sa clé de lecture est dans ETAT-CIBLE · BESOINS.md ; ROUGES-POSE-N.md (t12) |
| D10 | **pilotLuecken / REGLER_SICHT** (Einsatzleitung, Fuhrpark hors « Leitung ») | **Au Chef, sans recommandation sur le fond** (décision de droits) ; d'ici là, le filtre de population côté hôte tient · BESOINS.md « Décisions du Chef » 1 |
| D11 | **JS sans garde serveur** (ZWEI-TABS-C1 §1, §2) | **Ouvrir un lot SQL du compte 1** : `p_version_erwartet` dans `zwilling_selbststaendigkeit_setzen`, puis un pas `ausgefuehrt → rueckgaengig_laeuft` (`for update`). Une correction JS seule ne suffit pas (même valeur 1 après relance) · js-correctifs/LISEZ-MOI « Non livré en JS » |
| D12 | **sg-05/06 sur n** (`rechnung_offen`, `auftrag_geaendert`) : la garde signalPlan-1216 ② « ≥ 90 % des types ont un pas » tombe à 106/119 = 0,891 (0,906 avant) | **Ne pas poser sur n tant qu'il n'y a pas de pas du catalogue** (Projekte/Rechnungen sont manuels : le compte 2 n'en invente pas, et on n'abaisse pas la garde). Le compte 1 choisit : un pas existant (par exemple `d1_app_manuelle_rechnung#1`, comme `rechnung_ueberfaellig`), ou renoncer aux deux types. En l et m, sg-l / sg-m passent (ratio 0,935) · lot I69, §9 |

Besoins **sans patch** (avec leur raison) : voir `besoins/BESOINS.md`, « Besoins sans patch » (Worker de rechnen.js, lecteurs d'instants 18.6,
hôte de vergleichEcht, warumSchema). La liste n'a pas changé.

## 9. Trous fermés (lot I69 C2-INDEX-TROUS, 19.12.2026)

Les patchs neufs sont dans `besoins/index-trous/`, sur cette branche. Chaque banc a été lancé seul, `--maxWorkers=1`, en UTC puis en Europe/Berlin.
Les fichiers générés ne sont pas livrés : ils se régénèrent par leur script, comme dit ligne par ligne.

| trou | verdict | patch | preuve |
|---|---|---|---|
| (a) zu-02 en conflit sur m | **Variante m.** zu-01 passait `git apply` sur m, mais il **casse le build** : il importe `ansicht/haus/hausSchalter.js`, absent de m et de n. c2-ziel-haus est une branche d'intégration (304 fichiers, 9 conflits avec m) : on ne la fusionne pas pour 2 lignes. zu-02m apporte le minimum, repris à l'octet (`ziel/hausregeln.js`, `haus/hausSchalter.js`), plus la fiche adaptée à m, le branchement de zielUebung et un banc. | `zu-02m-ziel-haus-pose-m.patch` (m ; `--check` OK aussi sur n) | ziel-haus-m-1219 : sur m nu, 1 rouge (③ « aucun écran n'appelle zielSuche( en direct ») ; avec le patch, 5/5. Voisins : zwilling 110/110, v2 keine-paie + ziel + personal/reinheit + hf-ios 320/320, lint 0. fichenIndex à régénérer. |
| (b) ns-4 sur m | **Partie planspiel sans objet en m** : `lesen/liste.js` n'existe que dans n (ns-3, LISEZ-MOI nurselbst). **Variante m pour la partie innen.** | `ns-4m-bancs-sicht-ma-innen-pose-m.patch` (après la fusion de c2-sicht-ma-1219, propre avec m, puis ns-1 et ns-2) | sicht-ma-innen : 18 rouges sans ns-1/ns-2 ; 32/32 avec. Planspiel : aucun fichier ouvert, aucun touché. |
| (c) 14 / 14b, aucun ne passe | **Sans objet, prouvé.** Dans n (et c2-integration), V2LageKopf.jsx l.58 porte déjà `stammDazu(tafelDazu(…))`, posé par C2-MONTAGES-C2 F33 @7c62bc90a8 (`ansicht/stammqualitaet/stammHost.jsx`, même rôle que stammQualitaetHost). m n'a ni `v2/stammqualitaet/` ni `tafelDazu` : le montage arrive avec la fusion c2, il n'y a rien à patcher. Un 14c serait un doublon. | — | `git show <tête>:src/modules/v2/ansicht/V2LageKopf.jsx` l.58 (n) ; `git ls-tree` de `src/modules/v2/stammqualitaet` (vide en m). |
| (d) sg-05/06 | **l et m : variantes.** Les deux patchs passent `apply` partout, mais seuls ils mettent 2 bancs au rouge (⑨ « seule assistent_relais porte une clé », abdeckung ③). sg-l et sg-m ajoutent les entrées, ⑨ en liste fermée (ajout nommé, rien d'autre ne passe) et ⑨bis (AUS : invisibles ; AN : still, sans pas, destinataires exacts). **n : bloqué** (D12). | `sg-0506l-…-pose-l.patch` (l et f2434b4a77), `sg-0506m-…-pose-m.patch` (m) | l : signale1216 76/76 + 2 voisins 25/25. m : 120/120. Avant les variantes : 2 rouges. K6-abdeckung.md à régénérer (`node scripts/signale-1216/abdeckung-pruefen.mjs`). n : 2 rouges **déjà là avant** (signale-alle-1218 ②, hors lot). |
| (e) D1–D12 | Recommandations écrites au §8. | — | — |

La tête de la pose n a avancé pendant le lot (2dabda9b7e → e1a1bffb40) : la matrice est mesurée sur la tête du jour.

## 10. Patchs neufs et « déjà appliqué » vérifié par git (lot I79 C2-INDEX-NEUFS, 19.12.2026)

29 patchs neufs indexés (§1–§4, matrice §6) : 168-purete (2), paie-jsx 1/2/9 (3), paie-jsx-m, paie-jsx-n, annexe-profils (2),
zugang-rouges, sql-correctifs/pose-l/07l, f55/01, f55-signale/01, langsam P1–P7 (7, dont P3 « ne pas appliquer »),
defauts-essai-n (3), delta-n/d1, et les régénérations SQL d'EN-CHAINE (sql-correctifs-m 01m, sql-correctifs-n 01–05, 07).
Le contenu de pose-m-bloquant n'a pas changé : d1805cee7b ne touche que son LISEZ-MOI.
Les têtes ont avancé pendant le lot : m = 271ee913e1, n = 101168038d ; n est aussi mesurée sur e1a1bffb40 (tête du brief).

**États annoncés (REPONSES 01:26), vérifiés par git :**

| annoncé | vérification | verdict |
|---|---|---|
| f55/01 appliqué par B | `git apply --check` passe encore sur n @e1a1bffb40 **et** @101168038d (l'inverse ne passe pas). `git log --all -S NUR_MIT_CHAT_EREIGNIS` ne trouve que les 2 commits COMPTE2 de c2-f55-reste (pose puis retrait). | **NON appliqué** sur origin |
| pose-m-bloquant 01 appliqué par RECETTE cff1236f3d | `cff1236f3d` n'existe sur **aucune** ref d'origin (fetch complet). Sur m @271ee913e1 et n @101168038d, 01 passe encore `--check`. `git log --all -S 'v2e-knopf[aria-disabled'` ne trouve que 76a0f941e5 (P, la règle d'origine), pas la correction. | **NON appliqué** sur origin (commit peut-être pas encore poussé) |
| pose-m-bloquant 02–04 → B | 02, 03 et 04 passent `--check` sur m et n. | **à faire** (aucune trace) |

**Statuts notables :** sql-07l passe sur l et sur f2434b4a77. LANGSAM P2→P7 passent tous en chaîne sur m. Sur la nouvelle n,
ls-p5 est en conflit et ls-p4 aussi (sans ls-p5) : la pose n a bougé depuis la mesure. de-1 et de-2 passent sur n. Sur la nouvelle n,
pj-n passe et ap-01 aussi. dn-d1 exige sa base c2-essai-n-plus + I64 : sa fusion est en conflit dans l'index jetable (mesuré sur la tête seule).

## 11. LANGSAM sur n (lot I84 C2-LANGSAM-N, 19.12.2026)

`besoins/langsam-n/` : **ls-p5n** et **ls-p4n**, variantes n de P5 et P4 (en conflit sur la nouvelle n), pour un même effet.
Chaîne sur n vérifiée : P1 → P1-garde → ls-p5n → ls-p4n → P7 ; P2 en 3 voies ; P3 ne pas appliquer. Mesures (Fast 3G + CPU ×4) :
Baustelle öffnen 2 755 → **1 673 ms** (UTC) / 2 778 → **1 680 ms** (Berlin) ; Reiter → Pult 21 181 → **11 039 ms** / 21 132 → **11 045 ms** ;
DOM identique avant/après. Garde-aus-octet ×4 vert avec chaque patch (rendu AUS à l'octet). Détails et bancs : `besoins/langsam-n/LISEZ-MOI.md`.


## 12. Index 2 et chaîne prouvée sur n @18ee6e1b94 (lot I130 C2-INDEX-BESOINS-2, 19.12.2026)

- 24 entrées neuves (rouges-tete, rouges-n2-neufs, defauts-c1, saut-m-n, fiches-reste, annexe-profils 05, audit-final-reste,
  a54, audit-10-4, choix-tor, lookbehind-gen, index-chaine). Colonne n = tête du jour 18ee6e1b94 ; n1 = la tête d'I108 (436faa2846).
- **Chaîne** (ordre, conflits entre patchs et versions fusionnées, bancs tête nue → chaîne, SANS OBJET, À REBASER) :
  `besoins/index-chaine/LISEZ-MOI.md`.
- Pas encore sortis à l'heure de l'index : `reprise/c2-besoins-chromium-worker-1219` et `reprise/c2-rouges-tete-2-1219` (absents
  de `ls-remote`). Relancer `node scripts/c2-besoins/index.mjs --fetch --ecrire` quand ils sortent : ils seront listés « hors index ».
- Outil : `C2_HORS=1` liste les patchs hors index sur la sortie d'erreur ; `C2_INDEX_IMPORT=1` permet d'importer PATCHS et recenser.
