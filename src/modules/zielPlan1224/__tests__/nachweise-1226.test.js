// ZWILLING-SMART-4 · 26.12 — les trois plans tiennent compte des Nachweise (clé zwilling:ziel_nachweise_1226). DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { welt4Wochen } from "../../v2/ziel/__tests__/_welt4wochen.js";
import { medizinRichterSetzen } from "../../v2/anschluss/juges/dokumente.js";
import { dreiPlaene, wocheDesZiels } from "../dreiPlaene.js";
import { planKarte, planSatz } from "../wily.js";
import { dreiPlaeneHinten, _workerFabrik } from "../hintergrund.js";
import { mitNachweisen, nachweisSatz, zielNachweiseAn, ZIEL_NACHWEISE_SCHALTER } from "../nachweise1226.js"; import { nachweiseVorab } from "../nachweiseVorab1226.js";

const W = welt4Wochen({ wochen: 2 }), LEUTE = W.stammdaten.mitarbeiter, O = { heute: W.von, ziel: { baustelle: "Baustelle X", anzahl: 3, montag: "2026-11-30" }, rolle: "chefin" };
const typ = (kategorie) => [{ id: "T1", name: "Probeschein", kategorie, voraussetzungFuerFunktionen: ["100", "150", "200", "300"] }];
const doks = (wer, ablaufAm) => LEUTE.map((m) => ({ id: `d-${m.id}`, mitarbeiterId: m.id, typId: "T1", createdAt: "2026-10-10T08:00:00Z", pruefung: { status: "geprueft" }, ablaufAm: String(m.id) === wer ? ablaufAm : "2027-06-30" }));
const stand = (mehr = {}) => ({ weeks: W.wochen, sd: W.stammdaten, verf: null, antraege: [], qualis: [], schulungen: [], ...mehr });
const tageVon = (r, wer) => r.plaene.flatMap((p) => p.tage.filter((t) => t.personen.some((x) => x.id === wer)).map((t) => t.tag));
const AN = { nachweise: { ungeprueft: [] } }, flach = (x) => JSON.parse(JSON.stringify(x));
const vorher = dreiPlaene(stand(), O), WER = vorher.plaene[0].zuteilungen.find((z) => !z.ressourceId.startsWith("extern:")).ressourceId;
let zurueck = null; afterEach(() => { if (zurueck) zurueck(); zurueck = null; schalterLeserSetzen(null); medizinRichterSetzen(null); });

describe("qui n'a pas le Nachweis exigé n'est pas proposé", () => {
  for (const k of ["schein", "medizinisch"]) it(`échu avant la semaine (${k}) : dans aucun plan ; sans la clé, encore placé`, () => {
    const s = stand({ maDokumente: doks(WER, "2026-11-01"), dokumentTypen: typ(k) });
    expect(tageVon(dreiPlaene(s, O), WER).length).toBeGreaterThan(0);
    const r = dreiPlaene(s, { ...O, ...AN }); expect(r.plaene.length).toBeGreaterThan(0); expect(tageVon(r, WER)).toEqual([]);
    expect(r.nachweis).toBe("Nachweise geprüft: Eine Person ist wegen einer eingeschalteten Sperre an mindestens einem Tag nicht eingeplant.");
  }, 60000);
  it("échu au milieu de la semaine : encore possible jusque-là, plus après", () => {
    const s = stand({ maDokumente: doks(WER, "2026-12-01"), dokumentTypen: typ("schein") }), t = tageVon(dreiPlaene(s, { ...O, ...AN }), WER);
    expect(t.length).toBeGreaterThan(0); expect(t.every((x) => x <= "2026-12-01")).toBe(true);
  }, 60000);
  it("tout valable : les mêmes plans, au mot près, et la phrase le dit", () => {
    const s = stand({ maDokumente: doks("", ""), dokumentTypen: typ("schein") }), { nachweis, ...r } = dreiPlaene(s, { ...O, ...AN });
    expect(flach(r)).toEqual(flach(dreiPlaene(s, O))); expect(nachweis).toBe("Nachweise geprüft: keine eingeschaltete Sperre nimmt jemanden heraus.");
  }, 60000);
  it("pièces pas lues : personne n'est écarté, et c'est dit", () => {
    const r = dreiPlaene(stand(), { ...O, ...AN }); expect(r.plaene.map((p) => p.zuteilungen)).toEqual(vorher.plaene.map((p) => p.zuteilungen)); expect(r.nachweis).toMatch(/^Ohne Nachweise gerechnet/);
  }, 60000);
  it("ni nom, ni pièce, ni motif dans ce qui est dit", () => {
    const r = dreiPlaene(stand({ maDokumente: doks(WER, "2026-11-01"), dokumentTypen: typ("medizinisch") }), { ...O, ...AN });
    expect(JSON.stringify(r)).not.toMatch(/Probeschein|medizinisch|abgelaufen am/); expect(r.nachweis).not.toContain(WER);
  }, 60000);
});

