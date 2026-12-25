// MA-1 25.12.2026 : der trainierte Leser ruft jede Frage auch ohne Ort, Person oder Zeit auf. Keine darf dabei stürzen (gesehen : « treffpunkt … wo genau » ohne bekannte Baustelle).
import { it, expect, vi, beforeAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const K = {}; vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => K, schalterAn: (k) => K[k] === "an" }));
import { frageStellen } from "../../lib/assistent/faktenraum.js"; import modell from "../../lib/assistent/trainiert/gewichte1225.js"; const { laden, KARTE, welt } = await import("../ma2-sprache-1224/_lauf.js");
beforeAll(async () => { Object.assign(K, KARTE); schalterLeserSetzen(() => K); await laden(); });
it("jede Frage, die das Modell nennen kann, antwortet oder fragt nach, auch ohne Ort und Namen", () => {
  const sturz = new Map(), f = vi.spyOn(console, "error").mockImplementation((...a) => { const s = a.map((x) => (x && x.stack) || String(x)).join(" "), m = /Frage (\S+)/.exec(s); if (m) sturz.set(m[1], s.split("\n").slice(0, 3).join(" ").slice(0, 300)); }), w = vi.spyOn(console, "warn").mockImplementation((...a) => f(...a));
  for (const [id] of modell.klassen.filter((k) => /^[a-z]+-f\d+$/.test(k[0]) && !k[0].startsWith("ma-"))) for (const s of ["wo genau", "wer und wie viele", "wie lange noch"]) { try { frageStellen(`⇢${id} ${s}`, { drole: "chefin", person: { name: "Muster Büro" } }, welt()); } catch (e) { sturz.set(id, String(e.stack).slice(0, 300)); } }
  f.mockRestore(); w.mockRestore(); expect([...sturz]).toEqual([]);
}, 120000);
