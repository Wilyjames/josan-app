// ============================================================
//  BANC · excel-import-zuruecknehmen.mjs — les règles pures de l'outil qui
//  supprime l'import Excel « Josan-Baukasten-KW37-KW38.xlsx » (16.09.2026).
//
//  UNIT : signature d'une semaine, plan du retrait, refus, photo, Verlauf.
//  KETTE : le monde mesuré en production le 16.09 (forme réduite) traverse
//  le plan de bout en bout — par DÉFAUT (l'ordre de Proprietaire) les deux
//  semaines sont vidées, l'entrée d'import retirée, les rappels et retours
//  WhatsApp de ces semaines partis ; sous --wiederaufbau, 07.09 revient du
//  classeur du 14.09, le témoin 31.08 est relu identique, et 07.09 garde ses
//  rattachements.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  wochenSignatur, rueckbauPlan, photoBauen, verlaufEintrag, eventlogAnhaengen, drapeauLesen, sqlText,
  TAGS, WIEDERAUFBAU_OPTION, ZEUGE, IMPORT_NAME, IMPORT_TS, PLAN_INDEX, STAMMDATEN_KEY, WARUECK_KEY,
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
const MONDAY_0709_HEUTE = "2026-09-06T22:00:00.000Z";   // ce que l'import du 16.09 a posé
const MONDAY_0709_DATEI = "2026-09-07T00:00:00.000Z";   // ce que le classeur du 14.09 rend
const MONDAY_1409 = "2026-09-13T22:00:00.000Z";
const IMPORT_ALT = { name: "JOSAN_Einsatzplanung_DB_Import.xlsx", ts: "2026-09-14T07:42:56.564Z", n: 2 };
const IMPORT_NEU = { name: IMPORT_NAME, ts: IMPORT_TS, n: 2 };

const ZEUGE_BLOCKS = [kasten({ titel: "Neckargemünd", zeilen: [excelZeile("Yannick Ngomo Fongang")] }), kasten({ titel: "Lohr Am Main", zeilen: [excelZeile("Reza Ansari"), excelZeile("Linus Tannreich")] })];
const AUFBAU_0709 = wocheObj("07.09-13.09.26", MONDAY_0709_DATEI, [kasten({ titel: "Lohr Am Main", zeilen: [excelZeile("Enno Sandmark")] }), kasten({ titel: "Koblenz", zeilen: [excelZeile("Emmanuel Waffo"), excelZeile("Reza Ansari")] })]);

function weltGemessen() {
  return {
    index: INDEX,
    wochen: {
      "31.08-06.09.26": woche("31.08-06.09.26", MONDAY_3108, ZEUGE_BLOCKS),
      "07.09-13.09.26": woche("07.09-13.09.26", MONDAY_0709_HEUTE, [kasten({ zeilen: [excelZeile("Reza"), excelZeile("Ansari")] }), kasten({ titel: "Main KORIDOR", zeilen: [excelZeile("Behzad")] })]),
      "14.09-20.09.26": woche("14.09-20.09.26", MONDAY_1409, [kasten({ titel: "Friedrichshafen", zeilen: [excelZeile("Linus Tannreich")] })]),
    },
    stammdaten: { verbrauch: 8, preis: 2, mitarbeiter: [{ id: "reza-ansari", name: "Reza Ansari" }], imports: [IMPORT_ALT, IMPORT_NEU], kunden: ["InfraGo"] },
    sidecars: {
      "state:erinner": { "07.09-13.09.26_ephraim okbai": ["2026-09-14T07:44:17.705Z"], "31.08-06.09.26_x": ["2026-09-01T00:00:00.000Z"] },
      "state:wa": null,
    },
    warueck: [
      { id: "wr-1", tag: "07.09-13.09.26", name: "Ephraim Okbai", antwort: "bestaetigt" },
      { id: "wr-2", tag: "31.08-06.09.26", name: "Ephraim Okbai", antwort: "bestaetigt" },
      { id: "wr-3", tag: "", baustelle: "Lohr Am Main", antwort: "abgelehnt" },
    ],
    ausDatei: {
      "31.08-06.09.26": wocheObj("31.08-06.09.26", MONDAY_3108, ZEUGE_BLOCKS),
      "07.09-13.09.26": AUFBAU_0709,
    },
  };
}
const OPTION = { wiederaufbau: WIEDERAUFBAU_OPTION, leeren: ["14.09-20.09.26"] };

