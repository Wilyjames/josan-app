// EIN GEDÄCHTNIS (T6 lot 5) : monde inventé, aucune base, aucun vrai nom.
import { describe, it, expect, afterEach } from "vitest";
import { gedaechtnisEins, gedaechtnisSatz, einGedaechtnisAn, EIN_GEDAECHTNIS_SCHALTER, eintragZeile } from "../eins.js";
import { gedaechtnisLeserNeu, FRISCH_MS } from "../lesen.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";

const LEHREN = [
  { id: "l1", text: "Der Kontakt in der Nacht ist nicht immer der Unterzeichner", bereich: "ln", geltung: { kunde: "Kunde 01" }, autor: "Testperson 001", autorRolle: "teamleiter", am: "2026-12-01T08:00:00Z", ereignisse: [] },
  { id: "l2", text: "Schlüssel liegt beim Pförtner", bereich: "unterkunft", geltung: {}, autorRolle: "chefin", am: "2026-11-20T08:00:00Z", ereignisse: [{ art: "geschlossen", am: "2026-12-02T08:00:00Z", grund: "gilt nicht mehr", rang: 1 }] },
  { id: "kaputt" },
];
const D1 = { bs: [{ n: "Baustelle 01" }, { n: "Baustelle 02" }] };
const GED = { g: { bs: [[0, 10, 3], [1, 4, 0]], nacht: [6, 2], tag: [20, 1], mehrfachZahl: 2, mv: 12, sp: 5 }, p: { 0: { n: 9, zu: 2 } } };
const ENT = { tage: 14, absagen8: 6, gruende: [["anfahrt", "Anfahrt", 4], ["ohne", "kein Grund eingetragen", 2]], nichtGelesen: [], wahlen: [
  { id: "1", titel: "Schicht neu besetzt", um: "2026-12-22T09:00:00Z", wirkung: "Verlorene Stunden: 12 Std. → 4 Std.", zurueck: null, person: "Testperson 002" },
  { id: "2", titel: "Schicht neu besetzt", um: "2026-12-20T09:00:00Z", wirkung: null, zurueck: { um: "2026-12-21T09:00:00Z" } },
  { id: "3", titel: "Unterkunft gewählt", um: "2026-12-19T09:00:00Z", wirkung: null, zurueck: null },
] };
const WILY = [{ familie: "stunden", nein: 3 }, { familie: "plan", nein: 1 }];

afterEach(() => schalterLeserSetzen(null));

