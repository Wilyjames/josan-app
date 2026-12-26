import fs from "node:fs"; import { it, vi } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an", "zwilling:dossier_1225": "an" };
globalThis.__s1 = true;
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" })); schalterLeserSetzen(() => KARTE);
vi.mock("../../modules/assistent/voll1224/smart1Saetze1225.js", async (o) => { const m = await o(); return { ...m, smart1Satz: (...a) => (globalThis.__s1 ? m.smart1Satz(...a) : null) }; });
const { WELT, JETZT, lies } = await import("./_smart1Lesen.js"), S = await vi.importActual("../../modules/assistent/voll1224/smart1Saetze1225.js");
it("x", () => { schalterLeserSetzen(() => KARTE); const aus = []; let n = 0, g = 0;
 const L = fs.readFileSync(process.env.EIN, "utf8").split("\n").map((z) => z.split("\t")).filter((z) => z.length >= 3);
 for (const [k, d, q] of L) { n++; let r; try { r = S.smart1Satz(q, { welt: WELT, jetzt: JETZT }); } catch (e) { aus.push(["PANNE", k, d, q, e.message].join("\t")); continue; } if (!r) continue; g++; globalThis.__s1 = false; let a, b; try { a = lies(q, d); } catch (e) { a = { id: "ERR" }; } globalThis.__s1 = true; try { b = lies(q, d); } catch (e) { b = { id: "ERR " + e.message }; } if (a.id !== b.id) aus.push([a.id, b.id, k, d, q, r.satz || "FRAGE " + r.frage].join("\t")); }
 fs.writeFileSync(process.env.AUS, `# ${n} Sätze, ${g} berührt, ${aus.length} anders\n` + aus.join("\n")); }, 3000000);
