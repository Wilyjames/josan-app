// Z1 (26.12.2026) : Bestellung → Lieferung → Rechnung, eine Kette. Der Satz, das « Ja », der Stand unter der Bestellung, die Antwort von Wily, dann alles zurück. Echte Türen, erfundene Welt (wie papier-foto-1226.test.js).
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { fotoTueren } = await import("../../modules/assistent/voll1224/foto1225.js"), { bestellSatz } = await import("../../modules/assistent/voll1224/bestellPapier1226.js"), { bestellKette, ketteText, papierDazu, papierWeg } = await import("../../modules/verwaltung/bestellKette1226.js"), { ketteAntwort } = await import("../../lib/assistent/bestellKette1226.js"), { alltagWeg } = await import("../../lib/assistent/alltagWeg1226.js"), { vorJaNeuLesen } = await import("../../modules/assistent/handelnFrisch.js");
globalThis.FileReader = globalThis.FileReader || class { readAsDataURL(f) { f.arrayBuffer().then((b) => { this.result = `data:${f.type};base64,${Buffer.from(b).toString("base64")}`; this.onload({ target: this }); }, (e) => this.onerror(e)); } };   // nur der Browser hat ihn
const JETZT = new Date(), HEUTE = JETZT.toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }), WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Dario Beispiel" }], kunden: [] }, weeks: [] } }, K = (drole) => ({ drole, person: { name: "Mia Master" } }), V = K("verwaltung");
const o = (k = V) => ({ welt: WELT, kontext: k, jetzt: JETZT, lesen: { rsPause: 0 } }), best = (id) => MEM["state:verwaltung"].psaBestellungen.find((b) => b.id === id), kosten = () => MEM["state:verwaltung"].kostenPositionen, bestand = () => MEM["state:verwaltung"].psaArtikel[0].bestand, akteur = { name: "Mia Master", rolle: "verwaltung" };
const tueren = (h) => ({ ...mitBueroTueren({ sende: async () => ({}), gehZu: () => {} }), ...fotoTueren({ holen: h }) }), pdf = async () => [new File(["%PDF-1.4 Papier"], "papier.pdf", { type: "application/pdf" })];
const karte = async (q, k = V) => { const r = bestellSatz(q, o(k)), b = bueroBefehl(r && r.satz ? r.satz : q, o(k)); expect(b && b.buero, q).toBeTruthy(); return bueroLesen(b, o(k)); }, grund = (b) => ((b.pruefungen || []).at(-1) || {}).text || "", zeile = (b, n) => (b.entwurf.zeilen.find((z) => z[0] === n) || [])[1];
const tu = async (q, h = pdf) => { const b = await karte(q); expect(b.blockiert, `${q}: ${grund(b)}`).toBe(false); expect(await vorJaNeuLesen(b, o()), q).toBe(null); return { b, lauf: await auftragAusfuehren(b.auftrag, { akteur, tueren: tueren(h), speicher: null, frage: "x" }) }; }, zurueck = (l) => rueckgaengigAusfuehren(l, { tueren: tueren(null), akteur });
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; KARTE["josan:zwilling_eins_1223"] = "an";
  MEM["state:verwaltung"] = { dokumentTypen: [], maDokumente: [], schulungen: [], kostenPositionen: [], psaArtikel: [{ id: "p1", name: "Sicherheitsschuhe S3", bestand: 4, mindest: 10 }],
    psaBestellungen: [{ id: "b1", artikelId: "p1", artikelName: "Sicherheitsschuhe S3", menge: 10, betrag: 0, datum: HEUTE, status: "offen", createdAt: `${HEUTE}T08:00:00.000Z` }, { id: "b2", artikelId: null, artikelName: "Warnwesten", menge: 20, betrag: 90, datum: HEUTE, status: "geliefert", geliefertAm: `${HEUTE}T09:00:00.000Z`, kostenId: "k2", createdAt: `${HEUTE}T07:00:00.000Z` }] }; MEM["state:verwaltung"].kostenPositionen.push({ id: "k2", kategorie: "psa_kleidung", betrag: 90, datum: HEUTE }); });