describe("ce qui est nommé d'avance", () => {
  it("les deux semaines de l'import ; 07.09 ne revient que sous option ; 31.08 témoigne", () => {
    expect(TAGS).toEqual(["07.09-13.09.26", "14.09-20.09.26"]);
    expect(WIEDERAUFBAU_OPTION).toEqual(["07.09-13.09.26"]);
    expect(ZEUGE).toBe("31.08-06.09.26");
  });
});

describe("wochenSignatur — la semaine telle que le magasin la stocke", () => {
  it("compte Kasten, lignes, cellules nommées, et les identifiants posés par l'écran", () => {
    const s = wochenSignatur(woche("07.09-13.09.26", MONDAY_0709_HEUTE, [kasten({ zeilen: [excelZeile("Reza"), schirmZeile("Linus Tannreich", "linus-tannreich")] })]));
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

describe("rueckbauPlan — KETTE par DÉFAUT : l'ordre de Proprietaire, les deux semaines vidées", () => {
  const plan = rueckbauPlan(weltGemessen());
  it("ne refuse rien, et ne relit pas le témoin (rien n'est reconstruit)", () => {
    expect(plan.verweigert).toEqual([]);
    expect(plan.bericht.zeuge).toBeNull();
  });
  it("vide les deux semaines en gardant tag et lundi — la forme des seize autres semaines vides", () => {
    expect(plan.schreiben["plan:week:07.09-13.09.26"]).toEqual({ tag: "07.09-13.09.26", monday: MONDAY_0709_HEUTE, blocks: [] });
    expect(plan.schreiben["plan:week:14.09-20.09.26"]).toEqual({ tag: "14.09-20.09.26", monday: MONDAY_1409, blocks: [] });
    expect(JSON.stringify(plan.schreiben["plan:week:14.09-20.09.26"])).toBe('{"tag":"14.09-20.09.26","monday":"2026-09-13T22:00:00.000Z","blocks":[]}');
    expect(plan.bericht.wochen.map((w) => [w.tag, w.geste, w.kaesten, w.neu])).toEqual([["07.09-13.09.26", "leeren", 2, null], ["14.09-20.09.26", "leeren", 1, null]]);
  });
  it("ne touche NI à l'index NI au témoin", () => {
    expect(plan.schreiben[PLAN_INDEX]).toBeUndefined();
    expect(plan.schreiben["plan:week:31.08-06.09.26"]).toBeUndefined();
  });
  it("retire l'entrée du classeur du 16.09 et garde celle du 14.09 — le reste du blob à l'identique", () => {
    const sd = plan.schreiben[STAMMDATEN_KEY];
    expect(sd.imports).toEqual([IMPORT_ALT]);
    expect(sd.mitarbeiter).toEqual([{ id: "reza-ansari", name: "Reza Ansari" }]);
    expect(sd.kunden).toEqual(["InfraGo"]);
    expect(sd.verbrauch).toBe(8);
  });
  it("retire les rappels « <tag>_… » des semaines vidées et garde ceux de 31.08", () => {
    expect(plan.schreiben["state:erinner"]).toEqual({ "31.08-06.09.26_x": ["2026-09-01T00:00:00.000Z"] });
    expect(plan.bericht.sidecars["state:erinner"]).toEqual(["07.09-13.09.26_ephraim okbai"]);
  });
  it("une clé absente (state:wa) n'est ni écrite ni un refus", () => {
    expect(plan.schreiben["state:wa"]).toBeUndefined();
    expect(plan.bericht.sidecars["state:wa"]).toEqual([]);
  });
  it("retire les retours WhatsApp des semaines vidées, par TAG seulement — jamais par nom de Baustelle", () => {
    expect(plan.schreiben[WARUECK_KEY].map((r) => r.id)).toEqual(["wr-2", "wr-3"]);
    expect(plan.bericht.warueck).toBe(1);
  });
  it("n'écrit que les clés qui changent", () => {
    expect(Object.keys(plan.schreiben).sort()).toEqual(["app:stammdaten", "plan:week:07.09-13.09.26", "plan:week:14.09-20.09.26", "state:erinner", "state:warueck"]);
  });
  it("sans rattachement, ni erinner ni warueck ne sont écrits", () => {
    const w = weltGemessen();
    w.sidecars["state:erinner"] = { "31.08-06.09.26_x": ["x"] };
    w.warueck = w.warueck.filter((r) => r.id !== "wr-1");
    const p = rueckbauPlan(w);
    expect(p.verweigert).toEqual([]);
    expect(Object.keys(p.schreiben).sort()).toEqual(["app:stammdaten", "plan:week:07.09-13.09.26", "plan:week:14.09-20.09.26"]);
  });
});

describe("rueckbauPlan — KETTE du SECOND passage (17.09) : 07.09 reconstruite la veille, 14.09 déjà vide, entrée déjà retirée", () => {
  const w = weltGemessen();
  w.wochen["07.09-13.09.26"] = JSON.stringify(AUFBAU_0709);           // ce que le premier passage a posé
  w.wochen["14.09-20.09.26"] = woche("14.09-20.09.26", MONDAY_1409, []);
  w.stammdaten.imports = [IMPORT_ALT];
  const plan = rueckbauPlan(w);
  it("ne refuse rien : ce qui est déjà fait devient une note", () => {
    expect(plan.verweigert).toEqual([]);
    expect(plan.bericht.hinweise).toEqual([
      "plan:week:14.09-20.09.26 est déjà vide — rien à y retirer",
      "app:stammdaten.imports ne porte plus « Josan-Baukasten-KW37-KW38.xlsx » — déjà retirée",
    ]);
  });
  it("vide 07.09 (24 Kasten venus du classeur, 0 identifiant) et emporte ses rattachements", () => {
    expect(plan.schreiben["plan:week:07.09-13.09.26"]).toEqual({ tag: "07.09-13.09.26", monday: MONDAY_0709_DATEI, blocks: [] });
    expect(plan.schreiben["state:erinner"]).toEqual({ "31.08-06.09.26_x": ["2026-09-01T00:00:00.000Z"] });
    expect(plan.schreiben[WARUECK_KEY].map((r) => r.id)).toEqual(["wr-2", "wr-3"]);
    expect(Object.keys(plan.schreiben).sort()).toEqual(["plan:week:07.09-13.09.26", "state:erinner", "state:warueck"]);
    expect(plan.bericht.wochen.map((x) => x.tag)).toEqual(["07.09-13.09.26"]);
  });
});

describe("rueckbauPlan — KETTE sous --wiederaufbau : 07.09 revient du classeur du 14.09", () => {
  const plan = rueckbauPlan({ ...weltGemessen(), ...OPTION });
  it("ne refuse rien, et le témoin est relu identique", () => {
    expect(plan.verweigert).toEqual([]);
    expect(plan.bericht.zeuge).toMatchObject({ tag: "31.08-06.09.26", gleich: true });
  });
  it("07.09 est RECONSTRUITE depuis le classeur — la valeur relue, telle quelle", () => {
    expect(plan.schreiben["plan:week:07.09-13.09.26"]).toBe(AUFBAU_0709);
    expect(plan.bericht.wochen[0]).toMatchObject({ tag: "07.09-13.09.26", geste: "wiederaufbau", kaesten: 2, zeilen: 3, neu: { kaesten: 2, zeilen: 3, zellen: 3, monday: MONDAY_0709_DATEI } });
  });
  it("14.09 est VIDÉE", () => {
    expect(plan.schreiben["plan:week:14.09-20.09.26"]).toEqual({ tag: "14.09-20.09.26", monday: MONDAY_1409, blocks: [] });
    expect(plan.bericht.wochen[1]).toMatchObject({ tag: "14.09-20.09.26", geste: "leeren", kaesten: 1, neu: null });
  });
  it("une semaine reconstruite GARDE ses rappels et ses retours WhatsApp", () => {
    expect(plan.schreiben["state:erinner"]).toBeUndefined();
    expect(plan.bericht.sidecars["state:erinner"]).toEqual([]);
    expect(plan.schreiben[WARUECK_KEY]).toBeUndefined();
    expect(plan.bericht.warueck).toBe(0);
    expect(Object.keys(plan.schreiben).sort()).toEqual(["app:stammdaten", "plan:week:07.09-13.09.26", "plan:week:14.09-20.09.26"]);
  });
});

describe("rueckbauPlan — les refus, et un seul suffit à ne rien écrire", () => {
  it("le témoin diverge : le parseur ne rend plus ce qu'il rendait le 14.09", () => {
    const w = { ...weltGemessen(), ...OPTION };
    w.ausDatei["31.08-06.09.26"] = wocheObj("31.08-06.09.26", MONDAY_3108, [ZEUGE_BLOCKS[0]]);
    const plan = rueckbauPlan(w);
    expect(plan.verweigert.join(" ")).toMatch(/témoin 31\.08-06\.09\.26 : la relecture du classeur/);
    expect(plan.schreiben).toEqual({});
  });
  it("le témoin absent de la base ou du classeur", () => {
    const w = { ...weltGemessen(), ...OPTION }; delete w.wochen["31.08-06.09.26"];
    expect(rueckbauPlan(w).verweigert).toContain("témoin plan:week:31.08-06.09.26 absent de la base");
    const w2 = { ...weltGemessen(), ...OPTION }; delete w2.ausDatei["31.08-06.09.26"];
    expect(rueckbauPlan(w2).verweigert).toContain("témoin 31.08-06.09.26 absent du classeur relu");
  });
  it("sans reconstruction, un témoin absent n'est pas un refus", () => {
    const w = weltGemessen(); delete w.wochen["31.08-06.09.26"]; w.ausDatei = {};
    expect(rueckbauPlan(w).verweigert).toEqual([]);
  });
  it("rien à reconstruire, ou une feuille vide, ou un mauvais tag, ou des identifiants", () => {
    const w1 = { ...weltGemessen(), ...OPTION }; delete w1.ausDatei["07.09-13.09.26"];
    expect(rueckbauPlan(w1).verweigert.join(" ")).toMatch(/rien de lisible à reconstruire/);
    const w2 = { ...weltGemessen(), ...OPTION }; w2.ausDatei["07.09-13.09.26"] = wocheObj("07.09-13.09.26", MONDAY_0709_DATEI, []);
    expect(rueckbauPlan(w2).verweigert.join(" ")).toMatch(/la feuille relue est vide/);
    const w3 = { ...weltGemessen(), ...OPTION }; w3.ausDatei["07.09-13.09.26"] = wocheObj("21.09-27.09.26", MONDAY_0709_DATEI, ZEUGE_BLOCKS);
    expect(rueckbauPlan(w3).verweigert.join(" ")).toMatch(/la feuille relue porte le tag « 21\.09-27\.09\.26 »/);
    const w4 = { ...weltGemessen(), ...OPTION }; w4.ausDatei["07.09-13.09.26"] = wocheObj("07.09-13.09.26", MONDAY_0709_DATEI, [kasten({ zeilen: [schirmZeile("x", "id")] })]);
    expect(rueckbauPlan(w4).verweigert.join(" ")).toMatch(/porte des identifiants/);
    for (const p of [rueckbauPlan(w1), rueckbauPlan(w2), rueckbauPlan(w3), rueckbauPlan(w4)]) expect(p.schreiben).toEqual({});
  });
  it("une cellule avec identifiant Mitarbeiter dans la base : quelqu'un a travaillé dans l'app depuis", () => {
    const w = weltGemessen();
    w.wochen["14.09-20.09.26"] = woche("14.09-20.09.26", MONDAY_1409, [kasten({ zeilen: [schirmZeile("Linus Tannreich", "linus-tannreich")] })]);
    const plan = rueckbauPlan(w);
    expect(plan.verweigert.join(" ")).toMatch(/14\.09-20\.09\.26 : 1 cellule/);
    expect(plan.schreiben).toEqual({});
  });
  it("deux entrées d'import au même nom et à la même heure : une seule attendue", () => {
    const w = weltGemessen(); w.stammdaten.imports = [IMPORT_ALT, IMPORT_NEU, { ...IMPORT_NEU }];
    const plan = rueckbauPlan(w);
    expect(plan.verweigert.join(" ")).toMatch(/porte 2 entrées/);
    expect(plan.schreiben).toEqual({});
  });
  it("rien à écrire : les deux semaines déjà vides et l'entrée déjà retirée — refus, pas une écriture à vide", () => {
    const w = weltGemessen(); w.stammdaten.imports = [IMPORT_ALT];
    w.wochen["07.09-13.09.26"] = woche("07.09-13.09.26", MONDAY_0709_HEUTE, []);
    w.wochen["14.09-20.09.26"] = woche("14.09-20.09.26", MONDAY_1409, []);
    // … et plus aucun rattachement sur ces semaines : sinon il resterait
    // quelque chose à écrire, et ce serait juste de l'écrire.
    w.sidecars["state:erinner"] = { "31.08-06.09.26_x": ["2026-09-01T00:00:00.000Z"] };
    w.warueck = w.warueck.filter((r) => r.id !== "wr-1");
    const plan = rueckbauPlan(w);
    expect(plan.verweigert).toEqual(["rien à écrire : les deux semaines sont déjà vides et l'entrée d'import déjà retirée"]);
    expect(plan.bericht.hinweise.length).toBe(3);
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
  it("l'entrée du Verlauf a la forme de logEreignis, acteur Proprietaire, domaine plan", () => {
    const e = verlaufEintrag({ aktion: "excel_import_zurueckgenommen", ref: IMPORT_NAME, details: { tags: TAGS }, vorher: 58, nachher: 0, grund: "ordre", jetzt: new Date("2026-09-16T21:00:00Z"), id: "x" });
    expect(e).toEqual({ id: "x", ts: "2026-09-16T21:00:00.000Z", domaene: "plan", aktion: "excel_import_zurueckgenommen", akteur: "Proprietaire",
      rolle: "Werkzeug · excel-import-zuruecknehmen", vorher: 58, nachher: 0, grund: "ordre", ref: IMPORT_NAME, details: { tags: TAGS }, demo: false });
  });
  it("la fenêtre vive du journal garde les 500 dernières et rend le débordement", () => {
    const log = Array.from({ length: 500 }, (_, i) => ({ id: "e" + i }));
    const { neu, ueberlauf } = eventlogAnhaengen(log, { id: "neu" });
    expect(neu.length).toBe(500); expect(neu[499]).toEqual({ id: "neu" }); expect(ueberlauf).toEqual([{ id: "e0" }]);
  });
  const OHNE = { tags: null, importName: null, importTs: null };
  it("écrire exige un monde ; lire se fait sur prod par défaut ; --wiederaufbau est une option ; les deux gestes ne se cumulent pas", () => {
    expect(drapeauLesen(["node", "x"])).toEqual({ anwenden: false, welt: "prod", wiederherstellen: null, wiederaufbau: false, ...OHNE });
    expect(drapeauLesen(["node", "x", "--welt=staging", "--wiederaufbau"])).toEqual({ anwenden: false, welt: "staging", wiederherstellen: null, wiederaufbau: true, ...OHNE });
    expect(() => drapeauLesen(["node", "x", "--anwenden"])).toThrow(/exigent --welt/);
    expect(() => drapeauLesen(["node", "x", "--wiederherstellen=ts"])).toThrow(/exigent --welt/);
    expect(() => drapeauLesen(["node", "x", "--welt=demo"])).toThrow(/prod » ou « staging/);
    expect(() => drapeauLesen(["node", "x", "--welt=prod", "--anwenden", "--wiederherstellen=ts"])).toThrow(/ne se cumulent pas/);
    expect(drapeauLesen(["node", "x", "--welt=prod", "--wiederherstellen=2026-09-16T21-00-00-000Z"])).toEqual({ anwenden: false, welt: "prod", wiederherstellen: "2026-09-16T21-00-00-000Z", wiederaufbau: false, ...OHNE });
  });
  it("--tags et --import-name/--import-ts visent une autre semaine et son entrée (la semaine du 31.08, 17.09)", () => {
    expect(drapeauLesen(["node", "x", "--tags=31.08-06.09.26", "--import-name=JOSAN_Einsatzplanung_DB_Import.xlsx", "--import-ts=2026-09-14T07:42:56.564Z"]))
      .toEqual({ anwenden: false, welt: "prod", wiederherstellen: null, wiederaufbau: false, tags: ["31.08-06.09.26"], importName: "JOSAN_Einsatzplanung_DB_Import.xlsx", importTs: "2026-09-14T07:42:56.564Z" });
    expect(drapeauLesen(["node", "x", "--tags=31.08-06.09.26, 07.09-13.09.26"]).tags).toEqual(["31.08-06.09.26", "07.09-13.09.26"]);
    expect(() => drapeauLesen(["node", "x", "--tags=semaine"])).toThrow(/jj\.mm-jj\.mm\.aa/);
    expect(() => drapeauLesen(["node", "x", "--tags="])).toThrow(/jj\.mm-jj\.mm\.aa/);
    expect(() => drapeauLesen(["node", "x", "--import-name=a.xlsx"])).toThrow(/vont ensemble/);
    expect(() => drapeauLesen(["node", "x", "--tags=31.08-06.09.26", "--wiederaufbau"])).toThrow(/ne vaut que pour les deux semaines du 16.09/);
  });
  it("rueckbauPlan vise la semaine et l'entrée qu'on lui nomme — 31.08 et le classeur du 14.09", () => {
    const w = weltGemessen();
    w.wochen["07.09-13.09.26"] = woche("07.09-13.09.26", MONDAY_0709_HEUTE, []);
    w.wochen["14.09-20.09.26"] = woche("14.09-20.09.26", MONDAY_1409, []);
    w.stammdaten.imports = [IMPORT_ALT];
    const plan = rueckbauPlan({ ...w, leeren: ["31.08-06.09.26"], importName: IMPORT_ALT.name, importTs: IMPORT_ALT.ts });
    expect(plan.verweigert).toEqual([]);
    expect(plan.schreiben["plan:week:31.08-06.09.26"]).toEqual({ tag: "31.08-06.09.26", monday: MONDAY_3108, blocks: [] });
    expect(plan.schreiben[STAMMDATEN_KEY].imports).toEqual([]);
    expect(plan.schreiben["state:erinner"]).toEqual({ "07.09-13.09.26_ephraim okbai": ["2026-09-14T07:44:17.705Z"] });
    expect(plan.schreiben[WARUECK_KEY].map((r) => r.id)).toEqual(["wr-1", "wr-3"]);
    expect(plan.schreiben["plan:week:07.09-13.09.26"]).toBeUndefined();
    const p = photoBauen({ welt: "prod", grund: "t", schluessel: ["plan:week:31.08-06.09.26"], gelesen: { "plan:week:31.08-06.09.26": { value: "x", version: 1 } }, tags: ["31.08-06.09.26"] });
    expect(p.tags).toEqual(["31.08-06.09.26"]);
  });
  it("sqlText double l'apostrophe et n'invente rien", () => {
    expect(sqlText("l'import")).toBe("'l''import'");
    expect(sqlText(null)).toBe("''");
  });
});
