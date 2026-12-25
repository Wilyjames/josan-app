// S2, 25.12.2026 — ein neuer Name (dieselbe Tür wie der Schirm, zurück beim Nein des Servers), Schichten kürzer oder länger. Echte Türen, erfundene Welt.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js"); const { setVerlaufAkteur } = await import("../../lib/verlauf.js"); const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js"); const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { klartext, klartextVor } = await import("../../modules/assistent/voll1224/klartext1225.js"); const { zahlen } = await import("../../modules/assistent/voll1224/klartextWorte.js"); const { auftragAusSatz } = await import("../../lib/assistent/auftragAusSatz.js");
const JETZT = new Date("2026-12-24T10:00:00Z"), LEUTE = ["Enno Sandmark", "Bruno Probst", "Joris Fernbach", "Linus Tannreich", "Alba Testmann"].map((name, i) => ({ id: `m${i}`, name, ...(i === 0 ? { tel: "0170 1234574", datevPersonalnr: "1041" } : {}) }));
const SD = () => ({ mitarbeiter: JSON.parse(JSON.stringify(LEUTE)), kunden: [], baustellenAdr: { "Testdorf BÜ": "Bahnhofstraße 12, 12345 Testdorf" } });
const WELT = () => ({ wissen: {}, file: {}, data: { stammdaten: MEM["app:stammdaten"] || SD(), weeks: [{ tag: "x", monday: "2026-12-20T23:00:00Z", blocks: ["Musterstadt Gbf", "Testdorf BÜ", "Probeheim Strecke"].map((t) => ({ titles: [t], days: [], pers: [] })) }] } });
const K = (drole) => ({ drole, person: { name: "Eva Probe" } }), klar = (s, d = "chefin") => klartext(s, { welt: WELT(), jetzt: JETZT, kontext: K(d) });
const karte = (satz, d) => { const o = { welt: WELT(), kontext: K(d), jetzt: JETZT }, b = bueroBefehl(satz, o); return b && b.buero ? bueroLesen(b, { ...o, lesen: { rsPause: 0 } }) : Promise.resolve(b); }, grund = (b) => ((b && b.pruefungen) || []).at(-1)?.text || "", T = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} });
const gut = async (satz, d) => { const b = await karte(satz, d); expect(b, satz).toBeTruthy(); expect(b.blockiert, `${satz}: ${grund(b)}`).toBe(false); const l = await auftragAusfuehren(b.auftrag, { akteur: { name: "Eva Probe", rolle: d }, tueren: T(), speicher: null, frage: "x" }); expect(l.ok, `${satz}: ${JSON.stringify(l.bericht)}`).toBe(true); return l; }, weg = async (l) => { const r = await rueckgaengigAusfuehren(l, { tueren: T(), akteur: { name: "Eva Probe" } }); expect(r.ok, JSON.stringify(r.bericht)).toBe(true); };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; KARTE["josan:zwilling_eins_1223"] = "an"; setVerlaufAkteur({ name: "Eva Probe", drole: "master", email: "eva@example.test" }); MEM["app:stammdaten"] = SD(); });
const { umbenennenAnmelden } = await import("../../modules/stammdaten/umbenennenTuer.js");
const name = (id) => MEM["app:stammdaten"].mitarbeiter.find((m) => m.id === id).name;

it("Name ändern : die Akte und die Kaskade der App, dann zurück", async () => {
  const rufe = []; umbenennenAnmelden((id, alt, neu) => { rufe.push([id, alt, neu]); return { fertig: Promise.resolve(true) }; });
  for (const [s, id, alt, neu] of [["Bruno Probst heißt jetzt Bruno Beispiel", "m1", "Bruno Probst", "Bruno Beispiel"], ["Linus Tannreich hat geheiratet und heißt jetzt Musterlich", "m3", "Linus Tannreich", "Linus Musterlich"], ["Ändere den Namen von Alba Testmann auf Alba Testmann-Probe", "m4", "Alba Testmann", "Alba Testmann-Probe"], ["Benenne Joris Fernbach in Joris Nahbach um", "m2", "Joris Fernbach", "Joris Nahbach"]]) {
    rufe.length = 0; const l = await gut(s, "verwaltung"); expect(name(id), s).toBe(neu); await weg(l); expect(name(id), s).toBe(alt); expect(rufe).toEqual([[id, alt, neu], [id, neu, alt]]);
  }
});
it("Name : sagt der Server nein, steht wieder der alte da ; doppelte Namen, fremdes Profil und Fragen ändern nichts", async () => {
  umbenennenAnmelden(() => ({ fertig: Promise.resolve(false) })); const b = await karte("Bruno Probst heißt jetzt Bruno Beispiel", "verwaltung"), l = await auftragAusfuehren(b.auftrag, { akteur: { name: "Eva Probe", rolle: "verwaltung" }, tueren: T(), speicher: null, frage: "x" });
  expect(l.ok).toBe(false); expect(JSON.stringify(l.bericht)).toMatch(/Es bleibt beim alten/u); expect(name("m1")).toBe("Bruno Probst");
  expect(grund(await karte("Bruno Probst heißt jetzt Alba Testmann", "verwaltung"))).toMatch(/heißt schon jemand/u); expect((await karte("Bruno Probst heißt jetzt Bruno Beispiel", "fuhrpark"))?.blockiert ?? true).toBe(true);
  for (const s of ["Wie heißt Bruno Probst jetzt?", "Das Projekt heißt jetzt Hanau Nord", "Schreib Bruno Probst den Namen vom Hotel"]) expect(((await karte(s, "verwaltung")) || {}).buero, s).not.toBe("person_name");
});
