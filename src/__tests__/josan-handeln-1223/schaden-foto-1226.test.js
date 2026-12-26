// Z1 (26.12.2026) : Schaden mit Foto — der Satz, das Bild, das « Ja », der Eintrag mit seinem Bild am Fahrzeug, dann zurück : Eintrag und Bild sind weg. Echte Türen, erfundene Welt (wie papier-foto-1226.test.js).
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { klartext } = await import("../../modules/assistent/voll1224/klartext1225.js");
const JETZT = new Date(), T = (n) => new Date(JETZT.getTime() + n * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }), DE = (iso) => iso.split("-").reverse().join("."), sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const mo = (() => { let n = 0; while (new Date(`${T(n)}T12:00:00Z`).getUTCDay() !== 1) n -= 1; return T(n); })(), naechsterMontag = (() => { let n = 1; while (new Date(`${T(n)}T12:00:00Z`).getUTCDay() !== 1) n += 1; return T(n); })();
const LEUTE = [["m1", "Dario Beispiel"], ["m2", "Bruno Probe"], ["m3", "Joris Fernbach"], ["m4", "Arvid Brachfeld"]].map(([id, name]) => ({ id, name }));
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: LEUTE, kunden: [] }, weeks: [{ tag: "KWx", monday: mo, blocks: ["Musterstadt Gbf", "Probeheim Strecke"].map((t) => ({ titles: sieben(() => t), days: sieben(() => ({ uhrzeit: "06:00-14:00" })), pers: [] })) }] } };
const K = (drole) => ({ drole, person: { name: "Mia Master" } }), clone = (x) => JSON.parse(JSON.stringify(x)), fuhr = () => MEM["state:fuhrpark"], haus = (i) => MEM["state:unterkunft"].unterkuenfte[i];
const sagen = (satz, k) => klartext(satz, { welt: WELT, kontext: k, jetzt: JETZT }) || satz;
const karte = (satz, k) => { const b = bueroBefehl(sagen(satz, k), { welt: WELT, kontext: k, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt: WELT, kontext: k, jetzt: JETZT, lesen: { rsPause: 0 } }) : Promise.resolve(b); };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} }), grund = (b) => ((b.pruefungen || []).at(-1) || {}).text || "", zeile = (b, n) => ((b.entwurf.zeilen.find((z) => z[0] === n)) || [])[1];
const gut = async (satz, k) => { const b = await karte(satz, k); expect(b, satz).toBeTruthy(); expect(b.blockiert, `${satz}: ${grund(b)}`).toBe(false); const lauf = await auftragAusfuehren(b.auftrag, { akteur: { name: "Mia Master", rolle: k.drole }, tueren: Tu(), speicher: null, frage: "x" }); expect(lauf.ok, `${satz}: ${JSON.stringify(lauf.bericht)}`).toBe(true); return { b, lauf }; };
const weg = async (lauf) => { const r = await rueckgaengigAusfuehren(lauf, { tueren: Tu(), akteur: { name: "Mia Master" } }); expect(r.ok, JSON.stringify(r.bericht)).toBe(true); };
const wer = (id) => fuhr().fahrzeuge.find((f) => f.id === id).mitarbeiterId || null, perioden = () => fuhr().zuordnungen.map((z) => [z.fahrzeugId, z.mitarbeiterId, z.von.slice(0, 10), (z.bis || "").slice(0, 10)].join("|")).sort();
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; KARTE["josan:zwilling_eins_1223"] = "an";
  const fz = (id, kz, name, m) => ({ id, kennzeichen: kz, name, typ: "auto", status: "verfuegbar", mitarbeiterId: m, tuevBis: T(400) }), fs = (id) => [id, { id: `fs${id}`, maId: id, nummer: "UEB-1", klassen: "B", gueltigBis: T(900), geprueftAm: T(-10), createdAt: T(-10) }];
  MEM["state:fuhrpark"] = { fahrzeuge: [fz("f6", "XX-UE 105", "Bus 6", null), fz("f7", "XX-UE 106", "Kleinwagen 7", "m1"), fz("f4", "XX-UE 103", "Kombi 4", null)], zuordnungen: [{ id: "z7", fahrzeugId: "f7", mitarbeiterId: "m1", mitarbeiterName: "Dario Beispiel", von: `${T(-40)}T00:00:00.000Z`, bis: null }], fuehrerscheine: Object.fromEntries([fs("m1"), fs("m2")]), kfzKosten: [], einstellungen: {},
    ereignisse: [{ id: "e1", fahrzeugId: "f6", typ: "panne", datum: T(-2), beschreibung: "Spiegel rechts abgebrochen", panneStatus: "gemeldet", kosten: null }, { id: "e2", fahrzeugId: "f6", typ: "panne", datum: T(-1), beschreibung: "Bremse schleift", panneStatus: "gemeldet", kosten: null }] };
  const art = (id, name) => ({ id, name, kategorie: "absperrung", einheit: "Stück", bestand: 30, mindest: 1 }), aus = (id, a, menge, ort) => ({ id, artikelId: a, typ: "ausgabe", menge, baustelle: ort, wer: "Lager", empfaenger: "Dario Beispiel", ts: `${T(-5)}T08:00:00.000Z` });
  MEM["state:material"] = { inventar: [art("a1", "Absperrgitter"), art("a2", "Warnleuchte")], bewegungen: [aus("b1", "a1", 10, "Musterstadt Gbf"), aus("b2", "a2", 4, "Musterstadt Gbf"), aus("b3", "a2", 2, "Probeheim Strecke")], rueckgaben: [], verbrauch: [], miete: [] };
  const uk = (id, name, bel) => ({ id, name, adresse: "Weg 1", plaetze: 4, betten: ["Bett 1", "Bett 2", "Bett 3", "Bett 4"], kostenMonat: 0, notiz: "", zahlungen: [], belegungen: bel });
  MEM["state:unterkunft"] = { unterkuenfte: [uk("u1", "Haus Übungsblick", [{ id: "h1", maId: "m3", name: "Joris Fernbach", von: T(-9), bis: "", bett: "Bett 1" }, { id: "h2", maId: "m2", name: "Bruno Probe", von: T(-9), bis: "", bett: "Bett 3" }]), uk("u2", "Pension Probe", [{ id: "h3", maId: "m1", name: "Dario Beispiel", von: T(-9), bis: "", bett: "Bett 2" }])] };
  MEM["state:projekte"] = [{ id: "p1", titel: "Projekt Übung Eins", pnr: "P-9001", anrs: [], baustellen: ["Musterstadt Gbf", "Probeheim Strecke"] }]; });
