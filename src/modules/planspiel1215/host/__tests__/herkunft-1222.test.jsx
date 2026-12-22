// C2-NICHT-GELESEN P12 (22.12.2026) — fix:planspiel_herkunft_1222 : AU-5.3 (chaque sorte de donnée a son mot et son signe, un total partiel
// dit ce qui manque), AU-9.1 (un fait corrigé tard : ancienne et nouvelle valeur, ce qu'on savait alors), AU-10.C10 (une source tombe puis
// revient : état incomplet daté, recalcul, deux versions). Monde inventé, aucune lecture vraie.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
vi.mock("../../../../lib/storage.js", async (o) => ({ ...(await o()), sGetStand: async () => ({ gefallen: true }), sGet: async () => null }));
import { innenW1Modell1222 } from "../innenW1Modell1222.js";
import { modell1222Fertig } from "../innenModell1222.js";
import { INNEN_MODELL_SCHALTER } from "../innenW1Lesen1222.js";
import { PLAN_STAND_SCHALTER } from "../planStand1222.js";
import { HERKUNFT_SCHALTER, herkunftQuellen, kontrolleFlach, quellenStandDazu, verlaufFlach, _herkunftBanc } from "../herkunft1222.js";
import { SORTEN, ergebnisSorten, gruppeSorten, herkunftDazu, sortenVon } from "../../lesen/innen/modell1222/domaenen/_herkunft1222.js";
import { Fiche } from "../../lesen/innen/modell1222/bild/Fiche.jsx";
import { GELESEN, HEUTE, MO, WEEKS, BUERO_SICHTEN } from "../../lesen/innen/modell1222/domaenen/__tests__/_welt.js";

const HIER = (k) => k === INNEN_MODELL_SCHALTER || k === PLAN_STAND_SCHALTER, AN = (k) => HIER(k) || k === HERKUNFT_SCHALTER;
const leer = async () => null, LESEN = { bestaetigungen: leer, durchfuehrung: leer, lnStaende: leer, lnDigital: leer, sperren: leer, kontoMa: leer };
const DATEN = { durch: [{ montag: MO, bi: 0, d: 0, am: "2026-12-16T08:00:00.000Z" }], ln: [{ montag: MO, bi: 0, d: 0, am: "2026-12-14T17:00:00.000Z", geprueft: null }] };
const e = (id, ts, aktion, vorher, nachher, ref) => ({ id, ts, aktion, vorher, nachher, ref, akteur: "Geheimer Name", grund: "krank", details: { baustelle: "Geheim" } });
const ref = (p, d = 0) => ({ tag: "w51", name: "Geheimer Name", schichtKey: `b0:t${d}:p${p}` });
const JOURNAL = [
  e("1", "2026-12-14T15:10:00Z", "durchfuehrung_durchgefuehrt", "offen", "durchgefuehrt", ref(0)),
  e("2", "2026-12-14T15:10:00Z", "durchfuehrung_nicht_durchgefuehrt", "offen", "nicht_durchgefuehrt", ref(1)),
  e("3", "2026-12-16T08:00:00Z", "durchfuehrung_durchgefuehrt", "nicht_durchgefuehrt", "durchgefuehrt", JSON.stringify(ref(1))),   // la table rend la ref en texte
  e("4", "2026-12-14T17:00:00Z", "ln_eingereicht", null, "hochgeladen", "w51|0|0"),
  e("5", "2026-12-14T18:00:00Z", "kontrolle_bestaetigt", "offen", "bestaetigt", { tag: "w51", bi: 0, d: 0 }),
];
const quelle = (eintraege = JOURNAL, mehr = {}) => ({ verlauf: async () => ({ eintraege, ab: "2026-12-02T00:00:00Z", unvollstaendig: false, ...mehr }), kontrolle: async () => ({ "w51|0|0": { status: "bestaetigt", ts: "2026-12-14T18:00:00Z", wer: "Geheim", bemerkung: "Geheim" } }) });
const bau = (an, { gelesen = GELESEN, herkunftLesen = quelle(), rechte = BUERO_SICHTEN, ort = "wochenplan", planLesen = { planVersand: async () => [{ montag: MO, gesendet: true, offen: [] }], faktDaten: async () => DATEN } } = {}) =>
  innenW1Modell1222({ domaene: ort }, { titel: "Wochenplan", objekte: [] }, gelesen, { rechte, profil: "chefin", heute: HEUTE, an, lesen: LESEN, darf: async () => ({}), planLesen, herkunftLesen });
