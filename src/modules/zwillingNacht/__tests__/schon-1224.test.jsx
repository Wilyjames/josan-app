// ============================================================
//  T3, lot 2c · SCHON AUSGEFALLEN — sur la semaine inventée du banc SIMKERN (_woche.js).
//  Le constat qui fonde le lot : une absence déjà dans l'état « n'ouvre plus rien » pour le moteur ; le plan se joue donc sur l'état
//  d'avant cette absence, et il est alors, à l'empreinte près, celui que la nuit avait gardé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../fuhrpark/logic.js";
import { sitzplaetze } from "../../fahrgemeinschaft/logic.js";
import { voll, KARTE, MO, DI, DO, materialWerkzeuge } from "../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { wocheHolen, schonAusgefallen } from "../../planspiel1215/host/plan1222/optimum/zwillingModell.js";
import { namenAus } from "../../einsatzsteuerung/besterPlan/sicht.js";
import { probeRechnen, planPruefenMitErgebnis } from "../probe.js";
import { standOhne, sofortSicht } from "../sofort.js";
import { pannenAus, geordnet, schonSatz } from "../schon.js";
import { schonSicht, probeSicht } from "../sicht.js";
import { nachtProbeSetzen, schonSetzen, schonAn, SCHON_SCHALTER } from "../schalter.js";
import { ErsatzplaeneBild } from "../ErsatzplaeneZeile.jsx";

beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, ...materialWerkzeuge }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });
afterEach(() => { nachtProbeSetzen(null); schonSetzen(null); });
const krank = { id: "a", typ: "krank", status: "genehmigt", mitarbeiterId: "p1", maId: "p1", von: DI, bis: DI };
const mit = voll({ antraege: [krank] }), ohne = voll(), PANNE = { art: "person", id: "p1", tag: DI, bis: DI };

describe("lot 2c · l'état sans l'absence", () => {
  it("le constat : l'absence déjà dans l'état, la panne n'ouvre plus rien et aucun plan ne sort", () => {
    const pr = planPruefenMitErgebnis({ stand: mit, heute: MO }, PANNE);
    expect(pr.plan.zustand).toBe("ruhig"); expect(sofortSicht(pr, { name: namenAus(mit) })).toBe(null);
  });
  it("sur l'état d'avant l'absence : le plan de la nuit, à l'empreinte près", () => {
    const pr = planPruefenMitErgebnis({ stand: standOhne(mit, PANNE), heute: MO }, PANNE);
    const nachts = probeRechnen({ stand: ohne, heute: MO }, { tag: DI }).plaene.find((p) => p.key === "person:p1");
    expect(pr.plan.zustand).toBe(nachts.zustand); expect(pr.plan.zustand).not.toBe("ruhig");
    expect(pr.plan.abdruck).toBe(nachts.abdruck); expect(pr.plan.minutenVerlust).toBe(nachts.minutenVerlust);
  });
  it("ne retire que l'absence de CETTE personne dans CETTE fenêtre ; rien d'autre, jamais l'état d'origine", () => {
    const andere = { id: "b", typ: "urlaub", status: "genehmigt", maId: "p2", von: DI, bis: DI }, spaeter = { id: "c", typ: "urlaub", status: "genehmigt", maId: "p1", von: DO, bis: DO };
    const s = voll({ antraege: [krank, andere, spaeter] }), r = standOhne(s, PANNE);
    expect(r.antraege.map((a) => a.id)).toEqual(["b", "c"]); expect(s.antraege.length).toBe(3);
    expect(standOhne(ohne, PANNE)).toBe(ohne); expect(standOhne(mit, { art: "fahrzeug", id: "F1", tag: DI })).toBe(mit);
    expect(standOhne(voll({ antraege: [{ id: "n", typ: "krank", status: "genehmigt", name: "Person p1", von: DI, bis: DI }] }), PANNE).antraege).toEqual([]);   // un Antrag sans id : par le nom de la fiche
  });
});

