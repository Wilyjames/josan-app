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

const JETZT = new Date(); const T = (n) => new Date(JETZT.getTime() + n * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });   /* le jour de Berlin, comme l app : en UTC, ce banc tombait chaque nuit entre 0 h et 1 h */ const de = (iso) => iso.split("-").reverse().join(".");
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

// ---- Fahrgemeinschaft -----------------------------------------------------------------------
const { packWeek } = await import("../../lib/woche.js"); const { fahrgemeinschaftenRepository, fgVorschlagRepository } = await import("../../modules/fahrgemeinschaft/repository.js");
const planSetzen = (welt = WELT) => { for (const w of welt.data.weeks) MEM[`plan:week:${w.tag}`] = packWeek(w); MEM["app:stammdaten"] = structuredClone(welt.data.stammdaten); };
const FUHR = () => { const fs = { nummer: "X1", klassen: ["B"], gueltigBis: "2031-01-01", kontrolliertAm: T(-1) }; MEM["state:fuhrpark"] = { fahrzeuge: [{ id: "f1", kennzeichen: "B-AB 123", typ: "auto" }], zuordnungen: [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "m1", mitarbeiterName: "Max Muster", von: T(-30), bis: null }], ereignisse: [], protokolle: [], fuehrerscheine: { m1: fs, m2: fs, m4: fs } }; };
const fgs = async () => (await fahrgemeinschaftenRepository.liste()); const planMit = (namen) => { const w = structuredClone(WELT); w.data.weeks[0].blocks[0].pers = namen.map(([n, id]) => ({ perDay: sieben((d) => (d === 1 ? zelle(n, id) : {})) })); return w; };

it("fg-a1 : les autos du jour, par le calcul de l'écran ; confirmées au oui ; pas d'adresse privée ; deux fois : une seule ; le retour lève tout", async () => {
  FUHR(); planSetzen(); const satz = `Stell die Autos für Hanau am ${de(DI)} zusammen`; const b = await karte(satz); expect(b.blockiert, grund(b)).toBe(false); expect(zeile(b, "Auto 1, Hanau")).toContain("Fahrer Max Muster, B-AB 123, mit Erika Beispiel"); expect(JSON.stringify(b)).not.toContain("Musterweg"); expect(await fgs()).toHaveLength(0);
  const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); expect(await fgs()).toHaveLength(1); expect((await fgs())[0]).toMatchObject({ status: "Bestätigt", datum: DI, baustelle: "Hanau", bestaetigtVon: "Mia Master" }); expect(JSON.stringify(await fgs())).not.toContain("Musterweg"); expect(await fgVorschlagRepository.liste()).toHaveLength(0);
  const noch = await ja(b); expect(noch.ok, bericht(noch)).toBe(true); expect(await fgs()).toHaveLength(1); expect((await zurueck(noch)).ok).toBe(false); expect(zeile(await karte(satz), "Fahren schon mit")).toContain("Max Muster"); const r = await zurueck(lauf); expect(r.ok, bericht(r)).toBe(true); expect((await fgs()).map((f) => f.status)).toEqual(["Änderung erforderlich"]);
});
it("fg-a1 : la phrase du catalogue demande le jour ; une Baustelle seule prend son prochain jour ; plan changé, plan ou parc non lu, profil sans droit", async () => {
  FUHR(); planSetzen(); const leer = await karte(satzVon("fg-a1")); expect(leer.buero.id).toBe("fg_autos"); expect(grund(leer)).toContain("welchen Tag"); expect(zeile(leer, "Möglich")).toContain("Hanau"); expect(zeile(await karte("Bilde Fahrgemeinschaften nach Hanau"), "Tag")).toBe(de(DI)); expect(grund(await karte(`Stell die Autos für Atlantis am ${de(DI)} zusammen`))).toContain("„Atlantis“");
  const b = await karte(`Organisiere die Autos am ${de(DI)}`); expect(b.blockiert, grund(b)).toBe(false); planSetzen(planMit([["Max Muster", "m1"], ["Stefan Probe", "m4"]])); const zu = await ja(b); expect(zu.ok).toBe(false); expect(bericht(zu)).toContain("inzwischen geändert"); expect(await fgs()).toHaveLength(0); delete MEM["plan:week:KWx"]; expect(bericht(await ja(b))).toContain("nicht gelesen"); expect(await fgs()).toHaveLength(0);
  expect(grund(await karte(`Organisiere die Autos am ${de(DI)}`, { lesen: { fahrtWelt: async () => null } }))).toContain("nicht gelesen"); expect(grund(await karte(`Organisiere die Autos am ${de(DI)}`, { kontext: L }))).toContain("nicht zu deinem Bereich"); expect(bueroBefehl("Wer stellt morgen die Autos zusammen?", { welt: WELT, kontext: M, jetzt: JETZT })).toBeNull();
});
it("fz-a4 : les trajets de la semaine deviennent des propositions, rien n'est confirmé ; le retour rend celles d'avant", async () => {
  FUHR(); planSetzen(); const b = await karte(`Bereite die Fahrten vom ${de(mo)} bis ${de(FR)} vor`); expect(b.blockiert, grund(b)).toBe(false); expect(b.buero.id).toBe("fg_woche"); const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); expect((await fgVorschlagRepository.liste()).map((v) => v.status)).toEqual(["Vorschlag"]); expect(await fgs()).toHaveLength(0);
  const noch = await ja(b); expect(noch.ok).toBe(true); expect(await fgVorschlagRepository.liste()).toHaveLength(1); expect((await zurueck(noch)).ok).toBe(false); expect(await fgVorschlagRepository.liste()).toHaveLength(1); expect((await zurueck(lauf)).ok).toBe(true); expect(await fgVorschlagRepository.liste()).toHaveLength(0);
  expect((await karte(satzVon("fz-a4"))).buero.id).toBe("fg_woche"); expect((await karte("Plane die Fahrgemeinschaften für nächste Woche")).buero.id).toBe("fg_woche"); expect(grund(await karte(satzVon("fz-a4"), { kontext: L }))).toContain("nicht zu deinem Bereich");
});

