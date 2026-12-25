// 25.12.2026 · DER BEWEIS für Fuhrpark, Material, Unterkunft, Fahrgemeinschaft (A4) : « geprüft » nur, wenn die Sache wirklich erledigt ist. ERFUNDENE Namen.
import { describe, expect, it } from "vitest";
import { artVon } from "../beweis-ressourcen.js";
import { beweisAus } from "../beweis.js";
import { lageLesen, leserFuer } from "../beweis-leser.js";
import { modell } from "../../../../modules/planspiel1215/lesen/innen/modell1222/domaenen/unterkunft.js";

const HEUTE = "2026-12-25", woche = { von: "2026-12-21", bis: "2026-12-27" };
const Q = (gelesen, objekte = [], mehr = {}) => ({ jetzt: () => new Date(`${HEUTE}T09:00:00Z`), lies: async (_k, leer) => leer, haus: async () => ({ gelesen, objekte, heute: HEUTE, woche }), ...mehr });
const eins = async (u, id, q) => (await lageLesen(u, [{ id }], q)).get(id);

describe("wer beweist was", () => {
  it("die Art entscheidet ; Fremdes bleibt ohne Leser", () => {
    expect(artVon("fahrzeug", "problem:p1").art).toBe("fahrtproblem"); expect(artVon("haus", "problem:p1").art).toBe("problem"); expect(artVon("adresse", "bedarf:ma-1:Testdorf").art).toBe("wohnbedarf"); expect(artVon("material", "bedarf:Testdorf|a1").art).toBe("bedarf");
    expect(artVon("pruefen", "anfrage:1")).toBe(null); expect(leserFuer("rechnung", [{ id: "rechnung:1" }])).toBe(null); expect(leserFuer("fahrzeug", [{ id: "fahrzeug:f1" }, { id: "rechnung:1" }])).toBe(null); expect(leserFuer("fahrzeug", [{ id: "fahrzeug:f1" }])).toBeTypeOf("function");
  });
});