describe("ohne Sperre kein Blockieren (ordre du Chef, 23.12.) : échu sans Sperre = possible, et écrit dans le plan", () => {
  const frei = [{ id: "T2", name: "Probeschein ohne Sperre", kategorie: "schein", voraussetzungFuerFunktionen: [] }], alt = (typId) => [{ id: "d1", mitarbeiterId: WER, typId, createdAt: "2026-10-10T08:00:00Z", pruefung: { status: "geprueft" }, ablaufAm: "2026-11-01" }];
  const marken = (r) => r.plaene.flatMap((p) => p.tage.flatMap((t) => t.personen.filter((x) => x.abgelaufen).map((x) => x.id)));
  it("au dossier, type sans la case « sperrt » : les mêmes personnes, le même plan, avec l'avertissement", () => {
    const s = stand({ maDokumente: alt("T2"), dokumentTypen: frei }), r = dreiPlaene(s, { ...O, ...AN });
    expect(r.plaene.map((p) => p.zuteilungen)).toEqual(vorher.plaene.map((p) => p.zuteilungen)); expect(new Set(marken(r))).toEqual(new Set([WER]));
    const p = r.plaene.find((x) => x.nachweisAbgelaufen); expect(p.nachweisAbgelaufen).toEqual({ personen: 1, text: "1 Person mit abgelaufenem Nachweis, keine Sperre" }); expect(planSatz(p)).toContain(p.nachweisAbgelaufen.text);
    expect(planKarte(p).karte.zeile).toContain(p.nachweisAbgelaufen.text); expect(r.nachweis).toBe("Nachweise geprüft: keine eingeschaltete Sperre nimmt jemanden heraus."); expect(JSON.stringify(r)).not.toContain("Probeschein");
  }, 60000);
  it("renouvelé depuis : plus d'avertissement", () => {
    const s = stand({ maDokumente: [...alt("T2"), { ...alt("T2")[0], id: "d2", ablaufAm: "2027-11-01" }], dokumentTypen: frei }); expect(marken(dreiPlaene(s, { ...O, ...AN }))).toEqual([]);
  }, 60000);
  it("interrupteur général de la Plansperre éteint : même avec la case « sperrt », possible et écrit", () => {
    const s = stand({ maDokumente: alt("T1"), dokumentTypen: typ("schein") }); expect(marken(dreiPlaene(s, { ...O, ...AN }))).toEqual([]); expect(tageVon(dreiPlaene(s, { ...O, ...AN }), WER)).toEqual([]);
    schalterLeserSetzen(() => ({ "plansperre.haupt_1223": "aus" })); const r = dreiPlaene(s, { ...O, ...AN }); expect(tageVon(r, WER).length).toBeGreaterThan(0); expect(new Set(marken(r))).toEqual(new Set([WER]));
  }, 60000);
  it("titre échu au registre : écarté sans aucune des deux clés (fix:krise_reserve_echt_1222, celle-ci), possible et écrit avec celle-ci", () => {
    const rolle = vorher.plaene[0].zuteilungen.find((z) => z.ressourceId === WER).rolle, s = stand({ maDokumente: [], dokumentTypen: [], qualis: [{ id: "q1", maId: WER, name: "Titel (Probe)", fuerFunktionen: [String(rolle).slice(0, 3)], ablauf: "2026-11-01" }] });
    const mit = (r) => r.plaene.flatMap((p) => p.zuteilungen).some((z) => z.ressourceId === WER && z.rolle === rolle);
    expect(mit(dreiPlaene(s, O))).toBe(false); const r = dreiPlaene(s, { ...O, ...AN }); expect(mit(r)).toBe(true); expect(new Set(marken(r))).toEqual(new Set([WER]));
  }, 60000);
});