globalThis.FileReader = globalThis.FileReader || class { readAsDataURL(f) { f.arrayBuffer().then((b) => { this.result = `data:${f.type};base64,${Buffer.from(b).toString("base64")}`; this.onload({ target: this }); }, (e) => this.onerror(e)); } };   // nur der Browser hat ihn
const { fotoTueren } = await import("../../modules/assistent/voll1224/foto1225.js"), { papierSatz } = await import("../../modules/assistent/voll1224/papierFoto1226.js"), { zweiSachen } = await import("../../modules/assistent/voll1224/zweiSachen1226.js"), { postfachBaustellen } = await import("../../modules/dateien/logic.js");
const { fuhrpark1225Tueren } = await import("../../modules/assistent/voll1224/fuhrpark1225.js"), { getFile } = await import("../../lib/files.js");
const bild = () => new File(["ein Bild"], "schaden.pdf", { type: "application/pdf" }), F = K("fuhrpark"), SATZ = "Schaden eintragen an Kombi 4: Kratzer an der Tür, mit Foto";
const mit = (b, h) => auftragAusfuehren(b.auftrag, { akteur: { name: "Mia Master", rolle: "fuhrpark" }, tueren: { ...Tu(), ...fuhrpark1225Tueren({ holen: h }) }, speicher: null, frage: "x" });
it("der Satz : die Karte zeigt Fahrzeug, Schaden und Foto ; nach « Ja » hängt das Bild am Eintrag, zurück nimmt beides weg", async () => {
  const b = await karte(SATZ, F); expect(b.blockiert, grund(b)).toBe(false); expect(zeile(b, "Schaden")).toBe("Kratzer an der Tür"); expect(zeile(b, "Foto")).toMatch(/nimmst du gleich auf/u); const vor = fuhr().ereignisse.length;
  const lauf = await mit(b, async () => [bild()]); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); const e = fuhr().ereignisse.at(-1); expect([e.fahrzeugId, e.typ, e.beschreibung, !!e.dateiId, e.fname]).toEqual(["f4", "panne", "Kratzer an der Tür", true, "schaden.pdf"]); expect(await getFile(e.dateiId)).toBeTruthy();
  await weg(lauf); expect(fuhr().ereignisse.filter((x) => !x.deletedAt)).toHaveLength(vor); expect(await getFile(e.dateiId)).toBeFalsy();
});
it("kein Bild gewählt : nichts ist eingetragen", async () => { const b = await karte(SATZ, F), vor = JSON.stringify(fuhr().ereignisse), lauf = await mit(b, async () => null); expect(lauf.ok).toBe(false); expect(JSON.stringify(fuhr().ereignisse)).toBe(vor); });
it("ohne Foto bleibt alles, wie es war", async () => { const { b, lauf } = await gut("Schaden eintragen an Kombi 4: Beule hinten", F); expect(zeile(b, "Foto")).toBeUndefined(); expect(fuhr().ereignisse.at(-1).dateiId || null).toBe(null); await weg(lauf); });

