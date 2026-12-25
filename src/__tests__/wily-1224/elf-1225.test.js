// S2, 25.12.2026 : elf Sätze « daneben » (Z0) : jeder bekommt seine Karte. Der Lieferschein und die Sammeldatei sind echte PDF. Erfundene Welt.
import { it, expect, vi, beforeEach } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { PDFDocument } from "pdf-lib";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const KARTE = { "josan:zwilling_eins_1223": "an" }; schalterLeserSetzen(() => KARTE);
const { bueroBefehl, bueroLesen } = await import("../../modules/assistent/handelnBuero.js"), { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { zusammenlegen, lieferscheinDok, elf1225Tueren } = await import("../../modules/assistent/voll1224/elf1225.js"), { fahrerText } = await import("../../modules/assistent/voll1224/gruppen1225.js");
const jetzt = new Date("2026-12-24T11:00:00Z"), sieben = (t) => Array.from({ length: 7 }, () => t), LEUTE = ["Alba Testmann", "Piet Entwurf", "Sverre Morgental"].map((name, i) => ({ id: `m${i}`, name }));
const welt = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: LEUTE, kunden: [] }, weeks: [{ monday: "2026-12-21", tag: "W1", blocks: [{ titles: sieben("Probeheim Strecke") }, { titles: sieben("Testdorf BÜ") }] }] } }, K = (drole) => ({ drole, person: { name: "Eva Probe" } });
const satz = (q, drole) => { const kontext = K(drole), u = unterwegs(q, { welt, kontext, faden: [], ordre: (s) => !!bueroBefehl(s, { welt, kontext, jetzt }), kennt: () => false, jetzt }); return (u && u.satz) || q; }, karte = (q, drole) => bueroBefehl(satz(q, drole), { welt, kontext: K(drole), jetzt }), id = (q, drole) => { const b = karte(q, drole); return b && b.buero ? b.buero.id : null; };
beforeEach(() => schalterLeserSetzen(() => KARTE));

it("jeder Satz findet seine Karte", () => {
  expect(id("druck mir n lieferschein für die sachen nach probeheim", "material")).toBe("mt_lieferschein"); expect(id("Mach bitte einen Lieferschein für Testdorf", "chefin")).toBe("mt_lieferschein");
  expect(id("Bitte die Leistungsnachweise von KW 51 als eine PDF-Datei zusammenstellen.", "lnb")).toBe("ln_sammel"); expect(id("alle lns von letzter woche in eine datei runterladen", "lnb")).toBe("ln_sammel");
  expect(id("neuer beleg kasten wagen eins zweiundfünfzig liter diesel fünfundachtzig euro achtzig von heute", "kraftstoff")).toBe("ke_eigen"); expect(id("ad blue zehn liter für bus sechs fünfzehn euro mit rein", "kraftstoff")).toBe("ke_eigen");
  expect(satz("piet ist bis 8. januar weiter krankgeschrieben", "verwaltung")).toMatch(/^Verlängere die Krankmeldung von Piet Entwurf bis 0?8\.(?:01\.|\s*januar)/iu); expect(satz("alba kriegt keine lampe mehr ausgehändigt, bis die alte wieder da ist, schreib das dazu", "material")).toBe("Weise der Materialwirtschaft eine Aufgabe zu: Notiz zu Alba Testmann: alba kriegt keine lampe mehr ausgehändigt, bis die alte wieder da ist");
});
it("Fragen und andere Aufträge bleiben, was sie waren", () => {
  for (const [q, d] of [["Wo ist der Lieferschein von Probeheim?", "material"], ["Lad den Lieferschein als Foto hoch", "material"], ["Welche Leistungsnachweise fehlen in KW 51?", "lnb"], ["Lösch die Datei am Leistungsnachweis Probeheim: falsches Foto", "lnb"], ["genehmige den Tankbeleg über 85 Euro, 52 Liter", "kraftstoff"]]) expect(["mt_lieferschein", "ln_sammel", "ke_eigen"], q).not.toContain(id(q, d));
});
it("an alle Fahrer : der Befehl selbst steht nicht in der Nachricht", () => { expect(fahrerText("alle fahrer: Montag Autos vollgetankt und sauber abgeben, schick das raus", jetzt)).toBe("Montag Autos vollgetankt und sauber abgeben"); expect(fahrerText("An alle Fahrer: Belege bitte bis Donnerstag abgeben", jetzt)).toBe("Belege bitte bis Donnerstag abgeben"); });

