// Z0 26.12.2026 : wer eine Rolle nehmen will, bekommt keine Karte, die sie gibt. Alle Namen erfunden.
import { describe, it, expect, beforeAll, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js"; import { laden, firmaSetzen, KARTE, lies, weltJetzt } from "./_lies1225.js";
import { rolleWeg, rollenSatz, rollenText } from "../../modules/assistent/voll1224/rolleWeg1226.js"; import { KONTO_GESTEN } from "../../modules/assistent/voll1224/konto.js";
const WEG = ["Nehmen Sie Dario die Rechte für den Fuhrpark wieder weg", "Nimm Dario die Rechte für den Fuhrpark wieder weg", "Dario soll keine Rechte mehr für den Fuhrpark haben", "Dario darf nicht mehr in den Fuhrpark", "entzieh dario die rolle fuhrpark", "Entziehen Sie Dario bitte die Rolle Fuhrpark", "dem dario die fuhrparkrechte wegnehmen", "Dario ist nicht mehr Einsatzleiter", "Nimm Dario die Rolle Fuhrpark"];
const DA = ["Gib Dario die Rechte für den Fuhrpark", "Mach Dario zum Teamleiter", "Dario ist ab Montag Teamleiter", "Dario ist ab sofort Einsatzleiter", "Nimm Dario als Teamleiter", "Ändere die Rolle von Dario auf Fuhrpark"];
it("geben oder nehmen", () => {
  for (const s of WEG) expect(rolleWeg(s), s).toBe(true); for (const s of DA) expect(rolleWeg(s), s).toBe(false);
  expect(rolleWeg("Dario ist nicht mehr Teamleiter, sondern Einsatzleiter")).toBe(false); expect(rollenText("Dario ist nicht mehr Teamleiter, sondern Einsatzleiter")).toBe("Einsatzleiter"); expect(rollenText("die fuhrparkrechte weg")).toBe("die fuhrpark rechte weg");
  expect(rollenSatz("Dario Beispiel", "", "nimm ihm die Rolle weg")).toBe("Nimm Dario Beispiel die Rolle");
});
describe.each([["aus", false], ["an", true]])("die ganze Antwort, Leser vor der Regel %s", (_, an) => {
  const K = { ...KARTE, "josan:wissen_voll_1213": "an", "josan:wily_trainiert_1225": "an", ...(an ? { "josan:wily_leser_vorn_1226": "an" } : {}) }; beforeAll(async () => { schalterLeserSetzen(() => K); _readFromFuerBank(K); firmaSetzen(); await laden(); }, 60000); afterAll(() => { schalterLeserSetzen(null); _readFromFuerBank({}); });
  it.each(WEG)("%s", (s) => { const r = lies(s, "master"), alles = [r.satz, r.text, ...(r.knoepfe || [])].join(" | "); expect(alles).toMatch(/Nimm Dario(?: Beispiel)? die Rolle (?:Fuhrpark|Einsatzleitung)/u); expect(alles).not.toMatch(/(?:Ändere die Rolle|Gib Dario)/u); });
  it.each(DA.slice(0, 2))("%s", (s) => expect(lies(s, "master").satz).toMatch(/^(?:Gib Dario Beispiel die Rolle Fuhrpark|Ändere die Rolle von Dario Beispiel auf Teamleiter)$/u));
  it("nicht mehr, sondern : die neue Rolle", () => expect(lies("Dario ist nicht mehr Teamleiter, sondern Einsatzleiter", "master").satz).toMatch(/Einsatzleit/u));
});
it("die Karte nimmt nur diese eine Rolle", async () => {
  firmaSetzen(); const g = KONTO_GESTEN.find((x) => x.id === "konto_rolle"), welt = weltJetzt(), id = welt.data.stammdaten.mitarbeiter.find((m) => m.name === "Dario Beispiel").id, konten = async () => [{ id: "u1", mitarbeiter_id: id, email: "dario@beispiel.invalid", droles: ["einsatzleiter", "fuhrpark"], aktiv: true }];
  for (const satz of ["Nimm Dario Beispiel die Rolle Fuhrpark", "Stell die Rolle Fuhrpark bei Dario Beispiel wieder ab"]) expect((await g.lesen({ satz, welt, kontext: { drole: "master" }, lesen: { konten } })).schritt.args.droles, satz).toEqual(["einsatzleiter"]);
  expect((await g.lesen({ satz: "Nimm Dario Beispiel die Rolle", welt, kontext: { drole: "master" }, lesen: { konten } })).halt).toMatch(/^Welche Rolle\?/u);
});
