// WILY · LAGER UND TANKEN, WIE MAN ES AM TELEFON SAGT (S5, 25.12.2026, nach A-COTE-161 von Z0). Erfundene Welt (welt.js), dazu sechs Fahrzeuge und vier Artikel.
import { beforeAll, afterAll, describe, it, expect } from "vitest";
import { frageStellen } from "../../../faktenraum.js"; import { fragenTuerLaden } from "../tuer.js"; import { _readFromFuerBank } from "../../../../../data/backendFlag.js"; import { welt } from "./welt.js";
beforeAll(async () => { _readFromFuerBank({ "josan:zwilling_eins_1223": "an", "josan:wissen_voll_1213": "an", "josan:wochentag_1121": "an" }); await fragenTuerLaden(); }); afterAll(() => _readFromFuerBank(null));
const mitTausch = (tausch) => { const w = welt(), alt = w.fragen; return { ...w, fragen: new Proxy({}, { get: (_, k) => { const n = String(k).split("|")[0], v = alt[k]; return v && tausch[n] ? { ...v, wert: tausch[n](v.wert) } : v; }, has: () => true }) }; };
const frag = (q, drole, w) => { const e = frageStellen(q, { drole, person: { name: "Muster Büro" } }, w); return e.antwort ? [e.antwort.kopf, ...(e.antwort.zeilen || []).map((z) => z.text)].join(" | ") : JSON.stringify(e.refus || e.frage); };
const ART = (id, name, bestand, mehr = {}) => ({ id, name, bestand, einheit: "Stk", ...mehr }), WAGEN = [["Kombi 3 (Übung)", "XX-UE 102"], ["Kombi 4 (Übung)", "XX-UE 103"], ["Bus 6 (Übung)", "XX-UE 105"]].map(([name, kennzeichen], i) => ({ id: `w${i}`, name, kennzeichen }));
const TANK = (id, fahrzeugId, tag, betrag, name = "Max Muster") => ({ id, maId: "m1", name, status: "ausgezahlt", fahrzeugId, schichtInfo: { baustelle: "Bahnhof Muster", datum: tag }, betragVorschlag: betrag, betragFreigegeben: betrag, transaktion: { id: `t-${id}`, betrag }, beleg: null });
const W = () => mitTausch({ kooListe: (k) => ({ ...k, todos: [{ id: "t1", titel: "12 × Absperrbake nachbestellen", besitzerRolle: "material", status: "offen", deadlineIso: "2026-12-26" }, { id: "t2", titel: "Regal aufräumen", besitzerRolle: "material", status: "offen" }] }), material: (m) => ({ ...m, inventar: [ART("a1", "Handlampe", 6), ART("a2", "Warnleuchte", 40), ART("a4", "Absperrbake", 0), ART("a3", "Rottenwarngerät", 3, { standort: "Halle 2" })], bewegungen: [{ id: "b1", typ: "ausgabe", artikelId: "a1", menge: 2, empfaenger: "Max Muster", baustelle: "Bahnhof Muster", ts: "2026-12-10T08:00:00Z" }] }),
  fuhrpark: (f) => ({ ...f, fahrzeuge: WAGEN }), kraftstoff: (k) => ({ ...k, anfragen: [TANK("k1", "w0", "2026-12-02", 40), TANK("k2", "w1", "2026-12-03", 55), TANK("k3", "w2", "2026-12-05", 60), TANK("k4", "w2", "2026-12-05", 70), TANK("k5", "w2", "2026-12-08", 30)] }) });
describe("Lager und Tanken", () => {
  it("wer hat n die handlampen allet", () => expect(frag("wer hat n die handlampen allet", "material", W())).toContain("Handlampe: Max Muster hat es. | Max Muster: 2 Stk Handlampe, Bahnhof Muster"));
  it("jibts noch batterien für die leuchten", () => expect(frag("jibts noch batterien für die leuchten", "material", W())).toContain("Batterien und Akkus stehen nicht im Lager."));
  it("warten bei mir noch bestellungen uff n ja", () => expect(frag("warten bei mir noch bestellungen uff n ja", "material", W())).toContain("Ja, 1 Bestellung ist noch offen: 12 × Absperrbake nachbestellen"));
  it("sind die absperrbaken bestellt", () => expect(frag("sind die absperrbaken bestellt", "material", W())).toContain("Absperrbake: Ja, 1 Bestellung ist noch offen"));
  it("sind die warnleuchten bestellt", () => expect(frag("sind die warnleuchten bestellt", "material", W())).toContain("Warnleuchte: Eine Bestellung ist nicht eingetragen"));
  it("ick brauch fuffzich warnleuchten für montag, sind die da", () => expect(frag("ick brauch fuffzich warnleuchten für montag, sind die da", "material", W())).toContain("Warnleuchte: Nein, nur 40 Stk im Lager, es fehlen 10 Stk."));
  it("ditte rottenwarnding vom bruno piept nich mehr, ham wa ersatz und wo steht der", () => expect(frag("ditte rottenwarnding vom bruno piept nich mehr, ham wa ersatz und wo steht der", "material", W())).toContain("Ja, 3 Stk Rottenwarngerät im Lager, Standort „Halle 2“."));
  it("nochmal zu der hundert fünf da stimmt doch was nicht zweimal voll getankt an einem tag oder", () => expect(frag("nochmal zu der hundert fünf da stimmt doch was nicht zweimal voll getankt an einem tag oder", "kraftstoff", W())).toContain("Ja, am 05.12.2026 zweimal getankt, zusammen 130,00 €"));
  it("summe diesel kombi drei und kombi vier zusammen dezember", () => expect(frag("summe diesel kombi drei und kombi vier zusammen dezember", "kraftstoff", W())).toContain("zusammen 95,00 €"));
  it("wurde irgendwo zweimal getankt", () => expect(frag("wurde irgendwo zweimal getankt", "kraftstoff", W())).toContain("Ja, am 05.12.2026 zweimal getankt"));
});
it("die KI sagt « unklar », eine geschriebene Zeile kennt den Satz : Wily antwortet selbst", async () => {
  const { eigeneZeile } = await import("../../../../../modules/assistent/kiFluss.js");
  for (const [d, q] of [["material", "ditte rottenwarnding vom bruno piept nich mehr, ham wa ersatz und wo steht der"], ["kraftstoff", "summe diesel kombi drei und kombi vier zusammen dezember"]]) expect(eigeneZeile(q, W(), { drole: d }), q).toBe(true);
  expect(eigeneZeile("blubb fasel dings", W(), { drole: "material" })).toBe(false); expect(eigeneZeile("wer hat die handlampen", W(), { drole: null })).toBe(false);
});
