# Correctifs JS prouvés pour le COMPTE 1 — fenêtre C2-PATCHS-JS (lot I31, compte 2)

19.12.2026 · branche `reprise/c2-patchs-js-1219` (depuis `origin/reprise/pose-1218-m` @ 99486d59bc). Docs seulement : aucun
fichier existant du dépôt n'est modifié sur cette branche. La paie n'a jamais été ouverte (ni `lohn*`, ni `woche.js`, ni
`AbwesenheitenView`, ni `vertretungQuelle.js`, ni `lohnPruefung.js`). Aucune migration, aucune clé nouvelle.

Chaque `.patch` est un `git format-patch` : `git am docs/plan-1217/compte2/besoins/js-correctifs/NN-*.patch`.
Chacun s'applique SEUL sur `origin/reprise/pose-1218-m` (01 s'applique aussi sur `pose-1217-l`, la prod).

## Preuve (pour chaque patch)

Arbre jetable = la pose visée + le patch (+ la branche de relecture qui porte le banc, pour 04–07 et 08).
- Le banc `it.fails` de la relecture, passé en `it`, est VERT (copies dans `bancs/`).
- Les bancs voisins du module, `src/modules/v2/__tests__/keine-paie.test.js` et `src/__tests__/design.klassen-existieren.test.js` restent verts.
- Chaque fichier lancé seul, `--maxWorkers=1`, en `TZ=UTC` puis `TZ=Europe/Berlin` ; `grep -E 'failed|skipped|:: *$'` vide.
- Build factice (`VITE_SUPABASE_*` = `https://faux.supabase.co`, `npx vite build`) : 156 assets, 0 hôte réel, pour chaque groupe.

## Ordre d'application et tableau

