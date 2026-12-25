// Heures promises par le « Ja » → heures gelaufen → la proposition suivante. Monde inventé, aucune base.
import { describe, it, expect, afterEach } from "vitest";
import { planErfahrungAus, planErfahrungWoche, planIstAus, zielPlaeneAus } from "../planIst.js";
import { schichtMinuten, stundenZeile, versprochenAus } from "../planStunden1225.js";
import { _erfahrungPorten, planErfahrungHolen } from "../planErfahrung1225.js";
import { dreiPlaene } from "../dreiPlaene.js";
import { zielPlanTueren } from "../uebernehmenTuer.js";
import { ZP_TUER, wocheBild } from "../uebernehmen.js";
import { welt4Wochen } from "../../v2/ziel/__tests__/_welt4wochen.js";
import { wocheEntpacken } from "../../v2/ziel/lesen/wocheEntpacken.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const TAG = "11.01-17.01.27", HEUTE = "2027-01-18", SIEBEN = [0, 1, 2, 3, 4, 5, 6];
const z = (id, ab) => ({ funktion: "100 SI", gemeldet: id ? "P-" + id : "", maId: id || "", abgerechnet: ab ? "P-" + id : "" });
/** `reihen` : par ligne, par jour, "id" (geplant), "id!" (abgerechnet) ou "" */
const kasten = (reihen, { uhr = "22:00-06:00", titel = "Baustelle X", tage = SIEBEN, status = "" } = {}) => ({ titles: SIEBEN.map((d) => (tage.includes(d) ? titel : "")), days: SIEBEN.map(() => ({ uhrzeit: uhr, status })), pers: reihen.map((r) => ({ perDay: SIEBEN.map((d) => z((r[d] || "").replace("!", ""), (r[d] || "").endsWith("!"))) })) });
const woche = (...blocks) => ({ tag: TAG, monday: "2027-01-11", blocks });
const ja = (details, ts = "2027-01-05T10:00:00Z") => ({ id: ts, ts, aktion: "schichten_angelegt", nachher: "Baustelle X", details: { woche: TAG, block: 0, neu: [0], zielPlan: "B", ueber: "zwilling", uhrzeit: "22:00-06:00", tage: [0, 1], geplant: { 0: ["a", "b", "c"], 1: ["a", "b", "c"] }, ...details } });
const aus = (w, l = [ja({})], heute = HEUTE) => planErfahrungAus(zielPlaeneAus(l), w, "Baustelle X", heute);
afterEach(() => { schalterLeserSetzen(null); _erfahrungPorten(null); });

describe("les heures", () => {
  it("une Schicht en minutes, la nuit aussi ; une heure illisible ne promet rien", () => {
    expect(["22:00-06:00", "7:00-15:30", "", "nachts", "07:00-07:00"].map(schichtMinuten)).toEqual([480, 510, null, null, null]);
    expect(versprochenAus("22:00-06:00", { 0: ["a", "b"], 1: ["a"] })).toEqual({ uhrzeit: "22:00-06:00", minuten: 1440 });
    expect(versprochenAus("", { 0: ["a"] })).toEqual({});
  });
  it("geplant, gelaufen, pas encore abgerechnet : trois choses différentes ; qui remplace compte, une place vide non", () => {
    expect(aus(woche(kasten([["a!", "a!"], ["b!", "z!"], ["c", ""]], { tage: [0, 1] })))).toMatchObject({ montag: "2027-01-11", kw: 2, geplant: 2880, gelaufen: 1920, offen: 480 });
  });
  it("l'heure changée au plan compte comme elle est ; un jour annulé n'a pas tourné ; le Kasten disparu : 0 gelaufen", () => {
    expect(aus(woche(kasten([["a!", "a!"], ["b!", "b!"], ["c!", "c!"]], { tage: [0, 1], uhr: "22:00-04:00" })))).toMatchObject({ geplant: 2880, gelaufen: 2160, offen: 0 });
    expect(aus(woche(kasten([["a!", "a!"]], { tage: [0, 1], status: "Storniert" })))).toMatchObject({ geplant: 2880, gelaufen: 0 });
    expect(aus(woche())).toMatchObject({ geplant: 2880, gelaufen: 0, offen: 0, gebraucht: null });
  });
  it("places remplies dans un Kasten qui existait : seulement ces places-là", () => {
    const e = ja({ neu: [], plaetze: [[0, 1, 0]], geplant: { 0: ["b"] }, tage: [0] });
    expect(aus(woche(kasten([["x!"], ["b!"], ["y!"]], { tage: [0] })), [{ ...e, aktion: "posten_besetzt" }])).toMatchObject({ geplant: 480, gelaufen: 480 });
  });
  it("rempli ET Kasten neuf : les deux parts comptent une fois", () => {
    const e = ja({ neu: [1], block: 1, kaesten: [1, 0], plaetze: [[0, 0, 0]], geplant: { 0: ["a", "b"] }, tage: [0] });
    expect(aus(woche(kasten([["a!"], ["x!"]], { tage: [0] }), kasten([["b!"]], { tage: [0] })), [e])).toMatchObject({ geplant: 960, gelaufen: 960 });
  });
  it("semaine pas finie, plan repris, « Ja » d'avant sans heures, autre chantier : rien à dire", () => {
    const w = woche(kasten([["a!", "a!"]], { tage: [0, 1] }));
    expect(aus(w, [ja({})], "2027-01-17")).toBe(null);
    expect(aus(w, [ja({}), { id: 9, ts: "2027-01-06T10:00:00Z", aktion: "schicht_geloescht", details: { woche: TAG, block: 0, ueber: "zwilling", rueckgaengig: true } }])).toBe(null);
    expect(aus(w, [ja({ uhrzeit: undefined })])).toBe(null);
    expect(planErfahrungWoche(zielPlaeneAus([ja({})]), "Baustelle Y", HEUTE)).toBe(null);
  });
  it("la plus récente semaine gagne, aussi au passage de l'année (étiquettes « TT.MM-TT.MM.JJ »)", () => {
    const l = [ja({ woche: "28.12-03.01.27" }), ja({ woche: TAG }), ja({ woche: "14.12-20.12.26" })];
    expect(planErfahrungWoche(zielPlaeneAus(l), "baustelle x", HEUTE)).toBe(TAG); expect(planErfahrungWoche(zielPlaeneAus(l), "Baustelle X", "2027-01-05")).toBe("28.12-03.01.27");
  });
  it("la mémoire dit les heures, et garde les Einsätze dans le Beleg", () => {
    const [m] = planIstAus([ja({})], new Map([[TAG, woche(kasten([["a!", "a!"], ["b!", "b!"], ["c!", ""]], { tage: [0, 1] }))]]), { heute: HEUTE });
    expect(m.text).toBe("Baustelle X, KW 2, Plan B: 48 Std. geplant, 40 gelaufen");
    expect(m.beleg).toBe("5 von 6 geplanten Einsätzen blieben wie geplant, 1 wurde umbesetzt oder gestrichen. 5 von 5 sind abgerechnet.");
  });
});

