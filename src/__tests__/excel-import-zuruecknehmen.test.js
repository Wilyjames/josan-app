// ============================================================
//  BANC · excel-import-zuruecknehmen.mjs — les règles pures de l'outil qui
//  reprend l'import Excel « Josan-Baukasten-KW37-KW38.xlsx » (16.09.2026).
//
//  UNIT : signature d'une semaine, plan du retrait, refus, photo, Verlauf.
//  KETTE : le monde mesuré en production le 16.09 (forme réduite) traverse
//  le plan de bout en bout — 07.09 reconstruite depuis le classeur du 14.09,
//  14.09 vidée, l'entrée d'import retirée, le témoin 31.08 relu identique,
//  les rappels et retours WhatsApp de 07.09 GARDÉS (la semaine revient).
// ============================================================
import { describe, it, expect } from "vitest";
import {
  wochenSignatur, rueckbauPlan, photoBauen, verlaufEintrag, eventlogAnhaengen, drapeauLesen, sqlText,
  TAGS, WIEDERAUFBAU, LEEREN, ZEUGE, IMPORT_NAME, IMPORT_TS, PLAN_INDEX, STAMMDATEN_KEY, WARUECK_KEY,
} from "../../scripts/v10/balayage/excel-import-zuruecknehmen.mjs";

