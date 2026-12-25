// 24.12.2026 — « Start » de Wily est la première page du bureau : elle ne tire plus tout ce que les écrans à la demande partagent (scripts/lib/chunk-plan.mjs, WILY_WURZELN).
// Mesuré avant : 5,2 Mo (geteilt-spaet) pour ≈ 50 petits fichiers. Sous perf:ma_leicht_1223 (production) ; sans lui, le découpage d'avant.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { bootPlan, huelleVon, WILY_WURZELN, BUERO_TEILE, FRAGE_WURZEL, MZ_WURZELN, WILY_FADEN } from "../../../../scripts/lib/chunk-plan.mjs";

const W = path.resolve(import.meta.dirname, "../../../..");
/** Un petit graphe inventé : module → { s : imports statiques, d : import() }. */
function graph(g, eintritt) {
  const ids = Object.keys(g), wer = (k, id) => ids.filter((x) => (g[x][k] || []).includes(id));
  return { ids, info: (id) => (g[id] ? { isEntry: id === eintritt, importedIds: g[id].s || [], dynamicallyImportedIds: g[id].d || [], importers: wer("s", id), dynamicImporters: wer("d", id) } : null) };
}
const F = (n) => "/r/src/" + n, B = "/r" + BUERO_TEILE, Q = "/r" + FRAGE_WURZEL, [P, K] = WILY_WURZELN.map((x) => "/r" + x), MZ = "/r" + MZ_WURZELN[0];
const g = {
  [F("main.jsx")]: { d: [F("App.jsx"), B, Q] }, [F("App.jsx")]: { s: [F("logik.js")], d: [P, K, MZ, F("Stadt.jsx")] }, [F("logik.js")]: {},
  [B]: { s: [F("lage.js")] }, [F("lage.js")]: { s: [F("logik.js")] },
  [Q]: { s: [F("ausFrage.js")] }, [F("ausFrage.js")]: {},
  [P]: { s: [F("daten.js"), F("ausFrage.js"), F("lage.js")], d: [F("Smart.jsx")] }, [F("daten.js")]: { s: [F("hilfen.js"), F("logik.js")] }, [F("hilfen.js")]: {},
  [F("Smart.jsx")]: { s: [F("daten.js"), F("nurSmart.js")] }, [F("nurSmart.js")]: {},
  [K]: { s: [F("satz.js")] }, [F("satz.js")]: {},
  [MZ]: { s: [F("satz.js"), F("nurMz.js")] }, [F("nurMz.js")]: {},
  [F("Stadt.jsx")]: { s: [F("hilfen.js"), F("nurStadt.js"), F("nurMz.js")] }, [F("nurStadt.js")]: {},
};
const kurz = (s) => [...s].map((x) => x.split("/").pop()).sort();

describe("le paquet de la plateforme", () => {
  const { ids, info } = graph(g, F("main.jsx")), p = bootPlan(ids, info, [], [], undefined, undefined, MZ_WURZELN);
  it("il tient le cadre, le catalogue et ce qu'ils partagent ; « Smart », la ville et le Zwilling gardent ce qui n'est qu'à eux", () => {
    expect(kurz(p.wily)).toEqual(["KatalogSchirm.jsx", "Plattform.jsx", "daten.js", "hilfen.js"]);
    expect(p.daten.has(F("satz.js"))).toBe(true);   // 25.12.2026 : partagé avec le Zwilling, il va dans geteilt-daten ; sinon le Zwilling tirait ce paquet, et avec lui l'assistant (3,2 Mo), sur la Lage
    expect(p.mzGeteilt.has(F("satz.js"))).toBe(false); expect(p.mzGeteilt.has(F("nurMz.js"))).toBe(true);
  });
  it("fermé : tout ce qu'il importe est dans l'app, chez l'assistant, au bureau ou chez lui ; donc rien d'autre ne se charge avec « Start »", () => {
    for (const x of p.wily) for (const y of huelleVon(x, info)) expect(p.huelle.has(y) || p.frage.has(y) || p.daten.has(y) || p.lauf.has(y) || p.buero.has(y) || p.gemein.has(y) || p.wily.has(y), y).toBe(true);
  });
  it("jamais au démarrage : aucun de ses fichiers n'est dans la coque", () => { for (const x of p.wily) expect(p.huelle.has(x), x).toBe(false); });
  it("sans perf:ma_leicht_1223 : vide, aucun paquet de plus", () => {
    const ohne = Object.fromEntries(Object.entries(g).filter(([k]) => k !== B).map(([k, v]) => [k, { s: v.s, d: (v.d || []).filter((x) => x !== B) }])), z = graph(ohne, F("main.jsx"));
    expect(bootPlan(z.ids, z.info, [], []).wily.size).toBe(0);
  });
  it("les deux racines existent, et le paquet passe après ceux qu'il importe, avant ceux qui l'importent", () => {
    for (const w of WILY_WURZELN) expect(fs.existsSync(path.join(W, w)), w).toBe(true);
    const t = fs.readFileSync(path.join(W, "scripts/lib/chunk-plan.mjs"), "utf8"), rang = (n) => +new RegExp(`name: "${n}", test: [^\\n]*?priority: ([\\d.]+)`).exec(t)[1];
    for (const vor of ["geteilt", "geteilt-gemein", "geteilt-frage", "geteilt-lauf", "geteilt-buero"]) expect(rang(vor), vor).toBeGreaterThan(rang("geteilt-wily"));
    for (const nach of ["geteilt-mz", "geteilt-beginn", "geteilt-spaet"]) expect(rang("geteilt-wily"), nach).toBeGreaterThan(rang(nach));
  });
  it("la fenêtre « Wily » et « Frag Wily » du téléphone ont leur petit morceau commun : fermé (react seulement), complet, avant geteilt-spaet", () => {
    for (const f of WILY_FADEN) expect(fs.existsSync(path.join(W, f)), f).toBe(true);
    const lies = (f) => fs.readFileSync(path.join(W, f), "utf8"), rein = (f) => [...lies(f).matchAll(/(?:from|import)\s*["']([^"']+)["']/g)].map((m) => m[1]);
    for (const f of WILY_FADEN.filter((x) => x.endsWith(".js"))) for (const i of rein(f)) expect(i === "react" || WILY_FADEN.includes(path.posix.join(path.posix.dirname(f), i)), `${f} → ${i}`).toBe(true);
    // ce que les deux importent de wilyTeam1224 est dans la liste : une feuille oubliée retomberait dans geteilt-spaet
    const team = (f) => rein(f).map((i) => path.posix.join(path.posix.dirname(f), i)).filter((i) => i.startsWith("/src/modules/wilyTeam1224/")), faden = new Set(team("/src/modules/wilyTeam1224/WilyFaden.jsx"));
    const beide = team("/src/modules/wilyPlattform1224/Lade.jsx").filter((i) => faden.has(i)); expect(beide.length).toBeGreaterThan(5); for (const i of beide) expect(WILY_FADEN, i).toContain(i);
    const t = lies("/scripts/lib/chunk-plan.mjs"), rang = (n) => +new RegExp(`name: "${n}", test: [^\\n]*?priority: ([\\d.]+)`).exec(t)[1]; expect(rang("geteilt-faden")).toBeGreaterThan(rang("geteilt-spaet"));
  });
});
