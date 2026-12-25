// 25.12.2026 (K7) — la porte des gros dépôts (scripts/lib/depot-tuer-1225.mjs, src/lib/depotTuer1225.js). Données inventées.
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { depotSchneiden, DEPOTS, DEPOT_TUER_AN } from "../../../scripts/lib/depot-tuer-1225.mjs";
import { appGraph } from "../../../scripts/lib/app-teile.mjs";

const { REIHE } = vi.hoisted(() => ({ REIHE: [] }));
vi.mock("../../lib/storage.js", async (o) => { const m = await o(); return { ...m, seriellesRepository: (k, r, opt = {}) => { const raus = m.seriellesRepository(k, r, opt); REIHE.push({ r, opt, raus }); return raus; } }; });
import { depotTuer } from "../../lib/depotTuer1225.js";

const W = path.resolve(__dirname, "../../.."), lies = (p) => fs.readFileSync(W + p, "utf8");
const quellen = fs.readdirSync(W + "/src", { recursive: true }).map(String).filter((f) => /\.jsx?$/.test(f) && !/__tests__|\.test\./.test(f)).map((f) => fs.readFileSync(W + "/src/" + f, "utf8"));

describe("les cinq dépôts", () => {
  for (const d of DEPOTS) it(`${d.split("/")[3]} : même exports, des méthodes qui rendent une promesse, rien d'inconnu d'appelé`, async () => {
    const S = depotSchneiden(lies(d), d), echt = await import(/* @vite-ignore */ W + d);
    const namen = [...appGraph(S.tuer).gibt.keys()].filter((n) => !n.startsWith("__d_"));
    const weiter = [...S.tuer.matchAll(/export \{([^}]*)\} from/g)].flatMap((m) => m[1].split(",").map((x) => x.trim().split(" as ").pop()));
    expect([...new Set([...namen, ...weiter])].sort()).toEqual(Object.keys(echt).sort());
    for (const n of S.depots) {
      const o = echt[n]; if (!o) continue;
      const nicht = Object.keys(o).filter((k) => typeof o[k] !== "function"); expect(nicht, n).toEqual([]);   // une valeur ne pourrait pas attendre
      const { r, opt } = REIHE.find((x) => x.raus === o);
      const sofort = (opt.nurLesen || []).filter((k) => r[k] && r[k].constructor.name !== "AsyncFunction"); expect(sofort, `${n} : lecture sans promesse`).toEqual([]);
      const re = new RegExp(`\\b${n}\\??\\.(\\w+)(?:\\?\\.)?\\(`, "g"), gerufen = new Set(quellen.flatMap((q) => [...q.matchAll(re)].map((m) => m[1])));
      expect([...gerufen].filter((k) => !(k in o)), `${n} : nom inconnu`).toEqual([]);
    }
    for (const n of S.rufe) if (echt[n]) expect(echt[n].constructor.name, n).toBe("AsyncFunction");
  }, 60000);
  it("la porte est petite, le vrai garde le reste", () => {
    for (const d of DEPOTS) { const S = depotSchneiden(lies(d), d); expect(S.tuer.length).toBeLessThan(25000); expect(S.echt.length).toBeGreaterThan(S.tuer.length * 5); }
  });
  it("l'interrupteur : seulement avec ma_leicht", () => {
    expect(DEPOT_TUER_AN({ VITE_PERF_DEPOT_TUER_1225: "an" })).toBe(false); expect(DEPOT_TUER_AN({ VITE_PERF_DEPOT_TUER_1225: "an", VITE_PERF_MA_LEICHT_1223: "an" })).toBe(true);
  });
});