describe("gedaechtnisEins : une liste, un nombre", () => {
  it("réunit les quatre sources dans la même forme", () => {
    const g = gedaechtnisEins({ lehren: LEHREN, ged: GED, entschieden: ENT, wily: WILY, D1 }, { darfKorrigieren: true });
    expect(g.gelesen).toEqual(["erfahrung", "entscheidung", "antworten", "wily"]);
    expect(g.nichtGelesen).toEqual([]);
    for (const e of g.eintraege) expect(Object.keys(e)).toEqual(expect.arrayContaining(["id", "quelle", "text", "wo", "stand", "zaehlt", "korrektur"]));
    // 1 Lehre active (la close ne compte pas) + 2 décisions + (1 chantier, nuit, plusieurs, tard, 2 raisons = 6) + 1 Wily
    expect(g.jeQuelle).toEqual({ erfahrung: 1, entscheidung: 2, antworten: 6, wily: 1 });
    expect(g.zahl).toBe(10);
    expect(g.satz).toBe("10 Sachen gelernt.");
    expect(new Set(g.eintraege.map((e) => e.id)).size).toBe(g.eintraege.length);
  });
  it("la Lehre close reste lisible, avec son motif, et ne compte pas", () => {
    const g = gedaechtnisEins({ lehren: LEHREN }, { darfKorrigieren: true }), zu = g.eintraege.find((e) => e.id === "lehre:l2");
    expect(zu.stand).toBe("geschlossen"); expect(zu.zaehlt).toBe(false); expect(zu.beleg).toBe("Geschlossen: gilt nicht mehr.");
    expect(zu.korrektur).toEqual({ art: "lehre_oeffnen", id: "l2" });
    expect(g.eintraege.find((e) => e.id === "lehre:l1").korrektur).toEqual({ art: "lehre_schliessen", id: "l1" });
    expect(eintragZeile(g.eintraege.find((e) => e.id === "lehre:l1"))).toBe("Leistungsnachweis · Kunde: Kunde 01 · seit 01.12.2026 · Teamleiter");
  });
  it("sans le droit « erfahrung » : lisible, pas corrigeable", () => {
    const g = gedaechtnisEins({ lehren: LEHREN });
    expect(g.eintraege.filter((e) => e.quelle === "erfahrung").every((e) => e.korrektur === null)).toBe(true);
  });
  it("une décision : combien de fois, combien reprises, et ce qui a été mesuré", () => {
    const g = gedaechtnisEins({ entschieden: ENT }), e = g.eintraege.find((x) => x.id === "entscheidung:Schicht neu besetzt");
    expect(e.text).toBe("Schicht neu besetzt: 2-mal entschieden in 14 Tagen. 1 von 2 wieder zurückgenommen.");
    expect(e.beleg).toBe("Verlorene Stunden: 12 Std. → 4 Std."); expect(e.stand).toBe("gemessen");
    expect(g.eintraege.find((x) => x.id === "entscheidung:Unterkunft gewählt").beleg).toBe("Ergebnis noch nicht gemessen.");
  });
  it("aucune ligne ne nomme une personne", () => {
    const g = gedaechtnisEins({ lehren: LEHREN, ged: GED, entschieden: ENT, wily: WILY, D1 });
    expect(JSON.stringify(g.eintraege)).not.toMatch(/Testperson/);
  });
  it("pas lu est dit, jamais « rien appris » ; pas demandé ne compte pas", () => {
    const g = gedaechtnisEins({ lehren: null, entschieden: null, wily: undefined });
    expect(g.zahl).toBe(0); expect(g.gelesen).toEqual([]);
    expect(g.nichtGelesen.map((x) => x.quelle)).toEqual(["erfahrung", "entscheidung", "antworten"]);
    expect(g.satz).toMatch(/^Das Gedächtnis ist gerade nicht gelesen/);
    const h = gedaechtnisEins({ lehren: [], entschieden: null });
    expect(h.satz).toBe("Noch nichts gelernt. Nicht gelesen: Entscheidungen und ihr Ergebnis, Antworten auf Schichten.");
    expect(gedaechtnisSatz(1, ["erfahrung"], [])).toBe("1 Sache gelernt.");
    expect(gedaechtnisEins({}).satz).toBe("Das Gedächtnis ist nicht gefragt.");
  });
  it("le seuil de Wily est celui de lernenRepository", async () => {
    const { LERNEN_SCHWELLE, weniger } = await import("../../../modules/assistent/lernenRepository.js"), { WILY_SCHWELLE } = await import("../eins.js");
    expect(WILY_SCHWELLE).toBe(LERNEN_SCHWELLE);
    expect(gedaechtnisEins({ wily: WILY }).eintraege.map((e) => e.korrektur.familie)).toEqual(weniger(WILY));
  });
  it("le plan suivi (lot 6) entre par la même forme", () => {
    const g = gedaechtnisEins({ plan: [{ id: "p1", text: "Baustelle 01, KW 2: 5 von 5 Schichten liefen wie geplant", seit: "2027-01-11", beleg: "Plan B" }] });
    expect(g.zahl).toBe(1); expect(g.eintraege[0]).toMatchObject({ quelle: "plan", seit: "11.01.2027", beleg: "Plan B" });
  });
});