const S = (M, bi, d) => M.objekte.find((o) => o.id === `schicht:${MO}:${bi}-${d}`), sorte = (o, name) => (o.sorten.find((x) => x.name === name) || {}).sorte;
const bild = (o) => renderToStaticMarkup(createElement(Fiche, { F: o, je: new Map(), onWahl() {}, zu() {}, vorher() {}, oeffnen() {} }));
beforeEach(() => _herkunftBanc());

describe("AU-5.3 : chacun son mot et son signe", () => {
  it("clé AUS : rien n'est lu, le bâtiment d'hier à l'octet", async () => {
    const l = { verlauf: vi.fn(), kontrolle: vi.fn() };
    expect(await herkunftQuellen(WEEKS, { rechte: BUERO_SICHTEN, an: HIER, lesen: l })).toBeNull(); expect(l.verlauf).not.toHaveBeenCalled(); expect(l.kontrolle).not.toHaveBeenCalled();
    expect(JSON.stringify((await bau(HIER)).modell1222)).not.toMatch(/"sorten"|"wissen"|"staende"/);
    const M = { objekte: [], nichtGelesen: ["X"] }; expect(quellenStandDazu("a", M, { an: HIER })).toBe(M);
  });
  it("treize sortes, treize mots, treize signes", () => {
    const l = Object.values(SORTEN); expect(l.length).toBe(13); expect(new Set(l.map((x) => x.wort)).size).toBe(13); expect(new Set(l.map((x) => x.zeichen)).size).toBe(13);
  });
  it("un exemple de chaque, sur une Schicht", () => {
    const P = (durch, bestaetigt = "bestaetigt") => ({ pi: 0, durch, bestaetigt }), q = (offen = [], gesendet = true) => ({ planStand1222: { versand: [{ montag: MO, gesendet, offen }], herkunft: { verlauf: { eintraege: [], ab: "2026-12-01T00:00:00Z" } } } });
    const s = (o) => ({ montag: MO, bi: 0, d: 0, datum: "2026-12-14", vorbei: true, je: 8, ln: { st: "akzeptiert" }, personen: [P("durchgefuehrt"), P("durchgefuehrt")], ...o }), G = { bestaetigungen: true, durchfuehrung: true };
    const f = (o, name, g = G, Q = q()) => sortenVon(Q, s(o), g).find((x) => x.name === name);
    expect(f({}, "Plan").sorte).toBe("plan"); expect(f({}, "Plan", G, q([], false))).toEqual({ name: "Plan", sorte: "entwurf", text: "noch nicht gesendet" });
    expect(f({}, "Stunden")).toEqual({ name: "Stunden", sorte: "festgestellt", text: "16 Std., Uhrzeit laut Plan" });
    expect(f({ personen: [P("offen"), P("offen")] }, "Stunden").sorte).toBe("annahme");
    expect(f({ personen: [P("durchgefuehrt"), P("offen")] }, "Stunden")).toEqual({ name: "Stunden", sorte: "teil", text: "8 Std., es fehlt: die Feststellung bei 1 von 2 Personen" });
    expect(f({ personen: [P("nicht_durchgefuehrt")] }, "Stunden")).toEqual({ name: "Stunden", sorte: "null", text: "0 Std., niemand hat gearbeitet" });
    expect(f({}, "Stunden", { durchfuehrung: false }).sorte).toBe("nicht_gelesen");
    expect(f({ vorbei: false }, "Stunden").sorte).toBe("geschaetzt"); expect(f({ vorbei: false, personen: [P(null, "offen"), P(null)] }, "Zusagen")).toEqual({ name: "Zusagen", sorte: "wartet", text: "1 von 2 Antworten stehen noch aus" });
    expect(f({ storniert: true }, "Stunden").sorte).toBe("entfaellt"); expect(f({}, "Leistungsnachweis").sorte).toBe("belegt"); expect(f({ ln: { st: "fehlt" } }, "Leistungsnachweis").sorte).toBe("fehlt"); expect(f({ ln: { st: null } }, "Leistungsnachweis").sorte).toBe("nicht_gelesen");
  });
  it("la fiche écrit le mot et le signe ; sans l'écran LN aucune ligne du journal des LN n'est demandée", async () => {
    const h = bild(S((await bau(AN)).modell1222, 0, 1)); expect(h).toContain("Worauf beruht das?"); expect(h).toMatch(/≈<\/i><b>Stunden: Annahme/);
    const l = { verlauf: vi.fn(async () => null), kontrolle: async () => null }; await herkunftQuellen(WEEKS, { rechte: ["plan"], an: AN, lesen: l }); expect(l.verlauf).toHaveBeenCalledWith({ ln: false });
  });
  it("un total connu en partie dit ce qui manque ; tout connu : rien de plus ; rien de connu : aucun nombre", () => {
    const q = { planStand1222: { herkunft: {} } };
    expect(gruppeSorten(q, [8, null, 4.5])).toEqual([{ name: "Stunden", sorte: "teil", text: "mindestens 12,5 Std., es fehlt: die Uhrzeit oder Besetzung bei 1 von 3 Schichten" }]);
    expect(gruppeSorten(q, [8, 4])).toBeNull(); expect(gruppeSorten(q, [null])).toBeNull(); expect(gruppeSorten({}, [8, null])).toBeNull();
    const o = { id: "ergebnis:x", bedingungen: [{ id: "erloes", zustand: "ok" }, { id: "kosten", zustand: "offen" }], fuenf: { geplant: "Erlös 1.000,00 €", getan: "Kosten 200,00 €" } };
    expect(ergebnisSorten(o).sorten).toEqual([{ name: "Erlös", sorte: "belegt", text: "1.000,00 €" }, { name: "Kosten", sorte: "teil", text: "200,00 €, es fehlt: die übrigen Kosten" }]);
    expect(ergebnisSorten({ ...o, bedingungen: [], id: "rechnung:1" }).sorten).toBeUndefined();
  });
});

