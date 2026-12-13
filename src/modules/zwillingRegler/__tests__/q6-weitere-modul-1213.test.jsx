// ============================================================
//  Z1 · Q6 ligne 166, reste (13.12.2026) — ① Fahrgemeinschaft et ② « Funktion fehlt », côté app.
//   ① la semaine du plan et l'empreinte des groupes (aucun nom ne part) ; le flux : enregistrer → Rückfrage → décision →
//      analyse rejouée → Vorschläge par le dépôt du module → confirmation ; groupes changés : rien n'est posé ;
//   ② l'onglet « Vertretung » : noté une fois, ouvert sur place ; AUS : start, rien n'est lu ;
//   ③ les écrans : AUS rien ; AN les gestes ; chez les équipes : des lignes CHANGÉES, aucune ajoutée.
// ============================================================
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { fgWoche, fgSignatur, fgFragen, fgJa, FG_TEXT } from "../q6/fgUebernehmen.js";
import { useNetzReiter, zurVertretung, NETZ_REITER_EVENT } from "../q6/netzReiter.js";
import { FgSzenarioUebernehmen } from "../q6/FgSzenarioUebernehmen.jsx";
import { AusfallUebernehmen } from "../q6/AusfallUebernehmen.jsx";

const AN = () => _readFromFuerBank({ "zwilling:q6_konzept_1213": "an", "zwilling:regler_premium_1213": "an" });
const AUS = () => _readFromFuerBank({});
const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
let speicher;
beforeEach(() => {
  speicher = new Map();
  globalThis.sessionStorage = { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null), setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k) };
});
afterEach(() => { AUS(); delete globalThis.sessionStorage; delete globalThis.window; });

const VS = [
  { fahrer: { maId: "m1", name: "A" }, mitfahrer: [{ maId: "m3" }, { maId: "m2" }] },
  { fahrer: { maId: "m4" }, mitfahrer: [{ maId: "m5" }] },
];
const portenBank = (ueber = {}) => {
  const log = [];
  return { log, P: {
    speichern: async (x) => { log.push(["speichern", x]); return { id: "s1" }; },
    uebernehmen: async (id, b) => { log.push(["uebernehmen", id, b]); return ueber[b ? "ja" : "frage"] || (b ? { angenommen: true, stufe: "mittel", signatur: fgSignatur(VS), gruppen: 2, datum: "2026-12-16", baustelle: "B1" } : { rueckfrage: true }); },
    angewendet: async (id, ok, ab) => { log.push(["angewendet", id, ok, ab]); return { ok: true }; },
    verwerfen: async (id) => { log.push(["verwerfen", id]); return { ok: true }; },
  } };
};
const S = { id: "B", fahrzeuge: 2, stufen: ["mittel"] };

describe("① la semaine et l'empreinte", () => {
  it("la semaine : le tag du plan du lundi ; illisible : vide", () => {
    expect(fgWoche("2026-12-16")).toBe("14.12-20.12.26");
    expect(fgWoche("2026-12-14")).toBe("14.12-20.12.26");
    expect(fgWoche("2026-12-20")).toBe("14.12-20.12.26");
    expect(fgWoche("2027-01-01")).toBe("28.12-03.01.27");
    expect(fgWoche("")).toBe("");
  });
  it("l'empreinte : 32 hex, indépendante de l'ordre, change avec les groupes, aucun nom", () => {
    const a = fgSignatur(VS);
    expect(a).toMatch(/^[0-9a-f]{32}$/);
    expect(fgSignatur([VS[1], { ...VS[0], mitfahrer: [...VS[0].mitfahrer].reverse() }])).toBe(a);
    expect(fgSignatur([VS[0]])).not.toBe(a);
    expect(fgSignatur([{ ...VS[0], fahrer: { maId: "m2" }, mitfahrer: [{ maId: "m1" }, { maId: "m3" }] }, VS[1]])).not.toBe(a);
    expect(fgSignatur([])).toMatch(/^[0-9a-f]{32}$/);
  });
});