describe("le lecteur : une lecture pour les trois endroits", () => {
  const welt = () => {
    const z = { lehren: 0, stadt: 0, wily: 0, zu: [], t: 1000 };
    const porten = { wer: () => "konto-1", jetzt: () => z.t, lehren: async () => { z.lehren++; return LEHREN; }, stadt: async () => { z.stadt++; return { D1, ged: GED, entschieden: ENT }; }, wily: async () => { z.wily++; return WILY; }, plan: () => undefined, darfKorrigieren: async () => true,
      lehreSchliessen: async (a) => { z.zu.push(a); return a.id === "weg" ? { refus: { code: "unbekannte_lehre", text: "Diese Lehre gibt es nicht." } } : { art: "geschlossen" }; }, lehreOeffnen: async (a) => { z.zu.push(a); return { art: "wiedergeoeffnet" }; }, wilyZurueck: async (a) => { z.zu.push(a); return []; } };
    return { z, porten };
  };
  it("clé éteinte : aucune lecture, null", async () => {
    const { z, porten } = welt(), L = gedaechtnisLeserNeu(porten);
    expect(einGedaechtnisAn()).toBe(false);
    expect(await L.holen({ profil: "chefin" })).toBe(null); expect(z.lehren + z.stadt + z.wily).toBe(0);
    expect((await L.korrigieren({ korrektur: { art: "lehre_schliessen", id: "l1" } }, { grund: "x" })).ok).toBe(false); expect(z.zu).toEqual([]);
  });
  it("Wily, Smart et la ville reçoivent le même objet : même nombre, une seule lecture", async () => {
    schalterLeserSetzen(() => ({ [EIN_GEDAECHTNIS_SCHALTER]: "an" }));
    const { z, porten } = welt(), L = gedaechtnisLeserNeu(porten);
    const [wily, smart, stadt] = await Promise.all([L.holen({ profil: "chefin" }), L.holen({ profil: "chefin" }), L.holen({ profil: "chefin" })]);
    expect(wily).toBe(smart); expect(smart).toBe(stadt); expect(wily.zahl).toBe(10);
    expect([z.lehren, z.stadt, z.wily]).toEqual([1, 1, 1]);
    z.t += FRISCH_MS - 1; expect(await L.holen({ profil: "chefin" })).toBe(wily);
    z.t += 2; expect(await L.holen({ profil: "chefin" })).not.toBe(wily); expect(z.lehren).toBe(2);
  });
  it("un autre profil ne reçoit pas la lecture du premier", async () => {
    schalterLeserSetzen(() => ({ [EIN_GEDAECHTNIS_SCHALTER]: "an" }));
    const { z, porten } = welt(), L = gedaechtnisLeserNeu({ ...porten, stadt: async (p) => (p === "teamleiter" ? undefined : { D1, ged: GED, entschieden: ENT }) });
    const a = await L.holen({ profil: "chefin" }), b = await L.holen({ profil: "teamleiter" });
    expect(a.zahl).toBe(10); expect(b.zahl).toBe(2); expect(b.gelesen).toEqual(["erfahrung", "wily"]); expect(b.nichtGelesen).toEqual([]); expect(z.lehren).toBe(2);
  });
  it("une source qui tombe : nommée, les autres restent", async () => {
    schalterLeserSetzen(() => ({ [EIN_GEDAECHTNIS_SCHALTER]: "an" }));
    const { porten } = welt(), g = await gedaechtnisLeserNeu({ ...porten, stadt: async () => { throw new Error("aus"); } }).holen({ profil: "chefin" });
    expect(g.zahl).toBe(2); expect(g.nichtGelesen.map((x) => x.quelle)).toEqual(["entscheidung", "antworten"]);
  });
  it("corriger : par la porte de la source, avec motif ; la lecture suivante est neuve", async () => {
    schalterLeserSetzen(() => ({ [EIN_GEDAECHTNIS_SCHALTER]: "an" }));
    const { z, porten } = welt(), L = gedaechtnisLeserNeu(porten), g = await L.holen({ profil: "chefin" });
    const lehre = g.eintraege.find((e) => e.id === "lehre:l1"), w = g.eintraege.find((e) => e.quelle === "wily"), fest = g.eintraege.find((e) => e.quelle === "antworten");
    expect(await L.korrigieren(lehre, { grund: " " })).toEqual({ ok: false, text: "Bitte einen Grund eintragen." });
    expect(await L.korrigieren(fest, { grund: "x" })).toMatchObject({ ok: false });
    expect(z.zu).toEqual([]);
    expect(await L.korrigieren(lehre, { grund: "stimmt nicht mehr" })).toEqual({ ok: true, text: "Lehre geschlossen." });
    expect(z.zu).toEqual([{ id: "l1", grund: "stimmt nicht mehr" }]);
    expect(await L.holen({ profil: "chefin" })).not.toBe(g);
    expect(await L.korrigieren(w, { profil: "chefin" })).toMatchObject({ ok: true }); expect(z.zu[1]).toEqual({ profil: "chefin", familie: "stunden" });
    expect(await L.korrigieren({ korrektur: { art: "lehre_schliessen", id: "weg" } }, { grund: "x" })).toEqual({ ok: false, text: "Diese Lehre gibt es nicht." });
  });
});