it("eine Bestellung geht den ganzen Weg, und jeder Schritt lässt sich zurücknehmen", async () => {
  const s = () => bestellKette(best("b1")).map((x) => x.da); expect(s()).toEqual([false, false, false]);
  const a = await tu("Ich habe die Sicherheitsschuhe bestellt"); expect(a.lauf.ok, JSON.stringify(a.lauf.bericht)).toBe(true); expect(s()).toEqual([true, false, false]);
  const l = await tu("Häng den Lieferschein an die Bestellung Sicherheitsschuhe"); expect(l.lauf.ok, JSON.stringify(l.lauf.bericht)).toBe(true); expect(ketteText(best("b1"))).toMatch(/noch nicht da, der Lieferschein liegt schon hier/u);
  const g = await tu("Trag die Bestellung Sicherheitsschuhe als geliefert ein"); expect(g.lauf.ok, JSON.stringify(g.lauf.bericht)).toBe(true); expect(bestand()).toBe(14); expect(s()).toEqual([true, true, false]);
  const r = await tu("Rechnung für die Sicherheitsschuhe ist da, 450,50 Euro"); expect(zeile(r.b, "Betrag")).toMatch(/450,50/u); expect(r.lauf.ok, JSON.stringify(r.lauf.bericht)).toBe(true); expect(s()).toEqual([true, true, true]); expect(best("b1").betrag).toBe(450.5); expect(kosten().find((k) => k.id === best("b1").kostenId).betrag).toBe(450.5); expect(MEM[`file:${best("b1").papiere[1].dateiId}`]).toBeTruthy();
  for (const x of [r, g, l, a]) { const w = await zurueck(x.lauf); expect(w.ok, JSON.stringify(w.bericht)).toBe(true); }
  expect(s()).toEqual([false, false, false]); expect(bestand()).toBe(4); expect(best("b1").betrag).toBe(0); expect(kosten()).toHaveLength(1); expect(best("b1").papiere.every((p) => p.weg.grund)).toBe(true);
}, 30000);
it("kein Bild gewählt : nichts ändert sich, auch der Betrag nicht ; ein anderer Betrag wird nie überschrieben", async () => {
  const vor = JSON.stringify(best("b1")), r = await tu("Rechnung für die Sicherheitsschuhe ist da, 450 Euro", async () => null); expect(r.lauf.ok).toBe(false); expect(JSON.stringify(best("b1"))).toBe(vor);
  const b = await karte("Rechnung für die Warnwesten ist da, 80 Euro"); expect(b.blockiert).toBe(true); expect(grund(b)).toMatch(/überschreibt das nicht/u); const n = await karte("Leg die Rechnung zur Bestellung Schutzbrillen ab"); expect(grund(n)).toMatch(/finde ich nicht/u);
});
it("die Sätze : was zur Bestellung gehört, und was seinen Weg behält", () => {
  const k = (q, drole = "verwaltung") => (bestellSatz(q, o(K(drole))) || {}).satz;
  for (const q of ["Leg die Rechnung zur Bestellung Sicherheitsschuhe ab.", "Häng die Rechnung an die Bestellung Sicherheitsschuhe", "Rechnung Sicherheitsschuhe mit Foto", "Die Rechnung für die Sicherheitsschuhe ist gekommen"]) if (!/ab\.$/u.test(q)) expect(k(q), q).toBe("Leg die Rechnung zur Bestellung Sicherheitsschuhe ab");
  expect(k("Setz die Bestellung Sicherheitsschuhe auf bestellt")).toBe("Trag die Bestellung Sicherheitsschuhe als bestellt ein"); expect(bestellSatz("Häng die Rechnung an die Bestellung", o()).frage).toMatch(/Zu welcher Bestellung/u);
  for (const q of ["Ich habe 10 Sicherheitsschuhe bestellt", "Bestell 5 Warnwesten nach", "Häng die Rechnung an den Kombi 3", "Schreib dem Kunden die Rechnung für die Warnwesten", "Haben wir die Rechnung für die Warnwesten?", "Die Sicherheitsschuhe sind geliefert", "Leg die Rechnung zum Projekt Übung ab"]) expect(bestellSatz(q, o()), q).toBe(null);
  for (const d of ["mitarbeiter", "material", "teamleiter", null]) expect(bestellSatz("Häng die Rechnung an die Bestellung Sicherheitsschuhe", o(K(d))), String(d)).toBe(null);
});
it("die Fragen : die Verwaltung bekommt den Stand ihrer Bestellungen", () => {
  for (const q of ["Wo stehen unsere Bestellungen?", "Ist die Bestellung Sicherheitsschuhe schon da?", "Zu welchen Bestellungen fehlt die Rechnung?", "Was ist bestellt?", "Bestellungen"]) expect(alltagWeg(q, { drole: "verwaltung" }), q).toMatch(/^⇢pers-f7 bestellkette /u);
  for (const q of ["Welche Rechnungen sind offen?", "Wer hat noch keine Warnweste bekommen?", "Welche Leistungsnachweise fehlen für die Rechnung?"]) expect(alltagWeg(q, { drole: "verwaltung" }), q).not.toMatch(/bestellkette/u); expect(alltagWeg("Was ist bestellt?", { drole: "material" })).not.toMatch(/bestellkette/u);
  const l = MEM["state:verwaltung"].psaBestellungen, a = (q) => ketteAntwort(l, q); expect(a("Wo stehen unsere Bestellungen?").kopf).toBe("Eine Bestellung ist noch nicht geliefert, bei einer gelieferten fehlt die Rechnung."); expect(a("Wo stehen unsere Bestellungen?").zeilen).toHaveLength(2);
  expect(a("Ist die Bestellung Sicherheitsschuhe schon da?").kopf).toBe("10 × Sicherheitsschuhe S3: noch nicht bestellt, noch nicht da, Rechnung noch nicht da."); expect(a("Zu welchen Bestellungen fehlt die Rechnung?").kopf).toBe("Bei 2 Bestellungen fehlt die Rechnung."); expect(a("Wann kommen die Helme?").kopf).toMatch(/„Helme“ ist keine Bestellung eingetragen/u); expect(ketteAntwort([], "Was ist bestellt?").kopf).toMatch(/noch keine Bestellung/u);
});
it("die Papiere : dasselbe zweimal ist einmal, ohne Grund geht keins weg", () => {
  const p = { art: "rechnung", dateiId: "d1", am: `${HEUTE}T10:00:00.000Z` }, b = papierDazu({ id: "x", betrag: 0, status: "bestellt" }, p); expect(papierDazu(b, p)).toBe(b); expect(bestellKette(b)[2].text).toMatch(/Betrag fehlt/u); expect(() => papierWeg(b, { dateiId: "d1", grund: " " })).toThrow(/Grund/u); expect(() => papierDazu(b, { art: "brief", dateiId: "d2" })).toThrow();
  const w = papierWeg(b, { dateiId: "d1", grund: "falsches Blatt", am: p.am }); expect(bestellKette(w)[2].da).toBe(false); expect(w.papiere).toHaveLength(1);
});