| Ordre | Patch | Bug | Relecture (banc) | Fichier(s) | Pose visée | Clé | Bancs verts (UTC + Berlin) |
|---|---|---|---|---|---|---|---|
| 1 | `01-F39-B3-betrag-text.patch` | « EUR 480 », « € 480 », « €480 », « 480 Euro » passaient le filtre d'argent | F39 · `reprise/c2-relecture-c1-pose-l-1219` · `geld-sicht-relecture.test.js` (5 `it.fails` → `it` ; copie `bancs/geld-sicht-relecture.test.js.txt`) | `src/modules/v2/anschluss/sicht.js:118` (`BETRAG_TEXT`) | pose-1218-m **et** pose-1217-l (prod) | existante `fix:v2_geld_sicht_1218` (AUS = même référence, inchangé) | geld-sicht-relecture 6/6 · geld-sicht-1218 4 · sicht-1218 17 · sicht-ohne-lookbehind-1218 2 · hf-ios/lookbehind-gleich-1218 5 · schutz-16-5-1218 6 · keine-paie 224 · design.klassen 8 |
| 2 | `02-F40-B1B2B4-isotag-berlin.patch` | Le lundi rangé en ISO UTC (`…T23:00:00.000Z`) coupé au jour UTC : Schichten, Wochenplan, Berichte, Projekte une semaine trop tôt ; messages, Anträge, Fahrgemeinschaft rangés au jour UTC | F40 · `reprise/c2-relecture-c1-pose-m-1219` · `relecture-pose-m.test.js` B1, B2, B4 | `src/modules/planspiel1215/lesen/innen/_innen.js` (`isoTag` : jour de Berlin pour un ISO **avec fuseau** ; sans fuseau ou « JJ.MM.AA » : inchangé) | pose-1218-m (s'applique aussi sur `planspiel3-f43-1218`) | bug pur, correctif direct | relecture-pose-m (B1, B2, B4 en `it`) · 23 bancs `lesen/innen/__tests__` · host innen-1218 13, innen-motor-1218 21 · lesen audit-rechte-1218 7, quartiere 9, zentrale 9 · keine-paie · design.klassen |
| 3 | `03-F40-B3-compteurs-ma.patch` **ou** `03b-…-sur-planspiel3.patch` | Un compte MA (et le bureau qui a choisi une personne) recevait les compteurs de toute l'équipe (absences, Schichten, Anträge, Tankanfragen) | F40 B3 (= F43 B1) | `src/modules/planspiel1215/lesen/innen/mitarbeiter.js` | **03** : pose-1218-m seule. **03b** : si `reprise/planspiel3-f43-1218` est posée (elle corrige déjà le cas MA ; 03b ajoute le cas « bureau + `ma` choisi », 1 ligne) | bug pur | relecture-pose-m B3 en `it` · mitarbeiter-innen 12 · profil-innen 13 · paie-ohne-innen 3 · innen-1218 13 · innen-motor-1218 21 · audit-rechte-1218 7 · (03b : relecture-planspiel F43 8/8, mitarbeiter-innen, profil-innen, innen-1218) |
| 4 | `04-ZUGANG-dossierwarum-0px.patch` | `padding-left: 0px` en style en ligne (règle « pas de px sauf 1px ») | ZUGANG-C1 · `reprise/c2-zugang-c1-1219` · `zugang-c1-1219-chromium.test.js` | `src/modules/v2/ansicht/warum/DossierWarum.jsx:18` (`"0rem"`) | pose-1218-m | existante `concept:v2_warum_1218` (le composant ne rend rien clé AUS) | chromium V2 9/9 avec `GEMELDET` **vidée** · warum-c2/dossier/fahrten/kachel-1218 · warum-1218 (hors ⑥ Teile.jsx, voir plus bas) · zugang-c1-aus-1219 4/4 (empreinte recalculée, voir ci-dessous) |
| 5 | `05-ZUGANG-pi-pfad.patch` | `margin/padding: 0px` en ligne sur le fil « Stadt › … » | ZUGANG-C1 · `zugang-c1-planspiel-1219-chromium.test.js` | `InnenAnsicht.jsx:374`, `QuartiereAnsicht.jsx:75`, `ZentraleAnsicht.jsx:91` (style en ligne retiré) + `lesen/innen/ansicht/stil.js:74` (`.pi-pfad{list-style:none;margin:0;padding:0;…}`) | pose-1218-m | bug pur (rendu identique) | chromium Planspiel 4/4 avec `GELISTET` **vidée** · innen-ansicht, quartiere-ansicht, zentrale-ansicht, ansicht-spezial |
| 6 | `06-ZUGANG-einstellen-kontrast-marge.patch` | Petits textes `#9a9183` sur `#f4ecd8` = 2.64:1 ; `margin: 0` en ligne → « 0px » | idem | `src/modules/planspiel1215/host/einstellen/Einstellen.jsx:10,14-15,19,26-28` (`grauText #6b6252` = 5.10:1 sur creme2, 5.57:1 sur creme ; marges `"0rem"`) | pose-1218-m | bug pur | idem + einstellen-1215, einstellen-autopilot-netz-a3-1217, einstellen-soll-a2-1217 |
| 7 | `07-ZUGANG-pl-zu-2_75rem.patch` | « × » de la fiche à 2.25rem (36 CSS-px) au téléphone | idem | source `docs/planspiel-1215/plan/plan-app.css` (+ `@media (max-width:47.5rem){.pl-in-app .pl-seite .pl-zu{width:2.75rem;height:2.75rem}}`) **puis** `src/modules/planspiel1215/host/planspiel.gen.js` régénéré par `node scripts/planspiel-1215/app-bauen.mjs src/modules/planspiel1215/host/planspiel.gen.js` (le patch contient les deux ; avant patch, le script redonne le fichier à l'octet) | pose-1218-m | bug pur (1440 : inchangé) | idem + app-pruefung-1215, design-1218, planspiel-1215, pupitre-1217, stadt-1217, audit-gesten-und-gardes |
| 8 | `08-ZWEITABS-dossier-r6-ordre-orphelin.patch` | Dossier R6 : le 2e choix (autre onglet) est refusé, mais son ordre Vernetzung reste « wartet_ja » | ZWEI-TABS-C1 §3 · `reprise/c2-zwei-tabs-c1-1219` · `dossier-r6-zwei-tabs-pglite.test.js` ① | `src/modules/v2/dossier/speicher.js` (`entscheiden` : refus serveur → relit le dossier ; s'il est décidé avec une AUTRE option ou abandonné, « Nein » sur l'ordre qu'on vient de créer ; panne réseau : rien) | pose-1218-m | existante `concept:v2_dossier_1218` (rien ne court clé AUS) | dossier-r6-zwei-tabs ①②③ 3/3 · speicher-r6 10 · speicher-r6-pglite 5 · entscheidung 12 · dossier 23 · lesen 8 · segmente 16 · reinheit 10 · audit-g3/g6 (3 fichiers) |

Après application : copier les bancs de `bancs/` à leur place, **sans le suffixe `.txt`** (il empêche vitest, qui n'exclut pas `docs/`, de les lancer depuis `docs/`) ; ils remplacent les versions `it.fails` :
- `bancs/geld-sicht-relecture.test.js.txt` → `src/__tests__/c2-relecture-pose-l/` ;
- `bancs/relecture-pose-m.test.js.txt` → `src/__tests__/c2-relecture-pose-m/` (B1–B4 en `it` ; leurs « constat » passent en `it.fails` ; B5, B6 restent `it.fails` : hors de ce lot) ;
- `bancs/dossier-r6-zwei-tabs-pglite.test.js.txt` → `src/__tests__/zwei-tabs-c1/` (① en `it`) ;
- `bancs/zugang-c1-1219-chromium.test.js.txt`, `bancs/zugang-c1-planspiel-1219-chromium.test.js.txt` → `src/modules/v2/ansicht/zugangc1/__tests__/` (listes vidées) ;
- `bancs/zugang-c1-aus-1219.json` → même dossier (empreintes « clé AUS » recalculées sur pose-1218-m @ 99486d59bc + 04–07).

## Ajustements de banc (dits, pas cachés)

- **F40 B4** : l'« attendu » de la relecture demandait `[0]` (le fil listé avec 0 message). Avec le correctif, le fil qui n'a aucun message dans la KW **n'est pas listé** (règle du module, `kommunikation.js:62`). Le banc vérifie donc « somme = 0 ».
- **ZUGANG-C1 · `zugang-c1-aus-1219.test.jsx`** : ce banc est **déjà rouge** sur `pose-1218-m` (99486d59bc) + `reprise/c2-zugang-c1-1219`, **sans aucun patch** (1 failed, UTC et Berlin) : ses empreintes ont été écrites sur 2a5c88e806, et la pose a avancé de 15 commits. Ce n'est pas un effet des patchs. Le patch 04 change aussi l'empreinte du Dossier (clé Warum AN : « 0rem » au lieu de « 0 »). D'où le json recalculé (`ZC1_AUS_SCHREIBEN=1`) : 4/4 vert UTC + Berlin.
- **Rouges et « skipped » qui précèdent les patchs** (constatés sur l'arbre SANS patch, donc hors de ce lot — à connaître pour la série du compte 1) :
  - `src/modules/v2/ansicht/warum/__tests__/warum-dossier-aus-1218.test.jsx` : **3 rouges sur `pose-1218-m` pure** (99486d59bc), UTC et Berlin (empreintes « Dossier/Wochenplan comme sur d6d256a42d » dépassées par la pose) ;
  - `src/modules/v2/ansicht/warum/__tests__/warum-1218.test.jsx` ⑥ « Teile.jsx : aucune ligne ajoutée » : rouge dès que `reprise/c2-zugang-c1-1219` est fusionnée (elle modifie `Teile.jsx`) — à régler par la fenêtre ZUGANG-C1 ; avec 04 le reste de ⑥ (« pas de px hors 1px » sur `warum/`) est vert ;
  - `app-pruefung-1215.test.js` et `perf-0511/diagnose-register-projektion-lecteurs.test.jsx` : 1 `skipped` chacun, déjà sur la pose pure (`it.skip` du fichier).
- **07, place de la règle** : posée juste après `.pl-in-app .pl-start .pl-zu{…}` (section « app », pas la section premium) ; sinon `design-1218.test.js` ⑤ (« les règles premium vivent toutes sous [data-pl-design] ») tombe.
- **ZWEI-TABS-C1 · `reinheit.test.js`** (v2/dossier) : rouge dès que `src/__tests__/zwei-tabs-c1/dossier-r6-zwei-tabs-pglite.test.js` est dans l'arbre (« aucun fichier hors de la V2 n'importe v2/dossier »). C'est le banc de C2-ZWEI-TABS-C1 lui-même, pas le patch 08 : avec le patch seul, reinheit 10/10. À régler par la fenêtre ZWEI-TABS-C1 (exception pour `src/__tests__/zwei-tabs-c1/` ou banc déplacé sous `v2/dossier/__tests__/`).

## Non livré en JS (garde serveur nécessaire) — renvoyé à C2-PATCHS-SQL / compte 1

- **Selbst Stopp (ZWEI-TABS-C1 §1)** : le vieux « Rückgängig » de B défait un Stopp plus récent de A. La valeur seule ne suffit pas (A relance puis restoppe : même valeur 1) et `zwilling_selbststaendigkeit_lesen` ne rend pas la version par Bereich. Il faut `p_version_erwartet` dans `zwilling_selbststaendigkeit_setzen` (refus 40001) ; côté JS ensuite : garder `r.version` du Stopp dans `meldung.rueck` et l'envoyer, message « Inzwischen geändert — bitte neu laden ».
- **Ausführung « Ja, zurücknehmen » ×2 (ZWEI-TABS-C1 §2)** : le geste de retour court AVANT le seul pas verrouillé ; aucun pas serveur existant ne permet de réserver. Il faut un pas `ausgefuehrt → rueckgaengig_laeuft` (`for update`) ; côté JS ensuite (`lib/vernetzung/ausfuehren.js` `rueckgaengigMachen`) : réserver, défaire, puis noter.

## F43 Planspiel (non refait ici, confié à PLANSPIEL-2/3) — relecture de leurs correctifs contre nos bancs

- `reprise/planspiel3-f43-1218` @ e862459bef (qui contient `planspiel2-f43-1218` @ 596332e33f) : notre banc F43 `relecture-planspiel.test.js` en **version rouge** (`C2_ROUGE=1`, tout en `it`) : **8/8 verts**, UTC et Berlin. B1 (compteurs MA), B2 (Baustelle d'un MA), B3 (motif via le nom d'un Ablauf), B4 (homonymes), B5 (finanzen) : corrigés.
- Avec `02` appliqué sur cette branche : `relecture-pose-m.test.js` 6 passed + 6 expected fail (B1–B4 corrigés), UTC et Berlin.
- Seul écart : le cas « bureau qui a choisi une personne (`ma`) » des compteurs n'est pas couvert → `03b`.

## Contrôles

- Bancs : chaque fichier seul, `--maxWorkers=1`, UTC + Europe/Berlin ; `grep -E 'failed|skipped|:: *$'` vide sur tous les journaux des arbres patchés (hors les deux constats ci-dessus, qui précèdent les patchs).
- Build factice : 156 assets (≤ 400), 0 hôte réel, pour 01, 02+03, 04–07, 08.
- Git : commits `COMPTE2 <compte2@bus>`, jamais `add -A`, ni stash, ni force-push, ni PR ; ls-remote = local après chaque push.
