// ZWILLING-SMART-1, 25.12.2026 : zwanzig Arten je Auftrag (scripts/wily-smart1-1225/*.txt), gelesen wie im Bildschirm. Jeder Satz trifft seine Karte ; fehlt etwas, fragt Wily danach. Mit SMART1_BERICHT=<datei> schreibt der Lauf nur die Liste.
import fs from "node:fs"; import path from "node:path"; import { it, describe, expect, vi, beforeEach } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an", "zwilling:dossier_1225": "an", "zwilling:ziel_drei_plaene_1224": "an" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
beforeEach(() => schalterLeserSetzen(() => KARTE)); schalterLeserSetzen(() => KARTE);
const { lies } = await import("./_smart1Lesen.js");
const ORT = path.resolve("scripts/wily-smart1-1225"), bericht = process.env.SMART1_BERICHT, nur = process.env.SMART1_NUR;
const DATEIEN = fs.readdirSync(ORT).filter((f) => f.endsWith(".txt") && (!nur || nur.split(",").includes(f.replace(".txt", ""))));
/** Steht die Karte da, ist es richtig ; fehlt etwas, genügt auch eine Rückfrage von Wily. */
const richtig = (r, ids, fehlt) => (ids.includes(r.id) && !r.fremd) || (fehlt && r.id === "antwort");
const lesen = (f) => { let ids = [], drole = ""; const aus = []; for (const z of fs.readFileSync(path.join(ORT, f), "utf8").split("\n")) { if (z.startsWith("## ")) { const p = z.slice(3).split(" "); ids = p[0].split("|"); drole = p[1]; } else if (z.trim() && !z.startsWith("#")) { const fehlt = z.startsWith("? "); aus.push({ ids, drole, fehlt, satz: fehlt ? z.slice(2) : z }); } } return aus; };
describe.each(DATEIEN)("%s", (f) => {
  const L = lesen(f);
  if (bericht) { it("Bericht", () => { const z = L.map((x) => { let r; try { r = lies(x.satz, x.drole); } catch (e) { r = { id: "PANNE", satz: String(e.stack).slice(0, 200), text: "" }; } return [richtig(r, x.ids, x.fehlt) ? "ok" : "--", x.ids.join("|"), x.drole, (x.fehlt ? "? " : "") + x.satz, r.id + (r.fremd ? " FREMD" : ""), r.satz === x.satz ? "" : r.satz, r.id === "antwort" ? r.text.slice(0, 120) : ""].join("\t"); }); fs.appendFileSync(bericht, z.join("\n") + "\n"); }, 600000); return; }
  it.each(L.map((x) => [x.ids.join("|"), x.drole, x.satz, x]))("%s · %s · %s", (a, b, c, x) => { const r = lies(x.satz, x.drole); expect(richtig(r, x.ids, x.fehlt), `${r.id} « ${r.satz} » ${r.text}`).toBe(true); });
});