describe("AU-9.1 : un fait corrigé tard", () => {
  it("ancienne et nouvelle valeur, la date, et ce qu'on savait à la fin du jour", async () => {
    const o = S((await bau(AN)).modell1222, 0, 0), w = o.wissen.find((x) => /Bert Beispiel$/.test(x.name));
    expect(w).toEqual({ name: "Durchführung, Bert Beispiel", zeilen: ["Am Ende des Schichttags bekannt: nicht durchgeführt", "14.12.2026 16:10: nicht durchgeführt", "16.12.2026 09:00: korrigiert, nicht durchgeführt → durchgeführt, 2 Tage nach der Schicht", "Heute bekannt: durchgeführt"] });
    expect(o.sorten.find((x) => x.sorte === "korrigiert").text).toBe("am 16.12.2026 09:00: nicht durchgeführt → durchgeführt, 2 Tage nach der Schicht");
    expect(o.wissen.map((x) => x.name)).toEqual(["Durchführung, Anna Muster", "Durchführung, Bert Beispiel", "Leistungsnachweis", "Prüfung der Einsatzleitung"]);
    expect(JSON.stringify(o)).not.toMatch(/Geheim|krank/); expect(bild(o)).toContain("Was war wann bekannt?");
  });
  it("les quatre dates : la Prüfung de l'Einsatzleitung est la date de vérification de la Durchführung", async () => {
    const z = (o) => o.vierDaten[0].zeilen[3].text;
    expect(z(S((await bau(AN)).modell1222, 0, 0))).toBe("14.12.2026 19:00"); _herkunftBanc();
    expect(z(S((await bau(AN, { herkunftLesen: { ...quelle(), kontrolle: async () => ({}) } })).modell1222, 0, 0))).toBe("noch nicht geprüft"); _herkunftBanc();
    expect(z(S((await bau(AN, { herkunftLesen: { ...quelle(), kontrolle: async () => null } })).modell1222, 0, 0))).toBe("nicht gelesen");
  });
  it("journal illisible, incomplet, trop court, ou muet sur un fait connu → dit, jamais « keine Änderung »", async () => {
    const w = async (h) => { _herkunftBanc(); return JSON.stringify(S((await bau(AN, { herkunftLesen: h })).modell1222, 0, 0).wissen); };
    expect(await w({ ...quelle(), verlauf: async () => null })).toContain("nicht gelesen"); expect(await w({ ...quelle(), verlauf: async () => { throw new Error("x"); } })).toContain("nicht gelesen");
    expect(await w(quelle(JOURNAL, { unvollstaendig: true }))).toContain("nicht vollständig gelesen"); expect(await w(quelle([]))).toContain("nicht vollständig gelesen"); expect(await w(quelle(JOURNAL, { ab: "2026-12-15T00:00:00Z" }))).toContain("nicht vollständig gelesen (gelesen ab 15.12.2026)");
    expect(await w(quelle())).not.toContain("nicht vollständig");
  });
  it("l'état d'aujourd'hui l'emporte sur le journal ; un écart entre les deux est dit", async () => {
    const gelesen = { ...GELESEN, durchfuehrung: [GELESEN.durchfuehrung[0]] }, w = S((await bau(AN, { gelesen })).modell1222, 0, 0).wissen;
    expect(w.find((x) => /Bert/.test(x.name)).zeilen.at(-1)).toBe("Heute bekannt: noch nicht festgestellt"); expect(JSON.stringify(w)).toContain("nicht vollständig gelesen");
  });
  it("première constatation et Annahme d'un Nachweis ne sont pas des corrections ; une Annahme zurückgenommen, si", () => {
    const j = [e("a", "2026-12-14T17:00:00Z", "ln_eingereicht", null, "hochgeladen", "w51|0|0"), e("b", "2026-12-15T08:00:00Z", "ln_akzeptiert", null, null, "w51|0|0"), e("c", "2026-12-16T08:00:00Z", "ln_akzeptanz_zurueckgenommen", null, null, "w51|0|0")];
    const q = (l) => ({ planStand1222: { herkunft: { verlauf: { eintraege: verlaufFlach(WEEKS, l), ab: "2026-12-01T00:00:00Z" } } } }), s = { montag: MO, bi: 0, d: 0, datum: "2026-12-14", vorbei: true, je: 8, personen: [], ln: { st: "akzeptiert" } };
    expect(sortenVon(q(j.slice(0, 2)), s).some((x) => x.sorte === "korrigiert")).toBe(false);
    expect(sortenVon(q(j), s).find((x) => x.sorte === "korrigiert").text).toBe("am 16.12.2026 09:00: angenommen → Annahme zurückgenommen, 2 Tage nach der Schicht");
  });
  it("les lectures pures : ni nom, ni motif ; semaine inconnue, clé illisible, doublon : sortis", () => {
    const l = verlaufFlach(WEEKS, [...JOURNAL, JOURNAL[0], e("x", "2026-12-14T15:10:00Z", "durchfuehrung_offen", "offen", "offen", { tag: "w99", schichtKey: "b0:t0:p0" }), e("y", "kaputt", "ln_eingereicht", null, "x", "w51|0|0"), null]);
    expect(l.length).toBe(5); expect(JSON.stringify(l)).not.toMatch(/Geheim|krank/); expect(l[0]).toEqual({ montag: MO, bi: 0, d: 0, pi: 0, art: "durch", am: "2026-12-14T15:10:00.000Z", alt: "offen", neu: "durchgefuehrt" });
    expect(verlaufFlach(WEEKS, null)).toBeNull(); expect(kontrolleFlach(WEEKS, null)).toBeNull(); expect(kontrolleFlach(WEEKS, { "w51|0|0": { status: "bestaetigt", ts: "2026-12-14T18:00:00Z", wer: "Geheim" }, "w99|0|0": { status: "bestaetigt" } })).toEqual([{ montag: MO, bi: 0, d: 0, am: "2026-12-14T18:00:00.000Z" }]);
  });
  it("le bâtiment Einsatzleitung dit les mêmes lignes", () => {
    const q = { planStand1222: { versand: null, herkunft: { verlauf: { eintraege: verlaufFlach(WEEKS, JOURNAL), ab: "2026-12-01T00:00:00Z" } } } };
    const r = herkunftDazu(q, { montag: MO, bi: 0, d: 0, datum: "2026-12-14", vorbei: true, je: 8, lnRoh: "hochgeladen", personen: [{ bestaetigt: "bestaetigt", durch: "durchgefuehrt" }] });
    expect(r.sorten.map((x) => x.sorte)).toEqual(["nicht_gelesen", "festgestellt", "wartet", "korrigiert"]); expect(r.wissen[1].name).toBe("Durchführung, Platz 2"); expect(herkunftDazu({}, { personen: [] })).toEqual({});
  });
  it("un journal lu sert une minute ; une lecture tombée est redemandée", async () => {
    let t = 0; const l = { ...quelle(), verlauf: vi.fn(quelle().verlauf) }, o = { rechte: BUERO_SICHTEN, an: AN, lesen: l, jetzt: () => t };
    await herkunftQuellen(WEEKS, o); await herkunftQuellen(WEEKS, o); expect(l.verlauf).toHaveBeenCalledTimes(1); t = 61_000; await herkunftQuellen(WEEKS, o); expect(l.verlauf).toHaveBeenCalledTimes(2);
    const f = { ...l, verlauf: vi.fn(async () => null) }; await herkunftQuellen(WEEKS, { ...o, lesen: f }); await herkunftQuellen(WEEKS, { ...o, lesen: f }); expect(f.verlauf).toHaveBeenCalledTimes(2);
  });
});

