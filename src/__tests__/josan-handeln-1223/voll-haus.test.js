// JOSAN HANDELN 12 (24.12.2026) — groupe « haus » : Unterkunft, Fahrgemeinschaft, Fahrzeuge, Plan. Vraies portes, monde inventé.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const rpcs = []; let antwort = () => null;
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { rpcs.push([name, args]); return { data: antwort(name, args), error: null }; }, auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { SMART_KATALOG } = await import("../../lib/smart/katalog.js");

const JETZT = new Date(); const T = (n) => new Date(JETZT.getTime() + n * 864e5).toISOString().slice(0, 10); const de = (iso) => iso.split("-").reverse().join(".");
const plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const MA = [{ id: "m1", name: "Max Muster", start: "Musterweg 1, 63450 Hanau" }, { id: "m2", name: "Erika Beispiel", start: "Musterweg 3, 63450 Hanau" }, { id: "m3", name: "Stefan Muster" }, { id: "m4", name: "Stefan Probe", start: "Musterweg 5, 63450 Hanau" }];
const mo = (() => { let d = T(14); while (new Date(`${d}T12:00:00Z`).getUTCDay() !== 1) d = plus(d, 1); return d; })(); const DI = plus(mo, 1), FR = plus(mo, 4);
const sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const zelle = (name, maId, status = "bestaetigt") => ({ gemeldet: name, maId, funktion: "SI", status });
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [], baustellenAdr: { Hanau: "Bahnhof 1, 63450 Hanau" } }, weeks: [{ tag: "KWx", monday: mo, blocks: [{ titles: sieben(() => "Hanau"), days: sieben(() => ({ uhrzeit: "06:00-14:00", anr: "A-1" })), pers: [
  { perDay: sieben((d) => (d === 1 ? zelle("Max Muster", "m1") : {})) }, { perDay: sieben((d) => (d === 1 ? zelle("Erika Beispiel", "m2") : {})) }] }] }] } };
const M = { drole: "master", person: { name: "Mia Master" } }; const L = { drole: "lohn", person: { name: "Lo Lohn" } };
const karte = (satz, { kontext = M, welt = WELT, lesen = {} } = {}) => { const b = bueroBefehl(satz, { welt, kontext, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt, kontext, jetzt: JETZT, lesen }) : Promise.resolve(b); };
const wege = []; const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: (x) => { wege.push(x); } });
const ja = (b, k = M) => auftragAusfuehren(b.auftrag, { akteur: { name: k.person.name, rolle: k.drole }, tueren: Tu(), speicher: null, frage: "x" });
const zurueck = (lauf) => rueckgaengigAusfuehren(lauf, { tueren: Tu(), akteur: { name: "Mia Master" } });
const grund = (b) => (b.pruefungen.at(-1) || {}).text || ""; const wort = (b) => b.pruefungen.map((p) => p.text).join(" "); const zeile = (b, k) => (b.entwurf.zeilen.find((z) => z[0] === k) || [])[1];
const satzVon = (id) => SMART_KATALOG.find((e) => e.id === id).satz; const bericht = (l) => JSON.stringify(l.bericht);
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" }); rpcs.length = 0; wege.length = 0; antwort = () => null; });

// ---- Unterkunft ---------------------------------------------------------------------------
const HAEUSER = (belegungen = []) => { MEM["state:unterkunft"] = { unterkuenfte: [{ id: "u1", name: "Pension Linde", adresse: "Lindenweg 7", plaetze: 2, status: "Aktiv", belegungen, zahlungen: [] }, { id: "u2", name: "Haus Rose", plaetze: 4, status: "Aktiv", belegungen: [], zahlungen: [] }] }; };
const betten = (id = "u1") => MEM["state:unterkunft"].unterkuenfte.find((u) => u.id === id).belegungen;