// Une semaine packée comme le magasin la stocke (src/lib/woche.js packWeek).
const wocheObj = (tag, monday, blocks) => ({ tag, monday, blocks });
const woche = (tag, monday, blocks) => JSON.stringify(wocheObj(tag, monday, blocks));
const kasten = ({ titel = "Lohr Am Main", zeilen = [] } = {}) => ({
  a: "", rn: "", t: [titel, "", "", "", "", "", ""],
  d: [["07:00", "Infrago", "A-1", "", "", "", "", "", "", "", "", "", ""], null, null, null, null, null, null],
  p: zeilen, m: [],
});
// Une ligne Excel : 4 champs par cellule, jamais d'identifiant.
const excelZeile = (name) => [["SIPO", name, "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""]];
// Une ligne posée par l'écran : l'identifiant à l'index 4.
const schirmZeile = (name, id) => [["SIPO", name, "", "", id, ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""]];

const INDEX = ["31.08-06.09.26", "07.09-13.09.26", "14.09-20.09.26", "21.09-27.09.26"];
const MONDAY_3108 = "2026-08-31T00:00:00.000Z";
const MONDAY_0709_HEUTE = "2026-09-06T22:00:00.000Z";   // ce que l'import de ce soir a posé
const MONDAY_0709_DATEI = "2026-09-07T00:00:00.000Z";   // ce que le classeur du 14.09 rend
const MONDAY_1409 = "2026-09-13T22:00:00.000Z";
const IMPORT_ALT = { name: "JOSAN_Einsatzplanung_DB_Import.xlsx", ts: "2026-09-14T07:42:56.564Z", n: 2 };
const IMPORT_NEU = { name: IMPORT_NAME, ts: IMPORT_TS, n: 2 };

const ZEUGE_BLOCKS = [kasten({ titel: "Neckargemünd", zeilen: [excelZeile("Yannick Ngomo Fongang")] }), kasten({ titel: "Lohr Am Main", zeilen: [excelZeile("Reza Ansari"), excelZeile("Teddy Noumsi")] })];
const AUFBAU_0709 = wocheObj("07.09-13.09.26", MONDAY_0709_DATEI, [kasten({ titel: "Lohr Am Main", zeilen: [excelZeile("Daniel Hebinger")] }), kasten({ titel: "Koblenz", zeilen: [excelZeile("Emmanuel Waffo"), excelZeile("Reza Ansari")] })]);

function weltGemessen() {
  return {
    index: INDEX,
    wochen: {
      "31.08-06.09.26": woche("31.08-06.09.26", MONDAY_3108, ZEUGE_BLOCKS),
      "07.09-13.09.26": woche("07.09-13.09.26", MONDAY_0709_HEUTE, [kasten({ zeilen: [excelZeile("Reza"), excelZeile("Ansari")] }), kasten({ titel: "Main KORIDOR", zeilen: [excelZeile("Behzad")] })]),
      "14.09-20.09.26": woche("14.09-20.09.26", MONDAY_1409, [kasten({ titel: "Friedrichshafen", zeilen: [excelZeile("Teddy Noumsi")] })]),
    },
    stammdaten: { verbrauch: 8, preis: 2, mitarbeiter: [{ id: "reza-ansari", name: "Reza Ansari" }], imports: [IMPORT_ALT, IMPORT_NEU], kunden: ["InfraGo"] },
    sidecars: {
      "state:erinner": { "07.09-13.09.26_ephraim okbai": ["2026-09-14T07:44:17.705Z"], "14.09-20.09.26_x": ["2026-09-15T00:00:00.000Z"] },
      "state:wa": null,
    },
    warueck: [
      { id: "wr-1", tag: "07.09-13.09.26", name: "Ephraim Okbai", antwort: "bestaetigt" },
      { id: "wr-2", tag: "14.09-20.09.26", name: "Teddy Noumsi", antwort: "bestaetigt" },
      { id: "wr-3", tag: "", baustelle: "Friedrichshafen", antwort: "abgelehnt" },
    ],
    ausDatei: {
      "31.08-06.09.26": wocheObj("31.08-06.09.26", MONDAY_3108, ZEUGE_BLOCKS),
      "07.09-13.09.26": AUFBAU_0709,
    },
  };
}

describe("ce qui est nommé d'avance", () => {
  it("07.09 revient, 14.09 se vide, 31.08 témoigne", () => {
    expect(WIEDERAUFBAU).toEqual(["07.09-13.09.26"]);
    expect(LEEREN).toEqual(["14.09-20.09.26"]);
    expect(ZEUGE).toBe("31.08-06.09.26");
    expect(TAGS).toEqual(["07.09-13.09.26", "14.09-20.09.26"]);
  });
});

describe("wochenSignatur — la semaine telle que le magasin la stocke", () => {
  it("compte Kasten, lignes, cellules nommées, et les identifiants posés par l'écran", () => {
    const s = wochenSignatur(woche("07.09-13.09.26", MONDAY_0709_HEUTE, [kasten({ zeilen: [excelZeile("Reza"), schirmZeile("Teddy Noumsi", "teddy-noumsi")] })]));
    expect(s).toMatchObject({ lesbar: true, kaesten: 1, zeilen: 2, zellen: 2, mitId: 1, tag: "07.09-13.09.26", monday: MONDAY_0709_HEUTE });
  });
  it("une semaine vide se lit : zéro Kasten, lisible", () => {
    expect(wochenSignatur(woche("21.09-27.09.26", "2026-09-20T22:00:00.000Z", []))).toMatchObject({ lesbar: true, kaesten: 0, zeilen: 0, zellen: 0, mitId: 0 });
  });
  it("ce qui n'est pas une semaine packWeek n'est pas lisible — jamais vidé", () => {
    expect(wochenSignatur("")).toMatchObject({ lesbar: false });
    expect(wochenSignatur("[1,2,3]")).toMatchObject({ lesbar: false });
    expect(wochenSignatur("{pas du json")).toMatchObject({ lesbar: false });
    expect(wochenSignatur(JSON.stringify({ tag: "x" }))).toMatchObject({ lesbar: false });
  });
  it("une cellule sans nom ne compte pas, même avec un identifiant orphelin", () => {
    const s = wochenSignatur(woche("t", null, [kasten({ zeilen: [[["SIPO", "", "", "", "id-x", ""]]] })]));
    expect(s).toMatchObject({ zeilen: 1, zellen: 0, mitId: 0 });
  });
});

describe("rueckbauPlan — KETTE : le monde mesuré le 16.09 traverse le plan", () => {
  const plan = rueckbauPlan(weltGemessen());
  it("ne refuse rien, et le témoin est relu identique", () => {
    expect(plan.verweigert).toEqual([]);
    expect(plan.bericht.zeuge).toMatchObject({ tag: "31.08-06.09.26", gleich: true });
  });
  it("07.09 est RECONSTRUITE depuis le classeur — la valeur relue, telle quelle", () => {
    expect(plan.schreiben["plan:week:07.09-13.09.26"]).toBe(AUFBAU_0709);
    expect(plan.bericht.wochen[0]).toMatchObject({ tag: "07.09-13.09.26", geste: "wiederaufbau", kaesten: 2, zeilen: 3, neu: { kaesten: 2, zeilen: 3, zellen: 3, monday: MONDAY_0709_DATEI } });
  });
  it("14.09 est VIDÉE en gardant tag et lundi — la forme des seize autres semaines vides", () => {
    expect(plan.schreiben["plan:week:14.09-20.09.26"]).toEqual({ tag: "14.09-20.09.26", monday: MONDAY_1409, blocks: [] });
    expect(JSON.stringify(plan.schreiben["plan:week:14.09-20.09.26"])).toBe('{"tag":"14.09-20.09.26","monday":"2026-09-13T22:00:00.000Z","blocks":[]}');
    expect(plan.bericht.wochen[1]).toMatchObject({ tag: "14.09-20.09.26", geste: "leeren", kaesten: 1, neu: null });
  });
  it("ne touche NI à l'index NI au témoin", () => {
    expect(plan.schreiben[PLAN_INDEX]).toBeUndefined();
    expect(plan.schreiben["plan:week:31.08-06.09.26"]).toBeUndefined();
  });
  it("retire l'entrée du classeur de ce soir et garde celle du 14.09 — le reste du blob à l'identique", () => {
    const sd = plan.schreiben[STAMMDATEN_KEY];
    expect(sd.imports).toEqual([IMPORT_ALT]);
    expect(sd.mitarbeiter).toEqual([{ id: "reza-ansari", name: "Reza Ansari" }]);
    expect(sd.kunden).toEqual(["InfraGo"]);
    expect(sd.verbrauch).toBe(8);
  });
  it("retire les rappels « <tag>_… » de la semaine VIDÉE et garde ceux de la semaine reconstruite", () => {
    expect(plan.schreiben["state:erinner"]).toEqual({ "07.09-13.09.26_ephraim okbai": ["2026-09-14T07:44:17.705Z"] });
    expect(plan.bericht.sidecars["state:erinner"]).toEqual(["14.09-20.09.26_x"]);
  });
  it("une clé absente (state:wa) n'est ni écrite ni un refus", () => {
    expect(plan.schreiben["state:wa"]).toBeUndefined();
    expect(plan.bericht.sidecars["state:wa"]).toEqual([]);
  });
  it("retire les retours WhatsApp de la semaine VIDÉE, par TAG seulement — jamais par nom de Baustelle", () => {
    expect(plan.schreiben[WARUECK_KEY].map((r) => r.id)).toEqual(["wr-1", "wr-3"]);
    expect(plan.bericht.warueck).toBe(1);
  });
  it("n'écrit que les clés qui changent", () => {
    expect(Object.keys(plan.schreiben).sort()).toEqual(["app:stammdaten", "plan:week:07.09-13.09.26", "plan:week:14.09-20.09.26", "state:erinner", "state:warueck"]);
  });
  it("sans rattachement sur la semaine vidée, ni erinner ni warueck ne sont écrits (le cas réel du 16.09)", () => {
    const w = weltGemessen();
    w.sidecars["state:erinner"] = { "07.09-13.09.26_ephraim okbai": ["x"] };
    w.warueck = w.warueck.filter((r) => r.id !== "wr-2");
    const p = rueckbauPlan(w);
    expect(p.verweigert).toEqual([]);
    expect(Object.keys(p.schreiben).sort()).toEqual(["app:stammdaten", "plan:week:07.09-13.09.26", "plan:week:14.09-20.09.26"]);
  });
});

describe("rueckbauPlan — les refus, et un seul suffit à ne rien écrire", () => {
  it("le témoin diverge : le parseur ne rend plus ce qu'il rendait le 14.09", () => {
    const w = weltGemessen();
    w.ausDatei["31.08-06.09.26"] = wocheObj("31.08-06.09.26", MONDAY_3108, [ZEUGE_BLOCKS[0]]);
    const plan = rueckbauPlan(w);
    expect(plan.verweigert.join(" ")).toMatch(/témoin 31\.08-06\.09\.26 : la relecture du classeur/);
    expect(plan.schreiben).toEqual({});
  });
  it("le témoin absent de la base ou du classeur", () => {
    const w = weltGemessen(); delete w.wochen["31.08-06.09.26"];
    expect(rueckbauPlan(w).verweigert).toContain("témoin plan:week:31.08-06.09.26 absent de la base");
    const w2 = weltGemessen(); delete w2.ausDatei["31.08-06.09.26"];
    expect(rueckbauPlan(w2).verweigert).toContain("témoin 31.08-06.09.26 absent du classeur relu");
  });
  it("rien à reconstruire, ou une feuille vide, ou un mauvais tag, ou des identifiants", () => {
    const w1 = weltGemessen(); delete w1.ausDatei["07.09-13.09.26"];
    expect(rueckbauPlan(w1).verweigert.join(" ")).toMatch(/rien de lisible à reconstruire/);
    const w2 = weltGemessen(); w2.ausDatei["07.09-13.09.26"] = wocheObj("07.09-13.09.26", MONDAY_0709_DATEI, []);
    expect(rueckbauPlan(w2).verweigert.join(" ")).toMatch(/la feuille relue est vide/);
    const w3 = weltGemessen(); w3.ausDatei["07.09-13.09.26"] = wocheObj("21.09-27.09.26", MONDAY_0709_DATEI, ZEUGE_BLOCKS);
    expect(rueckbauPlan(w3).verweigert.join(" ")).toMatch(/la feuille relue porte le tag « 21\.09-27\.09\.26 »/);
    const w4 = weltGemessen(); w4.ausDatei["07.09-13.09.26"] = wocheObj("07.09-13.09.26", MONDAY_0709_DATEI, [kasten({ zeilen: [schirmZeile("x", "id")] })]);
    expect(rueckbauPlan(w4).verweigert.join(" ")).toMatch(/porte des identifiants/);
    for (const p of [rueckbauPlan(w1), rueckbauPlan(w2), rueckbauPlan(w3), rueckbauPlan(w4)]) expect(p.schreiben).toEqual({});
  });
  it("une cellule avec identifiant Mitarbeiter dans la base : quelqu'un a travaillé dans l'app depuis", () => {
    const w = weltGemessen();
    w.wochen["14.09-20.09.26"] = woche("14.09-20.09.26", MONDAY_1409, [kasten({ zeilen: [schirmZeile("Teddy Noumsi", "teddy-noumsi")] })]);
    const plan = rueckbauPlan(w);
    expect(plan.verweigert.join(" ")).toMatch(/14\.09-20\.09\.26 : 1 cellule/);
    expect(plan.schreiben).toEqual({});
  });
  it("l'entrée d'import absente : le monde n'est plus celui mesuré", () => {
    const w = weltGemessen(); w.stammdaten.imports = [IMPORT_ALT];
    const plan = rueckbauPlan(w);
    expect(plan.verweigert.join(" ")).toMatch(/imports ne porte pas exactement une entrée/);
    expect(plan.schreiben).toEqual({});
  });
  it("l'entrée d'import à la bonne heure mais pas au bon nom ne compte pas", () => {
    const w = weltGemessen(); w.stammdaten.imports = [IMPORT_ALT, { ...IMPORT_NEU, name: "autre.xlsx" }];
    expect(rueckbauPlan(w).verweigert.length).toBe(1);
  });
  it("une semaine déjà vide : l'import a déjà été repris", () => {
    const w = weltGemessen(); w.wochen["07.09-13.09.26"] = woche("07.09-13.09.26", MONDAY_0709_HEUTE, []);
    const plan = rueckbauPlan(w);
    expect(plan.verweigert.join(" ")).toMatch(/07\.09-13\.09\.26 est déjà vide/);
    expect(plan.schreiben).toEqual({});
  });
  it("une semaine absente de la base, ou hors index", () => {
    const w = weltGemessen(); delete w.wochen["14.09-20.09.26"]; w.index = INDEX.filter((t) => t !== "07.09-13.09.26");
    const plan = rueckbauPlan(w);
    expect(plan.verweigert).toContain("plan:week:14.09-20.09.26 est absente de la base");
    expect(plan.verweigert).toContain("07.09-13.09.26 n'est pas dans plan:index");
    expect(plan.schreiben).toEqual({});
  });
  it("un tag qui ne se porte pas lui-même", () => {
    const w = weltGemessen(); w.wochen["14.09-20.09.26"] = woche("21.09-27.09.26", MONDAY_1409, [kasten({ zeilen: [excelZeile("x")] })]);
    expect(rueckbauPlan(w).verweigert.join(" ")).toMatch(/porte le tag « 21\.09-27\.09\.26 »/);
  });
  it("un index illisible, un blob illisible, un rattachement d'une autre forme", () => {
    const w = weltGemessen(); w.index = null; w.stammdaten = null; w.sidecars["state:erinner"] = [1, 2]; w.warueck = {};
    const plan = rueckbauPlan(w);
    expect(plan.verweigert).toEqual(expect.arrayContaining([
      "plan:index n'est pas une liste de tags", "app:stammdaten illisible",
      "state:erinner n'est pas un objet clé → valeur", "state:warueck n'est pas une liste"]));
    expect(plan.schreiben).toEqual({});
  });
});

describe("la photo, le Verlauf, les drapeaux", () => {
  it("la photo porte valeur ET version de chaque clé réécrite, et refuse une clé non lue", () => {
    const gelesen = { "plan:week:07.09-13.09.26": { value: "{…}", version: 24 }, "app:stammdaten": { value: "{}", version: 2092 } };
    const p = photoBauen({ jetzt: new Date("2026-09-16T21:00:00Z"), welt: "prod", grund: "test", schluessel: Object.keys(gelesen), gelesen });
    expect(p).toMatchObject({ am: "2026-09-16T21:00:00.000Z", welt: "prod", tags: TAGS,
      schluessel: { "plan:week:07.09-13.09.26": { value: "{…}", version: 24 }, "app:stammdaten": { value: "{}", version: 2092 } } });
    expect(() => photoBauen({ welt: "prod", grund: "t", schluessel: ["state:x"], gelesen })).toThrow(/state:x n'a pas été lue/);
  });
  it("l'entrée du Verlauf a la forme de logEreignis, acteur Wilfrid, domaine plan", () => {
    const e = verlaufEintrag({ aktion: "excel_import_zurueckgenommen", ref: IMPORT_NAME, details: { tags: TAGS }, vorher: 58, nachher: 24, grund: "ordre", jetzt: new Date("2026-09-16T21:00:00Z"), id: "x" });
    expect(e).toEqual({ id: "x", ts: "2026-09-16T21:00:00.000Z", domaene: "plan", aktion: "excel_import_zurueckgenommen", akteur: "Wilfrid",
      rolle: "Werkzeug · excel-import-zuruecknehmen", vorher: 58, nachher: 24, grund: "ordre", ref: IMPORT_NAME, details: { tags: TAGS }, demo: false });
  });
  it("la fenêtre vive du journal garde les 500 dernières et rend le débordement", () => {
    const log = Array.from({ length: 500 }, (_, i) => ({ id: "e" + i }));
    const { neu, ueberlauf } = eventlogAnhaengen(log, { id: "neu" });
    expect(neu.length).toBe(500); expect(neu[499]).toEqual({ id: "neu" }); expect(ueberlauf).toEqual([{ id: "e0" }]);
  });
  it("écrire exige un monde ; lire se fait sur prod par défaut ; les deux gestes ne se cumulent pas", () => {
    expect(drapeauLesen(["node", "x"])).toEqual({ anwenden: false, welt: "prod", wiederherstellen: null });
    expect(drapeauLesen(["node", "x", "--welt=staging"])).toEqual({ anwenden: false, welt: "staging", wiederherstellen: null });
    expect(() => drapeauLesen(["node", "x", "--anwenden"])).toThrow(/exigent --welt/);
    expect(() => drapeauLesen(["node", "x", "--wiederherstellen=ts"])).toThrow(/exigent --welt/);
    expect(() => drapeauLesen(["node", "x", "--welt=demo"])).toThrow(/prod » ou « staging/);
    expect(() => drapeauLesen(["node", "x", "--welt=prod", "--anwenden", "--wiederherstellen=ts"])).toThrow(/ne se cumulent pas/);
    expect(drapeauLesen(["node", "x", "--welt=prod", "--wiederherstellen=2026-09-16T21-00-00-000Z"])).toEqual({ anwenden: false, welt: "prod", wiederherstellen: "2026-09-16T21-00-00-000Z" });
  });
  it("sqlText double l'apostrophe et n'invente rien", () => {
    expect(sqlText("l'import")).toBe("'l''import'");
    expect(sqlText(null)).toBe("''");
  });
});