describe("le « Ja » laisse les heures et les places, sans nom", () => {
  it("place ouverte remplie : plaetze au Verlauf", async () => {
    const lager = woche({ ...kasten([["a"], [""]], { tage: [0] }) }), spur = [];
    const repo = async () => ({ readWeek: async () => JSON.parse(JSON.stringify(lager)), writeWeekZusammengefuehrt: async (t, _, { ausServer }) => { const x = ausServer(JSON.parse(JSON.stringify(lager))); if (!x) return { gespeichert: false }; Object.assign(lager, x); return { gespeichert: true, woche: JSON.parse(JSON.stringify(x)) }; } });
    const T = zielPlanTueren({ repo, verlauf: async (e) => { spur.push(e); }, monatZu: async () => null, nachlesen: () => {} });
    const r = await T[ZP_TUER.NEHMEN]({ weekTag: TAG, baustelle: "Baustelle X", uhrzeit: "22:00-06:00", tage: [0], zeilen: [{ funktion: "100 SI", perDay: { 0: { name: "Testperson 001", maId: "m1" } } }], gesehen: wocheBild(lager), plan: "A" });
    expect(r.ok).toBe(true); expect(spur[0].details).toMatchObject({ uhrzeit: "22:00-06:00", minuten: 480, plaetze: [[0, 1, 0]], neu: [] }); expect(JSON.stringify(spur[0].details)).not.toMatch(/Testperson|€/);
    lager.blocks[0].pers[1].perDay[0].abgerechnet = "x";
    expect(aus(lager, [{ id: 1, ts: "2027-01-05T10:00:00Z", ...spur[0] }])).toMatchObject({ geplant: 480, gelaufen: 480, offen: 0 });
  });
});

