// « Was hast du gemeint? » (josan:wily_trainieren_1225) : die Ziele kommen aus Katalog und Tafel, jedes Profil sieht nur seine ; ein Ziel wird zum Satz, ohne Namen gemerkt ; probiert, nie ausgeführt. Alle Namen erfunden.
import { describe, it, expect, vi, afterEach } from "vitest";
const KARTE = { "josan:zwilling_eins_1223": "an", "josan:wily_lernt_1224": "an", "josan:wily_trainieren_1225": "an" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => KARTE[k] === "an" }));
const Z = await import("../../modules/assistent/lernt1224/ziele1225.js"), Sp = await import("../../modules/assistent/lernt1224/speicher.js"), { fragbar, klasseVon } = await import("../../modules/assistent/lernt1224/lernWorte1225.js");
const { musterVon, lernKern, gelerntSatz } = await import("../../lib/assistent/wilyLernt1224.js");
const W = { personen: ["Dario Beispiel", "Bruno Probe"], baustellen: ["Musterstadt Gbf"], kunden: ["Kunde Eins"] }, JETZT = new Date("2026-12-23T09:00:00Z");
afterEach(() => { Sp.lerntVergessen(); KARTE["josan:wily_trainieren_1225"] = "an"; });

it("alle Ziele haben eine Nummer, einen Titel und kommen einmal vor ; jede Nummer besteht die Prüfung des Servers", () => {
  const l = Z.alleZiele(); expect(l.length).toBeGreaterThan(450); expect(new Set(l.map((z) => z.id)).size).toBe(l.length);
  for (const z of l) { expect(z.titel.length, z.id).toBeGreaterThan(3); expect(z.titel, z.id).not.toMatch(/[{}⇢]|Max Muster|Musterstadt|hat einer Person/u); expect(z.id).toMatch(/^[a-zA-Z0-9_:-]{1,60}$/u); }
});
it("das Recht : der Fuhrpark sieht keine Lohnfrage, das Telefon nur seine eigenen Sachen", () => {
  const f = Z.zieleFuer("fuhrpark"), c = Z.zieleFuer("chefin"), m = Z.zieleFuer(null); expect(f.some((z) => z.id === "lohn-f14")).toBe(false); expect(c.some((z) => z.id === "lohn-f14")).toBe(true); expect(m.length).toBeGreaterThan(20); expect(m.every((z) => /^ma[-_]/u.test(z.id))).toBe(true); expect(c.some((z) => /^ma[-_]/u.test(z.id))).toBe(false);
});
it("suchen : ein angefangenes Wort genügt, der Titel zuerst", () => { const l = Z.suchen("fahrzeug zuw", Z.zieleFuer("chefin")); expect(l[0].id).toBe("g:fahrzeug"); expect(Z.suchen("", Z.zieleFuer("chefin"))).toEqual([]); expect(Z.suchen("xyzzyq", Z.zieleFuer("chefin"))).toEqual([]); });
it("die nächsten : was gemeint war, steht oben ; was falsch gelesen wurde, fehlt", async () => {
  const ids = async (s, d, o = {}) => (await Z.naechste(s, { drole: d, woerter: W, ...o })).slice(0, 5).map((z) => z.id);
  expect(await ids("gib dem Dario ein Fahrzeug", "chefin")).toContain("g:fahrzeug"); expect(await ids("gib dem Dario ein Fahrzeug", "chefin", { als: "g:fahrzeug" })).not.toContain("g:fahrzeug"); expect(await ids("welche dokumente fehlen für musterstadt", "chefin")).toContain("dok-f1");
  const leser = { laden: async () => {}, klassen: () => [{ id: "g:azk-auszahlen", sicher: 0.5 }, { id: "nix", sicher: 0.2 }] }; expect((await ids("kladderadatsch", "chefin", { leser }))[0]).toBe("g:azk-auszahlen"); expect(await ids("kladderadatsch", "chefin", { leser: { laden: async () => { throw new Error("weg"); } } })).toEqual([]);
});
it("eine Frage wird mit ihrer Nummer gemerkt : dieselben Worte, der Name bleibt draußen", () => {
  const z = Z.zielVon("plan-f17") || Z.zielVon("plan-f1"), b = Z.bauen(z, "wat is mit Dario morgen", { drole: "chefin", woerter: W, jetzt: JETZT }); expect(b).toEqual({ satz: `⇢${z.id} wat is mit Dario morgen`, heisst: `⇢${z.id}` });
});
it("ein Auftrag wird mit Plätzen gemerkt und passt danach auf andere Namen ; fehlt die Person, sagt er es", () => {
  const z = Z.zielVon("g:fahrzeug"), satz = "der Dario braucht ab Montag den Bus 5", b = Z.bauen(z, satz, { drole: "chefin", woerter: W, jetzt: JETZT }); expect(b.satz).toMatch(/^Gib Dario (?:Beispiel )?.*den Bus 5$/u); expect(b.heisst).toContain("⟦P1⟧"); expect(b.heisst).toContain("⟦N1⟧"); expect(b.heisst).not.toMatch(/Dario|\d(?!⟧)/u);
  const g = new Map([[lernKern(musterVon(satz, W).muster), b.heisst]]); expect(gelerntSatz("der Bruno braucht ab Dienstag den Bus 7", g, W)).toMatch(/^Gib Bruno .*den Bus 7$/u); expect(Z.bauen(z, "mach das mit dem Auto", { drole: "chefin", woerter: W, jetzt: JETZT })).toBeNull();
});
it("aus der Liste, ohne Namen : dasselbe Muster, dieselben Plätze", () => { const b = Z.bauenAusMuster(Z.zielVon("g:fahrzeug"), "der ⟦P1⟧ kriegt ⟦Z1⟧ ein Auto", { drole: "chefin", jetzt: JETZT }); expect(b.heisst).toMatch(/⟦P1⟧/u); expect(b.heisst).not.toMatch(/Max|Muster/u); });
it("ausprobieren sagt, was Wily täte : Karte, Antwort, Recht, nichts", async () => {
  const welt = { data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Dario Beispiel" }] }, weeks: [] } }, p = (s, d) => Z.probe(s, { drole: d, person: "Mia Master", welt, jetzt: JETZT });
  expect(await p("Gib Dario Beispiel am Montag ein Fahrzeug", "chefin")).toMatchObject({ stand: "karte" }); expect((await p("Gib Dario Beispiel am Montag ein Fahrzeug", "lohn")).stand).not.toBe("karte"); expect((await p("⇢lohn-f14 was verdient dario", "fuhrpark")).stand).toBe("recht"); expect((await p("kladderadatsch bumsfallera", "chefin")).stand).toBe("nein");
});
it("der Speicher : Nummer, Antwort, das Eigene gilt vor der Firma ; aus : nichts", async () => {
  const k = lernKern(musterVon("wat is mit Dario morgen", W).muster), rpc = async () => [{ kern: k, heisst: "Wo ist ⟦P1⟧?" }, { kern: k, heisst: "⇢plan-f17", eigen: true }, { kern: "wer macht die post", antwort: "Das macht bei uns die Verwaltung.", heisst: "⇢koo-f20" }]; await Sp.lerntLaden({ rpc });
  expect(Sp.lerntSatz("wat is mit Bruno heute", W)).toBe("⇢plan-f17 wat is mit Bruno heute"); expect(Sp.lerntAntwort("Wer macht die Post?", W)).toEqual({ text: "Das macht bei uns die Verwaltung.", eigen: false, frage: "⇢koo-f20 Wer macht die Post?" }); expect(Sp.lerntSatz("Wer macht die Post?", W)).toBeNull();
  const f = Sp.lerntFaden("Wer macht die Post?", W); expect(f.saetze[0]).toEqual({ text: "Das macht bei uns die Verwaltung.", kopf: true }); expect(f.vorschlaege).toHaveLength(1); KARTE["josan:wily_trainieren_1225"] = "aus"; expect(Sp.lerntFaden("Wer macht die Post?", W)).toBeNull();
});
it("lehren schickt nur das Muster ; danach gilt die neue Liste ; eine Panne bleibt still", async () => {
  const rufe = [], rpc = async (n, a) => { rufe.push([n, a]); return n === "wily_lernt_lesen" ? [] : { ok: true, alle: true }; }; expect(await Sp.lerntLehren({ muster: "wat is mit ⟦P1⟧", heisst: "⇢plan-f17", ziel: "plan-f17" }, { rpc })).toEqual({ ok: true, alle: true });
  expect(rufe.map((x) => x[0])).toEqual(["wily_lernt_lehren", "wily_lernt_lesen"]); expect(rufe[0][1]).toEqual({ p_satz: "wat is mit ⟦P1⟧", p_heisst: "⇢plan-f17", p_antwort: null, p_ziel: "plan-f17", p_als: null, p_kreis: "alle" }); expect(await Sp.lerntLehren({ muster: "a b", heisst: "c d" }, { rpc: async () => { throw new Error("weg"); } })).toBeNull();
});
it("worunter gefragt wird : fertige Antworten und Karten ; nicht unter « Danke », nicht solange Wily denkt", () => {
  const f = { saetze: [{ text: "x", kopf: true }] }; expect(fragbar({ text: "wer fehlt heute", f })).toBe(true); expect(fragbar({ text: "Gib Dario ein Auto", befehl: {} })).toBe(true); expect(fragbar({ text: "Danke dir", f })).toBe(false); expect(fragbar({ text: "wer fehlt heute", f, denkt: true })).toBe(false); expect(fragbar(null)).toBe(false);
  expect(klasseVon({ befehl: { buero: { id: "fahrzeug" } } })).toBe("g:fahrzeug"); expect(klasseVon({ e: { frageStand: { id: "plan-f1" } } })).toBe("plan-f1"); expect(klasseVon({ e: {} })).toBeNull();
});

describe("aus der Bank gelernt (25.12.)", () => {
  it("gelernt wird der gesprochene Satz, nicht der, den Wily sich daraus gemacht hat", async () => {
    const { mitGesagt } = await import("../../modules/assistent/lernt1224/lernWorte1225.js"), alt = [{ id: "a1", text: "alt" }];
    expect(mitGesagt([alt[0], { id: "a2", text: "Wer arbeitet am Freitag" }], alt, "wat is nu mit den Kutschen")).toEqual([alt[0], { id: "a2", text: "Wer arbeitet am Freitag", gesagt: "wat is nu mit den Kutschen" }]);
    const b = [{ id: "a2", text: "gleich" }]; expect(mitGesagt(b, alt, "gleich")[0]).toBe(b[0]); expect(mitGesagt(b, alt, "")).toBe(b);
    expect(mitGesagt([{ id: "a1", text: "Wer arbeitet am Freitag" }], alt, "ein anderer Satz")[0].gesagt).toBe("alt");
  });
  it("die Sätze für das Training : Klasse, Herkunft, Satz ; ohne geschriebene Antwort, ohne Offenes, ohne Platzhalter", async () => {
    const { trainingsZeilen } = await import("../../modules/assistent/lernt1224/lernWorte1225.js");
    expect(trainingsZeilen([{ satz: "wat is nu mit den Kutschen", stand: "gelernt", heisst: "⇢fz-f8", ziel: "fz-f8" }, { satz: "mach ma die Schüssel klar für ⟦P1⟧", stand: "gelernt", heisst: "Gib ⟦P1⟧ ein Fahrzeug", ziel: "g:fahrzeug" }, { satz: "alt", stand: "gelernt", heisst: "Wer arbeitet ⟦Z1⟧?" }, { satz: "wer macht die Post", stand: "gelernt", antwort: "Die Verwaltung." }, { satz: "noch offen", stand: "offen", ziel: "fz-f8" }]))
      .toEqual(["fz-f8\tgelernt\twat is nu mit den Kutschen", "g:fahrzeug\tgelernt\tmach ma die Schüssel klar für Max Muster"]);
  });
  it("Wily hat einen falschen Schirm geöffnet : bei der Rückkehr steht der Satz noch da, nur kurz und nur für dasselbe Konto", async () => {
    const { schirmMerken, schirmHolen } = await import("../../modules/assistent/lernt1224/lernWorte1225.js"), ich = { drole: "chefin", kontoId: "k1" }, x = { id: "a3", text: "oeffne", f: { saetze: [{ text: "Ich öffne „Wochenplan“." }] } };
    schirmMerken(x, "wat is nu mit den Kutschen", ich, 1000); expect(schirmHolen(ich, true, 2000)).toEqual([{ ...x, id: "auf", gesagt: "wat is nu mit den Kutschen" }]); expect(fragbar(schirmHolen(ich, true, 2000)[0])).toBe(true);
    expect(schirmHolen(ich, false, 2000)).toEqual([]); expect(schirmHolen({ drole: "fuhrpark", kontoId: "k2" }, true, 2000)).toEqual([]); expect(schirmHolen(ich, true, 700000)).toEqual([]); schirmMerken(null); expect(schirmHolen(ich, true, 2000)).toEqual([]);
    expect(fragbar({ ...x, briefing: true })).toBe(false);
  });
  it("ausprobieren mit dem Konto und der Akte der Person selbst (am Telefon stand « keiner Akte verbunden »)", async () => {
    const ich = { drole: "fuhrpark", kontoId: "k7", person: { name: "Max Muster", maId: "p1" } }, gesehen = [], vorrat = { welt: {}, nachgelesen: new Map(), holen: async (_l, ctx) => { gesehen.push([ctx.kontoId, ctx.person.maId]); } };
    await Z.probe("⇢fz-f8 wat is nu mit den Kutschen", { drole: "fuhrpark", person: "Max Muster", kontext: ich, vorrat }); expect(gesehen.length).toBeGreaterThan(0); expect(gesehen[0]).toEqual(["k7", "p1"]);
  });
});