describe("das Urteil", () => {
  const lager = (o) => ({ uebersicht: { inventar: [{ id: "a1" }], bewegungen: [], ...o } });
  it("steht noch da : offen mit dem Satz von jetzt ; ok : weg ; nicht beurteilt oder unbekannt : kein Urteil", async () => {
    const g = lager({ miete: [{ id: "m1" }] }); expect(await eins("rueckgabe", "miete:m1", Q(g, [{ id: "miete:m1", zustand: "blockiert", grund: "Überfällig." }]))).toMatchObject({ offen: true, grund: "Überfällig." }); expect(await eins("rueckgabe", "miete:m1", Q(g, [{ id: "miete:m1", zustand: "ok" }]))).toMatchObject({ offen: false });
    expect(await eins("rueckgabe", "miete:m1", Q(g))).toMatchObject({ offen: false }); expect(await eins("rueckgabe", "miete:m9", Q(g))).toBe(null); expect(await eins("bestand", "artikel:a1", Q(g, [{ id: "artikel:a1", zustand: "ohne" }]))).toBe(null);
  });
  it("eine abgelehnte Rückgabe ist entschieden, auch wenn das Material noch draußen ist", async () => { expect(await eins("pruefen", "rueckgabe:r1", Q(lager({ rueckgaben: [{ id: "r1" }] }), [{ id: "rueckgabe:r1", zustand: "ohne" }]))).toMatchObject({ offen: false }); });
  it("mehrere Sachen : jede wird genannt", async () => { const o = ["a1", "a2"].map((id) => ({ id: `artikel:${id}`, name: `Teil ${id}`, zustand: "offen", grund: "Nur 1 Stück frei." })); expect([...(await lageLesen("bestand", o, Q(lager(), o))).values()].map((x) => x.grund)).toEqual(["Teil a1: Nur 1 Stück frei.", "Teil a2: Nur 1 Stück frei."]); });
  it("die Quelle fällt oder fehlt : wirft, nie gelöst", async () => {
    await expect(eins("ja", "defekt:a1", Q(lager(), [], { lies: async () => { throw new Error("weg"); } }))).rejects.toThrow(); await expect(eins("nachweis", "vertrag:v1", Q({ unterkuenfte: [] }))).rejects.toThrow(/nicht gelesen/); await expect(eins("adresse", "bedarf:ma-1:Testdorf", Q({}, [], { wohnbedarf: async () => null }))).rejects.toThrow(/nicht gelesen/);
  });
  it("nicht angekommen ist nicht gelöst ; neu ausgegeben wartet ; bestätigt : gelöst", async () => {
    const b = { id: "b1", typ: "ausgabe", artikelId: "a1", baustelle: "Testdorf", empfaengerId: "m1", ts: "2026-12-10T08:00:00Z", fehlgeschlagen: true }, neu = { ...b, id: "b2", fehlgeschlagen: false, uebergabeArt: "depot", ts: "2026-12-25T08:00:00Z" }, f = (l) => eins("anders", "uebergabe:b1", Q(lager({ bewegungen: l })));
    expect((await f([b])).grund).toBe("Das Material ist nicht angekommen."); expect((await f([b, { ...neu, baustelle: "Anderswo" }])).offen).toBe(true); const w = await f([b, neu]); expect(w.grund).toBe("Neu ausgegeben. Die Bestätigung fehlt noch."); expect(beweisAus({ ids: ["x"], lagen: new Map([["x", w]]), porte: "rsUebergabeNeu" }).stand).toBe("wartet"); expect(await f([b, { ...neu, empfangBestaetigt: true }])).toMatchObject({ offen: false });
  });
  it("ein Vertrag läuft aus, aber jemand wohnt weiter dort : noch offen ; mit Auszug : gelöst", async () => {
    const f = (bis, status = "Beendet") => eins("nachweis", "vertrag:v1", Q({ vertraege: [{ id: "v1", unterkunftId: "h1", bis: "2027-01-14", status }], unterkuenfte: [{ id: "h1", belegungen: [{ id: "b1", von: "2026-12-01", bis }] }] }, status === "Beendet" ? [] : [{ id: "vertrag:v1", zustand: "ok" }]));
    expect((await f("")).grund).toBe("Nach dem Ende des Vertrags ist noch 1 Person eingetragen."); expect(await f("2027-01-10")).toMatchObject({ offen: false }); expect(await f("", "Aktiv")).toMatchObject({ offen: false });
  });
  it("Fahrten : ein verworfener Vorschlag ist weg ; eine Zusage fehlt ; eine Fahrt außerhalb der Woche : kein Urteil", async () => {
    const g = { vorschlaege: [{ id: "v2", datum: "2027-01-09" }], fahrgemeinschaften: [{ id: "f1", datum: "2027-01-09" }] }; expect(await eins("fahrzeug", "vorschlag:v1", Q(g))).toMatchObject({ offen: false }); expect(await eins("fahrzeug", "vorschlag:v2", Q(g))).toBe(null); expect(await eins("zusage", "fahrgemeinschaft:f1", Q(g))).toBe(null);
    expect(await eins("zusage", "fahrgemeinschaft:f1", Q(g, [{ id: "fahrgemeinschaft:f1", zustand: "offen", grund: "Die Zusage fehlt noch von Bo." }]))).toEqual({ offen: true, grund: "Die Zusage fehlt noch von Bo.", eingetragen: true, zugesagt: false });
  });
  it("Bett : niemand braucht mehr eins, oder es fehlt noch die Adresse", async () => { const f = (l) => eins("adresse", "bedarf:ma-1:Testdorf", Q({}, [], { wohnbedarf: async (ids) => new Map(ids.map((id) => [id, l])) })); expect(await f([])).toMatchObject({ offen: false }); expect((await f([{ fehlt: ["Startadresse"] }])).grund).toBe("Es fehlt noch: Startadresse."); expect((await f([{ fehlt: [] }])).grund).toBe("Hier ist noch kein Bett eingetragen."); });
});