describe("la proposition suivante", () => {
  const W = welt4Wochen({ wochen: 2 }), heute = "2026-11-30", STAND = { weeks: W.wochen.map((w) => JSON.parse(JSON.stringify(wocheEntpacken(w)))), sd: W.stammdaten, verf: null }, ZIEL = { baustelle: "Baustelle 01", montag: "2026-11-30" };
  const E = { montag: "2026-11-16", kw: 47, geplant: 3600, gelaufen: 3120, offen: 0, gebraucht: { montag: "2026-11-16", kw: 47, personen: 1, tage: [0, 1, 2], von: "22:00", bis: "06:00", schichten: 3 } };
  const rechne = (ziel, erfahrung) => dreiPlaene(STAND, { heute, ziel, rolle: "chefin", lernen: true, erfahrung }).ziel, zeile = (k, f) => (k.gelernt.find((x) => x.feld === f) || {}).text;
  it("suit la semaine du dernier plan, même pas chargée à l'écran : l'écart en heures, puis la raison", () => {
    const k = rechne(ZIEL, E);
    expect(k.gelernt[0]).toEqual({ feld: "stunden", gilt: false, text: "Letzter Plan (KW 47): 60 Std. geplant, 52 gelaufen." });
    expect(k.personenJeSchicht).toBe(1); expect(k.tage.map((t) => t.index)).toEqual([0, 1, 2]); expect(zeile(k, "team")).toMatch(/^Gelernt: 1 statt \d+ Leute je Schicht, wie zuletzt gebraucht \(KW 47\)\.$/);
  });
  it("pas encore tout abgerechnet : ni Team ni jours n'en sont tirés, et c'est dit", () => {
    const k = rechne(ZIEL, { ...E, offen: 480, gelaufen: 2640 }), vor = rechne(ZIEL, null);
    expect(zeile(k, "stunden")).toBe("Letzter Plan (KW 47): 60 Std. geplant, 44 gelaufen, 8 noch nicht abgerechnet. Daraus lernt der Vorschlag erst, wenn alles abgerechnet ist.");
    expect(zeile(k, "team")).toBeUndefined(); expect([k.personenJeSchicht, k.tage]).toEqual([vor.personenJeSchicht, vor.tage]);
  });
  it("ce que la personne dit gagne ; mémoire éteinte : rien", () => {
    expect(rechne({ ...ZIEL, anzahl: 3 }, E).personenJeSchicht).toBe(3);
    const aus0 = dreiPlaene(STAND, { heute, ziel: ZIEL, rolle: "chefin", lernen: false }).ziel;
    expect(dreiPlaene(STAND, { heute, ziel: ZIEL, rolle: "chefin", lernen: false, erfahrung: E }).ziel).toEqual(aus0);
  });
  it("rien à corriger : la ligne le dit", () => { expect(stundenZeile({ ...E, gelaufen: 3600 }, []).text).toBe("Letzter Plan (KW 47): 60 Std. geplant, 60 gelaufen. Der Vorschlag bleibt so."); expect(stundenZeile(null)).toBe(null); });
});

describe("la lecture", () => {
  const w = woche(kasten([["a!", "a!"], ["b!", "b!"], ["c!", "c!"]], { tage: [0, 1] }));
  it("une fois le Verlauf, une fois la semaine ; clé éteinte : aucune lecture", async () => {
    const n = { v: 0, w: 0 }; _erfahrungPorten({ wer: () => "u", verlauf: async () => { n.v++; return [ja({})]; }, woche: async () => { n.w++; return w; } });
    expect(await planErfahrungHolen("Baustelle X", HEUTE)).toBe(null); expect(n).toEqual({ v: 0, w: 0 });
    schalterLeserSetzen(() => ({ "zwilling:ein_gedaechtnis_1224": "an" }));
    expect(await planErfahrungHolen("Baustelle X", HEUTE)).toMatchObject({ geplant: 2880, gelaufen: 2880, offen: 0 });
    await planErfahrungHolen("Baustelle X", HEUTE); expect(await planErfahrungHolen("Baustelle Y", HEUTE)).toBe(null); expect(n).toEqual({ v: 1, w: 1 });
  });
  it("le matériel de cette semaine-là vient avec, même si l'écran ne l'a pas chargée", async () => {
    schalterLeserSetzen(() => ({ "zwilling:ein_gedaechtnis_1224": "an" })); const m = JSON.parse(JSON.stringify(w)); m.blocks[0].mat = [{ tag: 0, name: "Leitbake", menge: "10", einheit: "Stk", empfaenger: "Testperson 001" }];
    _erfahrungPorten({ wer: () => "u", verlauf: async () => [ja({})], woche: async () => m }); expect((await planErfahrungHolen("Baustelle X", HEUTE)).material).toEqual({ montag: "2027-01-11", kw: 2, artikel: [{ artikelId: "", name: "Leitbake", einheit: "Stk", menge: "10" }] });
  });
  it("Verlauf refusé, semaine pas lue : null, jamais une erreur, et la prochaine demande relit", async () => {
    schalterLeserSetzen(() => ({ "zwilling:ein_gedaechtnis_1224": "an" }));
    let n = 0; _erfahrungPorten({ wer: () => "u", verlauf: async () => { n++; throw new Error("nein"); } });
    expect(await planErfahrungHolen("Baustelle X", HEUTE)).toBe(null); expect(await planErfahrungHolen("Baustelle X", HEUTE)).toBe(null); expect(n).toBe(2);
    _erfahrungPorten({ wer: () => "u", verlauf: async () => [ja({})], woche: async () => null }); expect(await planErfahrungHolen("Baustelle X", HEUTE)).toBe(null);
  });
});