describe("AU-10.C10 : une source tombe, puis revient après une correction tardive", () => {
  const auf = async (gelesen, jetzt, profil = "chefin") => (await modell1222Fertig({ domaene: "wochenplan" }, await bau(AN, { gelesen }), gelesen, { rechte: BUERO_SICHTEN, profil, heute: HEUTE, kw: null, an: AN, jetzt: () => jetzt })).modell1222;
  const ohneDurch = Object.fromEntries(Object.entries(GELESEN).filter(([k]) => k !== "durchfuehrung"));
  const spaeter = { ...GELESEN, durchfuehrung: [...GELESEN.durchfuehrung, { montag: MO, bi: 0, d: 1, pi: 0, st: "durchgefuehrt" }, { montag: MO, bi: 0, d: 1, pi: 1, st: "durchgefuehrt" }] };
  it("état incomplet daté, puis recalcul et les deux versions, aucune valeur inventée", async () => {
    const eins = await auf(GELESEN, "2026-12-16T09:00:00Z"); expect((eins.hinweise || []).join(" ")).not.toContain("Unvollständig");
    const zwei = await auf(ohneDurch, "2026-12-16T09:10:00Z");
    expect(zwei.hinweise).toContain("Unvollständig seit 16.12.2026 10:10: Durchführung nicht gelesen. Letzter Stand damit: 16.12.2026 10:00."); expect(sorte(S(zwei, 0, 1), "Stunden")).toBe("nicht_gelesen"); expect(S(zwei, 0, 1).staende).toBeUndefined();
    await auf(ohneDurch, "2026-12-16T09:20:00Z");   // encore tombée : la date du début reste
    const drei = await auf(spaeter, "2026-12-16T09:30:00Z"), o = S(drei, 0, 1);
    expect(drei.hinweise.join(" ")).toMatch(/Durchführung: seit 16\.12\.2026 10:30 wieder gelesen, alles neu berechnet\. 1 Eintrag hat sich gegenüber dem Stand 16\.12\.2026 10:00 geändert\./); expect(drei.hinweise.join(" ")).not.toContain("Unvollständig");
    expect(o.staende[0].name).toBe("Durchführung"); expect(o.staende[0].zeilen[0]).toMatch(/^Stand 16\.12\.2026 10:00, vor dem Ausfall: .*Durchgeführt festgestellt: 0 von 2/); expect(o.staende[0].zeilen[1]).toMatch(/^Stand 16\.12\.2026 10:30, neu berechnet: .*Leistungsnachweis: fehlt/);
    expect(sorte(o, "Stunden")).toBe("festgestellt"); expect(bild(o)).toContain("Zwei Stände"); expect(S(drei, 0, 0).staende).toBeUndefined();
  });
  it("jamais lue dans cette séance : pas de « seit », pas de comparaison ; un autre profil n'hérite de rien", async () => {
    expect((await auf(ohneDurch, "2026-12-16T09:10:00Z")).hinweise).toContain("Unvollständig, Stand 16.12.2026 10:10: Durchführung nicht gelesen.");
    const z = await auf(spaeter, "2026-12-16T09:30:00Z"); expect(z.hinweise).toContain("Durchführung: seit 16.12.2026 10:30 wieder gelesen, alles neu berechnet."); expect(z.objekte.some((o) => o.staende)).toBe(false);
    expect(((await auf(spaeter, "2026-12-16T09:40:00Z", "einsatzleiter")).hinweise || []).join(" ")).not.toContain("wieder gelesen");
  });
  it("une valeur gardée par l'app est dite avec SA date", () => {
    const M = { objekte: [], nichtGelesen: [] };
    expect(quellenStandDazu("k", M, { an: AN, jetzt: () => "2026-12-16T09:10:00Z", gehalten: { "Projekte": "2026-12-16T08:00:00Z" } }).hinweise).toEqual(["Unvollständig: Projekte, Stand 16.12.2026 09:00; neu lesen ging nicht."]);
  });
});