describe("die vergangenen Nächte lassen sich nicht mehr klären (Modell Unterkunft)", () => {
  const welt = (ende, bis = "") => ({ gelesen: { mitarbeiter: [{ id: "ma-a", name: "Ada Muster" }, { id: "ma-b", name: "Bo Muster" }], schichten: [], zuordnungen: [], probleme: [], baustellen: [], vertraege: [{ id: "v1", unterkunftId: "h1", bis: "2026-12-23", status: "Aktiv" }],
    unterkuenfte: [{ id: "h1", name: "Haus A", plaetze: 1, belegungen: [{ id: "b1", maId: "ma-a", name: "Ada Muster", von: "2026-12-20", bis, bett: "B1" }, { id: "b2", maId: "ma-b", name: "Bo Muster", von: "2026-12-21", bis: ende, bett: "B2" }] }, { id: "h2", name: "Haus B", plaetze: 3, belegungen: [{ id: "b3", maId: "ma-b", name: "Bo Muster", von: "2026-12-21", bis: "", bett: "B1" }] }] }, heute: HEUTE, rechte: ["unterkunft"], profil: "unterkunft" });
  const da = (o) => modell(o).objekte.filter((x) => x.zustand === "blockiert").map((x) => x.id);
  it("bis heute im zweiten Bett : zu klären ; seit gestern ausgezogen : weg", () => { expect(da(welt(""))).toEqual(expect.arrayContaining(["ueberbelegt:h1", "zweibetten:ma-b"])); const l = da(welt("2026-12-24")); expect(l).not.toContain("ueberbelegt:h1"); expect(l).not.toContain("zweibetten:ma-b"); expect(l).not.toContain("haus:h1"); });
  it("der Vertrag ist vorbei : wer heute auszieht, zählt nicht mehr", () => { expect(da(welt("2026-12-22"))).toContain("vertrag:v1"); expect(da(welt("2026-12-22", HEUTE))).not.toContain("vertrag:v1"); });
});

describe("Material laut Sicherungsplan", () => {
  const weeks = [{ monday: new Date("2026-12-21T00:00:00"), tag: "21.12-27.12.26", blocks: [{ titles: Array(7).fill("Musterstadt Nord"), days: Array.from({ length: 7 }, (_, d) => (d === 6 ? { uhrzeit: "06:00-14:00", z: { sipla: "SiPla XX9-26-00001" } } : {})), pers: [], mat: [] }] }], lager = { inventar: [{ id: "a1", name: "Prüfscheibe", bestand: 9, einheit: "Stück", kategorie: "sonstiges" }], bewegungen: [], miete: [] };
  const plan = (mehr = {}, w = weeks) => ({ ...Q({}), wochen: async () => w, lies: async (k, leer) => (k === "state:projektierung_index" ? [{ id: "d1", nummer: "XX9-26-00001", bedarf: { p: [["s1", "sonstiges", "Prüfscheibe", "Prüfscheibe", "Stück", 6]], b: null, z: { s1: "a1" } } }] : k === "state:material" ? lager : leer), nachlesen: async (x) => x, ...mehr });
  it("steht es in keiner Schicht, ist es offen, mit Namen ; steht es drin, gelöst ; unbekannter Plan : kein Urteil ; ohne Lager : wirft", async () => {
    expect(await eins("material", "planbedarf:d1", plan())).toMatchObject({ offen: true, weiter: true, grund: "Im Wochenplan fehlt noch: Prüfscheibe." });
    const drin = structuredClone(weeks); drin[0].blocks[0].mat = [{ tag: 6, artikelId: "a1", name: "Prüfscheibe", menge: "6", einheit: "Stück" }]; expect(await eins("material", "planbedarf:d1", plan({}, drin))).toMatchObject({ offen: false });
    expect(await eins("material", "planbedarf:d9", plan())).toBe(null); await expect(eins("material", "planbedarf:d1", plan({ lies: async (_k, leer) => leer }))).rejects.toThrow(/nicht gelesen/);
  });
  it("nach der Bestellung bleibt das Reservieren offen, die Knöpfe kommen zurück ; andere Bitten warten weiter", () => {
    const l = (x) => new Map([["i", { offen: true, grund: "G", ...x }]]); expect(beweisAus({ ids: ["i"], porte: "pbBestellAufgabe", lagen: l({ weiter: true }) }).stand).toBe("offen"); expect(beweisAus({ ids: ["i"], porte: "rsBestellAufgabe", lagen: l({}) }).stand).toBe("wartet");
  });
});