describe("① le flux", () => {
  const analyse = () => ({ vorschlaege: VS });
  it("enregistrer puis Rückfrage ; rien que la semaine, le réglage, l'empreinte part au serveur", async () => {
    const { P, log } = portenBank();
    const x = await fgFragen({ s: S, eingabe: { datum: "2026-12-16", baustelle: "B1" }, analyse, P, titel: "t" });
    expect(x).toEqual({ id: "s1", gruppen: 2 });
    const e = log[0][1];
    expect(e.art).toBe("fahrgemeinschaft");
    expect(e.eingaben).toMatchObject({ woche: "14.12-20.12.26", datum: "2026-12-16", baustelle: "B1", szenario: "B", stufe: "mittel", signatur: fgSignatur(VS), gruppen: 2 });
    expect(JSON.stringify(e)).not.toMatch(/m1|m2|"A"/);
    expect(log[1]).toEqual(["uebernehmen", "s1", false]);
  });
  it("aucun groupe : rien n'est enregistré ; plan changé : le brouillon est écarté", async () => {
    const { P, log } = portenBank({ frage: { grund: "plan_geaendert" } });
    expect(await fgFragen({ s: S, eingabe: { datum: "2026-12-16", baustelle: "B1" }, analyse: () => ({ vorschlaege: [] }), P, titel: "t" })).toEqual({ text: FG_TEXT.ohne });
    expect(log).toEqual([]);
    const x = await fgFragen({ s: S, eingabe: { datum: "2026-12-16", baustelle: "B1" }, analyse, P, titel: "t" });
    expect(x).toMatchObject({ text: FG_TEXT.geaendert, verwerfen: "s1" });
  });
  it("Ja : décision, analyse rejouée, Vorschläge par le dépôt du module, confirmation", async () => {
    const { P, log } = portenBank();
    const R = { speichern: vi.fn(async () => ({})) };
    const stufen = [];
    const x = await fgJa({ id: "s1", analyse: (st) => { stufen.push(st); return { vorschlaege: VS }; }, P, R, wer: "Leitung" });
    expect(x).toEqual({ ok: 2 });
    expect(stufen).toEqual(["mittel"]);
    expect(R.speichern).toHaveBeenCalledWith({ datum: "2026-12-16", baustelle: "B1", vorschlaege: VS }, "Leitung");
    expect(log.map((l) => l[0])).toEqual(["uebernehmen", "angewendet"]);
    expect(log[1]).toEqual(["angewendet", "s1", 2, 0]);
  });
  it("groupes changés depuis le vergleich : RIEN n'est posé, refus confirmé", async () => {
    const { P, log } = portenBank();
    const R = { speichern: vi.fn() };
    const x = await fgJa({ id: "s1", analyse: () => ({ vorschlaege: [VS[0]] }), P, R, wer: "x" });
    expect(x).toEqual({ text: FG_TEXT.anders });
    expect(R.speichern).not.toHaveBeenCalled();
    expect(log[1]).toEqual(["angewendet", "s1", 0, 2]);
  });
  it("dépôt en échec : refus confirmé ; décision refusée : rien ; erreur serveur : rendue", async () => {
    const { P, log } = portenBank();
    expect(await fgJa({ id: "s1", analyse, P, R: { speichern: async () => { throw new Error("x"); } }, wer: "x" })).toEqual({ text: FG_TEXT.nicht });
    expect(log[1]).toEqual(["angewendet", "s1", 0, 2]);
    const b = portenBank({ ja: { angenommen: false, grund: "plan_geaendert" } });
    const R = { speichern: vi.fn() };
    expect(await fgJa({ id: "s1", analyse, P: b.P, R, wer: "x" })).toEqual({ text: FG_TEXT.geaendert });
    expect(R.speichern).not.toHaveBeenCalled();
    const c = portenBank({ ja: { fehler: "keine_leitung" } });
    expect(await fgJa({ id: "s1", analyse, P: c.P, R, wer: "x" })).toEqual({ refus: { fehler: "keine_leitung" } });
  });
});

