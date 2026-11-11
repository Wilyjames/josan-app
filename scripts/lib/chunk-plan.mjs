// ============================================================
//  K4-GPT-PERF-BUNDLE · 30.10.2026 (Koordinator #43 6517876057, Punkt 7 ;
//  Audit 34 « Ladewelle und Bundle », Befunde 1, 3, 4).
//
//  DER SCHNITT DER MORCEAUX, AUS DEM MODULGRAPHEN STATT AUS PFADLISTEN.
//
//  Vorher (R3.5, 28.10.) : drei Gruppen — start ($initial) / vendor / geteilt.
//  Gemessen am Build von ad11ace5f :
//   ① `supabase.js` lädt `import("./lib/rechte.js")` beim Boot. `rechte.js`
//     und `rechteKatalog.js` lagen in `geteilt` (1 138 KiB gz) : die Rechte-
//     Lesung wartete auf den GANZEN Chunk (≈ 1 s auf 390).
//   ② `geteilt` nahm jedes src-Modul, das ≥ 2 Chunks teilen — auch 116 Module
//     (≈ 200 KB gz), die nur faule Schirme brauchen. Sie luden beim Boot mit.
//   ③ `index` bündelte react-dom & Co. mit App-Code, `styles.js` lag in
//     `geteilt` : jeder Zug änderte ihre Hashes, der SW-Cache half nach einem
//     Deploy nicht.
//
//  Jetzt, aus dem Graphen (Plugin-Hook `buildEnd`, vor dem Schnitt) :
//   · START  = statische Hülle der Einstiege + statische Hülle von START_DAZU
//              (`rechte.js`) — liegt im Einstieg `index`.
//   · HÜLLE  = START + statische Hülle jedes Moduls, das START dynamisch lädt
//              (App, MaSchlank, push, realtimeTabellen … : was der Boot holt).
//   · vendor-start : node_modules aus START, dazu die Stil-Tokens (stabil
//              über Züge, eigener Hash).
//   · stil   : `styles.js` (+ `styles/tablet.js`), eigener Hash.
//   · geteilt-spaet : src-Module, ≥ 2 Chunks, AUSSERHALB der Hülle — nur
//              faule Schirme laden sie ; der Boot nie.
//   · geteilt : der Rest wie bisher.
//  Kein Pfad wird von Hand gepflegt : wandert ein Modul in die Boot-Hülle,
//  wandert es beim nächsten Build von selbst nach `geteilt`.
//  Bänke : src/__tests__/k4-chunk-plan.test.js, r35-chunk-gruppen.test.js.
// ============================================================

/** Einstiegsnahe Module, die in den Start-Chunk gehören, obwohl der Einstieg sie dynamisch lädt. */
export const START_DAZU = ["/src/lib/rechte.js"];
/** Faule Module, die App beim Boot ohne Geste lädt (gemessen 30.10., boot-zeit : 11 von 16 Rollen holen
 *  `planFolger` vor « bedienbar ») — ihre statische Hülle gehört zum Boot, sonst ziehen sie `geteilt-spaet` nach.
 *
 *  C1 · 11.11.2026 (A.l-perf, mesuré sur 2b8611932f) : `ZentraleBand` et `DispoTeamLeiste` sont rendus
 *  par la coque d'App SANS geste (App.jsx:5683 et :5719, hors de tout `view===…`). Au démarrage de
 *  l'Einsatzleitung et de la Lohn ils tiraient donc `geteilt-spaet` (380 Ko gz) AVANT « utilisable »
 *  — dont 11 % seulement était exécuté — plus `vendor` (20 Ko gz) : une vague de plus à ~4,1 s.
 *  Leur enveloppe statique appartient au Boot ; le reste de `geteilt-spaet` ne doit plus suivre.
 *  Banc de structure : src/__tests__/l-perf-1111/c1-huelle-ohne-geteilt-spaet.test.js. */
export const HUELLE_DAZU = [
  "/src/lib/dokument/planFolger.js",
  "/src/modules/gemeinsam/ZentraleBand.jsx",
  "/src/modules/dispoteam/components/DispoTeamLeiste.jsx",
  "/src/modules/kraftstoff/components/KraftstoffLeitstand.jsx",
];
/** Stil-Tokens : von `main.jsx` UND `styles.js` gebraucht — im stabilen Chunk, damit `stil` nicht `index` importiert. */
export const STIL_TOKENS = /\/src\/styles\/tokens\.js$/;
export const STIL = /\/src\/(styles\.js|styles\/tablet\.js)$/;
const NM = /node_modules/;
const SRC = /\/src\//;
const norm = (id) => String(id).split("\\").join("/");

