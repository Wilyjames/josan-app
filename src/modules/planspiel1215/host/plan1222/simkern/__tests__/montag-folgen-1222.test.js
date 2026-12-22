// SIMKERN 1222 — le malade CONDUIT : son volant, sa place de passager et le LN déjà déposé suivent avec le reste, par les gestes que la main
// de l'app connaît (deux registres : Fahrgemeinschaften et trajets simples). Et le calcul n'écrit rien. Données inventées.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
const S = vi.hoisted(() => ({ journal: [], kv: [] }));
vi.mock("../../../../../../lib/verlaufTabelle.js", async (o) => ({ ...(await o()), tabelleAnhaengen: async (x) => { S.journal.push(x); return null; } }));
vi.mock("../../../../../../lib/storage.js", async (o) => { const m = await o(); return { ...m, sSet: async (...a) => { S.kv.push(a[0]); return m.sSet(...a); } }; });
import { _readFromFuerBank } from "../../../../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze } from "../../../../../fuhrpark/logic.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { pflichtVon } from "../../hand/_vertrag.js";
import { rechnen } from "../index.js";
import { nachOption } from "../szenarien.js";
import { eingangAusApp, lnAusApp } from "../eingang.js";
import { voll, KARTE, DI, MI, SUED, materialWerkzeuge } from "./_woche.js";

beforeAll(() => { _readFromFuerBank({ ...KARTE, "fix:v2_fahrer_echt_1219": "an" }); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, ...materialWerkzeuge }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });
// Süd, mercredi 06–14 : p3 (SIPO) conduit F1 et emmène p4 (SAKRA) ; p5 (SIPO, permis valable) est libre.
const GEM = { id: "fg:g1", fgId: "g1", fahrerId: "p3", fahrer: { maId: "p3" }, mitfahrer: [{ maId: "p4" }], datum: MI, baustelle: "Süd", fahrzeugId: "F1", plaetze: 4 };
const EINZEL = { ...GEM, id: "w1", fgId: undefined };
const E = (fahrten, mehr = {}) => eingangAusApp({ stand: voll(), jetzt: berlinMinuten(DI, "16:00") * 60000, fahrten, ...mehr });
const krank = (personId) => [{ art: "krank", personId, von: MI, bis: MI }];
const beste = (e, f) => { const r = rechnen(e, f); expect(r.optionen.length).toBeGreaterThan(0); return { r, o: r.optionen[0], n: nachOption(e, f, r, r.optionen[0]) }; };
const texte = (o) => o.handarbeit.map((h) => h.text).join(" ");

describe("le conducteur est malade", () => {
  it("Fahrgemeinschaft : remplaçant, véhicule ET conducteur changent ensemble ; chaque geste a tout ce que la main exige", () => {
    const { r, o, n } = beste(E([GEM]), krank("p3"));
    expect(r.schichten[0].gruende.map((g) => g.code)).toContain("FAHRER_WEG");
    expect(o.aktionen.map((a) => a.art)).toEqual(["plan.ersatz", "fahrzeug.zuordnen", "fahrt.fahrer", "plan.senden"]);
    expect(o.aktionen[2].werte).toEqual({ fahrtId: "g1", fahrerId: "p5", fahrerName: "Person p5", grund: "Der bisherige Fahrer fällt aus." });
    for (const a of o.aktionen) expect(pflichtVon(a.art).filter((k) => a.werte[k] == null || a.werte[k] === "")).toEqual([]);
    expect([n.gruen, n.abgelehnt, n.ergebnis.lage.danach.minutenOffen]).toEqual([true, [], 0]);
  });
  it("trajet simple : la main ne change pas ce conducteur, c'est donc dit (et encore à 05:52)", () => {
    const { o, n } = beste(E([EINZEL]), krank("p3"));
    expect(o.aktionen.some((a) => a.art === "fahrt.fahrer")).toBe(false);
    expect(texte(o)).toMatch(/Den neuen Fahrer in der Fahrt eintragen: „Süd“/);
    expect(n.vonHand).toBe(o.handarbeit);
  });
});
it("les deux registres sont distingués, sous chaque forme que l'app rend", () => {
  const g = (f) => E([f]).gruppen[0], roh = { id: "g7", datum: MI, baustelle: "Süd", fahrer: { maId: "p3" } };
  expect([g({ ...GEM, fgId: undefined }).gemeinschaftId, g(roh).gemeinschaftId, g(EINZEL).gemeinschaftId, g(GEM).plaetze, g(roh).plaetze]).toEqual(["g1", "g7", null, 4, null]);
});
describe("un passager est malade", () => {
  it("trajet simple : il descend, son remplaçant monte ; Fahrgemeinschaft : dit, la main ne le fait pas", () => {
    const a = beste(E([EINZEL]), krank("p4")).o, b = beste(E([GEM]), krank("p4")).o;
    expect(a.aktionen.find((x) => x.art === "fahrt.aussteigen").werte).toEqual({ fahrtId: "w1", maId: "p4", name: "Person p4" });
    expect(b.aktionen.some((x) => x.art.startsWith("fahrt."))).toBe(false);
    expect(texte(b)).toMatch(/aus der Fahrgemeinschaft nehmen/);
  });
  it("qui n'est dans aucun trajet n'en provoque aucun", () => {
    const { o } = beste(E([{ ...EINZEL, mitfahrer: [] }]), krank("p4"));
    expect([o.aktionen.some((x) => x.art.startsWith("fahrt.a")), /Fahrgemeinschaft/.test(texte(o))]).toEqual([false, false]);
  });
});
describe("le Leistungsnachweis", () => {
  const mit = (st) => texte(beste(E([GEM], { ln: lnAusApp({ [SUED]: { st }, "KW52-2026|1|box": { st: "geprueft" } }) }), krank("p3")).o);
  it("déjà déposé : à redemander ; refusé, vide ou non lu : rien de plus n'est affirmé", () => {
    expect(mit("hochgeladen")).toMatch(/Der Leistungsnachweis für „Süd“.*passt nicht mehr zur Besetzung/);
    expect(mit("abgelehnt")).not.toMatch(/Leistungsnachweis/);
    expect(texte(beste(E([GEM]), krank("p3")).o)).not.toMatch(/Leistungsnachweis/);
    expect([lnAusApp(null), lnAusApp([]), lnAusApp({ x: { st: "digital" }, [SUED]: {} })]).toEqual([null, null, []]);
  });
});
it("« zu bestätigen » dit toujours quoi", () => {
  _readFromFuerBank(KARTE);   // les permis ne sont pas lus
  const w = beste(E([GEM]), krank("p3")).o.warum.join(" "); _readFromFuerBank({ ...KARTE, "fix:v2_fahrer_echt_1219": "an" });
  expect(w).toMatch(/erst nach Bestätigung: .*Führerscheine nicht gelesen/);
});
it("rien n'est écrit : ni journal, ni magasin, et l'état reçu est intact", async () => {
  await new Promise((r) => setTimeout(r, 50)); S.journal.length = 0; S.kv.length = 0;
  const e = E([GEM]), vorher = JSON.stringify(e); beste(e, krank("p3"));
  await new Promise((r) => setTimeout(r, 300));
  expect([S.journal, S.kv, JSON.stringify(e) === vorher]).toEqual([[], [], true]);
});
