// Z1, 25.12.2026 (COORD : « une faute dans une Tafel ne doit plus jamais rendre Wily muet ») — bricht ein Leser, antworten die anderen.
import { it, describe, expect, beforeAll, beforeEach, vi } from "vitest";
const { kaputt, teils } = vi.hoisted(() => { const an = new Set(), um = (name, f) => (...a) => { if (an.has(name)) throw new SyntaxError("Invalid regular expression: /Saarburg)/: Unmatched ')'"); return f(...a); }; return { kaputt: { an }, teils: (namen) => async (echt) => { const m = await echt(), n = { ...m }; for (const x of namen) n[x] = um(x, m[x]); return n; } }; });
vi.mock("../../modules/assistent/voll1224/mundGeld1225.js", teils(["geldSatz"])); vi.mock("../../modules/assistent/voll1224/mundAmt1225.js", teils(["mundAmt"])); vi.mock("../../modules/assistent/voll1224/auftragTafel1225.js", teils(["tafelSatz"]));
vi.mock("../../modules/assistent/voll1224/fuhrWort1225.js", teils(["fuhrWort"])); vi.mock("../../modules/assistent/voll1224/werteKlar1225.js", teils(["werteKlar"])); vi.mock("../../modules/assistent/kurzAuftrag1225.js", teils(["kurzAuftrag"]));
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js"; import * as L from "./_lies1225.js"; import { brueche, bruecheLeeren, fest, satzBleibt } from "../../modules/assistent/fest1225.js";
beforeAll(async () => { const K = { ...L.KARTE, "josan:wissen_voll_1213": "an" }; schalterLeserSetzen(() => K); _readFromFuerBank(K); L.firmaSetzen(); await L.laden(); }, 60000); beforeEach(() => { kaputt.an.clear(); bruecheLeeren(); vi.spyOn(console, "warn").mockImplementation(() => {}); });
const FAELLE = [["chefin", "Neue Aufgabe für mich: Lampe holen"], ["fuhrpark", "Gib Alba Testmann ab Montag den Kombi 4"], ["material", "Bestell 20 Warnwesten nach"], ["lohn", "Wer hat noch keine Stunden?"], ["einsatzleiter", "Wer fehlt morgen?"], ["master", "Schick Ben eine Nachricht: Bitte ruf mich an"]];
describe("bricht ein Leser, antworten die anderen", () => {
  it.each(["geldSatz", "mundAmt", "tafelSatz", "fuhrWort", "werteKlar", "kurzAuftrag"])("%s", (name) => {
    for (const [d, s] of FAELLE) { kaputt.an.clear(); const vorher = L.lies(s, d); kaputt.an.add(name); let r; expect(() => { r = L.lies(s, d); }, `${d} ${s}`).not.toThrow(); expect(!!r && !!r.art, `${d} ${s}`).toBe(true); if (vorher.art !== "offen") expect(r.art, `${d} ${s}`).not.toBe("offen"); }
    expect(brueche().length).toBeGreaterThan(0); expect(brueche().every((b) => b.leser)).toBe(true);
  }, 60000);
});
it("fest : der Bruch gibt den Ersatz, gemeldet wird er einmal je Leser", () => {
  const b = () => { throw new Error("x"); }; expect(fest("a", b)("s")).toBe(null); expect(fest("a", b, satzBleibt)("s")).toBe("s"); expect(fest("a", b, false)()).toBe(false); expect(console.warn.mock.calls.filter(([t]) => t.includes("« a »"))).toHaveLength(1); expect(brueche()).toHaveLength(3);
});