describe("② l'onglet « Vertretung »", () => {
  const Sonde = ({ start }) => { const [r] = useNetzReiter(start); return h("i", null, r); };
  it("AUS : start à l'octet, l'intention n'est ni lue ni consommée", () => {
    speicher.set("zwilling:netz_reiter", JSON.stringify("vertretung"));
    const k = [...speicher.keys()][0];
    AUS();
    expect(renderToStaticMarkup(h(Sonde, { start: "cockpit" }))).toBe("<i>cockpit</i>");
    expect(speicher.has(k)).toBe(true);
  });
  it("AN : noté une fois puis lu ; l'écran ouvert est prévenu", () => {
    AN();
    const evts = [];
    globalThis.window = { dispatchEvent: (e) => { evts.push(e.type); return true; } };
    expect(zurVertretung()).toBe(true);
    expect(evts).toEqual([NETZ_REITER_EVENT]);
    expect(renderToStaticMarkup(h(Sonde, { start: "cockpit" }))).toBe("<i>vertretung</i>");
    expect(renderToStaticMarkup(h(Sonde, { start: "cockpit" }))).toBe("<i>cockpit</i>");
  });
});

describe("③ les écrans", () => {
  const erg = { hin: { szenarien: [{ id: "A", fahrzeuge: 4, stufen: ["eng"] }, S] } };
  const ergebnis = { gueltig: true, schritte: [1, 2], ablaeufe: [1] };
  it("AUS : rien n'est rendu", () => {
    AUS();
    expect(renderToStaticMarkup(h(FgSzenarioUebernehmen, { erg, eingabeBauen: () => ({}) }))).toBe("");
    expect(renderToStaticMarkup(h(AusfallUebernehmen, { art: "ausfall", ergebnis, funktion: "f1" }))).toBe("");
  });
  it("AN : un bouton par scénario ; « Vertretung dafür regeln … » seulement pour un Ausfall valable", () => {
    AN();
    const fg = renderToStaticMarkup(h(FgSzenarioUebernehmen, { erg, eingabeBauen: () => ({}) }));
    expect((fg.match(/data-geste="fg-szenario-uebernehmen"/g) || []).length).toBe(2);
    expect(fg).toContain("Szenario A");
    expect(renderToStaticMarkup(h(FgSzenarioUebernehmen, { erg: { hin: { szenarien: [] } }, eingabeBauen: () => ({}) }))).toBe("");
    expect(renderToStaticMarkup(h(AusfallUebernehmen, { art: "ausfall", ergebnis, funktion: "f1" }))).toContain("Vertretung dafür regeln");
    expect(renderToStaticMarkup(h(AusfallUebernehmen, { art: "ereignis", ergebnis, funktion: "f1" }))).toBe("");
    expect(renderToStaticMarkup(h(AusfallUebernehmen, { art: "ausfall", ergebnis: { gueltig: false }, funktion: "f1" }))).toBe("");
    for (const t of [fg]) { expect(t).not.toMatch(/<select|type="date"/); }
  });
  it("chez les équipes : 1 import + 1 ligne, CHANGÉES (aucune ajoutée)", () => {
    const fg = src("../../fahrgemeinschaft/components/FgSzenarien.jsx").split("\n");
    expect(fg.length).toBe(124);
    expect(fg.filter((l) => l.includes("FgSzenarioUebernehmen")).length).toBe(2);
    expect(fg.find((l) => l.includes("<FgSzenarioUebernehmen"))).toMatch(/^\s*<Richtung titel=\{tt\("Hinfahrt"\)\}/);
    const nc = src("../../tagesbericht/components/NetzCockpit.jsx").split("\n");
    expect(nc.length).toBe(717);
    expect(nc.filter((l) => l.includes("AusfallUebernehmen")).length).toBe(2);
    expect(nc.find((l) => l.includes("<AusfallUebernehmen"))).toMatch(/^\s*\) : null\}<AusfallUebernehmen/);
    const tb = src("../../tagesbericht/components/TagesberichteTeam.jsx").split("\n");
    expect(tb.length).toBe(574);   // 573 + 1 ligne de N2 (Q11 ablaufVorladen, fusion) ; les deux lignes Q6 restent CHANGÉES
    expect(tb.filter((l) => l.includes("useNetzReiter")).length).toBe(2);
    expect(tb.find((l) => l.includes("useNetzReiter(start)"))).toMatch(/^\s*const \[gewaehlt, setReiter\] = useNetzReiter\(start\);/);
    expect(tb.some((l) => /useState\(start\)/.test(l.split("//")[0]))).toBe(false);
  });
});
