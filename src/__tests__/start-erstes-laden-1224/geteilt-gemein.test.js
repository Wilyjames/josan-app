// START-ERSTES-LADEN 24.12.2026 — le bureau ne tire plus l'assistant, le moteur ni les écrans du Mitarbeiter entiers (scripts/lib/chunk-plan.mjs, bootPlan).
// Fiche : docs/schalter/start-differenz-1224.md, « Appareil vide ».
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { bootPlan, huelleVon, BEGINN, MA_DAZU, BUERO_TEILE, FRAGE_WURZEL, LAUF_WURZELN } from "../../../scripts/lib/chunk-plan.mjs";

/** Un petit graphe inventé : module → { s : imports statiques, d : import() }. */
function graph(g, eintritt) {
  const ids = Object.keys(g), wer = (k, id) => ids.filter((x) => (g[x][k] || []).includes(id));
  return { ids, info: (id) => (g[id] ? { isEntry: id === eintritt, importedIds: g[id].s || [], dynamicallyImportedIds: g[id].d || [], importers: wer("s", id), dynamicImporters: wer("d", id) } : null) };
}
const F = (n) => "/r/src/" + n, B = "/r" + BUERO_TEILE, Q = "/r" + FRAGE_WURZEL, L = "/r" + LAUF_WURZELN[0], M = "/r" + MA_DAZU[0], M2 = "/r" + MA_DAZU[1], BEG = "/r" + BEGINN[0];
const g = {
  [F("main.jsx")]: { d: [F("App.jsx"), B, Q, L] }, [F("App.jsx")]: { s: [F("logik.js")], d: [M, M2, F("Spaet.jsx"), BEG] }, [F("logik.js")]: {},
  [B]: { s: [F("lage.js"), F("ausFrage.js"), F("ausLauf.js"), F("ausMa.js")] }, [F("lage.js")]: { s: [F("logik.js")] },
  [Q]: { s: [F("ausFrage.js"), F("nurFrage.js")] }, [F("ausFrage.js")]: { s: [F("tief.js"), F("ausMa.js")] }, [F("tief.js")]: {}, [F("nurFrage.js")]: {},
  [L]: { s: [F("ausLauf.js"), F("nurLauf.js")] }, [F("ausLauf.js")]: {}, [F("nurLauf.js")]: {},
  [M]: { s: [F("ausMa.js"), F("nurMa.js")] }, [M2]: { s: [F("ausMa.js"), F("nurMa.js")] }, [F("ausMa.js")]: {}, [F("nurMa.js")]: {},
  [BEG]: { s: [F("raum.js"), F("lage.js")] }, [F("raum.js")]: {}, [F("Spaet.jsx")]: { s: [F("raum.js"), F("rest.js")] }, [F("rest.js")]: {},
};
const { ids, info } = graph(g, F("main.jsx")), p = bootPlan(ids, info, [], []);
const kurz = (s) => [...s].map((x) => x.split("/").pop()).sort();

describe("le bureau et ce qu'il partage", () => {
  it("seul le partagé est dans les deux petits morceaux ; le reste de l'assistant, du moteur et du Mitarbeiter reste chez eux", () => {
    expect(kurz(p.gemein)).toEqual(["ausFrage.js", "ausLauf.js", "ausMa.js", "tief.js"]);
    expect(kurz(p.gemeinMa)).toEqual([]);   // 25.12.2026 : `ausMa.js` ne vient que d'écrans TARDIFS du Mitarbeiter ; geteilt-gemein-ma ne tient plus que ce que sa première page importe (banc : ma-telefon-ohne-buero-1225)
  });
  it("fermé : ce que le bureau importe est dans l'app, dans ces deux morceaux ou dans le sien ; donc rien d'autre ne se charge avec lui", () => {
    for (const x of huelleVon(B, info)) expect(p.huelle.has(x) || p.gemein.has(x) || p.gemeinMa.has(x) || p.buero.has(x), x).toBe(true);
    for (const x of p.gemein) for (const y of huelleVon(x, info)) expect(p.huelle.has(y) || p.gemein.has(y) || p.gemeinMa.has(y), y).toBe(true);
  });
  it("« beginn » : ce que la Lage lit tout de suite, sans le reste de la ville", () => {
    expect(kurz(p.beginn)).toEqual(["raum.js", BEGINN[0].split("/").pop()].sort());
  });
  it("les chemins de BEGINN existent (un fichier déplacé remettrait 1 Mo au démarrage)", () => { for (const b of BEGINN) expect(fs.existsSync(path.resolve(import.meta.dirname, "../../..", b.slice(1))), b).toBe(true); });
  it("les morceaux partagés passent avant ceux qui les importent", () => {
    const t = fs.readFileSync(path.resolve(import.meta.dirname, "../../../scripts/lib/chunk-plan.mjs"), "utf8"), rang = (n) => +new RegExp(`name: "${n}", test: [^\\n]*?priority: ([\\d.]+)`).exec(t)[1];
    expect(rang("geteilt-gemein-ma")).toBeGreaterThan(rang("geteilt-gemein")); expect(rang("geteilt-gemein")).toBeGreaterThan(rang("geteilt-ma")); expect(rang("geteilt-beginn")).toBeGreaterThan(rang("faul-ville"));
  });
});
