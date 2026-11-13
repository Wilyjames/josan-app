# T36 · Stammdaten sort d'App.jsx (12.11.2026, A.u-app1)

Concept T36 validé par le propriétaire ; plan validé par A.chef-uniques (07:45Z), décisions de 08:25Z et 09:08Z.
Le but : sortir les gros écrans d'App.jsx à comportement ÉGAL. Stammdaten d'abord, MaPlan ensuite.

## Ce qui a bougé
- `function Stammdaten` (App.jsx l.18263–19498 de la base T36, 1236 lignes) vit dans
  `src/modules/stammdaten/StammdatenSchirm.jsx`, octet pour octet (`export function Stammdaten`).
- App.jsx garde **22520 lignes**, sans aucune insertion :
  - l.14 : `import { Stammdaten } from "../modules/stammdaten/StammdatenSchirm.jsx";`, collé sur la ligne d'import existante ;
  - l.18263 : une ligne de renvoi ; l.18264–19498 : vides. Les numéros cités ailleurs ne bougent pas ;
  - l.6933 : `export { MA, Stammdaten };` est inchangé (il réexporte l'import). À sa suite, sur la même ligne,
    `export { BaustellenAdressenPanel, BueroPersonal, FunktionsListe, I, KundenStammdaten, LohnSaetze, Sec, StammTextFeld,
    ZertPflege, austrittGesperrteMelden, austrittMonatGesperrt, austrittMonatsKarte, demoAdmin, kvFarbe, meldeZugangEntzug };`.
    Les quinze déclarations restent intactes ; le module les importe d'App.jsx (cycle ESM, rien n'est lu à l'évaluation) ;
  - les imports que seul Stammdaten utilisait RESTENT dans App.jsx, rendus muets pour eslint sur leur ligne : même ordre
    d'évaluation, et les lecteurs de lignes d'import restent vrais.
- **Décision A (12.11 09:54Z), option (c)** : le DREHBUCH du LAUF 4 (fichier protégé, jamais touché) cite
  `stammdaten.rechtUmschalten` et `stammdaten.rechteStandard` dans App.jsx. Ces deux gestes RESTENT donc dans App.jsx, aux
  lignes 18485–18493, avec un texte identique à la base (le drehbuch cite 18377/18380 : une dérive déjà présente sur la base,
  que woche3 ⑨ nomme sans rougir). Ils sont enveloppés par `function rechteGesten({sd,schreibRechte,rechteSetzen,setStammdaten,
  toast,rechteSpur})` sur les lignes vides 18484 et 18494, exportée par la liste de la l.6933. Le module les reçoit par UNE
  ligne d'appel, suivie de 8 lignes vides, ce qui garde sa numérotation ; E1 remonte ces 9 lignes à leur place.
- Les trois écrans `faul()` (KundenStammdaten, FunktionsListe, BaustellenAdressenPanel) restent la MÊME instance.

## Preuves d'équivalence (src/__tests__/t36/)
- **E1 — texte** : la fonction, avec les 9 lignes d'App.jsx (18485–18493) remises à la place de la ligne d'appel, est identique octet pour octet (sha256 et nombre de lignes, fixture `stammdaten-e1.json`).
  Chacun de ses noms libres se résout vers la même source (même fichier, même export). Chaque nom tiré d'App.jsx y reste
  exporté.
- **E2 — rendu** : rendu serveur, 8 cas (master voll/leer/demo/ziel, qm, lohn, einsatzleiter, buero), horloge fixe ;
  mêmes empreintes sha256 avant et après (`stammdaten-e2.json`). Les écrans `faul()` sont chauffés jusqu'à un rendu stable.
  Limite : pas d'useEffect ni de clic ; E1 couvre le reste.
- Sensibilité : une seule classe changée dans la plage fait rougir 9 cas sur 11.

## Lecteurs
- `src/__tests__/_quelle.js` : `quelle()` (App.jsx + écrans sortis, concaténés : positives ET négatives gardent leur
  sens), `appAllein()` (App.jsx seul : wc, numéros de ligne), `quellen()` (un fichier à la fois, pour qui parse).
- 1019 bancs non navigateur lisent le source d'App.jsx. 94 rougissaient après le déplacement et 0 sur la base.
  Ils passent par quelle()/appAllein()/quellen(), et les registres suivent l'écran.
- Réécritures d'expects DÉCLARÉES (avant → après), même nombre :
  1. `audit-appjsx-20261104/aud-appjsx-queue` : `zeilen.length - (APP.endsWith("\n")?1:0)` → `appAllein().split("\n").length - (appAllein().endsWith("\n")?1:0)`, toBe(22520) ;
  2. `audit-e1-20261105/aud-d02-g1-003-fiche-luecken` : `s.split("\n").length` → `appAllein().split("\n").length`, toBe(22521) ;
  3. `audit-entscheid/d9-konto-umhaengen-schirm` : `app.split("\n").length - 1` → `appAllein().split("\n").length - 1`, toBe(22520) ;
  4. `agenten-rollen-schreibrechte-ohne-schirm` ① et ③ : `endsWith(legacy/App.jsx)` → `endsWith(modules/stammdaten/StammdatenSchirm.jsx)` ;
  5. `lauf4/woche3` ⑨bis : `probe(App.jsx:defZeile, "probe.Stammdaten")` → `probe(StammdatenSchirm.jsx:<ligne « await mutiereStammdaten( »>, "probe.Stammdaten")`, attendu « derive » inchangé.
- Registres suivis : `src/diagnose/schirme-nach-abbildung.json` (stammdaten-kombinationen, kunden),
  `docs/AUTOPILOT/VT2609/LAUF-4/ANKER-LECTEUR-KONTROLLE.json` (App.jsx:19210 → StammdatenSchirm.jsx:1017),
  k4-plus-inventar (5 clés), n304 SIEBEN_ORTE, l15 HANDGARDE (stammdaten_import).

## Dispense héritée — FAUTE design-stamm-5
App.jsx était hors des règles « polices » (design.schrift, liste DRUCK) et « décimaux » (aud-d10, HORS_PERIMETRE).
Le module hérite de la dispense, pour CE fichier seul et ses 5 champs exacts : 2× `fontSize:13` (comptés) et les 3
champs Kraftstoff readOnly (Verbrauch, Verbrauch Bus, Kraftstoffpreis). FAUTE design-stamm-5, après le 35 : corriger les
5 champs, puis retirer la dispense.

## Ce qui n'est pas à ce lot
- Timeouts préexistants (aussi sur la base) : r35-akte-anlegen-server-pglite, schreibmatrix-dispomsgs-pglite (inventaire ZÉRO ROUGE).
- Bancs navigateur : les 8 bancs vitest qui touchent Stammdaten ont été joués par A.chef-uniques (12.11 09:3xZ) sur @6fc543591b, garde 6dfaaf9adb ancêtre, env -u VITE_SUPABASE_* : 38/38 verts, p030-5 compris ; ils ont été rejoués par A.chef-uniques (10:1xZ) sur @ed19cb6e48 : 38/38 verts. La session A.u-app1 refuse le navigateur.