it("Kilometerstand : eingetragen, wieder gelesen, zurückgenommen ; weniger als zuletzt wird nicht eingetragen", async () => {
  const { kmStandAus } = await import("../../lib/assistent/kmStand1226.js"), S = "Trag bei Kombi 4 den Kilometerstand 45200 ein"; WELT.wissen = { r_fuhrpark: { fahrzeuge: fuhr().fahrzeuge } };
  const { b, lauf } = await gut(S, F); expect(zeile(b, "Kilometerstand")).toBe("45.200 km"); expect(fuhr().ereignisse.at(-1)).toMatchObject({ fahrzeugId: "f4", typ: "sonstiges", beschreibung: "Kilometerstand 45.200 km" }); expect(kmStandAus(fuhr(), "f4").km).toBe(45200);
  const w = await karte("Trag bei Kombi 4 den Kilometerstand 44000 ein", F); expect(w.blockiert).toBe(true); expect(grund(w)).toContain("kleiner als der letzte"); await weg(lauf); expect(kmStandAus(fuhr(), "f4")).toBe(null);
  const k = await karte(S, K("kraftstoff")); expect(k.auftrag.schritte[0].porte).toBe("gehZu"); WELT.wissen = {};
});
it("zweimal gelesen ist es dieselbe Karte : sonst fragt der Bildschirm nach « Ja » noch einmal, ohne Ende", async () => {
  const { vorJaNeuLesen } = await import("../../modules/assistent/handelnFrisch.js"); WELT.wissen = { r_fuhrpark: { fahrzeuge: fuhr().fahrzeuge } }; const o = { welt: WELT, kontext: F, jetzt: JETZT, lesen: { rsPause: 0 } };
  for (const s of [SATZ, "Trag bei Kombi 4 den Kilometerstand 45200 ein"]) { const b = await karte(s, F); expect(await vorJaNeuLesen(b, o), s).toBe(null); }
  WELT.data.weeks[0].blocks.forEach((x) => { x.days = sieben(() => ({ uhrzeit: "06:00-14:00", anr: "A-1" })); x.pers = [{ name: "Dario Beispiel", days: sieben(() => "x"), cells: sieben(() => "x") }]; });
  const k = K("kraftstoff"), t = await karte("Tankbeleg mit Foto ablegen, Musterstadt Gbf: 65,00 Euro, Kombi 4", k); expect(t.blockiert, grund(t)).toBe(false); expect(await vorJaNeuLesen(t, { ...o, kontext: k })).toBe(null); WELT.wissen = {};
});
