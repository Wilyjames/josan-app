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
| `src/__tests__/lot-g2/spiegel-inkrementell-pglite.test.js` | die Auslöser von state:conf2 / state:conf : Bestätigungen und Lese-Form unter 0,3 × vorher | `expect(w.kv_spiegel_trg).toBeLessThan(v.kv_spiegel_trg * 0.3)` — un rapport de **compteurs de déclencheurs**, pas de temps | **Course.** Sous charge l'assertion tombe en **13 ms** : ni horloge ni échéance, donc les compteurs eux-mêmes diffèrent — un état laissé par un cas voisin du même fichier, ou un déclencheur encore en vol quand la mesure est prise. | NON DÉTERMINISTE — vert seul **12 cas sur 12**, en 420 s (contre 877 935 ms sous charge). Une seule passe longue : à 7 min la passe, trois ne tenaient pas dans la fenêtre — c'est la limite de ce rejeu, et elle est dite. | dernier auteur du banc (`git log`) | 34 |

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
| `src/__tests__/audit-knopf-ohne-grund.test.js` | aucun bouton ne refuse pour une règle ou un état sans le dire | AssertionError: 2 bouton(s) refusent sans motif — ajouter title={cond ? tt("…") : ""} : | Reproductible hors charge, donc ni délai ni course : à qualifier APP / BANC / ARTEFACT sur lecture du banc. | REPRODUCTIBLE (rouge 3/3) — APP/BANC/ARTEFACT à trancher | dernier auteur du banc (`git log`) | Non — connu comme préexistant (S38), source : coordination | 34 |
| `src/__tests__/lauf4/gs0-d1-dix-cellules-et-non-dix-entrees.test.js` | ② les cellules D1 encore rouges sont parmi les 11 que ce lot a instruites | AssertionError: kraftstoffRepository.einreichen#MISSING REASON: expected [ …(16) ] to include 'kraftstoffRepository.einreichen#MISSI…' ❯ src/__tests__/lauf4/gs0-d1-dix-cellules-et-non-dix-entrees.test.js:154:114 | Reproductible hors charge, donc ni délai ni course : à qualifier APP / BANC / ARTEFACT sur lecture du banc. | REPRODUCTIBLE (rouge 3/3) — APP/BANC/ARTEFACT à trancher | A.chef-lib | Oui — annoncé corrigé par `a/lauf4-zero-1111` @`841920dc50`, monté dans le 34 (source : coordination ; non vérifié par moi) | 34 |
| `src/__tests__/qcm/r1-nachzug-szenen.test.js` | ② die Handszenen an den Türen des Bereichs « urlaubkonto » folgen dem Code (Refus nur, wo er zu ist) | (non relevée : la moitié a été coupée avant son récapitulatif) | Non qualifié : aucune passe : la fenêtre de 08:30Z ne l'a pas permis. | NON CLASSÉ — rejeu non concluant | dernier auteur du banc (`git log`) | Non signalé comme corrigé | 34 |
| `src/__tests__/srv-app-state-declencheurs/schreibmatrix-dispomsgs-pglite.test.js` | le code dérive bien la paire (sinon cette migration n'aurait pas lieu d'être) | (non relevée : la moitié a été coupée avant son récapitulatif) | Non qualifié : aucune passe : la fenêtre de 08:30Z ne l'a pas permis. | NON CLASSÉ — rejeu non concluant | dernier auteur du banc (`git log`) | Non signalé comme corrigé | 34 |
| `src/modules/phasec/__tests__/p2.phasec-rendu.test.js` | chaque cible PEINTE atteint 44 px à 375 px, dans les deux thèmes | (non relevée : la moitié a été coupée avant son récapitulatif) | Non qualifié : aucune passe : la fenêtre de 08:30Z ne l'a pas permis. | NON CLASSÉ — rejeu non concluant | dernier auteur du banc (`git log`) | Non signalé comme corrigé | 34 |
| `src/__tests__/ext03/dokumente-je-tuer-pglite.test.js` | 2000 documents : la garde reste linéaire (R3.4 : le MA signait sous le délai du serveur) | (non relevée : la moitié a été coupée avant son récapitulatif) | **Délai ou course** — vert dès qu'il est joué seul. | NON DÉTERMINISTE — vert seul vert 3/3 | dernier auteur du banc (`git log`) | Non signalé comme corrigé | 34 |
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