const FG1 = (extra = {}) => { MEM["state:fahrgemeinschaften"] = { fahrgemeinschaften: [{ id: "g1", status: "Bestätigt", datum: DI, baustelle: "Hanau", uhrzeit: "06:00", fahrer: { maId: "m1", name: "Max Muster" }, mitfahrer: [{ maId: "m2", name: "Erika Beispiel" }], fahrzeugId: "f1", plaetze: 4, treffpunkt: "Hof", ...extra }] }; };
const crew = async () => { const f = (await fgs())[0]; return [f.status, f.fahrer.name, f.mitfahrer.map((m) => m.name)]; };
it("fg-a4 : un passager remplacé, un conducteur remplacé, plus personne ; chaque fois le retour rend l'équipage d'avant", async () => {
  FUHR(); FG1(); planSetzen(); expect(grund(await karte(satzVon("fg-a4")))).toContain("passen zum Plan");
  let welt = planMit([["Max Muster", "m1"], ["Stefan Probe", "m4"]]); planSetzen(welt); let b = await karte(satzVon("fg-a4"), { welt }); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen[1][1]).toBe("ohne Erika Beispiel; neu dabei Stefan Probe; Mitfahrer danach: Stefan Probe"); let lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); expect(await crew()).toEqual(["Bestätigt", "Max Muster", ["Stefan Probe"]]);
  const noch = await ja(b); expect(noch.ok, bericht(noch)).toBe(true); expect(noch.bericht[0].ergebnis.neu).toEqual([]); let r = await zurueck(lauf); expect(r.ok, bericht(r)).toBe(true); expect(await crew()).toEqual(["Bestätigt", "Max Muster", ["Erika Beispiel"]]);
  FG1({ status: "Problem" }); welt = planMit([["Stefan Probe", "m4"], ["Erika Beispiel", "m2"]]); planSetzen(welt); b = await karte("Prüfe die Fahrten nach dem Ersatz", { welt }); expect(b.blockiert).toBe(true); expect(b.entwurf.zeilen[1][1]).toContain("Wer fährt? Möglich: Erika Beispiel, Stefan Probe"); b = await karte("Prüfe die Fahrten nach dem Ersatz, Erika Beispiel fährt", { welt }); expect(b.blockiert, grund(b)).toBe(false);
  lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); expect(await crew()).toEqual(["Bestätigt", "Erika Beispiel", ["Stefan Probe"]]); r = await zurueck(lauf); expect(r.ok, bericht(r)).toBe(true); expect(await crew()).toEqual(["Problem", "Max Muster", ["Erika Beispiel"]]);
  FG1(); welt = planMit([["Max Muster", "m1"]]); planSetzen(welt); b = await karte("Pass die Fahrgemeinschaften an den Plan an", { welt }); expect(b.entwurf.zeilen[1][1]).toContain("beenden"); lauf = await ja(b); expect((await crew())[0]).toBe("Beendet"); r = await zurueck(lauf); expect(r.ok, bericht(r)).toBe(true); expect((await crew())[0]).toBe("Bestätigt");
});
it("fg-a4 : quelqu'un a touché la Fahrt entre la carte et le oui, ou après : rien n'est écrasé", async () => {
  FUHR(); FG1(); const welt = planMit([["Max Muster", "m1"], ["Stefan Probe", "m4"]]); planSetzen(welt); const b = await karte(satzVon("fg-a4"), { welt }); MEM["state:fahrgemeinschaften"].fahrgemeinschaften[0].mitfahrer.push({ maId: "m3", name: "Stefan Muster" }); expect((await ja(b)).ok).toBe(false); expect((await crew())[2]).toHaveLength(2);
  FG1(); const lauf = await ja(await karte(satzVon("fg-a4"), { welt })); expect(lauf.ok, bericht(lauf)).toBe(true); MEM["state:fahrgemeinschaften"].fahrgemeinschaften[0].mitfahrer = [{ maId: "m3", name: "Stefan Muster" }]; expect((await zurueck(lauf)).ok).toBe(false); expect((await crew())[2]).toEqual(["Stefan Muster"]);
  FG1(); expect(grund(await karte(satzVon("fg-a4"), { welt, lesen: { fahrtWelt: async () => null } }))).toContain("nicht gelesen"); expect(bueroBefehl("Welche Fahrten passen nach dem Ersatz nicht mehr?", { welt: WELT, kontext: M, jetzt: JETZT })).toBeNull();
});

// ---- Plan ---------------------------------------------------------------------------------
const { letzteVergessen } = await import("../../modules/assistent/voll1224/haus-plan.js"); const { planungRepository } = await import("../../data/repositories/planung.js"); const { isoWeek } = await import("../../lib/dates.js"); const { unpackWeek } = await import("../../lib/woche.js");
const { willZurueck } = await import("../../modules/assistent/handelnKonto.js"); const { planZuruecknehmenTuer } = await import("../../lib/assistent/planZurueck.js");
const KW = isoWeek(new Date(`${mo}T12:00:00Z`)); const kaesten = () => unpackWeek(structuredClone(MEM["plan:week:KWx"])).blocks; const NACHT = `Lege für Hanau in KW ${KW} eine Nachtschicht auf dieselbe Zeile, 22 bis 6 Uhr`;

it("plan-a3 : la Nachtschicht sur la même ligne, sans personne ; un double oui n'en crée pas deux ; le retour remet la semaine", async () => {
  planSetzen(); const leer = await karte(satzVon("plan-a3")); expect(leer.buero.id).toBe("pl_schicht"); expect(grund(leer)).toContain("Für welche Baustelle"); expect(zeile(leer, "Baustellen")).toBe("Hanau");
  const b = await karte(NACHT); expect(b.blockiert, grund(b)).toBe(false); expect(zeile(b, "Uhrzeit")).toBe("22:00-06:00"); expect(zeile(b, "Dort steht schon")).toBe("Frühschicht (06:00-14:00)"); expect(zeile(b, "Neu")).toBe("Nachtschicht"); expect(kaesten()).toHaveLength(1);
  const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); const [alt, neu] = kaesten(); expect(kaesten()).toHaveLength(2); expect(neu.spur).toBe("N"); expect(alt.spur).toBe("F"); expect(neu.zeile).toBe(alt.zeile); expect(neu.titles[0]).toBe("Hanau"); expect(neu.days[0].uhrzeit).toBe("22:00-06:00"); expect(alt.pers[0].perDay[1].gemeldet).toBe("Max Muster");
  const noch = await ja(b); expect(noch.ok).toBe(true); expect(kaesten()).toHaveLength(2); expect((await zurueck(noch)).ok).toBe(false); expect(kaesten()).toHaveLength(2);
  const r = await zurueck(lauf); expect(r.ok, bericht(r)).toBe(true); expect(kaesten()).toHaveLength(1); expect(kaesten()[0].zeile || "").toBe(""); expect(kaesten()[0].spur || "").toBe(""); expect(kaesten()[0].pers[0].perDay[1].gemeldet).toBe("Max Muster");
});
it.each([`Leg bitte in Hanau eine Nachtschicht zur Frühschicht an`, `Füge für Hanau in KW ${KW} eine Spätschicht hinzu`, `Stell für Hanau noch eine Nachtschicht in dieselbe Zeile`, `Mach in Hanau eine Nachtschicht auf der gleichen Zeile`])("plan-a3, comme on parle : %s", async (s) => {
  planSetzen(); const b = await karte(s); expect(b && b.blockiert, b && grund(b)).toBe(false); expect(zeile(b, "Uhrzeit")).toContain("leer"); expect((await ja(b)).ok).toBe(true); expect(kaesten()).toHaveLength(2); });
