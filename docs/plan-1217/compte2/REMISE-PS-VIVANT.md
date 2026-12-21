# REMISE — C2-PLANSPIEL-VIVANT → relève du lot FLUX (21.12.2026)

Raison : contexte de la fenêtre trop chargé (deux lots faits : VIVANT, puis la preuve du geste). Rien de cassé, rien en cours.

## Fait (en file, COORD2 le pose dans h70)
- `c2/planspiel-vivant-1221` 7d3804c3b9 (= f5494ac9d0 + preuve) — CONTROLE-OK. Liste des freins :
  `docs/plan-1217/compte2/PLANSPIEL-VIVANT-1221.md`. Décor continu dans l'app, dossiers lus qui roulent (`lebenTakt`),
  main de l'autopilot, Kreislauf visible, liens bz-linie qui coulent après un geste, Steuerpult → `PL_APP.pulsRelesen([{quelle:"zwilling"}])`.

## Lot suivant demandé par COORD2 (17:02Z) : FLUX — branche `c2/planspiel-flux-1221`
Poussée : prod `ff59b486c5` (h69) + fusion de `c2/planspiel-vivant-1221` (le flux a besoin que la ville ne soit plus « still »).
Aucun code du lot FLUX écrit.

Objectif (Chef : « on ne voit aucune interaction entre les éléments ») : des flux de VRAIES données qui circulent SEULS
et en continu entre les quartiers (Ketten, Netz-Motor, Abläufe qui passent d'un domaine à l'autre, Drähte vivants).
Partage : moi/relève = le mouvement visible ; C2-PLANSPIEL-EINGESTELLT (session_013TyqLGaSjXndGZ1kvciDXn) = réglage et
déclenchement (elle possède `lesen/{einstellung1221,regelkreis,pupitre,zentrale}.js` : ne pas les modifier, lui demander
une fonction pure exportée si besoin).

### Sources réelles déjà dans le dépôt / l'app
1. `src/modules/planspiel1215/lesen/pupitre.gen.json` → `ablaeufe` : 700 Abläufe, chacun `d` (domaine : netz, plan, terrain,
   ln, res, verw, komm, geld…), `f` (Abläufe suivants : souvent un autre domaine = le flux « d'un domaine à l'autre »),
   `sig.an` (profils qui reçoivent son signal = flux vers les maisons des profils `prof.<profil>`), `k` (sa Kette).
   C'est la carte RÉELLE des liens configurés (catalogue 1217). Domaine → Bereich : `pupitre/regeln.js` BEREICH_VON.
2. Steuerpult lu (`pupitre/pupitreDaten.js` pultLesen) : par Ablauf `wirksam`, Aufträge, `ausgefuehrt`, « laeuft » → la
   CADENCE/intensité réelle d'un flux (0 exécuté → flux pointillé lent ; exécuté → pastilles).
3. Drähte : `src/lib/zwilling/drahtVorschlaege.js` (+ T15, T15bis, LnOffenbach, NkVerw, ResPsa via
   `regelkreis.js` drahtKatalogFuer) `{ id, von: "glocke:x"|"kette:y"|"regel:z"|"kalender:…", nach: <ablauf>, wirkung }` ;
   décisions lues `q.draehte` (RPC tagesbericht_draehte_lesen : draht_id, entscheidung, stufe) ; vivant = geltend + stufe ≥ 1
   (`verdrahtungKern.js` draehteMitEntscheidung). Relevé EING : 183 Drähte, 147 vivants, 13 morts, 23 ouverts.
4. Netz-Motor : `q.netzVerlauf` (porte « netz » de l'Einstellen) — exécutions réelles.
5. Dossiers en route : déjà animés (`PL.appLeben` → `lebenTakt`, p3-karte.js).
NE PAS restaurer les 53 anciennes voies `daten.json` : retirées exprès (K8 Chef, `PL_APP.ohneAlt`, clé pupitre_1217).

### Où coder (et pourquoi)
- Source de la ville : `docs/planspiel-1215/plan/p3-karte.js` (horloge `takt`, `lebenTakt`, `lauf`, `gleisWeg`, `bogen`,
  `fxSignal`) et `p1b-app.js` (pont app : y ajouter `PL.appFluesse()` qui lit `window.PL_APP`) ; régénérer
  `node scripts/planspiel-1215/app-bauen.mjs src/modules/planspiel1215/host/planspiel.gen.js` (jamais le .gen à la main).
- Donner les flux à la ville SANS nouvelle clé énumérable sur PL_APP (gardes baustellen-1218 ④ et puls-sonnettes-1218 ⑦
  comparent `Object.keys(app)`) et SANS ligne ajoutée à `appDaten.jsx` (gardes einstellen-erhalten-1219 ②,
  einstellen-lesbar-1219 ⑥) ni à `Pupitre.jsx` (lage-ort-1221). Piste : la ville importe/lit le JSON embarqué
  (`window.PL_DATEI` dans app-bauen.mjs : ajouter `pupitre.gen.json` aux fichiers embarqués) ; l'activité via
  `PL_APP.lesen` existant.
- Il faut une table domaine → bâtiment de la ville (ORT : `org.*`, `prof.*`, `g1..g7`) ; à écrire dans p3/p1b.
- Les bancs Chromium à empreinte (`ouverture-1219`, `blatt-layout-1219`) tournent en mouvement réduit : rien ne doit être
  dessiné en plus quand `PL.ruhig()` ; sinon refaire leurs empreintes avec `OUV_DUMP=1` / `BLATT_DUMP=1`.
- Arrêts à garder : onglet caché, ville quittée, prefers-reduced-motion. Décor à 20 img/s (déjà en place).

### Outils prêts
- `scripts/planspiel-vivant-1221/captures.mjs [gen] [dossier]` : séquences 390/1280 + mesure (img/s du décor, saccades,
  pastilles, main, Kreislauf) ; à étendre avec un compteur de flux (`.fx-ding` en vol, sans geste).
- `scripts/planspiel-vivant-1221/geste.mjs` : geste Entrée sur un bâtiment, liens qui coulent.
- Comparaison prod : copier le gen de la prod dans `src/modules/planspiel1215/host/_tmp/` (le bundler résout depuis la racine), effacer après.
- Bancs : `TZ=UTC` et `TZ=Europe/Berlin npx vitest run src/modules/planspiel1215` (≈ 4 min chacun) ; prod h69 a 2 rouges
  connus (ablaeufe-v2-1216 ① ②). Voisins : grep des tests qui lisent planspiel.gen / p3-karte / Pupitre / appDaten (11 fichiers, 111 tests).
