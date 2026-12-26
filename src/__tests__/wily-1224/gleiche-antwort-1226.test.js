// S5, 26.12.2026 (Ordre des Chefs, « Wily und sein Motor ») — EIN SATZ, EINE ANTWORT : derselbe Satz ohne Komma, klein geschrieben, mit « Wily, » davor, mit « bitte » dahinter oder zum zweiten Mal gesagt führt an dasselbe Ziel.
// Auf Ruf : WILY_GLEICH=an [JEDE=12] [TEIL=0/2] BERICHT=<Datei> npx vitest run src/__tests__/wily-1224/gleiche-antwort-1226.test.js . Zählt je Art der Änderung und zeigt jeden Satz, der anders ankommt.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { it, describe, expect, beforeAll, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js";
import { lies, laden, firmaSetzen, KARTE } from "./_lies1225.js"; import { gesten, MA } from "./_repertoire1225.js";
const K = { ...KARTE, "josan:wissen_voll_1213": "an", "josan:wily_trainiert_1225": "an" }, D = path.join(path.dirname(fileURLToPath(import.meta.url)), "redeweisen1225");
beforeAll(async () => { schalterLeserSetzen(() => K); _readFromFuerBank(K); firmaSetzen(); await laden(); }, 120000); afterAll(() => { schalterLeserSetzen(null); _readFromFuerBank({}); });
const DARF = () => new Map(gesten().map((g) => [g.id, g.darf])), LIEB = ["einsatzleiter", "verwaltung", "lohn", "fuhrpark", "kraftstoff", "material", "unterkunft", "fahrgemeinschaft", "lnb", "projektmanager", "qm", "chefin"], FR = { fuhr: "fuhrpark", geld: "chefin", koo: "einsatzleiter", ln: "lnb", lohn: "lohn", ma: MA, mat: "material", pers: "verwaltung", plan: "einsatzleiter", unt: "unterkunft" };
/** Was sich am Satz ändert, ohne dass sich der Sinn ändert. */
export const ARTEN = {
  "zum zweiten Mal": (s) => s,
  "ohne Zeichen am Ende": (s) => s.replace(/[\s.!?…]+$/u, ""),
  "Punkt am Ende": (s) => (/\?\s*$/u.test(s) ? s : `${s.replace(/[\s.!…]+$/u, "")}.`),
  "ohne Komma": (s) => s.replace(/,(?=\s)/gu, ""),
  "klein geschrieben": (s) => s.toLowerCase(),
  "Wily davor": (s) => `Wily, ${s}`,
  "Hallo Wily davor": (s) => `Hallo Wily, ${s}`,
  "bitte dahinter": (s) => (/bitte/iu.test(s) ? s : s.replace(/([\s.!?…]*)$/u, (m) => `, bitte${m.trim() || "."}`)),
  "danke dahinter": (s) => `${s.replace(/\s+$/u, "")} Danke!`.replace(/([^.!?])\sDanke!$/u, "$1. Danke!"),
  "doppelte Leerzeichen": (s) => s.replace(/ /gu, "  "),
};
const zeichen = (r) => (r.art === "karte" ? r.ziel : r.art === "rueckfrage" ? "?" : r.art === "unterwegs" ? `u:${String(r.text).slice(0, 60)}` : r.ziel);
describe.runIf(process.env.WILY_GLEICH === "an")("derselbe Satz, dieselbe Antwort", () => { it("zählen", () => {
  const darf = DARF(), wer = (id) => (/^(?:ma_|feierabend$|team-melden$)/u.test(id) ? MA : id === "wort-merken" ? "master" : (darf.get(id) || ["einsatzleiter"]).length > 8 ? "chefin" : LIEB.find((p) => (darf.get(id) || ["einsatzleiter"]).includes(p)) || "chefin");
  const alle = []; for (const [ort, fest] of [["", null], ["serie2", null], ["fragen", FR]]) for (const f of fs.readdirSync(path.join(D, ort)).filter((x) => x.endsWith(".tsv")).sort()) for (const z of fs.readFileSync(path.join(D, ort, f), "utf8").split("\n").filter(Boolean)) { const [id, , satz] = z.split("\t"); if (satz) alle.push([fest ? fest[f.slice(0, -4)] || "chefin" : wer(id), satz, id]); }
  const jede = Number(process.env.JEDE || 25), [t, von] = String(process.env.TEIL || "0/1").split("/").map(Number), L = alle.filter((_, i) => i % jede === 3 % jede).filter((_, i) => i % von === t), anders = {}, aus = []; let sum = 0, einer = 0;
  for (const [d, s, id] of L) { let a; try { a = zeichen(lies(s, d)); } catch (e) { a = `PANNE ${e.message}`; } let weg = 0;
    for (const [n, f] of Object.entries(ARTEN)) { const v = f(s); if (v === s && n !== "zum zweiten Mal") continue; sum += 1; let b; try { b = zeichen(lies(v, d)); } catch (e) { b = `PANNE ${e.message}`; } if (b !== a) { anders[n] = (anders[n] || 0) + 1; weg = 1; aus.push(`${n}\t${d}\t${id}\t${v}\t${a}\t${b}`); } } einer += weg; }
  fs.writeFileSync(process.env.BERICHT || "/dev/stdout", `${L.length} Sätze, ${sum} Fassungen, ${aus.length} kommen anders an, ${einer} Sätze betroffen\n${JSON.stringify(anders)}\n${aus.sort().join("\n")}\n`); expect(L.length).toBeGreaterThan(0);
}, 7200000); });
it("die Änderungen ändern keinen Wert", () => { expect(ARTEN["bitte dahinter"]("Wer fährt morgen?")).toBe("Wer fährt morgen, bitte?"); expect(ARTEN["ohne Komma"]("38,90 Euro, bitte")).toBe("38,90 Euro bitte"); });