it("plan-a3 : plan changé, mois clos, Schicht déjà remplie, lecture tombée, jour dit, chantier inconnu, sans droit", async () => {
  planSetzen(); const b = await karte(NACHT); const anders = structuredClone(WELT); anders.data.weeks[0].blocks[0].days[2].uhrzeit = "07:00-15:00"; planSetzen(anders); const zu = await ja(b); expect(zu.ok).toBe(false); expect(bericht(zu)).toContain("inzwischen etwas geändert"); expect(kaesten()).toHaveLength(1);
  planSetzen(); MEM["state:monatsabschluss"] = { [mo.slice(0, 7)]: { status: "geschlossen" } }; const clos = await ja(b); expect(clos.ok).toBe(false); expect(bericht(clos)).toContain("Monat abgeschlossen"); expect(kaesten()).toHaveLength(1); delete MEM["state:monatsabschluss"];
  const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); const w = await planungRepository.readWeek("KWx"); w.blocks[1].pers = [{ perDay: sieben((d) => (d === 1 ? zelle("Stefan Probe", "m4") : {})) }]; await planungRepository.writeWeek("KWx", w); const r = await zurueck(lauf); expect(r.ok).toBe(false); expect(bericht(r)).toContain("schon etwas eingetragen"); expect(kaesten()).toHaveLength(2);
  delete MEM["plan:week:KWx"]; expect((await ja(b)).ok).toBe(false); expect(grund(await karte(`Lege für Hanau am ${de(DI)} eine Nachtschicht auf dieselbe Zeile`))).toContain("Woche statt des Tages"); expect(grund(await karte("Lege für Atlantis eine Nachtschicht auf dieselbe Zeile"))).toContain("Atlantis"); expect(grund(await karte(NACHT, { kontext: L }))).toContain("nicht zu deinem Bereich");
  for (const s of ["Trage Max Muster in die Nachtschicht ein", "Wer hat eine Nachtschicht in Hanau?", "Gibt es in Hanau eine Nachtschicht auf derselben Zeile?"]) expect(((bueroBefehl(s, { welt: WELT, kontext: M, jetzt: JETZT }) || {}).buero || {}).id, s).not.toBe("pl_schicht");
});

// Le monde de l'hôte : une semaine en mémoire, sa porte d'écriture, et la VRAIE porte de retour.
function hoest() {
  const weeks = structuredClone(WELT.data.weeks); const cell = () => weeks[0].blocks[0].pers[0].perDay[2]; weeks[0].blocks[0].pers[0].perDay[2] = { gemeldet: "", maId: "", funktion: "SI" };
  const h = { weeks: () => weeks, updateWeek: (i, f) => f(weeks[i]), logEreignis: async () => ({}), istGeschlossen: async () => false, sende: async () => ({}) };
  const tueren = () => mitBueroTueren({ planSchreiben: async () => { Object.assign(cell(), { gemeldet: "Stefan Probe", maId: "m4" }); return { ok: true, geschrieben: { woche: "KWx", block: 0, zeile: 0, tag: 2 }, patch: { gemeldet: "Stefan Probe", maId: "m4" }, vorherFelder: { gemeldet: "", maId: "" }, person: "Stefan Probe", maId: "m4", baustelle: "Hanau" }; }, planZuruecknehmen: planZuruecknehmenTuer(h) });
  const lauf = (b, k = M) => auftragAusfuehren(b.auftrag || b, { akteur: { name: k.person.name, rolle: k.drole }, tueren: tueren(), speicher: null, frage: "x" });
  return { cell, tueren, lauf, welt: { ...WELT, data: { ...WELT.data, weeks } }, plan: { id: "plan-schreiben", titel: "Einplanen", stufe: "ausfuehren", schritte: [{ porte: "planSchreiben", args: { person: "Stefan Probe" }, text: "Einplanen" }] } };
}
const LETZTER = "Nimm den letzten Vorschlag im Plan zurück";
it("plan-a11 : la dernière chose posée par Wily pour cette personne revient par la porte existante, une seule fois", async () => {
  letzteVergessen(); const h = hoest(); expect(grund(await karte(LETZTER, { welt: h.welt }))).toContain("Planungsassistenten"); expect((await h.lauf(h.plan)).ok).toBe(true); expect(h.cell().gemeldet).toBe("Stefan Probe");
  expect((await karte(LETZTER, { welt: h.welt, kontext: { drole: "master", person: { name: "Nora Neu" } } })).blockiert).toBe(true); const b = await karte(LETZTER, { welt: h.welt }); expect(b.blockiert, grund(b)).toBe(false); expect(zeile(b, "Person")).toBe("Stefan Probe"); expect(wort(b)).toContain("nicht mit „Rückgängig“"); expect(h.cell().gemeldet).toBe("Stefan Probe");
  const lauf = await h.lauf(b); expect(lauf.ok, bericht(lauf)).toBe(true); expect(h.cell().gemeldet).toBe(""); const noch = await h.lauf(b); expect(noch.ok).toBe(false); expect(bericht(noch)).toContain("schon zurückgenommen");
});
it("plan-a11 : une ligne changée depuis ne bouge pas ; un retour déjà fait ne se propose plus ; la Schicht de plan-a3 revient aussi", async () => {
  letzteVergessen(); const h = hoest(); await h.lauf(h.plan); const b = await karte(LETZTER, { welt: h.welt }); h.cell().gemeldet = "Erika Beispiel"; expect(grund(await karte(LETZTER, { welt: h.welt }))).toContain("seitdem geändert"); const r = await h.lauf(b); expect(r.ok).toBe(false); expect(h.cell().gemeldet).toBe("Erika Beispiel");
  letzteVergessen(); const g = hoest(); const lauf = await g.lauf(g.plan); expect((await rueckgaengigAusfuehren(lauf, { tueren: g.tueren(), akteur: { name: "Mia Master" } })).ok).toBe(true); expect((await karte(LETZTER, { welt: g.welt })).blockiert).toBe(true);
  letzteVergessen(); const k = hoest(); const kopie = JSON.parse(JSON.stringify(await k.lauf(k.plan))); expect((await rueckgaengigAusfuehren(kopie, { tueren: k.tueren(), akteur: { name: "Mia Master" } })).ok).toBe(true); expect((await karte(LETZTER, { welt: k.welt })).blockiert, "eine Kopie des Ergebnisses zählt auch").toBe(true);
  planSetzen(); await ja(await karte(NACHT)); expect(kaesten()).toHaveLength(2); const c = await karte("Mach die letzte Änderung im Plan rückgängig"); expect(zeile(c, "Was")).toBe("Nachtschicht angelegt"); expect((await ja(c)).ok).toBe(true); expect(kaesten()).toHaveLength(1);
});
it("plan-a11 : la phrase du catalogue ; dans une conversation, le Rückgängig de l'écran la prend d'abord", async () => {
  letzteVergessen(); expect(willZurueck(satzVon("plan-a11"))).toBe(true); expect((await karte(satzVon("plan-a11"))).buero.id).toBe("pl_letztes"); expect(await karte("Was war der letzte Vorschlag im Plan?")).toBeNull();
});