/** Statische Hülle (importedIds) von `wurzel` in `menge` ; `info(id)` liefert { importedIds }. */
export function huelleVon(wurzel, info, menge = new Set()) {
  const offen = [wurzel];
  while (offen.length) {
    const id = offen.pop();
    if (menge.has(id)) continue;
    menge.add(id);
    for (const x of (info(id) && info(id).importedIds) || []) offen.push(x);
  }
  return menge;
}

/** Rein : aus dem Modulgraphen START und HÜLLE berechnen. `ids` = alle Modul-IDs, `info(id)` = { isEntry, importedIds, dynamicallyImportedIds }. */
export function bootPlan(ids, info, startDazu = START_DAZU, huelleDazu = HUELLE_DAZU) {
  const start = new Set();
  for (const id of ids) if (info(id) && info(id).isEntry) huelleVon(id, info, start);
  for (const s of startDazu) for (const id of ids) if (norm(id).endsWith(s)) huelleVon(id, info, start);
  const huelle = new Set(start);
  for (const id of start) for (const d of (info(id) && info(id).dynamicallyImportedIds) || []) huelleVon(d, info, huelle);
  for (const h of huelleDazu) for (const id of ids) if (norm(id).endsWith(h)) huelleVon(id, info, huelle);
  return { start, huelle };
}

/** Plugin + Gruppen, die denselben Plan teilen. Ohne Graph (z. B. in einer Bank, die nur die Config liest) bleiben die Mengen leer. */
export function chunkPlan({ startDazu = START_DAZU, huelleDazu = HUELLE_DAZU } = {}) {
  let plan = { start: new Set(), huelle: new Set() };
  const plugin = {
    name: "k4-chunk-plan",
    apply: "build",
    buildStart() { plan = { start: new Set(), huelle: new Set() }; },
    buildEnd() {
      const ids = [...this.getModuleIds()];
      plan = bootPlan(ids, (id) => this.getModuleInfo(id), startDazu, huelleDazu);
    },
  };
  const gruppen = [
    { name: "vendor-start", test: (id) => plan.start.has(id) && (NM.test(id) || STIL_TOKENS.test(norm(id))), priority: 40 },
    { name: "stil", test: (id) => STIL.test(norm(id)), priority: 35 },
    { name: "start", test: (id) => plan.start.has(id), priority: 30 },
    { name: "vendor", test: NM, priority: 20, minShareCount: 2 },
    // rolldown nimmt mit einem Modul seine Abhängigkeiten in die Gruppe (includeDependenciesRecursively) :
    // läge geteilt-spaet VOR geteilt, zöge es Boot-Module mit, und der Boot lüde es (gemessen 30.10. : 775 KB gz).
    // Darum greift `geteilt` (nur die Hülle, deren Abhängigkeiten wieder in der Hülle liegen) ZUERST.
    { name: "geteilt", test: (id) => SRC.test(norm(id)) && plan.huelle.has(id), priority: 15, minShareCount: 2 },
    { name: "geteilt-spaet", test: (id) => SRC.test(norm(id)) && !NM.test(id), priority: 10, minShareCount: 2 },
  ];
  return { plugin, gruppen, plan: () => plan };
}

/** Die Grenze des Service Workers (`public/sw.js`, MAX_ASSETS) aus seinem Text. */
export function maxAssetsAus(swText) {
  const m = /const MAX_ASSETS = (\d+);/.exec(String(swText));
  return m ? Number(m[1]) : null;
}

/** Pur : les fichiers d'un bundle qui comptent pour le cache du Service Worker.
 *  11.11.2026 (A.l-perf) — une sourcemap (`*.map`) n'est JAMAIS demandée par le navigateur :
 *  elle n'entre pas dans le cache du SW et ne peut donc pas refroidir un démarrage chaud.
 *  Les builds de prod n'en émettent aucune ; une course de mesure avec `--sourcemap` en émet
 *  une par chunk, et la borne se déclenchait sur des fichiers que personne ne sert.
 *  La borne elle-même n'est PAS montée : elle reste MAX_ASSETS de public/sw.js.
 *  Banc : src/__tests__/l-perf-1111/c2-asset-grenze-ohne-karten.test.js */
export const gezaehlteAssets = (bundle) => Object.keys(bundle || {}).filter((f) => f.startsWith("assets/") && !f.endsWith(".map"));

/** Plugin : der Build bricht ab, wenn er mehr Dateien unter assets/ legt, als der SW-Cache hält. */
export function assetGrenze(maxAssets) {
  return {
    name: "k4-asset-grenze",
    apply: "build",
    generateBundle(_o, bundle) {
      const n = gezaehlteAssets(bundle).length;
      if (maxAssets != null && n > maxAssets) this.error(`assets/ hat ${n} Dateien > MAX_ASSETS ${maxAssets} (public/sw.js) : warme Starts würden kalt.`);
    },
  };
}