describe("la liste du serveur et les phrases", () => {
  const p = [{ typ: "person", id: "a1", eigenschaften: { funktionen: { 100: { gueltig: [], offen: [{ von: 0, bis: 9e9 }], abgelaufen: [], gesperrt: [] } } } }], sd = { mitarbeiter: [{ id: "a1", name: "Alba Probe", gesperrteFunktionen: ["100"] }] };
  it("plan.sperre_serveur : fermée au serveur = pas proposée ; clé absente : rien", () => {
    expect(mitNachweisen(p, { sd }, { funktionen: ["100"], tage: ["2026-12-01"] })).toMatchObject({ zu: 0, gelesen: false });
    schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein" }));
    const r = mitNachweisen(p, { sd }, { funktionen: ["100"], tage: ["2026-12-01"] }); expect(r.zu).toBe(1); expect(r.personen[0].eigenschaften.funktionen["100"].gesperrt).toHaveLength(1);
    expect(p[0].eigenschaften.funktionen["100"].gesperrt).toEqual([]);   // l'entrée n'est pas touchée
  });
  it("la part médicale pas vérifiée est nommée", () => { expect(nachweisSatz({ zu: 2, gelesen: true }, ["Medizinische Nachweise"])).toBe("Nachweise geprüft: 2 Personen sind wegen einer eingeschalteten Sperre an mindestens einem Tag nicht eingeplant. Medizinische Nachweise sind nicht geprüft."); });
  it("registre pas lu : le plan et la page le disent ; lu et vide : rien de plus", () => {
    const S = (qualis) => dreiPlaene(stand({ maDokumente: [], dokumentTypen: [], qualis }), { ...O, ...AN }), r = S(null);
    expect(r.plaene.length).toBeGreaterThan(0); expect(r.plaene.every((q) => q.nachweisUngelesen && q.nachweisUngelesen.text === "Nachweise nicht gelesen" && !q.nachweisAbgelaufen)).toBe(true);
    expect(r.nachweis).toMatch(/Die Liste der Nachweise ist nicht gelesen/u); expect(planSatz(r.plaene[0])).toMatch(/Nachweise nicht gelesen/u);
    const l = S([]); expect(l.plaene.some((q) => q.nachweisUngelesen)).toBe(false); expect(l.nachweis).not.toMatch(/nicht gelesen/u);
  }, 60000);
  it("la semaine du but : lundi dit, KW dite, week-end sans jour", () => {
    expect(wocheDesZiels({ montag: "2026-12-30" }, "2026-12-26").montag).toBe("2026-12-28"); expect(wocheDesZiels({ kw: 2 }, "2026-12-26").montag).toBe("2027-01-11"); expect(wocheDesZiels({}, "2026-12-26").montag).toBe("2026-12-28");
  });
});

describe("avant le calcul : la page lit ce que le profil reçoit", () => {
  it("pièces absentes de l'état : lues une fois au dépôt ; présentes : rien n'est lu", async () => {
    let n = 0; const lesen = async () => { n += 1; return { maDokumente: [{ id: "x" }], dokumentTypen: [] }; }, fuerPlan = async (s) => ({ stand: s, urteile: null, ungeprueft: [] });
    expect((await nachweiseVorab(stand(), "2026-11-30", { lesen, fuerPlan })).stand.maDokumente).toEqual([{ id: "x" }]); expect(n).toBe(1);
    await nachweiseVorab(stand({ maDokumente: [], dokumentTypen: [] }), "2026-11-30", { lesen, fuerPlan }); expect(n).toBe(1);
  });
  it("registre absent de la page : relu une fois ; lecture tombée : null, pas une liste vide", async () => {
    let n = 0; const fuerPlan = async (x) => ({ stand: x, urteile: null, ungeprueft: [] }), da = { maDokumente: [], dokumentTypen: [] }, V = (qualis, antwort) => nachweiseVorab(stand({ ...da, qualis }), "2026-11-30", { fuerPlan, register: async () => { n += 1; return antwort; } });
    expect((await V(null, [{ id: "q" }])).stand.qualis).toEqual([{ id: "q" }]); expect((await V(null, null)).stand.qualis).toBe(null); expect(n).toBe(2);
    await V([], [{ id: "q" }]); expect(n).toBe(2);
  });
  it("clé éteinte : mot pour mot le résultat d'avant ; allumée : la personne tombe, aussi pour Wily", async () => {
    zurueck = _workerFabrik(null); const s = stand({ maDokumente: doks(WER, "2026-11-01"), dokumentTypen: typ("schein") });
    expect(zielNachweiseAn()).toBe(false); expect(flach(await dreiPlaeneHinten(s, O))).toEqual(flach(dreiPlaene(s, O)));
    schalterLeserSetzen(() => ({ [ZIEL_NACHWEISE_SCHALTER]: "an" })); expect(zielNachweiseAn()).toBe(true);
    const r = await dreiPlaeneHinten(s, O); expect(tageVon(r, WER)).toEqual([]); expect(r.nachweis).toMatch(/^Nachweise geprüft/);
  }, 60000);
});
