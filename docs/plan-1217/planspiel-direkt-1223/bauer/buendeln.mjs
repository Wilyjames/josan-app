// Bündelt die echten Rechen-Module der App (unverändert) für die Maquette. Einzige Ersatzdatei: der Leser der Kopie.
import { createRequire } from "node:module"; import fs from "node:fs"; import path from "node:path";
const S = "/WERKSTATT", WT = S + "/wt-echt", HIER = S + "/final/kern", P = WT + "/src/modules/planspiel1215/host/plan1222/";
const rq = createRequire(WT + "/package.json"); const { rolldown } = await import(rq.resolve("rolldown"));
const LEER = new Map([[P + "simkern/signale117.js", "export const signalAlsEreignis = () => null; export const signalVerzeichnis = () => [];"], [P + "simkern/ablaeufe.js", "export const ablaufAlsEreignis = () => null; export const ablaufVerzeichnis = () => [];"], [P + "simkern/signale.js", "export const SIGNALE = []; export const signalVerzeichnis = () => [];"]]);
const gesehen = [];
const b = await rolldown({ input: HIER + "/eingang.js", platform: "browser", treeshake: { moduleSideEffects: false }, plugins: [{ name: "maquette",
  resolveId(q, von) { const kurz = { "SIMKERN/": P + "simkern/", "OPTIMUM/": P + "optimum/", "V2/": WT + "/src/modules/v2/" }; for (const k in kurz) if (q.startsWith(k)) { const z = kurz[k] + q.slice(k.length); return z === P + "simkern/lesen.js" ? HIER + "/lesen-maquette.js" : z; } if (q === "V2ZEIT") return WT + "/src/modules/v2/kern/zeit.js";
    if (von && q.startsWith(".")) { const z = path.resolve(path.dirname(von), q); if (z === P + "simkern/lesen.js") return HIER + "/lesen-maquette.js"; } return null; },
  load(id) { if (LEER.has(id)) return LEER.get(id); return null; },
  transform(c, id) { gesehen.push(path.relative(WT, id)); if (id === P + "simkern/index.js") { const a = 'umfang: ganz ? "alle" : neuOffen'; if (!c.includes(a)) throw new Error("Stelle nicht gefunden"); c = c.replace(a, 'umfang: ganz ? "alle" : Array.isArray(opt.umfang) ? opt.umfang : neuOffen');
      // Die Maquette braucht mehr von dem, was der Kern ohnehin rechnet: die rohe Option, die Welt danach, Kette und Bedingungen je Option, die Kandidaten.
      for (const [alt, neu] of [
        ['const x = o._o, b = optionen[i === 0 ? 1 : 0]; delete o._o; if (!x) return;', 'const x = o._o, b = optionen[i === 0 ? 1 : 0]; if (!x) return;'],
        ['handarbeit: t.handarbeit, _o: o,', 'handarbeit: t.handarbeit, _o: o, _w: welt, kette: ketteBauen(verlustJeGlied(vor), verlustJeGlied(danach, weg)), bedingungen: bedingungenBauen(vor, danach, { gelesen }),'],
        ['suche: { vollstaendig: K.suche.vollstaendig, knoten: K.suche.knoten },', 'suche: { vollstaendig: K.suche.vollstaendig, knoten: K.suche.knoten }, _k: { kandidaten: K.kandidaten, fahrzeuge: K.fahrzeuge, offen: K.offen, betroffen: K.betroffen }, _a: A.welt, _st: stoerungK, _danach: weltDanach, _schein: scheinVon(stand1, berlinMinuten(alt.bis, "23:59")),'],
      ]) { if (!c.includes(alt)) throw new Error("Stelle nicht gefunden: " + alt.slice(0, 40)); c = c.replace(alt, neu); }
      return c; } return null; } }] });
const { output } = await b.generate({ format: "iife", name: "KERN", minify: process.argv[2] !== "lang" });
fs.writeFileSync(HIER + "/kern.js", output[0].code); console.log(output[0].code.length, "Zeichen,", gesehen.length, "Dateien"); console.log(gesehen.join("\n"));
