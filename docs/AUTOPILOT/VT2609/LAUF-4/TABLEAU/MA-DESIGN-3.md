# MA-DESIGN-3 — passation (RECYCLE)

Branche `claude/ma-design-3`, partie de `coord/hotfix-accueil` (d74040e7a0). Coordinatrice : A.
Source : `coord/uebergabe` · `maquettes/ma-mitarbeiter-app.html`, `maquettes/team.html#ma`.

## Fait
- **Material** — `26e7af29ae` (RENDU, en relecture chez A → B3). MaterialMaBereich + feuilles
  (Übergabe, Foto, teilweise/Ablehnen, Baustellen, Prüfung, Artikel, Rückgabe) + MaterialScan `mq`.
  CSS `material/components/maquette-material.css`, borné à `.maapp .macontent.macontent .mq-mat`.
  Icônes : `maDesign3/MqIc.jsx`. Captures : `captures/ma-design-3/`.
- **Barre du bas + Profil (b)** — `6551ac14f9` (un seul commit, pas séparé : pas de réécriture
  d'historique). Contient : `maTabbar/` (MaTabIcon + maquette-tabbar.css), `maProfil/maquette-profil.css`
  (voie b, CSS seule — **à NE PAS poser**, ordre A), `maDesign3/stile.js` (charge les deux),
  et un correctif de `maquette-material.css` (DatumFeld). Rien n'est branché : jeton non utilisé.
- **Team** — rien de commencé (relevé seulement).

## Reste
- Barre du bas (B2) : jeton App.jsx L738 (import MaTabIcon en fin de ligne), L19914
  (`className="tabbar mq-tabbar"`), L19916 (`{ic}` → `<MaTabIcon id={id}/>` + `aria-current`).
  Ne plus importer `maDesign3/stile.js` depuis MaTabIcon si Profil (b) n'est pas posé : remettre
  `import "./maquette-tabbar.css";`. L20043 : `onTeam={()=>setTab("chat")}` pour « Antworten in Team ».
- Profil (C1) et Team (B1) : règle d'architecture tranchée par A — nouvel écran dans le module,
  l'ancien reste dans App.jsx, seule la ligne de montage bascule sur place, avec le repli MQ2.
  Plages : MaProfil L21562-21865 ; panneaux Unterkunft/FG/Fahrzeug L20087-20500 ; MaChat
  L21385-21460 ; montages L20012 (chat), L20045 (profil, déjà modifiée par MA-2).

## Pièges
- La CSS héritée passe par `.maapp .macontent.macontent …` (styles/refonte/maapp.js) : une portée
  plus faible perd. Les feuilles fixes (`.sheet`) : z-index ≥ 9000.
- `input[type=date]` (DatumFeld) doit garder `color:transparent` : ne pas le viser par une base `input`.
- Bancs qui lisent la source de MaterialMaBereich : classes `ma-mat-scan no-print`, `ma-mat-return`,
  `ma-mat-puce`, `lbl`/`inp ta`/`inp cell r w-menge`, libellés `◐ {tt("Teilannahme bestätigen")}`,
  `✗ {tt("Ablehnen")}`, la phrase PFLICHT de n291 et « Prüfe Foto, Material… ».
- Rouge préexistant : `src/__tests__/v10.ein-wort-bricht-nicht-in-der-mitte.test.js` (déjà rouge sur la base).
- Outils de capture (scratchpad, non versionnés) : maquette rendue via `W.tab=…;render()`, sheets via
  `W.sheet=…`, team.html#ma via `W.view=…;renderPhone()` ; Übergabe semée en dev par
  `import('/src/lib/storage.js')` → `sSet('state:material', …)` puis invalidation `['material']`.