describe("lot 2c · la liste de la ville, rangée", () => {
  it("schonAusgefallen de la ville trouve la personne ; une panne par personne, du premier au dernier jour", () => {
    const w = wocheHolen({ stand: mit, heute: MO }), l = schonAusgefallen(w.welt, w.jetzt, w.bis);
    expect(l.map((a) => a.personId)).toContain("p1");
    expect(pannenAus(l).filter((p) => p.id === "p1")).toEqual([{ art: "person", id: "p1", tag: l.filter((a) => a.personId === "p1").map((a) => a.von).sort()[0], bis: l.filter((a) => a.personId === "p1").map((a) => a.von).sort().pop() }]);
    expect(pannenAus([{ art: "ausfall", personId: "x", von: "2026-12-23" }, { art: "ausfall", personId: "x", von: "2026-12-21" }, { art: "panne", fahrzeugId: "F" }, null])).toEqual([{ art: "person", id: "x", tag: "2026-12-21", bis: "2026-12-23" }]);
    expect(pannenAus(schonAusgefallen(wocheHolen({ stand: ohne, heute: MO }).welt, 0))).toEqual([]);
  });
  it("le plus grave d'abord ; la phrase", () => {
    const p = (id, zustand, minutenVerlust = 60) => ({ id, zustand, minutenVerlust });
    expect(geordnet([p("a", "bereit"), p("b", "ohne"), p("c", "hand"), p("d", "bereit", 900)]).map((x) => x.id)).toEqual(["b", "c", "d", "a"]);
    expect(schonSatz([])).toBe("");
    expect(schonSatz([p("a", "bereit")])).toBe("Schon ausgefallen: 1 Person, noch eingeplant. Der Ersatzplan liegt bereit.");
    expect(schonSatz([p("a", "bereit"), p("b", "bereit")])).toBe("Schon ausgefallen: 2 Personen, noch eingeplant. Für alle liegt ein Ersatzplan bereit.");
    expect(schonSatz([p("a", "bereit"), p("b", "hand"), p("c", "ohne"), p("d", "teil")])).toBe("Schon ausgefallen: 4 Personen, noch eingeplant. Für 1 liegt ein Ersatzplan bereit. Für 1 steht der Weg fest, er ist von Hand zu gehen. Für 2 gibt es noch keine volle Lösung.");
  });
});

describe("lot 2c · l'écran et la clé", () => {
  const plan = planPruefenMitErgebnis({ stand: standOhne(mit, PANNE), heute: MO }, PANNE).plan;
  const schon = schonSicht({ gelesen: true, plaene: [plan] }, { name: namenAus(mit) });
  it("la ligne : nommée, avec son jour, ses heures, son plan ; rien de tombé : rien", () => {
    expect(schon.zeilen[0]).toMatchObject({ wer: "Person p1", wann: "Di., 22.12.", zustand: plan.zustand, plan: PANNE });
    expect(schonSicht({ gelesen: true, plaene: [] })).toBe(null); expect(schonSicht(null)).toBe(null);
  });
  it("en tête de la phrase, et en tête de « Ansehen », avec « Ersatzplan öffnen »", () => {
    const sicht = probeSicht(probeRechnen({ stand: ohne, heute: MO })), geklickt = [];
    const zu = renderToStaticMarkup(<ErsatzplaeneBild sicht={sicht} schon={schon} onAuf={() => {}} onPlan={(p) => geklickt.push(p)} />);
    expect(zu).toContain('data-anker="lage.ersatzplaene-schon"'); expect(zu.indexOf("Schon ausgefallen")).toBeLessThan(zu.indexOf("Für morgen")); expect(zu).not.toContain("ersatzplan-oeffnen");
    const auf = renderToStaticMarkup(<ErsatzplaeneBild sicht={sicht} schon={schon} auf onAuf={() => {}} onPlan={() => {}} />);
    expect(auf).toContain('data-geste="ersatzplan-oeffnen"'); expect(auf).toContain("Person p1");
    expect(renderToStaticMarkup(<ErsatzplaeneBild sicht={sicht} auf onAuf={() => {}} />)).not.toContain("Schon ausgefallen");
  });
  it("clé : éteinte ; ne compte jamais sans la clé du jour", () => {
    expect(SCHON_SCHALTER).toBe("zwilling:schon_ausgefallen_1224"); expect(schonAn()).toBe(false);
    schonSetzen(true); expect(schonAn()).toBe(false); nachtProbeSetzen(true); expect(schonAn()).toBe(true);
  });
});