// ---- unt-a4 : les cas sans jugement ----------------------------------------------------------
const todos = () => ((MEM["state:koordination"] || {}).todos || []); const E = { drole: "einsatzleiter", person: { name: "Emil Einsatz" } };
const ohneOrt = () => { const w = structuredClone(WELT); w.data.weeks[0].blocks[0].pers[1].perDay[1] = zelle("Stefan Muster", "m3"); w.data.stammdaten.baustellenAdr = {}; return w; };
it("unt-a4 : les cas sont nommés avec ce qui manque, sans adresse ; après le oui, une tâche à qui tient la donnée ; le retour les retire", async () => {
  HAEUSER(); const welt = ohneOrt(); const b = await karte(satzVon("unt-a4"), { welt }); expect(b.buero.id).toBe("uk_pruefen"); expect(b.blockiert, grund(b)).toBe(false); expect(zeile(b, "Nicht beurteilbar")).toBe("2 Fälle"); expect(zeile(b, "Stefan Muster")).toContain("Startadresse der Person, Adresse der Baustelle"); expect(zeile(b, "Max Muster")).toContain("Adresse der Baustelle");
  expect(JSON.stringify(b)).not.toContain("Musterweg"); expect(b.auftrag.schritte.map((s) => [s.porte, s.args.an])).toEqual([["aufgabeAnlegen", "verwaltung"], ["aufgabeAnlegen", "einsatzleiter"]]); expect(todos()).toHaveLength(0);
  const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); await ja(b); expect(todos().map((t) => [t.besitzerRolle, t.titel, t.deadline])).toEqual([["verwaltung", "Startadresse ergänzen: Stefan Muster", T(3)], ["einsatzleiter", "Adresse der Baustelle ergänzen: Hanau", T(3)]]);
  expect(grund(await karte(satzVon("unt-a4"), { welt }))).toContain("Schon aufgegeben"); expect((await zurueck(lauf)).ok).toBe(true); expect(todos().filter((t) => !["verworfen", "storniert"].includes(t.status))).toHaveLength(0);
});
it("unt-a4 : une personne, un terme ; ce que la personne tient elle-même ; rien à demander ; lecture tombée ; sans droit ; une question", async () => {
  HAEUSER(); const welt = ohneOrt(); const b = await karte(`Prüfe die nicht beurteilbaren Fälle für Stefan Muster bis ${de(T(5))}`, { welt }); expect(b.blockiert, grund(b)).toBe(false); expect(zeile(b, "Nicht beurteilbar")).toBe("1 Fall"); expect(b.auftrag.schritte[0].args.bis).toBe(T(5));
  const e = await karte("Kläre die Fälle in der Unterkunft, die nicht beurteilbar sind", { welt, kontext: E }); expect(e.auftrag.schritte.map((s) => s.args.an)).toEqual(["verwaltung"]); expect(wort(e)).toContain("Das machst du selbst: Adresse der Baustelle");
  expect((await karte(satzVon("unt-a4"))).auftrag.schritte.map((s) => [s.args.an, s.args.titel])).toEqual([["einsatzleiter", "Entfernung berechnen: Max Muster nach Hanau · Erika Beispiel nach Hanau"]]);
  const leer = structuredClone(WELT); leer.data.weeks = []; expect(grund(await karte(satzVon("unt-a4"), { welt: leer }))).toContain("keinen Fall"); expect(grund(await karte(satzVon("unt-a4"), { welt, lesen: { pruefungQuellen: async () => null } }))).toContain("Nicht gelesen"); expect(grund(await karte(satzVon("unt-a4"), { welt, lesen: { todos: async () => null } }))).toContain("Nicht gelesen: Aufgaben");
  expect(grund(await karte(satzVon("unt-a4"), { welt, kontext: L }))).toContain("nicht zu deinem Bereich"); expect(((await karte("Welche Fälle sind nicht beurteilbar?", { welt })) || {}).buero).toBeUndefined(); expect(todos()).toHaveLength(0);
});

// ---- fz-a5 : la Meldung pour l'assurance -------------------------------------------------------
const GEST = T(-1); const PARK = (ereignisse = [], versicherungen = [{ id: "v1", fahrzeugId: "f1", versicherungsnummer: "VN-4711", von: T(-200), bis: "", status: "aktiv" }]) => { MEM["state:fuhrpark"] = { fahrzeuge: [{ id: "f1", kennzeichen: "B-AB 123", name: "Caddy", status: "verfuegbar" }], ereignisse, versicherungen, zuordnungen: [], kfzKosten: [], dokumente: [], protokolle: [] }; };
const park = () => MEM["state:fuhrpark"]; const UNFALL = { id: "e1", fahrzeugId: "f1", typ: "unfall", datum: GEST, beschreibung: "Stoßstange hinten beschädigt", ort: "Hanau", kosten: 0 };
it("fz-a5 : l'Ereignis inscrit devient une Meldung en PDF dans les Dokumente du véhicule ; rien ne sort ; un double oui n'en fait qu'une ; le retour retire tout", async () => {
  PARK([UNFALL]); const leer = await karte(satzVon("fz-a5")); expect(leer.buero.id).toBe("vs_meldung"); expect(grund(leer)).toContain("Für welches Fahrzeug"); expect(zeile(leer, "Eingetragen")).toContain("B-AB 123, Unfall");
  const b = await karte("Bereite die Meldung an die Versicherung für B-AB 123 vor"); expect(b.blockiert, grund(b)).toBe(false); expect(zeile(b, "Versicherungsnummer")).toBe("VN-4711"); expect(wort(b)).toContain("sendet nichts an die Versicherung"); expect(park().dokumente).toHaveLength(0);
  const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); const [d] = park().dokumente; expect(d).toMatchObject({ fahrzeugId: "f1", art: "sonstiges", titel: `Meldung an die Versicherung: B-AB 123, Unfall am ${de(GEST)}` }); expect(MEM[`file:${d.dateiId}`].data).toMatch(/^data:application\/pdf;base64,JVBER/u); expect(rpcs.filter(([n]) => /mail|send/u.test(n))).toEqual([]);
  const noch = await ja(b); expect(noch.ok).toBe(true); expect(park().dokumente).toHaveLength(1); expect((await zurueck(noch)).ok).toBe(false); expect(grund(await karte("Erstelle die Versicherungsmeldung für B-AB 123"))).toContain("schon vorbereitet");
  expect((await zurueck(lauf)).ok).toBe(true); expect(park().dokumente).toHaveLength(0); expect(MEM[`file:${d.dateiId}`] || null).toBeNull(); expect(park().ereignisse).toHaveLength(1);
});
it("fz-a5 : un Ereignis dit dans la phrase est d'abord inscrit ; le retour l'enlève, sauf si quelqu'un l'a complété", async () => {
  PARK(); const satz = `Bereite die Meldung an die Versicherung für B-AB 123 vor, Unfall am ${de(GEST)}: Spiegel links abgerissen`; const b = await karte(satz); expect(b.blockiert, grund(b)).toBe(false); expect(zeile(b, "Ereignis")).toContain("wird neu eingetragen"); const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); await ja(b);
  expect(park().ereignisse).toHaveLength(1); expect(park().ereignisse[0]).toMatchObject({ typ: "unfall", datum: GEST, beschreibung: "Spiegel links abgerissen" }); expect((await zurueck(lauf)).ok).toBe(true); expect(park().ereignisse).toHaveLength(0); expect(park().dokumente).toHaveLength(0);
  PARK(); const l2 = await ja(await karte(satz)); park().ereignisse[0].kosten = 500; const r = await zurueck(l2); expect(r.ok).toBe(false); expect(bericht(r)).toContain("Ereignis bleibt"); expect(park().ereignisse).toHaveLength(1);
});
it("fz-a5 : ce qui manque est dit ; état changé, lecture tombée, sans droit, une question", async () => {
  const satz = "Schreib die Schadenmeldung für B-AB 123"; PARK(); expect(grund(await karte(satz))).toContain("wann es war und was passiert ist"); PARK([UNFALL], []); expect(grund(await karte(satz))).toContain("keine Versicherung eingetragen"); PARK([UNFALL]); expect(grund(await karte("Bereite die Meldung an die Versicherung für B-XX 999 vor"))).toContain("gibt es im Fuhrpark nicht");
  PARK([UNFALL, { ...UNFALL, id: "e2", datum: T(-3) }]); expect(grund(await karte(satz))).toContain("Mehrere Ereignisse"); expect((await karte(`Bereite die Versicherungsmeldung für B-AB 123 vom ${de(T(-3))} vor`)).blockiert).toBe(false);
  PARK([UNFALL]); const b = await karte(satz); expect(b.blockiert, grund(b)).toBe(false); park().ereignisse[0].beschreibung = "Ganz anders"; const zu = await ja(b); expect(zu.ok).toBe(false); expect(bericht(zu)).toContain("inzwischen geändert"); expect(park().dokumente).toHaveLength(0);
  expect(grund(await karte(satz, { lesen: { meldungFuhrpark: async () => null } }))).toContain("nicht gelesen"); for (const k of [L, E, { drole: "verwaltung", person: { name: "Vera Verwaltung" } }]) expect(grund(await karte(satz, { kontext: k })), k.drole).toContain("nicht zu deinem Bereich"); expect(((await karte("Welche Meldung ging an die Versicherung?")) || {}).buero).toBeUndefined();
});

