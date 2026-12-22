// PLANSPIEL · PLAN 1222 · profile/regelkreis.js — la boucle dessinée : une par profil, une seule étape arrêtée, rien d'inventé.
import { describe, it, expect, vi } from "vitest";
import { ENTSCHEIDUNG_REGELN, regelVon } from "../../../../../../lib/entscheidungen.js";
import { PROFIL_REGELKREISE } from "../../../../../zwillingRegler/etape4/profilRegelkreis.js";
import { HEBEL } from "../../../../../zwillingRegler/leitstand/ziele.js";
import { probeStand } from "../../stunde/_probe.js";
import { PROFILE } from "../daten.js";
import { profileModell } from "../modell.js";
import { STOERUNGEN, BRAUCHT, massnahmenVon, objektVon, gesteVon } from "../regelkreis.js";
import { empfangen } from "../stadt.jsx";
import { planZielSetzen, planZielDa, planZielNehmen, planLinkAn, FRIST_MS } from "../planZiel.js";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { neuMalen } from "../../../neuMalen.js";
import { zelleAus } from "../quellen1222.js";

const mein = (profil, { stand = probeStand(), aktionen, faelle, ziele } = {}) => profileModell({ stand, profil, heute: "2026-12-22", quellen: { regelkreise: PROFIL_REGELKREISE, hebel: HEBEL,
  ziele: ziele ? { [profil]: { ziele } } : {}, arbeit: aktionen ? { [profil]: { gelesen: true, aktionen, stumm: [] } } : {}, faelle: faelle ? { [profil]: faelle } : {} } }).mein;
const fall = (regel, mehr = {}) => ({ id: `x.${regel}`, regel, anzahl: 1, sid: null, nichtGemessen: false, ...mehr });
const ZELLE = ({ sid }) => (sid === "s1" ? { id: "s1", weekTag: "KW52", block: 0, tag: 1, pi: 2, name: "Person A" } : null);

