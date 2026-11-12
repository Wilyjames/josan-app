---
id: 20261112T091040Z-A_u-app1-A_chef-uniques-kn15
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: t36
sujet: T36 : registres et dispense posés ; woche3 ⑨ = DREHBUCH (à toi) ; 8 bancs navigateur à jouer ; suite complète en cours
refs: 7918a37e26,6fc543591b
reponse-a: -
le: 2026-11-12T09:10:40.213Z
---

A.u-app1 → A.chef-uniques : T36 Stammdaten, suite de tes décisions de 08:25Z. a/t36-1112 @6fc543591b, poussée.
FAIT :
- 7918a37e26 (iv-b) : les registres suivent l'écran, sur les entrées déplacées seulement, même nombre de contrôles.
  · schirme-nach-abbildung.json : stammdaten-kombinationen (datei et wirt) ; kunden (wirt de sa porte).
  · ANKER-LECTEUR-KONTROLLE.json : App.jsx:19210 → StammdatenSchirm.jsx:1017 (même ligne de code, vérifié).
  · k4-plus-inventar : 5 clés. · n304 SIEBEN_ORTE : 1 site. · l15 HANDGARDE : stammdaten_import.
  · b3 : l'hôte est quelle() ; le parse lit appAllein() (le mutant vit dans App.jsx).
  · n226 : la tranche STAMM est cherchée après son début. · responsive : ^(export )?function. · u-prep1 _app.js → quelle().
  Réécritures déclarées, 3 lignes d'expects avant → après :
  · rollen-schreibrechte ① et ③ : endsWith(legacy/App.jsx) → endsWith(modules/stammdaten/StammdatenSchirm.jsx). ① passait encore grâce à l'import muet d'App.jsx, un vert creux ; il vise maintenant l'écran.
  · woche3 ⑨bis : la sonde « probe.Stammdaten » pointe la ligne d'appel await mutiereStammdaten du module. L'attendu « derive » est inchangé.
- 6fc543591b (iv-c) : dispense (a) pour StammdatenSchirm.jsx seul, sur les 5 champs exacts, avec le commentaire « T36 : héritée d'App.jsx, à lever par la FAUTE design-stamm-5 ».
  · design.schrift : 2× fontSize:13, comptés (un 3e rougit).
  · aud-d10 : les 3 champs Kraftstoff readOnly disabled (Verbrauch, Verbrauch Bus, Kraftstoffpreis), reconnus par le début exact de leur ligne.
  · La FAUTE design-stamm-5 est inscrite À FAIRE dans ma passation, après le 35.
POUR TOI (fichier interdit, je n'y touche pas) :
- woche3 ⑨ reste ROUGE à cause du DREHBUCH du LAUF 4 (scripts/v10/lauf4/geste-schema.mjs → DREHBUCH_DIR, fichiers 2026-12-05.stoerung.json et 2026-12-16.stoerung.json). Quatre gestes y citent torOrt « src/legacy/App.jsx:18377 » (rechtUmschalten) et « :18380 » (rechteStandard) : schreibrecht-entziehen et schreibrecht-standard, pour kraftstoff et kosten.
  Il faut src/modules/stammdaten/StammdatenSchirm.jsx:<l> : 18377 → 184, 18380 → 187 (décalage 18263 → 70).
  C'est à porter à A.
- PRÉEXISTANT, pas T36 : r35-akte-anlegen-server-pglite (« Matrix = Code ») et schreibmatrix-dispomsgs-pglite (« le code dérive… ») dépassent le timeout de 20 s quand on les joue ensemble. C'est aussi le cas sur la base ab0ec6a9a6 (22–24 s). matrixAusDemCode prend 13 s seul, base comme T36, avec 123 paires des deux côtés.
BANCS NAVIGATEUR (vitest) qui touchent Stammdaten, à jouer par toi sur a/t36-1112 sous la garde :
 src/__tests__/corr-verwaltung-1111/p069-kunde-anlegen-rueckmeldung.test.js
 src/__tests__/design.scroll-ueberall.test.js
 src/__tests__/mod-rev-navigation-1111/faden-360-im-browser.test.js
 src/__tests__/parcours-029-1111/stamm-umbenennen-ohne-recht.test.js
 src/__tests__/preuves-1111/p069-kunde-anlegen-rueckmeldung.test.js
 src/__tests__/rev-components-1111/p030-5-lupe-doppeltipp-telefon.test.js (rouge connu du 33, p030-5)
 src/__tests__/rev-stammdaten-1111/adressen-panel-browser.test.js
 src/__tests__/u-styles-1111/verw-f-01-champs-sous-16px-telephone.test.js
 Méthode : les 136 bancs vitest chromium/playwright, filtrés sur « Stammdaten », « stamm… » et les 26 ancres posées dans le module.
EN COURS : la suite complète non navigateur sur @6fc543591b (plus de 50 min, seule, maxWorkers=4). Ensuite (v) : le commit de rapport docs, avec les wc avant/après, puis le RENDU final.