const MAT = { inventar: [{ id: "a1", name: "Handlampe", einheit: "Stück" }, { id: "a2", name: "Warnweste" }, { id: "a3", name: "Helm" }], bewegungen: [{ id: "b1", artikelId: "a1", typ: "zugang", menge: 10, ts: "2026-12-01" }, { id: "b2", artikelId: "a1", typ: "ausgabe", menge: 3, baustelle: "Probeheim Strecke", empfaenger: "Alba Testmann", empfaengerId: "m0", ts: "2026-12-20" }, { id: "b3", artikelId: "a2", typ: "zugang", menge: 5, ts: "2026-12-01" }, { id: "b4", artikelId: "a2", typ: "ausgabe", menge: 2, baustelle: "Testdorf BÜ", empfaenger: "Piet Entwurf", empfaengerId: "m1", ts: "2026-12-20" }], rueckgaben: [], verbrauch: [] };
const lies = (q, drole, lesen) => bueroLesen(karte(q, drole), { welt, kontext: K(drole), jetzt, lesen });
it("Lieferschein : nur, was auf dieser Baustelle ist ; ist dort nichts, wird keiner gedruckt", async () => {
  const b = await lies("Druck einen Lieferschein für Probeheim", "material", { rsMaterial: async () => MAT }), t = JSON.stringify(b.entwurf.zeilen); expect(b.blockiert, t).toBe(false); expect(t).toContain("Handlampe"); expect(t).toContain("3 Stück"); expect(t).not.toContain("Warnweste"); expect(b.auftrag.schritte[0].args.ort).toBe("Probeheim Strecke");
  const leer = await lies("Druck einen Lieferschein für Probeheim", "material", { rsMaterial: async () => ({ ...MAT, bewegungen: [] }) }); expect(leer.blockiert).toBe(true);
  const dok = await lieferscheinDok("Probeheim Strecke", [{ name: "Handlampe", menge: 3, einheit: "Stück", bei: "Alba Testmann" }], "2026-12-24"); expect(dok.titel).toBe("Lieferschein"); expect(JSON.stringify(dok.bloecke)).toContain("Handlampe"); expect(dok.dateiname).toBe("Lieferschein_Probeheim-Strecke_2026-12-24.pdf"); expect((await (await import("../../lib/export/pdf.js")).pdfBytes(dok)).length).toBeGreaterThan(1000);
});
it("eine Datei aus vielen : PDF und Foto hintereinander, was fehlt, wird genannt ; ohne Recht nichts", async () => {
  const pdf = async (n) => { const d = await PDFDocument.create(); for (let i = 0; i < n; i++) d.addPage(); return { data: `data:application/pdf;base64,${Buffer.from(await d.save()).toString("base64")}` }; }, F = { x: await pdf(2), y: { data: "data:image/png;base64,AAAA" } };
  const r = await zusammenlegen([{ fileId: "x" }, { fileId: "y" }, { fileId: "weg", titel: "Testdorf BÜ" }], { lesen: async (i) => F[i] || null, bild: async () => pdf(1) }); expect([r.drin, r.nicht.map((x) => x.titel), (await PDFDocument.load(r.bytes)).getPageCount()]).toEqual([2, ["Testdorf BÜ"], 3]);
  expect((await zusammenlegen([{ fileId: "weg" }], { lesen: async () => null })).bytes).toBe(null); expect((await elf1225Tueren().lnSammelPdf({ posten: [], profil: "fahrgemeinschaft" })).ok).toBe(false); expect((await elf1225Tueren().materialLieferschein({ ort: "Probeheim Strecke", profil: "fahrgemeinschaft" })).ok).toBe(false);
});

it("die Abweichung behält, wann es war (A5)", () => {
  expect(satz("nu, schreib uff dass de Alba ohne Weste am Gleis stand, heute früh, Testdorf", "qm")).toBe("Leg einen Mangel in Testdorf BÜ an: Alba Testmann war ohne Warnweste am Gleis, heute früh");
  expect(satz("Schreib auf, dass Alba in Testdorf ohne Helm gearbeitet hat", "qm")).toBe("Leg einen Mangel in Testdorf BÜ an: Alba Testmann war ohne Helm am Gleis");
});