it("unt-a1 : personnes, maison, nuits ; un double oui ne loge personne deux fois ; le retour ne retire que ces séjours", async () => {
  HAEUSER(); const satz = `Buche Max Muster und Erika Beispiel in die Pension Linde, vom ${de(mo)} bis ${de(FR)}`; const b = await karte(satz); expect(b.blockiert, grund(b)).toBe(false);
  expect(b.entwurf.zeilen).toEqual([["Personen", "Erika Beispiel, Max Muster"], ["Unterkunft", "Pension Linde"], ["Zeitraum", `${de(mo)} bis ${de(FR)}`], ["Nächte", "5, mit dem letzten Tag"], ["Belegt", "0 von 2, danach 2 von 2"]]); expect(betten()).toHaveLength(0);
  const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); const noch = await ja(b); expect(noch.bericht[0].ergebnis.hinweis).toContain("schon eingetragen"); expect(betten()).toHaveLength(2); expect(betten().find((x) => x.maId === "m1")).toMatchObject({ von: mo, bis: FR });
  expect((await zurueck(noch)).ok).toBe(false); expect(betten()).toHaveLength(2); expect(grund(await karte(satz))).toContain("schon dort eingetragen"); expect((await zurueck(lauf)).ok).toBe(true); expect(betten()).toHaveLength(0);
});
it.each([
  [`Reserviere 2 Betten in der Pension Linde für Max Muster und Stefan Probe ab ${de(mo)} für 3 Nächte`, 2, () => [mo, plus(mo, 2)]], [`Bring Erika Beispiel vom ${de(mo)} bis ${de(DI)} in der Linde unter`, 1, () => [mo, DI]],
  [`Buche eine Unterkunft für Max Muster: Haus Rose, ab ${de(mo)} unbefristet`, 1, () => [mo, ""]], [`Buch bitte Max Muster von ${de(mo)} bis ${de(DI)} im Haus Rose ein`, 1, () => [mo, DI]],
])("unt-a1, comme on parle : %s", async (satz, n, zeit) => { HAEUSER(); const b = await karte(satz); expect(b && b.blockiert, b && grund(b)).toBe(false); const a = b.auftrag.schritte[0].args; expect(a.leute).toHaveLength(n); expect([a.zeit.von, a.zeit.bis]).toEqual(zeit()); });
it("unt-a1 : ce qui manque est dit ; nom inconnu, homonyme, maison pleine, double loyer, lecture tombée, état changé", async () => {
  HAEUSER(); const leer = await karte(satzVon("unt-a1")); expect(leer.buero.id).toBe("uk_buchen"); expect(leer.blockiert).toBe(true); expect(grund(leer)).toContain("Zum Beispiel"); expect(zeile(leer, "Deine Unterkünfte")).toContain("Pension Linde"); const zeit = `vom ${de(mo)} bis ${de(FR)}`;
  expect(grund(await karte(`Buche Max Muster und Bernd Falsch in die Pension Linde, ${zeit}`))).toContain("„Bernd“"); expect(grund(await karte(`Buche Stefan in die Pension Linde, ${zeit}`))).toContain("Mehrere Personen"); expect(zeile(await karte(`Buche Max Muster in die Pension Linde ab ${de(mo)}`), "Zeitraum")).toContain("das Ende fehlt");
  HAEUSER([{ id: "b1", maId: "m2", name: "Erika Beispiel", von: mo, bis: "" }, { id: "b2", maId: "m9", name: "Alt Gast", von: mo, bis: "" }]); const voll = await karte(`Buche Max Muster in die Pension Linde, ${zeit}`); expect(voll.blockiert).toBe(false); expect(wort(voll)).toContain("überbelegt"); expect(wort(await karte(`Buche Erika Beispiel ins Haus Rose, ${zeit}`))).toContain("zweimal Miete");
  betten().push({ id: "b3", maId: "m4", name: "Stefan Probe", von: mo, bis: "" }); const zu = await ja(voll); expect(zu.ok).toBe(false); expect(bericht(zu)).toContain("inzwischen etwas geändert"); expect(betten()).toHaveLength(3);
  expect(grund(await karte(`Buche Max Muster in die Pension Linde, ${zeit}`, { lesen: { unterkuenfte: async () => null } }))).toContain("nicht gelesen"); expect(grund(await karte(`Buche Max Muster in die Pension Linde, ${zeit}`, { kontext: L }))).toContain("nicht zu deinem Bereich");
});
it("unt-a1 : après le oui, un séjour déplacé par quelqu'un ne se retire plus ; un mois clos : le refus de la porte, tel quel", async () => {
  HAEUSER(); const b = await karte(`Buche Max Muster in die Pension Linde, vom ${de(mo)} bis ${de(FR)}`); const lauf = await ja(b); betten()[0].bis = DI; const r = await zurueck(lauf); expect(r.ok).toBe(false); expect(betten()).toHaveLength(1);
  HAEUSER(); MEM["state:monatsabschluss"] = { [mo.slice(0, 7)]: { status: "geschlossen" } }; const zu = await ja(b); expect(zu.ok).toBe(false); expect(bericht(zu)).toMatch(/geschlossen/u); expect(betten()).toHaveLength(0);
});

