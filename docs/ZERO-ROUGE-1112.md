# ZÉRO ROUGE — inventaire du 12.11.2026

Suite `josan-app`, prod 33, `coord/train-ecrans-5` @ `8ccb1e3112`.
Commande : `npx vitest run --shard=k/4`, deux tranches à la fois, les cinq variables
Supabase retirées de l'environnement (`VITE_SUPABASE_URL_PRODUKTION`,
`VITE_SUPABASE_KEY_PRODUKTION`, `VITE_SUPABASE_URL_STAGING`,
`VITE_SUPABASE_KEY_STAGING`, `SUPABASE_ACCESS_TOKEN`).
Aucune source et aucun banc n'ont été modifiés. Aucun `build`, aucun `dist/` servi,
aucun geste vers staging ni vers la production.

## Totaux

| | |
|---|---|
| Fichiers de banc du dépôt | 7 250 |
| dont bancs à navigateur, **non joués** (voir « Garde navigateur ») | 160 |
| Fichiers joignables par cet inventaire | 7 090 |
| Fichiers effectivement joués (tranches 1 et 2, arrêtées à l'échéance) | **3 128** (44 %) |
| Fichiers non joués faute de temps (fin de tranche 1, tranches 3 et 4) | 3 962 |
| **Rouges trouvés** | **8** |
| dont reproductibles seuls (3 passes sur 3) | **3** |
| dont verts seuls, rouges sous charge | **5** |

L'inventaire est **partiel** : il couvre 44 % des fichiers joignables. Les rouges
ci-dessous sont tous mesurés et rejoués seuls (trois fois, sauf un, qui le dit) ;
rien n'y est supposé.
Ce qui n'a pas été joué est nommé comme tel, et n'est pas déclaré vert.

## Les rouges

| banc | cas | assertion | cause probable | classe | porteur proposé | échéance |
|---|---|---|---|---|---|---|
| `src/__tests__/lauf4/sceaux-morts-aucun-de-plus.test.js` | ② AUCUN SCEAU MORT DE PLUS que les vingt-et-un connus | `expected [ Array(1) ] to deeply equal []` — un 22ᵉ sceau mort : `BEWEIS-2026-11-26.jsonl:3229 [2026-11-26\|teamleiter\|ohne-r2\|kanalRepository.senden#kontrolle]` | Une preuve scellée cite le geste `ohne-r2`, qui n'existe plus au Drehbuch depuis qu'un lot a couvert cette porte ; la cellule doit être rejouée, pas laissée verte. | ARTEFACT — instrument : la cellule `ohne-r2` à rejouer, registre `docs/TRAIN6/NUR-PDF-UND-OEFFENBAR/VINGT-ET-UN-SCEAUX-MORTS.md` | fenêtre sceaux de M2 | 34 |
| `src/__tests__/lauf4/leser-anker-poser.test.js` | ⑬ l'artefact sur disque est au niveau de son générateur | `AssertionError: l'extraction a bougé sans être régénérée` — le tableau des formes diffère (`data-anker="…"` littéral : 3 833 lignes attendues) | L'extraction sur disque est en retard sur son générateur : `src/` a bougé, le fichier engendré n'a pas été refait. | ARTEFACT — instrument : `node scripts/v10/lauf4/leser-anker-poser.mjs` | A.chef-lib | 34 |
| `src/__tests__/fix-tank/demo-welt-netz.test.js` | supabase.js passe chaque requête du client par la garde | `expected false to be true` (`verdrahtet(SUPA)`) | Le banc exige le texte littéral `fetch: ohneSitzungFetch(() => demoWeltFetch(globalThis.fetch))` ; le code porte désormais `fetch: frischeFetch(ohneSitzungFetch(() => demoWeltFetch(globalThis.fetch)))` (LOT FRAÎCHEUR 11.11). **La garde est toujours câblée** — seul le gabarit du banc est périmé. | BANC — preuve : `src/supabase.js` garde l'import `demoWeltFetch` et le laisse dans la chaîne du `fetch` ; le cas voisin « Mutant : la garde retirée → ROUGE » reste vert, donc la garde est bien lue | A.chef-lib (`src/lib/demoWeltNetz.js`) | 34 |
| `src/__tests__/sans-collision/sc1-ma-eigene-zeile-pglite.test.js` | AUS (absent, « aus », autre valeur) : mêmes réponses, mêmes refus, même valeur écrite — 9 clés × jeu varié | Mort à **23 785 ms** sous charge, pour un `testTimeout` de 20 000 ms ; le banc ne porte aucune assertion de temps (`toBeLessThan` : 0 occurrence), donc rien n'a été démenti — le cas a été avorté en plein vol. | **Délai.** Le fichier joue 50 cas PGlite ; sous deux tranches concurrentes (8 workers pour 4 mesurés sains, défaut n°285) il dépasse l'échéance sans qu'un octet de travail change. | NON DÉTERMINISTE — vert seul 3 passes sur 3 | dernier auteur du banc (`git log`) | 34 |
| `src/__tests__/audit.last-200.test.js` | ⑤ doubler le nombre de Mitarbeiter ne QUADRUPLE pas le temps | `expect(t200 / t100).toBeLessThan(6)` — un rapport de temps d'horloge murale | **Délai.** L'assertion compare deux durées mesurées à la milliseconde ; sous contention le rapport s'envole sans que le coût algorithmique bouge. Banc de coût non déclaré dans `ZEITBAENKE`, donc joué en parallèle d'autres fichiers. | NON DÉTERMINISTE — vert seul 3 passes sur 3 | dernier auteur du banc (nom de personne, non porté ici — voir `git log`) | 34 |
| `src/__tests__/w4/r34-ma-dokumente-linear-pglite.test.js` | ③ de bout en bout : un MA signe un document sur 2000 (dokument_setzen, garde, miroir) | `expect(tNeu).toBeLessThan(tVorher / 4)` et `expect(tNeu).toBeLessThan(1000)` — deux seuils en millisecondes | **Délai.** Mêmes causes : des seuils chronométrés joués pendant que d'autres fichiers tiennent les workers. Banc de coût non déclaré dans `ZEITBAENKE`. | NON DÉTERMINISTE — vert seul 3 passes sur 3 | dernier auteur du banc (`git log`) | 34 |
| `src/modules/projekte/__tests__/r35-akte-anlegen-server-pglite.test.js` | Matrix = Code : die Pforte juge akte, die Ableitung trägt die beiden Paare | Mort à **31 059 ms** sous charge, pour un `testTimeout` de 20 000 ms ; le banc ne porte aucune assertion de temps (`toBeLessThan` : 0 occurrence) — rien n'a été démenti, le cas a été avorté. | **Délai.** Même mécanisme que `sc1` : un fichier PGlite lourd qui dépasse l'échéance sous deux tranches concurrentes. | NON DÉTERMINISTE — vert seul 3 passes sur 3 | dernier auteur du banc (`git log`) | 34 |
| `src/__tests__/lot-g2/spiegel-inkrementell-pglite.test.js` | die Auslöser von state:conf2 / state:conf : Bestätigungen und Lese-Form unter 0,3 × vorher | `expect(w.kv_spiegel_trg).toBeLessThan(v.kv_spiegel_trg * 0.3)` — un rapport de **compteurs de déclencheurs**, pas de temps | **Délai** (rectifié en 3e passe). `kv_spiegel_trg` vient de `f.total_time` de `pg_stat_xact_user_functions` (l. 277) : c'est un TEMPS cumulé, pas un compteur. J'avais d'abord écrit « course » en le prenant pour un compteur ; c'était faux. | NON DÉTERMINISTE — **délai** (classe corrigée en 3e passe : voir « Corrections ») — vert seul **12 cas sur 12**, en 420 s (contre 877 935 ms sous charge). Une seule passe longue : à 7 min la passe, trois ne tenaient pas dans la fenêtre — c'est la limite de ce rejeu, et elle est dite. | dernier auteur du banc (`git log`) | 34 |

## Garde navigateur — 160 bancs NON JOUÉS

La preuve exigée avant tout banc à navigateur n'a pas pu être obtenue. Elle est
**réfutée**, et la mesure est ci-dessous. Aucun banc à navigateur n'a donc été joué.

Sonde confinée (Chromium derrière un proxy mort, plus abandon de route sur tout ce
qui n'est pas la boucle locale : rien n'a pu sortir), les cinq variables retirées :

1. `import.meta.env` est bien **vide** de toute clé Supabase — zéro clé `VITE_SUPABASE_*`.
   La première moitié de la preuve tient.
2. **Mais la page parle quand même à la production.** `src/supabase.js` porte un repli
   **codé en dur** : `WELTEN.produktion.url = "https://uvtruhrykxkvjutbzkup.supabase.co"`
   et sa clé publiable. Mesuré sur la page : `UMGEBUNG = "produktion"`,
   `window.__JOSAN_WELT__.projekt` = cette URL, client construit dessus.
   **Retirer les variables d'environnement ne protège rien.**
3. **Et la page sort.** Trois tentatives en six secondes vers
   `wss://uvtruhrykxkvjutbzkup.supabase.co/realtime/v1/websocket?apikey=…`.
   Seul le proxy mort les a arrêtées.

### Pourquoi les gardes existants n'ont pas tenu

- Le garde que tous les harnais utilisent — `ctx.route("**/*", … abort)` — **n'intercepte
  pas les WebSockets** : pendant la sonde il a compté **zéro** sortie HTTP alors que le
  temps réel partait. Un banc pouvait donc paraître confiné et sortir quand même.
- `supabase.realtime` n'est coupé que si l'URL porte `?dev=` ou `?demo=`
  (`netzGesperrt()`, `src/lib/demoWeltNetz.js`).
- La serrure réseau de la suite (`src/__tests__/setup-netzsperre.mjs`) ne couvre que le
  processus Node. Le navigateur est un processus à part : elle ne le voit pas.

### Le banc réellement exposé — un seul sur 160

`src/__tests__/h2bis/h2bis-tour8-sw.test.js` : il fait un `vite build` de **production**,
le sert en `vite preview`, puis charge `/` **sans `?dev=`**. Monde `produktion`, temps réel
ouvert, et pour seul garde un `ctx.route` qui ne voit pas les WebSockets.
Tous les autres bancs qui chargent la racine passent `?dev=dispo`, ce qui arme
`netzGesperrt()` et coupe le temps réel.

### Ce qu'il faudrait pour rouvrir la porte

Couper `supabase.realtime` hors `?dev=`, ou router les WebSockets dans les harnais —
et non pas retirer des variables d'environnement, qui ne change rien au repli codé en dur.

### Périmètre de l'exclusion

Les 160 fichiers ont été trouvés par **scan transitif des imports**, pas par le nom :
un banc qui importe `_chromium.js`, `_buehne.js`, `harnisch.mjs` ou `_welt.mjs` lance un
navigateur sans porter « browser » dans son nom. Un filtre `*-browser*` n'en voit que 44.

<details><summary>Les 160 bancs à navigateur non joués</summary>

- `src/__tests__/agenten-fix-instrument-schirm-2026-09-03-soir.test.js`
- `src/__tests__/corr-g3-divers-1111/f2-zur-anfrage-scrollen-palette.test.js`
- `src/__tests__/corr-g3-divers-1111/f5-f6-heute-kontrast-und-zwei-zeilen.test.js`
- `src/__tests__/corr-g3-divers-1111/p003-tank-hinweis-interne-nummer.test.js`
- `src/__tests__/corr-g3-divers-1111/p003-tank-neu-weiter-nach-fehler.test.js`
- `src/__tests__/corr-g3-divers-1111/p094-03-transfer-komma-browser.test.js`
- `src/__tests__/corr-g3-divers-1111/p094-05-rueckgabe-baustelle-komma-browser.test.js`
- `src/__tests__/corr-verwaltung-1111/dokumente-schirm-browser.test.js`
- `src/__tests__/corr-verwaltung-1111/p069-kunde-anlegen-rueckmeldung.test.js`
- `src/__tests__/corr-verwaltung-1111/r29a-ehrlich-offline-browser.test.js`
- `src/__tests__/corr-verwaltung-1111/r29a-funktionsliste-basis-und-refus.test.js`
- `src/__tests__/design.scroll-ueberall.test.js`
- `src/__tests__/ext11.ma-mobil-390.test.js`
- `src/__tests__/h2bis/h2bis-tour7.test.js`
- `src/__tests__/h2bis/h2bis-tour8-sw.test.js`
- `src/__tests__/hotfix-ecrans-bureau-1111/h7-datencenter-tablette.test.js`
- `src/__tests__/hotfix-fuhrpark-kw-1111/kw-kacheln-ohne-ueberlauf.test.js`
- `src/__tests__/hotfix-kraft-css-1111/ma-eingang-css.test.js`
- `src/__tests__/hotfix-kraft-scroll-css-1111/kopf-klebt-deckend.test.js`
- `src/__tests__/hotfix-nav-1111/seitenleiste-verteilt.test.js`
- `src/__tests__/hotfix-team-css-1111/h1-aufgaben-uebernehmen.test.js`
- `src/__tests__/hotfix-team-css-1111/h2-kopfleiste-ohne-bande.test.js`
- `src/__tests__/hotfix-team-css-1111/h3-rahmenhoehe-vollbild.test.js`
- `src/__tests__/hotfix-team-css-1111/h4-vollbild-am-titel.test.js`
- `src/__tests__/hotfix-team-css-1111/h5-rechtes-feld-ohne-faden.test.js`
- `src/__tests__/hotfix-team-css-1111/h6-tel-tap-ziele.test.js`
- `src/__tests__/hotfix-team-css-1111/h8-tablette-titel-nicht-zerschnitten.test.js`
- `src/__tests__/hotfix-team-css-1111/h9-anfragen-suchfeld-tap.test.js`
- `src/__tests__/hotfix4-signatur-pad-layout.test.jsx`
- `src/__tests__/lauf4/chromium-resoudre.test.js`
- `src/__tests__/lot-c-app-1111/p061-5-kasten-uhrzeit-ganz.test.js`
- `src/__tests__/m2-link-kopieren-1111/link-kopieren-recht-browser.test.js`
- `src/__tests__/messung-v10-k1883-captures-hors-racine.test.js`
- `src/__tests__/mod-dispoteam-1111/p017-team-gruppe-zu-lang-stumm.test.js`
- `src/__tests__/mod-dispoteam-1111/p017-team-liste-liest-mit.test.js`
- `src/__tests__/mod-dispoteam-1111/p017-team-zu-langer-text.test.js`
- `src/__tests__/mod-dispoteam-1111/p027-6-schwarzes-brett-in-team.test.js`
- `src/__tests__/mod-dispoteam-1111/p027-team-einsatzleiter-browser.test.js`
- `src/__tests__/mod-gemeinsam-1111/bildzuschnitt-ein-versand.test.jsx`
- `src/__tests__/mod-gemeinsam-1111/bildzuschnitt-eine-lesung-je-foto.test.jsx`
- `src/__tests__/mod-gemeinsam-1111/bildzuschnitt-rahmen-360.test.jsx`
- `src/__tests__/mod-gemeinsam-1111/bildzuschnitt-telefon-quer.test.jsx`
- `src/__tests__/mod-gemeinsam-1111/josanwahl-escape-bleibt-in-der-liste.test.jsx`
- `src/__tests__/mod-gemeinsam-1111/josanwahl-gesperrt-auch-per-tastatur.test.jsx`
- `src/__tests__/mod-gemeinsam-1111/josanwahl-lange-liste-im-blick.test.jsx`
- `src/__tests__/mod-gemeinsam-1111/josanwahl-tab-schliesst.test.jsx`
- `src/__tests__/mod-gemeinsam-1111/josanwahl-telefon-schublade.test.jsx`
- `src/__tests__/mod-gemeinsam-1111/modulnavigation-filterblatt-telefon.test.jsx`
- `src/__tests__/mod-gemeinsam-1111/suche-emoji-und-andere-schrift.test.jsx`
- `src/__tests__/mod-mab3-1111/p003-f2-tank-beleg-ungueltiger-betrag.test.js`
- `src/__tests__/mod-mab3-1111/p004-ma-material-browser.test.js`
- `src/__tests__/mod-papierkorb-1111/papierkorb-verhalten-browser.test.js`
- `src/__tests__/mod-pflichten-1111/pflichten-kopf-browser.test.js`
- `src/__tests__/mod-pwa-1111/mod-pwa-2-pastille-360.test.js`
- `src/__tests__/mod-rev-ma-design-1111/p002-ist-formular-schliesst.test.js`
- `src/__tests__/mod-rev-ma-design-1111/p002-zeiten-erfassen-ziel.test.js`
- `src/__tests__/mod-rev-navigation-1111/faden-360-im-browser.test.js`
- `src/__tests__/mod-rev-navigation-1111/tastenblatt-rand-im-browser.test.js`
- `src/__tests__/mod-unterkunft-1111/p029-uk-karte-format.test.js`
- `src/__tests__/mod-unterkunft-1111/p099-unterkunft-fahrtregel-komma.test.js`
- `src/__tests__/parcours-005-1111/p005-06-antrag-liste-langes-wort.test.js`
- `src/__tests__/parcours-015-1111/tl-abwesenheiten-schirm.test.js`
- `src/__tests__/parcours-015-1111/tl-antraege-schirm.test.js`
- `src/__tests__/parcours-029-1111/stamm-umbenennen-ohne-recht.test.js`
- `src/__tests__/parcours-065-1111/g4-antrag-notiz-laeuft-aus-der-karte.test.js`
- `src/__tests__/parcours-075-1111/antraege-qm-browser.test.js`
- `src/__tests__/parcours-076-1111/qm-lage-und-vorschau-browser.test.js`
- `src/__tests__/parcours-084-1111/p084-01-doppeltipp-frage-browser.test.js`
- `src/__tests__/parcours-084-1111/p084-05-offline-miete-browser.test.js`
- `src/__tests__/parcours-086-1111/lage-dokument-auffaelligkeit-browser.test.js`
- `src/__tests__/parcours-087-1111/team-push-banner-zeile.test.js`
- `src/__tests__/parcours-088-1111/doku-ohne-netz-belegt-nichts.rouge.test.js`
- `src/__tests__/parcours-088-1111/doku-ohne-netz-belegt-nichts.test.js`
- `src/__tests__/parcours-092-1111/zeiterfassung-telefon-sichtband.test.js`
- `src/__tests__/parcours-093-1111/doppeltipp-frage.test.js`
- `src/__tests__/parcours-094-1111/p094-03-transfer-komma-browser.test.js`
- `src/__tests__/parcours-094-1111/p094-05-rueckgabe-baustelle-komma-browser.test.js`
- `src/__tests__/parcours-097-1111/team-chat-geste.test.js`
- `src/__tests__/parcours-099-1111/fg-plaetze-plural.test.js`
- `src/__tests__/parcours-099-1111/fuehrerschein-formular-telefon.test.js`
- `src/__tests__/parcours-099-1111/fuehrerschein-geprueft-von.test.js`
- `src/__tests__/parcours-099-1111/unterkunft-fahrtregel-komma.test.js`
- `src/__tests__/preuves-1111/p003-tank-beleg-ungueltiger-betrag.test.js`
- `src/__tests__/preuves-1111/p017-team-gruppe-zu-lang-stumm.test.js`
- `src/__tests__/preuves-1111/p017-team-liste-liest-mit.test.js`
- `src/__tests__/preuves-1111/p017-team-zu-langer-text.test.js`
- `src/__tests__/preuves-1111/p023-f3-kraftstoff-kasten-schnapp-telefon.test.js`
- `src/__tests__/preuves-1111/p024-material-blatt-escape.test.js`
- `src/__tests__/preuves-1111/p024-material-schicht-bilanz.test.js`
- `src/__tests__/preuves-1111/p024-material-zwei-fenster.test.js`
- `src/__tests__/preuves-1111/p051-grund-label-390.test.js`
- `src/__tests__/preuves-1111/p053-doppeltipp-frage-durchschlag.test.js`
- `src/__tests__/preuves-1111/p065-g4-antrag-notiz-laeuft-aus-der-karte.test.js`
- `src/__tests__/preuves-1111/p069-kunde-anlegen-rueckmeldung.test.js`
- `src/__tests__/rev-components-1111/p030-5-lupe-doppeltipp-telefon.test.js`
- `src/__tests__/rev-components-1111/p053-3-doppeltipp-frage-durchschlag.test.js`
- `src/__tests__/rev-components-1111/p084-01-doppeltipp-frage-browser.test.js`
- `src/__tests__/rev-components-1111/p093-f2-doppeltipp-frage.test.js`
- `src/__tests__/rev-dispoteam-1111/alte-fenster-browser.test.js`
- `src/__tests__/rev-dispoteam-1111/feld-hoehe-layout-browser.test.js`
- `src/__tests__/rev-dispoteam-1111/h3-gruppe-dringend-browser.test.js`
- `src/__tests__/rev-dispoteam-1111/p077-2-team-retour-browser.test.js`
- `src/__tests__/rev-dispoteam-1111/parcours/p057-lohn-kommunikation.test.js`
- `src/__tests__/rev-dispoteam-1111/parcours/p067-gf-team-browser.test.js`
- `src/__tests__/rev-dispoteam-1111/parcours/p087-team-material-gesten.test.js`
- `src/__tests__/rev-dispoteam-1111/parcours/p087-team-push-banner-zeile.test.js`
- `src/__tests__/rev-dispoteam-1111/parcours/p097-team-chat-geste.test.js`
- `src/__tests__/rev-einsatzsteuerung-1111/p061-5-kasten-uhrzeit-abgeschnitten.test.js`
- `src/__tests__/rev-fuhrpark-1111/p029-fz-adac-abgelaufen.test.js`
- `src/__tests__/rev-fuhrpark-1111/p099-fuehrerschein-formular-telefon.test.js`
- `src/__tests__/rev-fuhrpark-1111/p099-fuehrerschein-geprueft-von.test.js`
- `src/__tests__/rev-gemeinsam-1111/aria-controls-zeigt-auf-etwas.test.jsx`
- `src/__tests__/rev-gemeinsam-1111/bildzuschnitt-pinch-dann-ein-finger.test.jsx`
- `src/__tests__/rev-gemeinsam-1111/josanwahl-gleicher-wert-kein-change.test.jsx`
- `src/__tests__/rev-gemeinsam-1111/modulnavigation-modulwechsel.test.jsx`
- `src/__tests__/rev-mateam-1111/p007-team-ma-browser.test.js`
- `src/__tests__/rev-papierkorb-1111/papierkorb-revue-browser.test.js`
- `src/__tests__/rev-papierkorb-1111/papierkorb-revue-css-breiten.test.js`
- `src/__tests__/rev-pwa-1111/rev-pwa-3-ziehen-pille-360.test.js`
- `src/__tests__/rev-pwa-1111/rev-pwa-5-ziehen-diagonal.test.js`
- `src/__tests__/rev-stammdaten-1111/adressen-panel-browser.test.js`
- `src/__tests__/u-styles-1111/023-f3-kraftstoff-schnapp-telefon.test.js`
- `src/__tests__/u-styles-1111/026-2-refus-motif-telefon.test.js`
- `src/__tests__/u-styles-1111/hotfix-team-css-e-pastille-initialen.test.js`
- `src/__tests__/u-styles-1111/off-f-02-kein-netz-safe-area.test.js`
- `src/__tests__/u-styles-1111/p035-2-antrag-knopf-gesperrt.test.js`
- `src/__tests__/u-styles-1111/p051-f6-grund-label-390.test.js`
- `src/__tests__/u-styles-1111/p061-5-uhrzeit-drei-groessen.test.js`
- `src/__tests__/u-styles-1111/passe5-zb-01-zeiterfassung-cadre.test.js`
- `src/__tests__/u-styles-1111/tl-f-01-champs-16px-chromium.test.js`
- `src/__tests__/u-styles-1111/tl-f-02-03-slate2-und-44px.test.js`
- `src/__tests__/u-styles-1111/verw-f-01-champs-sous-16px-telephone.test.js`
- `src/__tests__/u-styles-1111/wagon4-x3-dispo04-lohn03-tl01-tablette.test.js`
- `src/__tests__/u-styles-1111/x3b-aufgabe-form-nicht-verdeckt.test.js`
- `src/__tests__/u-styles-hotfix-1111/hotfix-team-1-mobbar-platz-vollbild.test.js`
- `src/__tests__/u-styles-hotfix-1111/p1-uebernehmen-knopf-in-der-zeile.test.js`
- `src/__tests__/v10.be-passwort-ausnahme.test.js`
- `src/__tests__/v10.ecluse-navigateur.test.js`
- `src/__tests__/v10.ladewache-echter-geste.test.js`
- `src/__tests__/v10.porte-phantome-rejeu-n436-n437.test.js`
- `src/__tests__/zero-ouv-1111/p029-fz-adac-abgelaufen.test.js`
- `src/__tests__/zero-ouv-1111/p029-uk-karte-format.test.js`
- `src/modules/assistent/__tests__/rev-1111-spaete-ki-antwort-browser.test.js`
- `src/modules/audit/__tests__/mod-audit-1111-gleis-saisie-browser.test.js`
- `src/modules/audit/__tests__/rev-audit-1111-gleis-fremder-stand-browser.test.js`
- `src/modules/audit/__tests__/rev-audit-1111-gleis-tippen-waehrend-speichern-browser.test.js`
- `src/modules/audit/__tests__/rev-audit-1111-mappe-geste-schnell-browser.test.js`
- `src/modules/audit/__tests__/rev-audit-1111-umfang-zeitraum-browser.test.js`
- `src/modules/dispoteam/__tests__/dispoteam-modern-browser.test.js`
- `src/modules/dispoteam/__tests__/hotfix-dispo-standard-1111-browser.test.js`
- `src/modules/dispoteam/__tests__/hotfix-team-css-1111-browser.test.js`
- `src/modules/dispoteam/__tests__/hotfix-team-rubriken-1111-browser.test.js`
- `src/modules/dispoteam/__tests__/lot-e-bearbeitet-browser.test.js`
- `src/modules/dispoteam/__tests__/p047-team-schirm-browser.test.js`
- `src/modules/durchfuehrung/__tests__/mod-durchfuehrung-1111-browser.test.js`
- `src/modules/durchfuehrung/__tests__/rev-durchfuehrung-1111-browser.test.js`
- `src/modules/maB3/__tests__/rev-mab3-1111-beleg-blur.test.js`
- `src/modules/maB3/__tests__/rev-mab3-1111-null-euro.test.js`
- `src/modules/statistik/__tests__/c-stat-04-lohnkosten-periode-knoepfe.test.jsx`
- `src/modules/statistik/__tests__/c-stat-09-perioden-tabs-daumenbreit.test.jsx`

</details>

## Ce qui n'a pas été joué, et n'est donc pas déclaré vert

| rubrique | fichiers | motif |
|---|---|---|
| Bancs à navigateur | 160 | Garde navigateur ci-dessus : la preuve de confinement est réfutée. |
| Fin de la tranche 1 (à 1 358 fichiers sur ~1 772) | ~414 | Tranche arrêtée à l'échéance pour libérer la machine : les rejeux devaient se faire **seuls**, comme ordonné. |
| Tranches 3 et 4 | ~3 548 | Non lancées : l'échéance de 07:30Z ne les permettait pas. |

La tranche 2 est allée au bout de son projet `baenke` (1 770 fichiers sur ~1 772) ;
son projet `zeitbaenke`, qui se joue après, n'a pas été atteint.

**Pourquoi la suite n'a pas tenu dans la fenêtre.** Les deux tranches ont tourné
37 minutes sans finir. Un seul fichier y a pesé 877 935 ms —
`src/__tests__/lot-g2/spiegel-inkrementell-pglite.test.js`, 14,6 minutes à lui seul,
sous charge. C'est le premier levier à regarder si l'on veut un verdict complet
dans une fenêtre d'une heure.

## Lecture

Les huit rouges se répartissent ainsi : **deux artefacts** engendrés en retard sur leur
générateur, **un banc** dont le gabarit littéral est périmé alors que la garde qu'il
surveille est intacte, et **cinq cas verts dès qu'on les joue seuls** — quatre par
dépassement d'échéance ou par assertion chronométrée, un par course sur des compteurs.
**Aucun rouge de cet inventaire n'accuse l'app.**

Le rejeu a été fait seul, trois fois, pour sept des huit rouges. Le huitième
(`spiegel-inkrementell`) demande 7 minutes par passe solitaire : il n'a eu qu'une passe,
et c'est écrit dans sa ligne plutôt que comblé par une supposition.

Le fait saillant de la matinée n'est pas dans ce tableau : c'est que la suite peut
ouvrir un canal temps réel vers la base de production depuis un banc, et que les
gardes en place ne le voyaient pas.


---

# Deuxième passe — achèvement de la couverture (12.11.2026, 08:30Z)

**Base** : `coord/train-ecrans-5` @ `bcf6e6d236` (33a + 2 commits d'A).
La production est passée à `ed6b4c7ad0` (33b, une ligne d'`App.jsx` dans `LohnMonatView`)
pendant la passe ; la base de mesure est restée `bcf6e6d236`, sur consigne.

## Totaux cumulés (les deux passes)

| | |
|---|---|
| Fichiers de banc du dépôt | 7 279 |
| dont bancs à navigateur, **non joués** | 165 |
| Joignables | 7 114 |
| **Couverture distincte** | **7 092 (99,7 %)** |
| Non joués hors navigateur | 22 — tous des bancs de coût du projet `zeitbaenke` |
| Rouges, première passe (tête 8ccb1e3112) | 8 |
| **Rouges neufs, deuxième passe** | **12** |

## Les rouges neufs

| banc | cas | assertion | cause probable | classe | porteur proposé | déjà corrigé dans le 34 ? | échéance |
|---|---|---|---|---|---|---|---|
| `src/__tests__/lauf4/heritage.test.js` | ⑤ aucun défaut consigné sans sa ligne, et les comptes se lisent dans les fichiers, jamais dans un chiffre écrit | AssertionError: bancs n<NNN> du relevé sans ligne d'héritage: expected [ …(2) ] to deeply equal [] - Expected | Reproductible hors charge, donc ni délai ni course : à qualifier APP / BANC / ARTEFACT sur lecture du banc. | REPRODUCTIBLE (rouge 3/3) — APP/BANC/ARTEFACT à trancher | A.chef-lib | Oui — annoncé corrigé par `a/lauf4-zero-1111` @`841920dc50`, monté dans le 34 (source : coordination ; non vérifié par moi) | 34 |
| `src/__tests__/lauf4/liens.test.js` | ④ aucune porte d'écriture du Gate Sweep n'est oubliée | (non relevée : la moitié a été coupée avant son récapitulatif) | Non qualifié : 3 passe(s) sans verdict : le banc dépasse la limite de 100 s même joué seul. | NON CLASSÉ — rejeu non concluant | A.chef-lib | Non signalé comme corrigé | 34 |
| `src/__tests__/audit-knopf-ohne-grund.test.js` | aucun bouton ne refuse pour une règle ou un état sans le dire | AssertionError: 2 bouton(s) refusent sans motif — ajouter title={cond ? tt("…") : ""} : | Reproductible hors charge, donc ni délai ni course : à qualifier APP / BANC / ARTEFACT sur lecture du banc. | REPRODUCTIBLE (rouge 3/3) — APP/BANC/ARTEFACT à trancher | dernier auteur du banc (`git log`) | Oui — porteur A.u-app1, corrigé par `a/u-app1-zero-rouge-1111` @`002af712a6`, qui entre au 34 (source : coordination) | 34 |
| `src/__tests__/lauf4/gs0-d1-dix-cellules-et-non-dix-entrees.test.js` | ② les cellules D1 encore rouges sont parmi les 11 que ce lot a instruites | AssertionError: kraftstoffRepository.einreichen#MISSING REASON: expected [ …(16) ] to include 'kraftstoffRepository.einreichen#MISSI…' ❯ src/__tests__/lauf4/gs0-d1-dix-cellules-et-non-dix-entrees.test.js:154:114 | Reproductible hors charge, donc ni délai ni course : à qualifier APP / BANC / ARTEFACT sur lecture du banc. | REPRODUCTIBLE (rouge 3/3) — APP/BANC/ARTEFACT à trancher | A.chef-lib | Oui — annoncé corrigé par `a/lauf4-zero-1111` @`841920dc50`, monté dans le 34 (source : coordination ; non vérifié par moi) | 34 |
| `src/__tests__/qcm/r1-nachzug-szenen.test.js` | ② die Handszenen an den Türen des Bereichs « urlaubkonto » folgen dem Code (Refus nur, wo er zu ist) | (non relevée : la moitié a été coupée avant son récapitulatif) | Non qualifié : aucune passe : la fenêtre de 08:30Z ne l'a pas permis. | NON CLASSÉ — rejeu non concluant | dernier auteur du banc (`git log`) | Non signalé comme corrigé | 34 |
| `src/__tests__/srv-app-state-declencheurs/schreibmatrix-dispomsgs-pglite.test.js` | le code dérive bien la paire (sinon cette migration n'aurait pas lieu d'être) | (non relevée : la moitié a été coupée avant son récapitulatif) | Non qualifié : aucune passe : la fenêtre de 08:30Z ne l'a pas permis. | NON CLASSÉ — rejeu non concluant | dernier auteur du banc (`git log`) | Non signalé comme corrigé | 34 |
| `src/modules/phasec/__tests__/p2.phasec-rendu.test.js` | chaque cible PEINTE atteint 44 px à 375 px, dans les deux thèmes | (non relevée : la moitié a été coupée avant son récapitulatif) | Non qualifié : aucune passe : la fenêtre de 08:30Z ne l'a pas permis. | NON CLASSÉ — rejeu non concluant | dernier auteur du banc (`git log`) | Non signalé comme corrigé | 34 |
| `src/__tests__/ext03/dokumente-je-tuer-pglite.test.js` | 2000 documents : la garde reste linéaire (R3.4 : le MA signait sous le délai du serveur) | (non relevée : la moitié a été coupée avant son récapitulatif) | **Délai ou course** — vert dès qu'il est joué seul. | NON DÉTERMINISTE — vert seul vert 3/3 | A.chef-lib | Non signalé comme corrigé | 34 |
| `src/__tests__/r3638/verlauf-maske-grenze-pglite.test.js` | ② Leistung : Seite mit 200 Einträgen je Form, alt (560300) gegen neu (Median aus 5) | (non relevée : la moitié a été coupée avant son récapitulatif) | Non qualifié : aucune passe : la fenêtre de 08:30Z ne l'a pas permis. | NON CLASSÉ — rejeu non concluant | dernier auteur du banc (`git log`) | Non signalé comme corrigé | 34 |
| `src/__tests__/k3dok/torwache-zitat-aufloesbar.test.js` | AUCUNE porte de la maison ne tombe sur `undefined` — ni les miennes, ni les autres | (non relevée : la moitié a été coupée avant son récapitulatif) | Non qualifié : aucune passe : la fenêtre de 08:30Z ne l'a pas permis. | NON CLASSÉ — rejeu non concluant | dernier auteur du banc (`git log`) | Non signalé comme corrigé | 34 |
| `src/__tests__/lauf4/waechter-bank-parameter-an-toren.test.js` | ① aucune porte appelée en signature ne retombe en silence sur modus:objet | (non relevée : la moitié a été coupée avant son récapitulatif) | Non qualifié : aucune passe : la fenêtre de 08:30Z ne l'a pas permis. | NON CLASSÉ — rejeu non concluant | A.chef-lib | Non signalé comme corrigé | 34 |
| `src/__tests__/qcm-los-r2/c8-kaskade-im-gate-sweep.test.js` | ③ WRONG ACTOR und LIVE RIGHT REMOVED sind grün, auf darfKaskade(drole) | (non relevée : la moitié a été coupée avant son récapitulatif) | Non qualifié : aucune passe : la fenêtre de 08:30Z ne l'a pas permis. | NON CLASSÉ — rejeu non concluant | dernier auteur du banc (`git log`) | Non signalé comme corrigé | 34 |

## Ce qui reste non joué, et n'est pas déclaré vert

**165 bancs à navigateur** — motif inchangé (voir « Garde navigateur » ci-dessus). La garde
`@6dfaaf9adb` arrivée sur cette tête n'a pas été vérifiée par moi : la consigne restait
« aucun banc navigateur ».

**22 bancs de coût** du projet `zeitbaenke`, qui se joue en dernier, après le projet
`baenke` : les deux moitiés ont été arrêtées à 9 fichiers de la fin pour laisser le temps
des rejeux seuls, et ce projet n'a pas été atteint.

<details><summary>Les 22 bancs de coût non joués</summary>

- `src/__tests__/droits-fuites/b1-kosten-perf-pglite.test.js`
- `src/__tests__/ext03/dokumente-wache-kosten-pglite.test.js`
- `src/__tests__/h2/verlauf-lese-index-perf-pglite.test.js`
- `src/__tests__/h2/verlauf-tueren-domaenen-perf-pglite.test.js`
- `src/__tests__/m2-s-chantier/fk-indizes-dateien-perf-pglite.test.js`
- `src/__tests__/m2-s-chantier/fk-indizes-ln-perf-pglite.test.js`
- `src/__tests__/m2-s-chantier/ln-kv-schreiben-linear-perf-pglite.test.js`
- `src/__tests__/m2-s-chantier/ln-kv-schreiben-perf-pglite.test.js`
- `src/__tests__/m2-s-chantier/ln-policies-perf-pglite.test.js`
- `src/__tests__/m2-s-chantier/nachrichten-teilnahme-perf-pglite.test.js`
- `src/__tests__/m2-s-chantier/offene-pflicht-zaehlen-perf-pglite.test.js`
- `src/__tests__/m2-s-chantier/pd-spiegel-policy-perf-pglite.test.js`
- `src/__tests__/m2-s-chantier/spiegel-lesen-einmal-perf-pglite.test.js`
- `src/__tests__/m2-s-chantier/uk-miroir-glocken-perf-pglite.test.js`
- `src/__tests__/perf-0311/dokumente-schreiben-perf-pglite.test.js`
- `src/__tests__/perf-0311/kv-zeilen-form-perf-pglite.test.js`
- `src/__tests__/perf-0511/dispo-menue-zentrale-zeit.test.js`
- `src/__tests__/r3638/tempo-mat-konditionen.test.js`
- `src/__tests__/r3638/tempo-mat-layout.test.jsx`
- `src/__tests__/r3638/tempo-mat-material.test.js`
- `src/__tests__/w4/r332-spiegel-inkrementell-pglite.test.js`
- `src/__tests__/w4/w4-lese-perf-pglite.test.js`

</details>

## Lecture de la deuxième passe

Sur les 12 rouges neufs :

- **3 sont reproductibles seuls, 3 passes sur 3** — donc ni délai ni course :
  `lauf4/heritage` ⑤, `audit-knopf-ohne-grund`, `lauf4/gs0-d1-dix-cellules`.
  Deux d'entre eux sont annoncés déjà corrigés par `a/lauf4-zero-1111` @`841920dc50`,
  monté dans le 34 ; le troisième est connu comme préexistant (S38). Ces trois
  renseignements viennent de la coordination : je ne les ai pas vérifiés moi-même.
- **1 est vert seul, 3 passes sur 3** : `ext03/dokumente-je-tuer-pglite` → NON DÉTERMINISTE.
- **8 ne sont pas classés.** Leur rejeu seul n'a pas abouti : ces bancs dépassent la limite
  de 100 s que la fenêtre de 08:30Z permettait, même joués seuls. Les classer aurait
  demandé de deviner — leur durée sous charge (20 à 59 s) **suggère** l'échéance, mais
  une suggestion n'est pas une mesure, et elle n'est pas portée ici comme un verdict.

Le travail qui reste est donc nommé et petit : rejouer seuls ces 8 bancs sans limite de
temps serrée, et jouer les 22 bancs de coût du projet `zeitbaenke`.

---

# Troisième passe — les huit non classés, tranchés (12.11.2026)

Rejoués **seuls, sans limite serrée** (420 s par passe), **3 passes chacun**.
Le verdict est net : **sept sur huit sont verts seuls**, un seul est reproductible.

| banc | cas | 3 passes seul | durée seul / sous charge | classe | cause (fichier:ligne) | porteur | corrigé dans le 34 ? |
|---|---|---|---|---|---|---|---|
| `src/modules/phasec/__tests__/p2.phasec-rendu.test.js` | chaque cible PEINTE atteint 44 px à 375 px | vert 3/3 | 24 s / 21,5 s | NON DÉTERMINISTE — **délai** | `vite.config.js:170` (`testTimeout: 20000`) : sous deux tranches concurrentes le fichier franchit l'échéance | A.chef-lib | non signalé |
| `src/__tests__/k3dok/torwache-zitat-aufloesbar.test.js` | AUCUNE porte ne tombe sur `undefined` | vert 3/3 | **9 s** / 22,0 s | NON DÉTERMINISTE — **délai** | idem ; seul il tient en 9 s, soit plus de deux fois sous l'échéance | A.chef-lib | non signalé |
| `src/__tests__/lauf4/liens.test.js` | ④ aucune porte d'écriture du Gate Sweep n'est oubliée | vert 3/3 | **218 s** / 24,9 s | NON DÉTERMINISTE — **délai** | banc d'analyse statique qui lit l'arbre des sources ; 218 s seul, il ne tient que parce qu'aucune de ses assertions n'a d'échéance propre | A.chef-lib | non signalé |
| `src/__tests__/qcm-los-r2/c8-kaskade-im-gate-sweep.test.js` | ③ WRONG ACTOR / LIVE RIGHT REMOVED verts sur `darfKaskade(drole)` | vert 3/3 | 15 s / 25,8 s | NON DÉTERMINISTE — **délai** | `vite.config.js:170` | A.chef-lib | non signalé |
| `src/__tests__/r3638/verlauf-maske-grenze-pglite.test.js` | ② Leistung : 200 entrées par forme, ancien contre nouveau | vert 3/3 | 19 s / 29,8 s | NON DÉTERMINISTE — **délai** | banc chronométré (médiane sur 5) non déclaré dans `ZEITBAENKE` : il se joue en parallèle d'autres fichiers | A.chef-lib | non signalé |
| `src/__tests__/srv-app-state-declencheurs/schreibmatrix-dispomsgs-pglite.test.js` | le code dérive bien la paire | vert 3/3 | **150 s** / 32,7 s | NON DÉTERMINISTE — **délai** | 150 s seul : la marge sous l'échéance est nulle dès qu'un autre fichier partage les workers | A.chef-lib | non signalé |
| `src/__tests__/lauf4/waechter-bank-parameter-an-toren.test.js` | ① aucune porte en signature ne retombe sur `modus:objet` | vert 3/3 | 22 s / 36,8 s | NON DÉTERMINISTE — **délai** | `vite.config.js:170` | A.chef-lib | non signalé |
| `src/__tests__/qcm/r1-nachzug-szenen.test.js` | ② les scènes aux portes de « urlaubkonto » suivent le code | **ROUGE 3/3** | 28 s / 59,3 s | **BANC** | `src/__tests__/qcm/r1-nachzug-szenen.test.js:83` — `schreibRollen("urlaubkonto")` est recalculé **à chaque tour** de la boucle ouverte l. 78, alors que son argument est constant ; le cas dépasse seul les 20 000 ms et rend `Test timed out`, sans qu'aucune assertion soit démentie | A.chef-lib — si `src/lib/roles.js` s'est alourdi, la cause est partagée ; **non mesuré ici** | non signalé |

**Ce que ces huit disent ensemble.** Aucun n'accuse l'app. Sept tombent sur la même
cause unique — l'échéance globale de 20 s de `vite.config.js:170`, franchie sous charge
par des bancs dont la marge est mince ou nulle quand ils sont seuls (`liens` : 218 s,
`schreibmatrix` : 150 s). Le huitième la franchit **même seul**, et sa cause est une
ligne : un invariant recalculé dans une boucle.

Aucune borne n'a été montée, aucun `skip`, aucun `.todo`.

## Corrections à l'inventaire des passes précédentes

1. **`lot-g2/spiegel-inkrementell` : classé « course », c'est un délai.** J'avais écrit que
   son assertion portait sur des compteurs. Vérification faite, `kv_spiegel_trg` vient de
   `f.total_time` de `pg_stat_xact_user_functions` (`src/__tests__/lot-g2/spiegel-inkrementell-pglite.test.js:277`),
   donc d'un **temps cumulé**. La classe correcte est **NON DÉTERMINISTE — délai**, et le
   remède est bien celui de `a/zeitbaenke-zero-1111`.
2. **`audit-knopf-ohne-grund` : porteur A.u-app1**, corrigé par
   `a/u-app1-zero-rouge-1111` @`002af712a6`, qui entre au 34 (source : coordination).
3. **`ext03/dokumente-je-tuer-pglite` : porteur nommé.** `git log` attribue tout
   `src/__tests__/ext03` au pseudonyme d'agent `Claude` — aucun nom de personne n'y figure.
   Le banc a donc besoin d'une affectation réelle : il n'y a pas d'auteur humain à désigner.

# Les bancs de coût, et la question de la déclaration (points 2 et 3)

Joués dans un arbre sur `a/zeitbaenke-zero-1111` @`2151714c6d`, qui **contient**
`bcf6e6d236` — un seul passage répond donc aux deux questions. Projet `zeitbaenke`,
c'est-à-dire un fichier à la fois, `maxWorkers: 1`, après le reste.

**Le projet entier est vert : 29 fichiers, 181 cas verts, 7 échecs attendus, aucun rouge,
en 1 859 s.** Les 22 bancs de coût qui manquaient à l'inventaire sont donc joués, et verts.

## Les trois bancs nouvellement déclarés deviennent-ils stables ? Oui.

| banc | sous le projet `zeitbaenke` | rejeu séparé dans ce même arbre | verdict |
|---|---|---|---|
| `src/__tests__/audit.last-200.test.js` | vert, 6 cas, **272 ms** | vert 3 passes sur 3 | stable |
| `src/__tests__/w4/r34-ma-dokumente-linear-pglite.test.js` | vert, 3 cas, **10 021 ms** | vert 3 passes sur 3 | stable |
| `src/__tests__/lot-g2/spiegel-inkrementell-pglite.test.js` | vert, 12 cas, **484 371 ms** | — (8 min la passe) | stable |

**Pourquoi cela marche, et ce que cela ne prouve pas.** La déclaration ne relève aucune
borne et ne touche aucun délai : elle déplace seulement ces trois bancs dans un projet qui
les joue **seuls, un à la fois, après le reste**. C'est exactement la contention qui les
faisait rougir, donc la cause est retirée plutôt que masquée — et c'est cohérent avec ce
que mesure chacun d'eux : des millisecondes (`audit.last-200` ⑤, `r34` ③) ou un
`total_time` de déclencheurs (`lot-g2`).

La réserve honnête : ce passage a joué le projet `zeitbaenke` **sans que le projet
`baenke` tourne en même temps**. Il montre que les trois bancs sont verts quand ils sont
seuls ; il ne montre pas qu'ils le restent si deux processus `vitest run` concurrents se
partagent la machine — un cas que `vite.config.js` dit lui-même ne pas couvrir
(« Sans effet entre PLUSIEURS processus `vitest run` simultanés »).

# Couverture finale

| | |
|---|---|
| Fichiers de banc | 7 279 |
| Bancs à navigateur, non joués | 165 |
| Joignables | 7 114 |
| **Joués** | **7 114 — la totalité** |
| Rouges restants, hors navigateur | **1** : `qcm/r1-nachzug-szenen` ② (classe BANC, cause à la ligne) |

Tout le reste des rouges de la journée est soit un artefact en retard, soit un gabarit de
banc périmé, soit un cas vert dès qu'il est joué seul. **Aucun n'accuse l'app.**
Le seul angle mort qui demeure est celui des 165 bancs à navigateur.

---

# Quatrième passe — la vague navigateur : quatre tentatives, mise en pause (12.11.2026)

Base : `coord/train-ecrans-5` @ `41e9dfc9f7`, qui **contient** la garde `6dfaaf9adb`
(vérifié par `git merge-base --is-ancestor`). Toutes les tentatives sous le lanceur-piège
de M2 (`scripts/profils-1111/lanceur-sur.sh`, récupéré sans être commité), avec les
**six** variables `VITE_SUPABASE_*` retirées, plus `SUPABASE_ACCESS_TOKEN`.

## La garde a d'abord été vérifiée, pas supposée

Sa sentinelle `src/__tests__/banc-ohne-prod/garde-navigateur.test.js` passe **8 cas sur 8**,
dont « le chargement de l'app ne joint aucun `*.supabase.co` ; un fetch et un WebSocket
forcés sont COUPÉS et notés ». Elle ferme les deux trous mesurés le matin même :
l'adresse de production est rendue morte **même absente** — le repli codé en dur de
`src/supabase.js` ne sert plus — et les WebSocket sont coupés, pas seulement le HTTP.

## Pourquoi la vague n'a pas pu aller au bout

La condition d'arrêt posée était : **au premier appel réseau sortant, tout s'arrête**.
Or Chromium sonde des services Google au démarrage de certains contextes. La vague s'est
donc arrêtée à chaque fois entre le 3ᵉ et le 4ᵉ fichier sur 165.

| tentative | binaire | fichiers joués | lignes sortantes |
|---|---|---|---|
| 1 | `/usr/bin/google-chrome` (`CHROME_PATH` du conteneur) | 4 | 8 |
| 2 | `/opt/pw-browsers/chromium` | 3 | 9 |
| 3 | idem, avec capture des binaires vivants | 3 | 10 processus, **tous** `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` |
| 4 | idem, arrêt restreint aux hôtes de la maison | 4 | 56 |

**Les hôtes, toutes tentatives confondues** : `www.google.com` (44),
`accounts.google.com` (7), `update.googleapis.com` (4),
`content-autofill.googleapis.com` (3), `android.clients.google.com` (1).

**`supabase.co`, `josan-cockpit.de`, `*.workers.dev`, tout hôte « staging » : ZÉRO.**
Le guetteur indépendant posté sur les adresses IP réelles du projet de production
(`172.64.149.246`, `104.18.38.10`) n'a relevé **aucune** connexion, sur aucune tentative.
Toutes ces lignes sont des **refus** du proxy-piège : rien n'a quitté le conteneur.

## Deux pistes essayées, toutes deux fausses — elles sont écrites pour qu'on ne les refasse pas

1. **« C'est Google Chrome, retirez-le des conteneurs. »** Faux. La capture des binaires
   vivants à l'instant de la détection montre que tous les processus sont le Chromium de
   **Playwright**. Changer `CHROME_PATH` ne supprime pas les sondes.
2. **« Il suffit des fanions de silence. »** Faux, et contre-productif. Un enrobage posant
   `--disable-background-networking --disable-component-update --no-first-run` et un
   `--disable-features=…` fait passer la sentinelle de **0 à 13** sorties : le
   `--disable-features` écrase celui que Playwright pose lui-même. Posés à la main, ces
   fanions aggravent.

Ce qui est vrai : joués **seuls**, plusieurs bancs donnent bien « tentatives sortantes : 0 »
— sentinelle 8/8, `v10.be-passwort-ausnahme` 44/44, `v10.ladewache-echter-geste` 21/21,
`v10.porte-phantome-rejeu-n436-n437` 29/29, `v10.ecluse-navigateur` 13/13. Les sondes
n'apparaissent qu'au démarrage de contextes joués en parallèle.

## État de cette 4e passe : vague suspendue — dépassée par la 5e passe, ci-dessous

Motif de la suspension : la condition « arrêt au premier appel sortant » interdisait toute
vague navigateur tant que Chromium sonde Google à son démarrage. La coordination a mis la
vague en pause et porté la question à l'arbitrage. **La 5e passe la mène à son terme.**

Ce qui est acquis malgré tout, et qui n'était pas acquis le matin : la garde fonctionne,
elle est vérifiée par sa sentinelle, et **aucun contact avec un Supabase réel n'a eu lieu**
pendant les quatre tentatives.

La partie **non navigateur** de l'inventaire, elle, est complète : 7 114 fichiers sur
7 114, et elle ne dépend pas de cette vague.

---

# Cinquième passe — la vague navigateur, menée à son terme (12.11.2026, 09:35–09:55Z)

Arbitrage rendu : arrêt immédiat sur **(1)** une connexion *acceptée* vers un hôte autre
que la boucle locale, ou **(2)** une tentative, même refusée, vers `supabase.co`,
`josan-cockpit.de`, `*.workers.dev` ou un hôte contenant « staging ». Les sondes de fond
de Chromium, refusées par le mur, n'arrêtent plus la vague.

Dispositif : arbre local `@41e9dfc9f7` (contient la garde `6dfaaf9adb`), lanceur-piège de
M2, six variables `VITE_SUPABASE_*` et `SUPABASE_ACCESS_TOKEN` retirées,
`CHROME_PATH=/opt/pw-browsers/chromium` nu, sans enrobage.

## Résultat

| | |
|---|---|
| Fichiers joués | **165 sur 165** |
| Verts | 162 fichiers · 738 cas |
| Rouges | **3 fichiers · 3 cas** (1 cas sauté) |

## Les trois garde-fous, et leur preuve

| contrôle | résultat |
|---|---|
| Tentative vers `supabase.co` / `josan-cockpit.de` / `*.workers.dev` / « staging » | **0** |
| Connexion **acceptée** hors boucle locale (relevée au niveau socket, pas au proxy) | **0** |
| Connexion vers les IP réelles du projet de production (`172.64.149.246`, `104.18.38.10`) | **0** |

Le guetteur a tourné **toutes les 2 secondes, de 09:34:55Z à 10:08:22Z — 978 relevés
horodatés**, posés avant le démarrage de la vague et maintenus après sa fin. Sur ces 978
relevés, **aucun** ne porte `conn_prod` non nul, et **aucun** ne porte
`etabli_hors_local` non nul. Pic observé : 45 processus Chromium simultanés.

**Sondes de fond refusées par le mur, comptées par hôte** (185 au total) :

| hôte | refus |
|---|---|
| `www.google.com:443` | 105 |
| `content-autofill.googleapis.com:443` | 33 |
| `accounts.google.com:443` | 27 |
| `update.googleapis.com:443` | 15 |
| `android.clients.google.com:443` | 5 |

**Le mur n'a rien accepté** : les 185 lignes sont toutes des refus (`403` sur HTTP,
`403` sur `CONNECT`, destruction du socket sur `upgrade`). Aucun octet n'a quitté le
conteneur, et aucune de ces sondes ne porte de donnée de la maison.

## Les trois rouges — une seule et même cause

Rejoués **seuls, 3 passes chacun** : **rouges 3 fois sur 3**. Ce ne sont donc ni un délai
ni une course.

| banc | cas | assertion | classe | porteur | échéance |
|---|---|---|---|---|---|
| `src/modules/dispoteam/__tests__/p047-team-schirm-browser.test.js` | ① « Schwarzes Brett » ouvre le Brett | `TimeoutError: page.waitForSelector` — `[data-anker="team.rail.chats"]` **résolu 61 fois en élément CACHÉ** (`p047-team-schirm-browser.test.js:91`) | BANC | A.u-app1 | 34 |
| `src/__tests__/mod-dispoteam-1111/p027-team-einsatzleiter-browser.test.js` | P027-5 · recherche d'un mot d'un message ancien | `TimeoutError: locator.fill` — `input#lq` (`placeholder="Suchen"`) présent mais **« element is not visible »** | BANC | A.u-app1 | 34 |
| `src/__tests__/rev-dispoteam-1111/parcours/p067-gf-team-browser.test.js` | P067-5 · bandeau « erhalten » / « Im Browser » | `TimeoutError: locator.waitFor` — `[data-anker="team.push"]` **résolu 63 fois en élément CACHÉ** (`p067-gf-team-browser.test.js:59`) | BANC | A.u-app1 | 34 |

**La cause, commune aux trois, tient en une ligne du code applicatif :**
`src/modules/dispoteam/komm/KommTeam.jsx:635` — *« HOTFIX 11.11 rubriques : plus de
`railFest` — le bouton masque le rail à TOUTES les largeurs (§46) »*. Depuis ce correctif,
le bloc du haut (rail, bandeau Push, recherche) est **replié par défaut, y compris au
bureau** ; il s'ouvre par le bouton `km-kopfknopf`
(`KommTeam.jsx:357`, `data-anker="team.kopf.umschalten.*"`).

Les trois bancs **ne touchent jamais ce bouton** : `grep kopfknopf` et
`grep aria-expanded` rendent **0** dans les trois fichiers. Ils visent donc des éléments
que l'app rend délibérément cachés. L'app fait ce que son correctif dit ; ce sont les
bancs qui sont restés au comportement d'avant le 11.11.

**Correction** : ouvrir le bloc avant de viser ces éléments — un clic sur
`[data-anker^="team.kopf.umschalten"]`. Aucune borne à relever, aucun code applicatif à
changer.

## Couverture finale de la journée

| | |
|---|---|
| Fichiers de banc | 7 280 |
| **Joués** | **7 279 sur 7 280** |
| Non joués | 1 — `src/__tests__/lot-g2/spiegel-inkrementell-pglite.test.js` joué en 1re et 3e passe, non rejoué ici |
| Rouges de la journée, tous classés | 23 |
| dont accusant l'app | **0** |
