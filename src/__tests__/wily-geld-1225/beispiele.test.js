// Z2, 25.12.2026 — was Wily selbst als Beispiel nennt (« Zum Beispiel: … ») in Rechnungen, Kosten, Kunden und Leistungsnachweisen, geht zu 100 % auf eine Karte. Die Sätze werden aus dem Code gelesen : ein neues Beispiel ist sofort dabei.
import { it, describe, expect, vi, beforeEach } from "vitest"; import fs from "node:fs"; import path from "node:path"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an", "assistent:handeln_1221": "an" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
beforeEach(() => schalterLeserSetzen(() => KARTE));
const { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"), { weg } = await import("./_banc.js");
const DATEIEN = ["lnPruefen", "lnKasten", "lnEingang", "lnMail1225", "bueroRest", "kunde", "projektAkte", "projektAendern", "projektLn", "projektNachweis", "projektQm", "geldKnoepfe1225", "geldKosten", "dokument1225"];
const klar = (s) => s.replace(/Hanau/gu, "Musterstadt Gbf").replace(/Kassel/gu, "Testdorf BÜ").replace(/\bMax Muster\b/gu, "Cleo Musterfeld").replace(/[\s.]+$/u, "");
export const beispiele = (d) => { const t = fs.readFileSync(path.join(process.cwd(), `src/modules/assistent/voll1224/${d}.js`), "utf8"); return [...new Set([...t.matchAll(/(?:Zum Beispiel|Oder|Sag zum Beispiel):\s+([A-ZÄÖÜ][^"`$\\]{8,200}?)(?=["`]|\. Oder:|\$)/gu)].map((m) => klar(m[1])).filter((x) => !/\s(?:den|die|das|der|Kunden)$/u.test(x)))]; };
describe.each(DATEIEN)("%s", (d) => { it("jedes Beispiel öffnet eine Karte", () => { const schlecht = beispiele(d).map((s) => [s, weg(s, "chefin", { unterwegs, bueroBefehl })]).filter(([, r]) => !r.id || r.id.startsWith("antwort")).map(([s, r]) => `${s} → ${r.id} « ${r.satz} »`); expect(schlecht).toEqual([]); }); });
it("es sind viele Beispiele, nicht drei", () => expect(DATEIEN.flatMap(beispiele).length).toBeGreaterThan(40));