describe("ein Regelkreis je Profil", () => {
  it("15 eigene Kreise: eigene Störungen, eigene Bedingungen, jede Regel gibt es in der App", () => {
    expect(Object.keys(STOERUNGEN).sort()).toEqual([...PROFILE].sort()); expect(Object.keys(BRAUCHT).sort()).toEqual([...PROFILE].sort());
    for (const p of PROFILE) { expect(STOERUNGEN[p].length).toBeGreaterThan(1); for (const s of STOERUNGEN[p]) for (const g of s.regeln) expect(g === "ausfall" || regelVon(g), `${p}: ${g}`).toBeTruthy(); }
    expect(new Set(PROFILE.map((p) => STOERUNGEN[p].map((s) => s.text).join())).size).toBe(15);
    for (const p of PROFILE) { const r = mein(p).regelkreis; expect(r.schritte.map((s) => s.name)).toEqual(["Soll", "Abweichung", "Maßnahme", "Ist"]); expect(r.schritte.filter((s) => s.zustand).length).toBeLessThan(2); expect(JSON.stringify(r)).not.toMatch(/undefined|NaN|\[object/); }
  });
  it("die Farbe steht nur dort, wo es hängt: Ist, Maßnahme, Abweichung oder nirgends", () => {
    expect(mein("master").regelkreis).toMatchObject({ haengt: "ist", zustand: "ungelesen" }); expect(mein("master").regelkreis.satz).toContain("Es fehlt: Konten der App");
    expect(mein("einsatzleiter", { aktionen: [{ regel: "schicht_problem", stunden: 8 }], faelle: [fall("schicht_problem")] }).regelkreis).toMatchObject({ haengt: "massnahme", zustand: "blockiert" });   // tient le goulot
    expect(mein("lnb", { aktionen: [], faelle: [] }).regelkreis.satz).toContain("kein Fall in deiner Liste"); expect(mein("lnb").regelkreis.haengt).toBe("abweichung");
    const gut = PROFIL_REGELKREISE.fahrgemeinschaft.ziele.map((z) => ({ id: z.id, text: z.text, stand: "erreicht" })); expect(mein("fahrgemeinschaft", { aktionen: [], faelle: [], ziele: gut }).regelkreis).toMatchObject({ haengt: null, satz: "Der Regelkreis ist geschlossen: das Ist trifft das Soll." });
    expect(mein("fahrgemeinschaft", { aktionen: [], faelle: [] }).regelkreis.satz).toContain("Nicht jedes Ziel ist gemessen");
  });
  it("Störungen: gezählt nur aus der eigenen Liste; nicht gelesen ist nie „kein Fall“", () => {
    expect(mein("fuhrpark").regelkreis.stoerungen.some((s) => s.anzahl === 0)).toBe(false);
    const r = mein("fuhrpark", { faelle: [fall("fahrzeug_tuev_laeuft_ab", { anzahl: 2 }), fall("fuehrerschein_laeuft_ab", { nichtGemessen: true })] }).regelkreis;
    expect(r.stoerung).toMatchObject({ text: "Ein TÜV läuft ab", neben: "2 Fälle jetzt" }); expect(r.stoerungen.find((s) => s.text === "Ein Führerschein läuft ab").stand).toBe("nicht_gelesen"); expect(r.stoerungen.find((s) => s.text.startsWith("Panne")).stand).toBe("ohne_messung");
  });
  it("die Geschäftsführung sieht, welche Kreise abweichen, die schwersten zuerst", () => {
    const b = mein("chefin").regelkreis.braucht, da = b.filter((x) => x.zustand !== "ungelesen"); expect(da.length).toBeLessThan(6); expect(da[0].id).toMatch(/^prof\./); expect(b.some((x) => x.profil === "chefin")).toBe(false);
    expect(mein("einsatzleiter").regelkreis.braucht.map((x) => x.id)).toEqual(BRAUCHT.einsatzleiter);
  });
});

describe("höchstens drei Maßnahmen", () => {
  const stand = probeStand(), M = (aktionen, faelle, mehr = {}) => massnahmenVon({ profil: "lnb", aktionen, faelle, stand, definition: PROFIL_REGELKREISE.lnb, hebel: HEBEL.lnb, zelle: ZELLE, ...mehr });
  it("zwei Fälle derselben Regel sind eine Maßnahme; mehr Fälle als gelesene Stunden: „mindestens“", () => {
    expect(M(null)).toBeNull(); const f2 = [fall("ln_fehlt", { id: "a", sid: "s1" }), fall("ln_fehlt", { id: "b", sid: "s2" })];
    const [m, ...rest] = M([{ regel: "ln_fehlt", stunden: 8 }, { regel: "ln_fehlt", stunden: 8 }], f2); expect(rest).toEqual([]); expect(m).toMatchObject({ text: "LN anfordern", direkt: true, anzahlText: "2 Fälle", stundenText: "betrifft 16 Std." });
    expect(M([{ regel: "ln_fehlt", stunden: 8 }], f2)[0].stundenText).toBe("betrifft mindestens 8 Std.");
  });
  it("ohne Stunden steht der Grund da; die Stunden des Engpasses gelten, wenn die Regel ihn trifft", () => {
    expect(M([{ regel: "ln_unterschrift_fehlt", stunden: null }], [fall("ln_unterschrift_fehlt")])[0]).toMatchObject({ stundenText: null, grund: "Der Fall nennt keine Schicht, darum keine Stunden.", text: "Unterschrift holen", direkt: false });
    expect(M([{ regel: "material_nicht_bereit", stunden: null }], [fall("material_nicht_bereit")], { profil: "material" })[0].stundenText).toBe("betrifft 8 Std.");
  });
  it("die eigenen Regeln zuerst, dann was an alle geht; die Stunden der genannten Schichten stehen im Stand, jede einmal", () => {
    const l = M([{ regel: "rechnung_fehlt", stunden: 60 }, { regel: "rechnung_fehlt", stunden: 60 }, { regel: "rechnung_fehlt", stunden: 60 }], [fall("rechnung_fehlt"), fall("ln_fehlt", { id: "a", sid: "s03" }), fall("ln_fehlt", { id: "b", sid: "s03" }), fall("ln_abgelehnt")]);
    expect(l.map((x) => x.regel)).toEqual(["ln_fehlt", "ln_abgelehnt", "rechnung_fehlt"]); expect(l[0].stundenText).toBe("betrifft 7,8 Std."); expect(l[2].eigen).toBe(false);
    const [e] = M([], [fall("ln_fehlt", { anzahl: 2, objekte: [{ sid: "s1", baustelle: "Probe 1" }, { sid: "s03", baustelle: "Probe 2" }] })]); expect(e).toMatchObject({ anzahlText: "2 Fälle", stundenText: "betrifft mindestens 7,8 Std.", direkt: true }); expect(e.faelle.map((x) => x.text)).toEqual(["Probe 1", "Probe 2"]);
    const [u] = massnahmenVon({ profil: "einsatzleiter", aktionen: [], faelle: [fall("schicht_unbestaetigt", { anzahl: 3 })], stand, definition: PROFIL_REGELKREISE.einsatzleiter, zelle: ({ sid }) => (sid ? { id: sid, weekTag: "KW52", block: 0, tag: 0, pi: 0, name: "Person A" } : null) });
    expect(u).toMatchObject({ text: "Schicht bestätigen", direkt: true, anzahlText: "3 Fälle" }); expect(u.faelle.length).toBeGreaterThan(0); expect(u.faelle.every((x) => /^Musterbaustelle/.test(x.text))).toBe(true);   // le serveur compte, l'état commun nomme
    expect(M([{ regel: "gibt_es_nicht", stunden: 8 }], [])).toEqual([]);
  });
  it("„Übernehmen“ nur, wo die Hand das Vorgeschlagene wirklich kann", () => {
    const o = (regel, x = {}, t = {}) => objektVon(fall(regel, x), { zelle: ZELLE, person: (n) => (n === "Person A" ? { id: "m1", name: n } : null), ...t });
    expect(o("schicht_problem", { sid: "s1" })).toMatchObject({ geste: "Ersatz einsetzen", objekt: { typ: "schicht", weekTag: "KW52", block: 0, tag: 1, pi: 2, person: "Person A" } });
    expect(o("unterkunft_fehlt", { sid: "s1" })).toMatchObject({ geste: "Unterkunft geben", objekt: { typ: "person", id: "m1" } }); expect(o("ln_fehlt", { sid: "s1" }).objekt.typ).toBe("baustelle");
    expect(o("schicht_problem", { sid: "weg" })).toMatchObject({ geste: null, objekt: { typ: "signal" } }); expect(o("unterkunft_fehlt", { person: "Person B" }).geste).toBeNull(); expect(o("fahrzeug_tuev_laeuft_ab", { sid: "s1" }).geste).toBeNull();
  });
  it("jede Regel eines Profils hat einen Vorschlag in Worten", () => {
    for (const p of PROFILE) for (const regel of new Set([...PROFIL_REGELKREISE[p].ziele.flatMap((z) => z.regeln), ...STOERUNGEN[p].flatMap((s) => s.regeln)])) if (ENTSCHEIDUNG_REGELN.some((x) => x.regel === regel)) expect(gesteVon(p, regel, { definition: PROFIL_REGELKREISE[p], hebel: HEBEL[p] }).text, `${p}: ${regel}`).not.toBe("Fall klären");
  });
});

describe("die Schicht eines Falls im Plan", () => {
  const p = (name, ...tage) => ({ perDay: Object.fromEntries(tage.map((t) => [t, { gemeldet: name }])) });
  const W = [{ tag: "KW52", monday: "2026-12-21", blocks: [{ titles: ["Probe 1", "Probe 1"], days: { 0: { uhrzeit: "06:00-14:00" }, 1: { uhrzeit: "06:00-14:00" } }, pers: [p("Person A", 0, 1), p("Person B", 1)] }] }];
  it("nur, wenn der Fall genau eine meint", () => {
    const z = zelleAus(W);
    expect(z({ person: "person a", tag: "2026-12-22" })).toMatchObject({ name: "Person A" }); expect(z({ baustelle: "Probe 1", tag: "2026-12-22" })).toBeNull(); expect(z({ person: "Person A" })).toBeNull(); expect(z({ sid: "x" })).toBeNull();
  });
});

describe("nie zu grün", () => {
  it("0 Fälle in der Liste eines anderen heißen „nicht ganz gemessen“, nicht „im Ziel“", () => {
    expect(mein("fahrgemeinschaft").kreis).toMatchObject({ zustand: "teils", zustandText: "nicht ganz gemessen" }); expect(mein("einsatzleiter").regelkreis.braucht.find((x) => x.id === "bed.fahrt")).toMatchObject({ zustand: "neutral", text: "kein Fall gesehen" });
    const gut = PROFIL_REGELKREISE.fahrgemeinschaft.ziele.map((z) => ({ id: z.id, text: z.text, stand: "erreicht" })); expect(mein("fahrgemeinschaft", { ziele: gut }).kreis.zustand).toBe("gruen");
  });
});

describe("von einem Fenster der App zu seinem Ort in der Stadt", () => {
  it("einmal, nur kurz, nur mit dem Schalter und einem Profil des Büros", () => {
    schalterLeserSetzen(() => ({})); planZielSetzen("mod.ln"); expect(planZielDa()).toBe(false); expect(planLinkAn("lnb")).toBe(false);
    schalterLeserSetzen(() => ({ "planspiel:plan_konzept_1222": "an", "concept:planspiel_1215": "an" })); expect(planLinkAn("lnb")).toBe(true); expect(planLinkAn("mitarbeiter")).toBe(false);
    planZielSetzen("mod.ln", 1000); expect(planZielDa(1000 + FRIST_MS + 1)).toBe(false); planZielSetzen("mod.ln", 1000); expect(planZielNehmen(1001)).toBe("mod.ln"); expect(planZielNehmen(1002)).toBeNull();
    const S = { stand: () => ({ frage: "wenn", karte: null, zeile: null, ich: "lnb" }), frage: vi.fn(), oeffne: vi.fn() }; planZielSetzen("mod.ln"); expect(empfangen({ _profil: "lnb" }, {}, S)).toBe(true); expect(S.oeffne).toHaveBeenCalledWith("mod.ln"); expect(S.frage).not.toHaveBeenCalled();
    schalterLeserSetzen(null);
  });
});

describe("eine Lesung lässt die offene Fiche stehen", () => {
  it("mit dem Schalter bleibt die Fiche; ohne ihn wie gestern", () => {
    const frage = vi.fn(), S = (karte) => ({ stand: () => ({ frage: "platz", karte, zeile: null }), frage }); vi.stubGlobal("window", { PL_APP: { plan1222: true }, PL_SEITE: S("mod.ln") });
    neuMalen(); expect(frage).not.toHaveBeenCalled(); window.PL_SEITE = S(null); neuMalen(); expect(frage).toHaveBeenCalledTimes(1); window.PL_APP = {}; window.PL_SEITE = S("mod.ln"); neuMalen(); expect(frage).toHaveBeenCalledTimes(2); vi.unstubAllGlobals();
  });
});

describe("der Empfang", () => {
  const S = (st) => ({ stand: () => ({ frage: null, karte: null, zeile: null, ich: "lnb", ...st }), frage: vi.fn() });
  it("öffnet einmal „Mein Platz“ der Anmeldung, nie über eine Wahl", () => {
    const a = {}, s = S(); expect(empfangen({ _profil: "lnb" }, a, s)).toBe(true); expect(s.frage).toHaveBeenCalledWith("platz", true); expect(empfangen({ _profil: "lnb" }, a, s)).toBe(false);
    for (const [app, st] of [[{ _profil: "lnb" }, { karte: "g3" }], [{ _profil: "lnb" }, { frage: "wenn" }], [{ _profil: "lnb", blick: "einstellen" }, {}], [{ _profil: "mitarbeiter" }, {}]]) { const x = S(st); expect(empfangen(app, {}, x)).toBe(false); expect(x.frage).not.toHaveBeenCalled(); }
  });
});