it("unt-a2 : l'Auszug, sa nouvelle, le double oui, le retour exact ; la phrase du catalogue demande la personne et le jour", async () => {
  HAEUSER([{ id: "b1", maId: "m1", name: "Max Muster", von: T(-20), bis: "" }]); const leer = await karte(satzVon("unt-a2")); expect(leer.buero.id).toBe("uk_auszug"); expect(grund(leer)).toContain("die Person und den Tag");
  const b = await karte(`Beende die Unterkunft von Max Muster am ${de(DI)}`); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen).toEqual([["Person", "Max Muster"], ["Auszug am", de(DI)], ["Unterkunft", "Pension Linde"], ["Bisher", `${de(T(-20))} bis offen`]]); expect(betten()[0].bis).toBe("");
  const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); expect(betten()[0].bis).toBe(DI); const noch = await ja(b); expect(noch.ok).toBe(true); expect((await zurueck(noch)).ok).toBe(false); expect(betten()[0].bis).toBe(DI); expect((await zurueck(lauf)).ok).toBe(true); expect(betten()[0].bis).toBe("");
  betten()[0].bis = FR; const kurz = await ja(await karte(`Max Muster zieht am ${de(mo)} aus`)); expect(kurz.ok, bericht(kurz)).toBe(true); expect(betten()[0].bis).toBe(mo); expect((await zurueck(kurz)).ok).toBe(true); expect(betten()[0].bis).toBe(FR);
  const alt = await karte(`Trag den Auszug von Max Muster am ${de(DI)} ein`); betten()[0].bis = mo; expect((await ja(alt)).ok).toBe(false); expect(betten()[0].bis).toBe(mo);
});
it("unt-a2 : deux séjours, aucun, inconnu, déjà ainsi ; une question n'est pas un ordre", async () => {
  HAEUSER([{ id: "b1", maId: "m1", name: "Max Muster", von: T(-20), bis: "" }]); betten("u2").push({ id: "b7", maId: "m1", name: "Max Muster", von: T(-20), bis: "" });
  expect(grund(await karte("Max Muster zieht morgen aus"))).toContain("mehrfach"); const eins = await karte("Melde Max Muster morgen aus der Pension Linde ab"); expect(eins.blockiert, grund(eins)).toBe(false); expect(eins.auftrag.schritte[0].args.belegungId).toBe("b1");
  expect(grund(await karte("Beende die Unterkunft von Erika Beispiel am Freitag"))).toContain("keiner Unterkunft"); expect(grund(await karte("Beende die Unterkunft von Bernd Falsch am Freitag"))).toContain("„Bernd“"); const gestern = await karte("Beende die Unterkunft von Max Muster in der Linde gestern"); expect(gestern.blockiert, grund(gestern)).toBe(false); expect(gestern.auftrag.schritte[0].args.tag).toBe(T(-1));
  for (const f of ["Wer zieht am Freitag aus?", "Wann zieht Max Muster aus?", "Wie viele Betten sind in der Pension Linde frei?", "Zieht Max Muster morgen aus?"]) expect(bueroBefehl(f, { welt: WELT, kontext: M, jetzt: JETZT }), f).toBeNull();
  expect(grund(await karte("Max Muster zieht morgen aus", { kontext: L }))).toContain("nicht zu deinem Bereich");
});