describe("la coupe, exécutée", () => {
  it("rien en double, l'état reste un, l'effet au chargement garde son moment", async () => {
    const T = fs.mkdtempSync(path.join(os.tmpdir(), "depot-")), M = T + "/src/modules/x"; fs.mkdirSync(M, { recursive: true }); fs.mkdirSync(T + "/src/lib", { recursive: true });
    fs.writeFileSync(T + "/package.json", '{"type":"module"}');
    fs.writeFileSync(T + "/src/lib/hilfe.js", "export const lauf = []; export const seriellesRepository = (k, r) => r;");
    fs.writeFileSync(T + "/src/lib/depotTuer1225.js", "export const depotTuer = (l) => ({ ruf: (n) => async (...a) => (await l())[n](...a), objekt: (n) => new Proxy({}, { get: (_z, k) => async (...a) => (await l())[n][k](...a) }) });");
    const quelle = `import { lauf, seriellesRepository } from "../../lib/hilfe.js";
export const KEY = "a"; const MERK = new Set(); lauf.push("effet"); let lesung = 0;
export function klein(x) { MERK.add(x); return KEY + x; }
async function zaehle() { lesung++; return [MERK.size, lesung, klein("z")]; }
export const xRepository = seriellesRepository(KEY, { zaehle, async doppelt(x) { return x * 2; } });
xRepository.spaeter = async () => "dazu";
export async function frei() { return xRepository.doppelt(4); }
`;
    const S = depotSchneiden(quelle, "/src/modules/x/repository.js"); fs.writeFileSync(M + "/repository.js", S.tuer); fs.writeFileSync(M + "/repository.echt.gebaut.js", S.echt);
    const hol = (f) => import(/* @vite-ignore */ pathToFileURL(f).href), t = await hol(M + "/repository.js"), h = await hol(T + "/src/lib/hilfe.js");
    expect(h.lauf).toEqual(["effet"]); expect(t.klein("q")).toBe("aq");
    expect(await t.xRepository.zaehle()).toEqual([1, 1, "az"]); expect(await t.xRepository.zaehle()).toEqual([2, 2, "az"]);
    expect(await t.frei()).toBe(8); expect(await t.xRepository.spaeter()).toBe("dazu"); expect(h.lauf).toEqual(["effet"]);
    fs.rmSync(T, { recursive: true, force: true });
  });
  it("une variable partagée réécrite ailleurs arrête la coupe", () => {
    expect(() => depotSchneiden("let n = 0; export const lies = () => n; export function setz(x) { n = x; }", "/src/modules/x/repository.js")).toThrow(/réécrit ailleurs/);
  });
});

describe("la porte", () => {
  const echt = () => { const lauf = []; return { lauf, m: { repo: { a: async (x) => { lauf.push("a" + x); return x; }, b: async (x) => { lauf.push("b" + x); return x; } }, frei: async (x) => x + 1 } }; };
  it("des appels faits avant l'arrivée partent dans l'ordre, une seule fois, et rendent la valeur", async () => {
    const { lauf, m } = echt(); let los; const lade = vi.fn(() => new Promise((r) => { los = () => r(m); })), t = depotTuer(lade), r = t.objekt("repo");
    const p = [r.a(1), r.b(2), r.a(3)]; expect(lauf).toEqual([]); await Promise.resolve(); await Promise.resolve(); los();
    expect(await Promise.all(p)).toEqual([1, 2, 3]); expect(lauf).toEqual(["a1", "b2", "a3"]); expect(lade).toHaveBeenCalledTimes(1);
  });
  it("arrivé, l'objet est le vrai : même fonction, `in`, `Object.keys`, ajout", async () => {
    const { m } = echt(), t = depotTuer(async () => m), r = t.objekt("repo"), frueh = r.a; await t.laden();
    expect(r.a).toBe(m.repo.a); expect("c" in r).toBe(false); expect(Object.keys(r)).toEqual(["a", "b"]); r.c = 1; expect(m.repo.c).toBe(1); expect(await frueh(7)).toBe(7); expect(r.fehlt).toBeUndefined();
  });
  it("réseau tombé : l'appel est rejeté, le suivant recharge", async () => {
    const { m } = echt(); let n = 0; const t = depotTuer(async () => { if (!n++) throw new TypeError("Failed to fetch"); return m; });
    await expect(t.ruf("frei")(1)).rejects.toThrow("Failed to fetch"); expect(await t.ruf("frei")(1)).toBe(2);
  });
  it("une méthode que le vrai n'a pas rejette ; l'objet n'est pas pris pour une promesse", async () => {
    const { m } = echt(), t = depotTuer(async () => m), r = t.objekt("repo"); expect(r.then).toBeUndefined(); await expect(r.nichts()).rejects.toThrow(TypeError);
  });
});