it("les phrases du catalogue tombent dans ce groupe seulement pour ses neuf ordres ; les questions, jamais", () => {
  const MEINE = { "unt-a1": "uk_buchen", "unt-a2": "uk_auszug", "unt-a4": "uk_pruefen", "fg-a1": "fg_autos", "fg-a4": "fg_pruefen", "fz-a4": "fg_woche", "fz-a5": "vs_meldung", "plan-a11": "pl_letztes", "plan-a3": "pl_schicht" }; const ids = new Set(Object.values(MEINE)); const da = {};
  for (const e of SMART_KATALOG) { const b = bueroBefehl(e.satz, { welt: WELT, kontext: M, jetzt: JETZT }); const id = b && b.buero && b.buero.id; if (ids.has(id)) da[e.id] = id; } expect(da).toEqual(MEINE);
  delete KARTE["josan:zwilling_eins_1223"]; for (const id of Object.keys(MEINE)) expect(bueroBefehl(satzVon(id), { welt: WELT, kontext: M, jetzt: JETZT })).toBeNull();
});

// ---- A5, 24.12. : les ordres qui manquaient (haus-a5.js) ----
it("uk_verlaengern : bis zu einem Tag, um eine Woche, das Zurück ; ohne Tag fragt die Karte ; nichts Offenes sagt, was geht", async () => {
  HAEUSER([{ id: "b1", maId: "m1", name: "Max Muster", von: T(-2), bis: T(5) }]); const b = await karte(`Verlängere die Unterkunft von Max Muster bis ${de(T(12))}`); expect(b.buero.id).toBe("uk_verlaengern"); expect(b.blockiert, grund(b)).toBe(false); expect(zeile(b, "Neu bis")).toBe(de(T(12)));
  const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); expect(betten()[0].bis).toBe(T(12)); expect((await zurueck(lauf)).ok).toBe(true); expect(betten()[0].bis).toBe(T(5));
  const w = await karte("Verlängere den Aufenthalt von Max Muster um eine Woche"); expect(w.blockiert, grund(w)).toBe(false); expect(w.auftrag.schritte[0].args.bis).toBe(T(12));
  expect(grund(await karte("Verlängere die Unterkunft von Max Muster"))).toContain("Bis wann?"); expect(grund(await karte(`Verlängere die Unterkunft von Max Muster bis ${de(T(3))}`))).toContain("Trag den Auszug von Max Muster");
  expect(grund(await karte(`Verlängere die Unterkunft von Erika Beispiel bis ${de(T(12))}`))).toContain("Das geht: Buche Erika Beispiel"); const alt = await karte(`Verlängere die Unterkunft von Max Muster bis ${de(T(12))}`); betten()[0].bis = T(6); expect((await ja(alt)).ok).toBe(false); expect(betten()[0].bis).toBe(T(6));
});
it("uk_adresse : die Person bekommt Haus, Adresse und Zeitraum ; ohne Unterkunft sagt die Karte es", async () => {
  HAEUSER([{ id: "b1", maId: "m1", name: "Max Muster", von: T(-2), bis: T(5) }]); const b = await karte("Schick Max Muster die Adresse seiner Unterkunft"); expect(b.buero.id).toBe("uk_adresse"); expect((await karte("Schick Max Muster die Adresse")).buero.id).toBe("uk_adresse"); expect(((await karte("Schick Max Muster die Adresse: Musterweg 1")) || {}).buero?.id).not.toBe("uk_adresse"); expect(b.blockiert, grund(b)).toBe(false);
  expect(b.auftrag.schritte).toHaveLength(1); expect(b.auftrag.schritte[0].args).toMatchObject({ an: "ma:m1" }); expect(b.auftrag.schritte[0].args.text).toContain("Pension Linde"); expect(b.auftrag.schritte[0].args.text).toContain("Adresse: Lindenweg 7");
  expect(grund(await karte("Schick Erika Beispiel die Adresse ihrer Unterkunft"))).toContain("in keiner Unterkunft eingetragen");
});
it("fg_dazu, fg_weg : ein Mitfahrer kommt dazu und geht wieder ; der Fahrer geht nicht einfach ; das Zurück", async () => {
  FUHR(); FG1(); const b = await karte(`Setz Stefan Probe am ${de(DI)} in das Auto von Max Muster`); expect(b.buero.id).toBe("fg_dazu"); expect(b.blockiert, grund(b)).toBe(false); expect(zeile(b, "Danach im Auto")).toBe("Max Muster, Erika Beispiel, Stefan Probe");
  const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); expect(await crew()).toEqual(["Bestätigt", "Max Muster", ["Erika Beispiel", "Stefan Probe"]]); expect(grund(await karte(`Setz Stefan Probe am ${de(DI)} in das Auto von Max Muster`))).toContain("sitzt schon in diesem Auto");
  const r = await zurueck(lauf); expect(r.ok, bericht(r)).toBe(true); expect(await crew()).toEqual(["Bestätigt", "Max Muster", ["Erika Beispiel"]]);
  const v = await karte(`Nimm Erika Beispiel am ${de(DI)} aus dem Auto von Max Muster`); expect(v.buero.id).toBe("fg_weg"); expect(v.blockiert, grund(v)).toBe(false); expect(zeile(v, "Fährt nicht mehr mit")).toBe("Erika Beispiel");   // der genannte Fahrer nennt das Auto, er steigt nicht aus
  expect(grund(await karte(`Nimm Stefan Probe am ${de(DI)} aus dem Auto von Max Muster`))).toContain("fährt am");
  const w = await karte(`Nimm Erika Beispiel am ${de(DI)} aus der Fahrgemeinschaft`); expect(w.buero.id).toBe("fg_weg"); expect(w.blockiert, grund(w)).toBe(false); expect(wort(w)).toContain("Danach fährt Max Muster allein"); const l2 = await ja(w); expect(l2.ok, bericht(l2)).toBe(true); expect((await crew())[0]).toBe("Beendet");
  expect((await zurueck(l2)).ok).toBe(true); expect(await crew()).toEqual(["Bestätigt", "Max Muster", ["Erika Beispiel"]]); expect(grund(await karte(`Nimm Max Muster am ${de(DI)} aus der Fahrgemeinschaft`))).toContain("ist der Fahrer dieses Autos. Das geht: Mach Erika Beispiel");
  FG1({ plaetze: 1 }); expect(grund(await karte(`Setz Stefan Probe am ${de(DI)} in das Auto von Max Muster`))).toContain("überfüllt");
});
it("fg_fahrer, fg_abfahrt : der Mitfahrer wird Fahrer ; jeder Fahrer bekommt seine Fahrt", async () => {
  FUHR(); FG1(); const b = await karte(`Mach Erika Beispiel am ${de(DI)} zum Fahrer`); expect(b.buero.id).toBe("fg_fahrer"); expect(b.blockiert, grund(b)).toBe(false); expect(zeile(b, "Neuer Fahrer")).toBe("Erika Beispiel"); expect(JSON.stringify(b.auftrag.schritte[0].args)).not.toContain("gueltigBis");
  const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); expect(await crew()).toEqual(["Bestätigt", "Erika Beispiel", ["Max Muster"]]); const r = await zurueck(lauf); expect(r.ok, bericht(r)).toBe(true); expect(await crew()).toEqual(["Bestätigt", "Max Muster", ["Erika Beispiel"]]);
  FG1({ mitfahrer: [{ maId: "m2", name: "Erika Beispiel" }, { maId: "m4", name: "Stefan Probe" }] }); const drei = await ja(await karte(`Mach Erika Beispiel am ${de(DI)} zum Fahrer`)); expect(drei.ok, bericht(drei)).toBe(true); expect(await crew()).toEqual(["Bestätigt", "Erika Beispiel", ["Stefan Probe", "Max Muster"]]); expect((await zurueck(drei)).ok).toBe(true); expect(await crew()).toEqual(["Bestätigt", "Max Muster", ["Erika Beispiel", "Stefan Probe"]]);
  MEM["state:fuhrpark"].fuehrerscheine = { m1: MEM["state:fuhrpark"].fuehrerscheine.m1 }; FG1(); const ohne = await ja(await karte(`Mach Erika Beispiel am ${de(DI)} zum Fahrer`)); expect(ohne.ok).toBe(false); expect(await crew()).toEqual(["Bestätigt", "Max Muster", ["Erika Beispiel"]]); FUHR(); FG1();
  // A5 25.12 : der neue Fahrer sitzt noch nicht im Auto, der alte fährt nicht mehr mit ; und zurück
  MEM["state:fuhrpark"].fuehrerscheine.m4 = { ...MEM["state:fuhrpark"].fuehrerscheine.m1 }; FG1(); const statt = await karte(`Setz Stefan Probe als Fahrer statt Max Muster ein am ${de(DI)}`); expect(statt.blockiert, grund(statt)).toBe(false); expect([zeile(statt, "Neuer Fahrer"), zeile(statt, "Fährt nicht mehr mit"), zeile(statt, "Mitfahrer")]).toEqual(["Stefan Probe", "Max Muster", "Erika Beispiel"]);
  const st = await ja(statt); expect(st.ok, bericht(st)).toBe(true); expect(await crew()).toEqual(["Bestätigt", "Stefan Probe", ["Erika Beispiel"]]); expect((await zurueck(st)).ok).toBe(true); expect(await crew()).toEqual(["Bestätigt", "Max Muster", ["Erika Beispiel"]]);
  const falsch = await karte(`Setz Max Muster als Fahrer statt Stefan Probe ein am ${de(DI)}`); expect(falsch.blockiert).toBe(true); expect(grund(falsch)).toMatch(/Stefan Probe fährt .* kein Auto/); FUHR(); FG1();
  const a = await karte(`Sag allen Fahrern am ${de(DI)} Bescheid`); expect(a.buero.id).toBe("fg_abfahrt"); expect(a.blockiert, grund(a)).toBe(false); expect(a.auftrag.schritte.map((s) => s.args.an)).toEqual(["ma:m1"]); expect(a.auftrag.schritte[0].args.text).toContain("Treffpunkt Hof"); expect(a.auftrag.schritte[0].args.text).toContain("du nimmst mit: Erika Beispiel");
  const e = await karte(`Schreib Erika Beispiel, wann sie am ${de(DI)} abgeholt wird`); expect(e.buero.id).toBe("fg_abfahrt"); expect(e.auftrag.schritte.map((s) => s.args.an)).toEqual(["ma:m2"]); expect(e.auftrag.schritte[0].args.text).toContain("Fahrer Max Muster");
  expect(grund(await karte(`Sag allen Fahrern am ${de(FR)} Bescheid`))).toContain("Das geht: Stell die Autos");
});
it("abteilung-erinnern, Angaben anfordern : eine Abteilung bekommt eine Aufgabe ; das Profil Unterkunft muss das Haus nicht nennen", async () => {
  const b = await karte("Erinnere die Verwaltung an die offene Miete"); expect(b.buero.id).toBe("abteilung-erinnern"); expect(b.blockiert, grund(b)).toBe(false); expect(zeile(b, "Aufgabe")).toBe("Erinnerung: die offene Miete"); expect(zeile(b, "An")).toBe("Verwaltung");
  const U = { drole: "unterkunft", person: { name: "Uta Unterkunft" } }; expect(bueroBefehl("Fordere die fehlenden Angaben an", { welt: WELT, kontext: U, jetzt: JETZT }).buero.id).toBe("uk_pruefen"); expect((bueroBefehl("Fordere die fehlenden Angaben an", { welt: WELT, kontext: L, jetzt: JETZT }) || {}).buero).toBeUndefined();
});
it("uk_neu : mit Name, Adresse, Betten und Baustelle ; ohne Namen fragt die Karte ; doppelt geht nicht ; das Zurück", async () => {
  HAEUSER(); const U = { drole: "unterkunft", person: { name: "Uta Unterkunft" } }; expect(grund(await karte("Lege eine neue Unterkunft an", { kontext: U }))).toContain("Wie heißt die Unterkunft?"); expect(grund(await karte("Lege die Unterkunft Pension Linde an", { kontext: U }))).toContain("gibt es schon");
  const b = await karte("Lege die Unterkunft Gasthof Eiche an: Eichenweg 3, 63450 Hanau, 6 Betten, Baustelle Hanau, 900 € Miete", { kontext: U }); expect(b.buero.id).toBe("uk_neu"); expect(b.blockiert, grund(b)).toBe(false);
  expect(b.entwurf.zeilen).toEqual([["Name", "Gasthof Eiche"], ["Adresse", "Eichenweg 3, 63450 Hanau"], ["Betten", "6"], ["Baustelle", "Hanau"], ["Miete im Monat", "900,00 €"]]);
  const lauf = await ja(b, U); expect(lauf.ok, bericht(lauf)).toBe(true); const neu = MEM["state:unterkunft"].unterkuenfte.find((u) => u.name === "Gasthof Eiche"); expect(neu).toMatchObject({ adresse: "Eichenweg 3, 63450 Hanau", plaetze: 6, baustelle: "Hanau", kostenMonat: 900 });
  expect((await ja(b, U)).bericht[0].ergebnis.neu).toBe(false); const r = await zurueck(lauf); expect(r.ok, bericht(r)).toBe(true); expect(MEM["state:unterkunft"].unterkuenfte.filter((u) => u.name === "Gasthof Eiche" && !u.deletedAt)).toEqual([]);
  const k = await karte("Lege die Unterkunft Haus Birke an", { kontext: U }); expect(k.blockiert, grund(k)).toBe(false); expect(wort(k)).toContain("Nicht genannt: Adresse, Betten, Baustelle");
  for (const s of ["Trag Max Muster in die Pension Linde ein, vom 12.01.2027 bis 15.01.2027", "Welche Unterkunft ist neu?"]) expect(((bueroBefehl(s, { welt: WELT, kontext: U, jetzt: JETZT }) || {}).buero || {}).id, s).not.toBe("uk_neu");
});