describe("lot 2c · la carte ne prétend pas comparer avec la nuit", () => {
  it("un souvenir « ruhig » (calculé l'absence déjà dans l'état) : « gerade gerechnet », jamais « seit heute Nacht geändert »", () => {
    const pr = planPruefenMitErgebnis({ stand: standOhne(mit, PANNE), heute: MO }, PANNE);
    const s = sofortSicht(pr, { name: namenAus(mit), gemerkt: { art: "person", id: "x", zustand: "ruhig", plan: "" }, abwesenheitDa: true });
    expect(s.vergleich).toBe("neu"); expect(s.satz).not.toMatch(/geändert/);
  });
});

describe("lot 2c · un véhicule déjà à l'atelier", () => {
  const FZ = { art: "fahrzeug", id: "F1", tag: DI, bis: null };
  const werkstatt = (st = "werkstatt") => { const s = voll(); return { ...s, fuhrpark: { ...s.fuhrpark, fahrzeuge: s.fuhrpark.fahrzeuge.map((f) => (f.id === "F1" ? { ...f, status: st } : f)) } }; };
  it("le constat, puis le plan de la nuit sur l'état d'avant (werkstatt et stillgelegt)", async () => {
    const { MI } = await import("../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js");
    const nachts = probeRechnen({ stand: ohne, heute: DI }, { tag: MI }).plaene.find((p) => p.key === "fahrzeug:F1");
    for (const st of ["werkstatt", "stillgelegt"]) {
      expect(planPruefenMitErgebnis({ stand: werkstatt(st), heute: DI }, FZ).plan.zustand).toBe("ruhig");
      const pr = planPruefenMitErgebnis({ stand: standOhne(werkstatt(st), FZ), heute: DI }, FZ);
      expect(pr.plan.zustand).toBe(nachts.zustand); expect(pr.plan.abdruck).toBe(nachts.abdruck); expect(pr.plan.minutenVerlust).toBe(nachts.minutenVerlust);
    }
  });
  it("seul CE véhicule change, dans une copie ; un véhicule en service : l'état tel quel", () => {
    const s = werkstatt(), r = standOhne(s, FZ);
    expect(r.fuhrpark.fahrzeuge.find((f) => f.id === "F1").status).toBe("verfuegbar"); expect(s.fuhrpark.fahrzeuge.find((f) => f.id === "F1").status).toBe("werkstatt");
    expect(r.fuhrpark.fahrzeuge.filter((f) => f.id !== "F1")).toEqual(s.fuhrpark.fahrzeuge.filter((f) => f.id !== "F1")); expect(standOhne(ohne, FZ)).toBe(ohne);
  });
  it("la liste, la phrase et la ligne", async () => {
    const { wagenAus } = await import("../schon.js"), { AUSSER_BETRIEB } = await import("../sofort.js"), { fahrzeugeAus } = await import("../../einsatzsteuerung/besterPlan/sicht.js");
    expect(wagenAus(werkstatt(), DI, AUSSER_BETRIEB)).toEqual([FZ]); expect(wagenAus(ohne, DI, AUSSER_BETRIEB)).toEqual([]);
    expect(schonSatz([{ art: "person", zustand: "bereit" }, { art: "fahrzeug", zustand: "bereit" }])).toBe("Schon ausgefallen: 1 Person, 1 Fahrzeug, noch eingeplant. Für alle liegt ein Ersatzplan bereit.");
    expect(schonSatz([{ art: "fahrzeug", zustand: "hand" }])).toBe("Schon ausgefallen: 1 Fahrzeug, noch eingeplant. Für 1 steht der Weg fest, er ist von Hand zu gehen.");
    const plan = planPruefenMitErgebnis({ stand: standOhne(werkstatt(), FZ), heute: DI }, FZ).plan;
    expect(schonSicht({ gelesen: true, plaene: [plan] }, { fahrzeug: fahrzeugeAus(ohne) }).zeilen[0]).toMatchObject({ wer: "Fahrzeug XX-1", wann: "ab Di., 22.12.", plan: FZ });
  });
});
