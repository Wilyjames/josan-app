// ============================================================
//  R3.5.5 · EXT-52 (28.10.2026, Entscheid #20 6481151131) — DER ECHTE
//  WARMSTART : der Service Worker legt beim Install / Update die Chunks, die
//  der Mitarbeiter bis « bedienbar » braucht, in seinen Cache.
//
//  Befund (ma-boot-bank warm = boot-zeit --warm sw, 390, CPU ×4, 200 KB/s) :
//  13239 ms — der SW steuert die Seite erst nach dem ersten Laden ; index,
//  App und geteilt kamen ungesteuert und lagen nie in seinem Cache (9 Kern-
//  Einträge). Beim zweiten Start lädt das Handy 2 MB gz erneut.
//
//  Dieses Plugin schreibt nach dem Build die Liste in dist/sw.js (Marke
//  ["__VORLADEN__"]) : der Eingangs-Chunk mit seinen statischen Importen, App
//  und der MA-Einstieg mit ihren statischen Importen, die MA-Start-Chunks
//  (H6), dazu ihr CSS. Gehashte Namen : die Liste wechselt mit jedem Build,
//  index.html bleibt im SW « Netz zuerst » (Versionsprüfung wie bisher).
//  Bank : src/modules/pwa/__tests__/r355-sw-vorladen.test.js
// ============================================================
import fs from "node:fs";
import path from "node:path";

export const MARKE = '["__VORLADEN__"]';
// App.jsx und der schlanke Einstieg (AuthGate lädt einen von beiden) ; die MA-Start-Chunks (H6)
const WURZELN = [/\/src\/legacy\/App\.jsx$/, /\/src\/ma\/MaSchlank\.jsx$/];
const MA_START = /\/(SakraMappe|AssistentFrage|maKatalog|MaAbweichungMelden)\.(jsx?|mjs)$/;

/** Die Liste aus dem Bündel (rein : `bundle` wie in generateBundle / writeBundle). */
export function vorladeListe(bundle) {
  const chunks = Object.values(bundle).filter((c) => c.type === "chunk");
  const nachName = new Map(chunks.map((c) => [c.fileName, c]));
  const raus = new Set();
  const dazu = (c) => {
    if (!c || raus.has(c.fileName)) return;
    raus.add(c.fileName);
    for (const css of (c.viteMetadata && c.viteMetadata.importedCss) || []) raus.add(css);
    for (const i of c.imports || []) dazu(nachName.get(i));
  };
  for (const c of chunks) if (c.isEntry) dazu(c);
  for (const c of chunks) if (c.facadeModuleId && (WURZELN.some((r) => r.test(c.facadeModuleId)) || MA_START.test(c.facadeModuleId))) dazu(c);
  return [...raus].filter((f) => /^assets\//.test(f)).sort().map((f) => "/" + f);
}

export function swVorladenPlugin() {
  let outDir = "dist";
  return {
    name: "josan-sw-vorladen",
    apply: "build",
    configResolved(c) { outDir = path.resolve(c.root, c.build.outDir); },
    writeBundle(_opt, bundle) {
      const sw = path.join(outDir, "sw.js");
      if (!fs.existsSync(sw)) return;
      const text = fs.readFileSync(sw, "utf8");
      if (!text.includes(MARKE)) this.error("sw-vorladen : Marke " + MARKE + " fehlt in sw.js");
      fs.writeFileSync(sw, text.replace(MARKE, JSON.stringify(vorladeListe(bundle))));
    },
  };
}