// ---- A5, zweite Reihe (haus-a5b.js) ----
it("fg_angaben : Abfahrt und Treffpunkt ändern, jeder im Auto bekommt die neue Angabe ; das Zurück ; ohne Uhrzeit fragt die Karte", async () => {
  FUHR(); FG1({ abfahrtZeit: "06:00" }); const b = await karte(`Verschiebe die Abfahrt von Max Muster am ${de(DI)} auf 5:30 Uhr`); expect(b.buero.id).toBe("fg_angaben"); expect(b.blockiert, grund(b)).toBe(false); expect(zeile(b, "Abfahrt neu")).toBe("05:30 Uhr");
  expect(b.auftrag.schritte.slice(1).map((s) => s.args.an).sort()).toEqual(["ma:m1", "ma:m2"]); expect(JSON.stringify(b.auftrag.schritte.slice(1))).toContain("Abfahrt 05:30 Uhr");
  const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); expect((await fgs())[0].abfahrtZeit).toBe("05:30"); expect((await zurueck(lauf)).ok).toBe(true); expect((await fgs())[0].abfahrtZeit).toBe("06:00");
  const t = await karte(`Ändere den Treffpunkt von Max Muster am ${de(DI)} auf Bahnhof Hanau`); expect(t.buero.id).toBe("fg_angaben"); expect(t.blockiert, grund(t)).toBe(false); expect(zeile(t, "Treffpunkt neu")).toBe("Bahnhof Hanau"); expect((await ja(t)).ok).toBe(true); expect((await fgs())[0].treffpunkt).toBe("Bahnhof Hanau");
  expect(grund(await karte(`Verschiebe die Abfahrt von Max Muster am ${de(DI)}`))).toContain("Auf wie viel Uhr?"); expect(grund(await karte(`Ändere den Treffpunkt von Max Muster am ${de(DI)} auf Bahnhof Hanau`))).toContain("steht schon so");
  expect(grund(await karte(`Verschiebe die Abfahrt von Stefan Probe am ${de(DI)} auf 5:30 Uhr`))).toContain("in keiner bestätigten Fahrgemeinschaft");
  const alt = await karte(`Verschiebe die Abfahrt von Max Muster am ${de(DI)} auf 4:45 Uhr`); (await fgs()); MEM["state:fahrgemeinschaften"].fahrgemeinschaften[0].abfahrtZeit = "07:00"; expect((await ja(alt)).ok).toBe(false); expect((await fgs())[0].abfahrtZeit).toBe("07:00");
});
it("fg_aufloesen : die Fahrgemeinschaft endet, alle im Auto bekommen Bescheid ; das Zurück", async () => {
  FUHR(); FG1(); const b = await karte(`Lös die Fahrgemeinschaft von Max Muster am ${de(DI)} auf`); expect(b.buero.id).toBe("fg_aufloesen"); expect(b.blockiert, grund(b)).toBe(false); expect(b.auftrag.schritte.slice(1).map((s) => s.args.an).sort()).toEqual(["ma:m1", "ma:m2"]);
  const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); expect((await crew())[0]).toBe("Beendet"); expect((await zurueck(lauf)).ok).toBe(true); expect((await crew())[0]).toBe("Bestätigt");
  expect(bueroBefehl(`Nimm Erika Beispiel am ${de(DI)} aus der Fahrgemeinschaft`, { welt: WELT, kontext: M, jetzt: JETZT }).buero.id).toBe("fg_weg");
});
it("uk_bett : das Bett wechseln ; ein belegtes Bett wird nicht eingetragen und die Karte nennt die freien ; ohne Bett fragt sie", async () => {
  HAEUSER([{ id: "b1", maId: "m1", name: "Max Muster", von: T(-2), bis: T(5), bett: "Bett 1" }]); const b = await karte("Leg Max Muster in Bett 2"); expect(b.buero.id).toBe("uk_bett"); expect(b.blockiert, grund(b)).toBe(false); expect(zeile(b, "Bett neu")).toBe("Bett 2");
  const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); expect(betten()[0].bett).toBe("Bett 2"); expect((await zurueck(lauf)).ok).toBe(true); expect(betten()[0].bett).toBe("Bett 1");
  expect(grund(await karte("Zieh Max Muster in ein anderes Zimmer um"))).toContain("In welches Bett?"); expect(grund(await karte("Leg Max Muster in Bett 1"))).toContain("hat schon Bett 1");
  HAEUSER([{ id: "b1", maId: "m1", name: "Max Muster", von: T(-2), bis: T(5), bett: "Bett 1" }, { id: "b2", maId: "m2", name: "Erika Beispiel", von: T(-2), bis: T(5), bett: "Bett 2" }]); const voll = await karte("Leg Max Muster in Bett 2"); expect(voll.blockiert).toBe(true); expect(grund(voll)).toContain("schon belegt, mit Erika Beispiel"); expect(grund(voll)).toContain("kein anderes Bett frei");
});
it("uk_storno : ein Aufenthalt, der noch nicht begonnen hat, wird entfernt (mit Zurück) ; ein begonnener endet heute", async () => {
  HAEUSER([{ id: "b1", maId: "m1", name: "Max Muster", von: T(3), bis: T(9), bett: "Bett 1" }]); const b = await karte("Storniere die Unterkunft von Max Muster"); expect(b.buero.id).toBe("uk_storno"); expect(b.blockiert, grund(b)).toBe(false); expect(zeile(b, "Neu")).toBe("Der Aufenthalt wird entfernt");
  const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); expect(betten()).toHaveLength(0); expect((await zurueck(lauf)).ok).toBe(true); expect(betten().map((x) => [x.name, x.von, x.bis])).toEqual([["Max Muster", T(3), T(9)]]);
  HAEUSER([{ id: "b1", maId: "m1", name: "Max Muster", von: T(-2), bis: T(5) }]); const lang = await karte("Storniere die Unterkunft von Max Muster"); expect(zeile(lang, "Neu")).toContain("Auszug heute"); expect(lang.auftrag.schritte[0].porte).toBe("unterkunftAuszug");
  const ab = await karte(`Storniere das Zimmer von Max Muster ab ${de(T(3))}`); expect(ab.blockiert, grund(ab)).toBe(false); expect([zeile(ab, "Frei ab"), zeile(ab, "Letzte Nacht")]).toEqual([de(T(3)), de(T(2))]); expect(ab.auftrag.schritte[0].args.tag).toBe(T(2)); expect((await ja(ab)).ok).toBe(true); expect(betten()[0].bis).toBe(T(2));
  HAEUSER([{ id: "b1", maId: "m1", name: "Max Muster", von: T(-2), bis: "" }]); const klein = await karte("storniere das zimmer für Max Muster ab übermorgen"); expect(zeile(klein, "Letzte Nacht"), JSON.stringify(klein)).toBe(de(T(1)));
  HAEUSER([{ id: "b1", maId: "m1", name: "Max Muster", von: T(-2), bis: T(5) }]); expect(grund(await karte(`Storniere das Zimmer von Max Muster ab ${de(T(8))}`))).toContain("endet schon am");
  expect(grund(await karte("Storniere die Unterkunft von Erika Beispiel"))).toContain("in keiner Unterkunft eingetragen");
});

// ---- A5, dritte Reihe : der Mietvertrag ; kein Satz wird vor seinem Auftrag umgeschrieben ----
const VERTRAG = (extra = {}) => { MEM["state:unterkunft_vertraege"] = { vertraege: [{ id: "v1", unterkunftId: "u1", partner: "Erfundener Vermieter", von: T(-60), bis: T(30), betrag: 900, nebenkosten: 0, kaution: 0, zyklus: "monatlich", kuendigungsfristTage: 14, status: "Aktiv", ...extra }] }; };
const vertrag = () => MEM["state:unterkunft_vertraege"].vertraege[0];
it("uk_vertrag_bis : den Mietvertrag verlängern, mit Zurück ; ohne Haus, ohne Tag, ohne Vertrag fragt die Karte", async () => {
  HAEUSER(); VERTRAG(); const b = await karte(`Verlängere den Vertrag von Pension Linde bis ${de(T(90))}`); expect(b.buero.id).toBe("uk_vertrag_bis"); expect(b.blockiert, grund(b)).toBe(false); expect(zeile(b, "Neu bis")).toBe(de(T(90)));
  const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); expect(vertrag().bis).toBe(T(90)); expect((await zurueck(lauf)).ok).toBe(true); expect(vertrag().bis).toBe(T(30));
  expect(grund(await karte("Verlängere den Vertrag von Pension Linde"))).toContain("Bis wann?"); expect(grund(await karte(`Verlängere den Vertrag bis ${de(T(90))}`))).toContain("Welche Unterkunft?"); expect(grund(await karte(`Verlängere den Vertrag von Haus Rose bis ${de(T(90))}`))).toContain("kein Ende eingetragen");
  expect(grund(await karte(`Verlängere den Vertrag von Pension Linde bis ${de(T(10))}`))).toContain("Kündige den Vertrag von Pension Linde");
});
it("ohne eigenen Vertrag : das Ende steht auf der Karte der Unterkunft, dort wird es verlängert oder gesetzt, mit Zurück", async () => {
  HAEUSER(); const rose = () => MEM["state:unterkunft"].unterkuenfte[1]; rose().vertragsBeginn = T(-30); rose().vertragsEnde = T(20);
  const b = await karte("Verlängere den Vertrag von Haus Rose um einen Monat"); expect(b.blockiert, grund(b)).toBe(false); expect(zeile(b, "Ende bisher")).toContain("Karte der Unterkunft");
  const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); expect(rose().vertragsEnde > T(40)).toBe(true); expect((await zurueck(lauf)).ok).toBe(true); expect(rose().vertragsEnde).toBe(T(20));
  const k = await karte(`Kündige Haus Rose zum ${de(T(10))}: Baustelle beendet`); expect(k.blockiert, grund(k)).toBe(false); const l2 = await ja(k); expect(l2.ok, bericht(l2)).toBe(true); expect(rose().vertragsEnde).toBe(T(10)); expect((await zurueck(l2)).ok).toBe(true); expect(rose().vertragsEnde).toBe(T(20));
});
it("uk_vertrag_ende : den Mietvertrag beenden, mit Grund und Zurück ; die Frist und wer noch dort wohnt stehen auf der Karte", async () => {
  HAEUSER([{ id: "b1", maId: "m1", name: "Max Muster", von: T(-2), bis: T(20) }]); VERTRAG(); const b = await karte(`Kündige den Vertrag von Pension Linde zum ${de(T(7))}: Baustelle beendet`); expect(b.buero.id).toBe("uk_vertrag_ende"); expect(b.blockiert, grund(b)).toBe(false);
  expect(zeile(b, "Ende neu")).toBe(de(T(7))); expect(wort(b)).toContain("Kündigungsfrist ist 14 Tage"); expect(wort(b)).toContain("wohnen dort noch: Max Muster");
  const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); expect([vertrag().status, vertrag().bis]).toEqual(["Beendet", T(7)]); expect((await zurueck(lauf)).ok).toBe(true); expect([vertrag().status, vertrag().bis]).toEqual(["Aktiv", T(30)]);
  expect(grund(await karte(`Kündige den Vertrag von Pension Linde zum ${de(T(7))}`))).toContain("Es fehlt der Grund"); expect(grund(await karte("Kündige Pension Linde"))).toContain("Zu welchem Tag?");
  expect(bueroBefehl("Kündige die leere Unterkunft", { welt: WELT, kontext: M, jetzt: JETZT })?.buero?.id).not.toBe("uk_vertrag_ende");
});
it("die Aufträge von Unterkunft und Fahrgemeinschaft bleiben, wie sie gesagt sind : siebenOrdre schreibt sie nicht um", async () => {
  const { siebenOrdre } = await import("../../modules/assistent/siebenOrdre1224.js"); const U = { drole: "unterkunft", person: { name: "Uta" } }, F = { drole: "fahrgemeinschaft", person: { name: "Fa" } };
  for (const s of ["Pass die Fahrten dem Plan an", "Setz Max Muster morgen in das Auto von Erika Beispiel", "Mach Erika Beispiel morgen zum Fahrer", "Nimm Erika Beispiel morgen aus der Fahrgemeinschaft", "Verschiebe die Abfahrt von Max Muster morgen auf 5:30 Uhr", "Lös die Fahrgemeinschaft von Max Muster morgen auf"]) expect(siebenOrdre(s, { welt: WELT, kontext: F }), s).toBeNull();
  for (const s of ["Verlängere die Unterkunft von Max Muster bis Ende Januar", "Leg Max Muster ab Montag in Bett 2", "Schick Max Muster die Adresse seiner Unterkunft", "Storniere die Unterkunft von Max Muster", "Verlängere den Vertrag von Pension Linde bis Ende März"]) expect(siebenOrdre(s, { welt: WELT, kontext: U }), s).toBeNull();
});
