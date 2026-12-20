// ============================================================
//  INTÉRIEURS 1218 — LE MOTEUR (host/innen.js#innenWas, host/innenMotor.jsx, host/innenSchicht.jsx, appDaten.jsx) :
//   ⑦ la clé du moteur : planspiel:innen_ansicht_1218, littérale ; illisible = AUS ;
//   ⑧ les Baustellen des intérieurs : la clé du carnet des Stammdaten d'abord (adressSchluessel, l'autorité des maisons),
//      chaque graphie du Wochenplan retrouve la même ; hors carnet : le premier nom écrit ; rien lu → null ;
//   ⑨ ce qu'un clic ouvre : moteur AUS → rien (la fiche d'hier) ; domaine AUS → rien ; « bau.* » → l'intérieur de SA Baustelle ;
//      « kein Inneres » → la raison ; un élément de la table → lui-même ;
//   ⑩ les Schichten à plat (PLANSPIEL-3 _schichten.js) : la Baustelle par la clé du carnet, le Mitarbeiter par son id ;
//   ⑪ le pont : monte la couche dans le conteneur de la ville, « neu » relit, « zu » démonte et rend la ville ;
//   ⑫ la couche (rendu serveur) : avant la lecture « ← Zurück », le fil « Stadt › Quartier › … », « Wird gelesen … » ; le fil
//      donné à la vue (pfad, « ebene:<i> ») ; les textes d'état ; la feuille : rem seulement, focus visible, tout sous .ps1215 ;
//   ⑬ appDatenLaden : clé AUS → aucune lecture de plus, aucun champ ; AN → app.innen et les sources, la couche ouverte se relit.
//  DONNÉES INVENTÉES (« (erfunden) »).
// ============================================================
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import * as SK from "../../../../lib/schalterKarte.js";

const STAMM = { mitarbeiter: [{ id: "m1", name: "Person A (erfunden)", stundenlohn: 99 }, { id: "m2", name: "Person B (erfunden)" }], baustellenAdr: { "Nordring 12 (erfunden)": { strasse: "x" } } };
const gelesen = [];
vi.mock("../../../../lib/storage.js", async (orig) => {
  const o = await orig();
  return { ...o, sGet: async (k, fb, ...rest) => { gelesen.push(k); if (k === "app:stammdaten") return JSON.parse(JSON.stringify(STAMM)); return o.sGet(k, fb, ...rest); } };
});

const { INNEN_MOTOR_SCHALTER, innenMotorAn, innenBaustellen, bauName, innenWas, innenQuellen, innenStammdatenLesen } = await import("../innen.js");
const { innenMotorBauen, refAus } = await import("../innenMotor.jsx");
const { InnenSchicht, SCHICHT_CSS, TEXT, standText, pfadAus, STADT, EBENE } = await import("../innenSchicht.jsx");
const ZUORDNUNG = (await import("../../lesen/innen/zuordnung.gen.json")).default;

const E = ZUORDNUNG.elemente;
const alleAn = () => true;
const nurMotor = (k) => k === INNEN_MOTOR_SCHALTER;
afterEach(() => { SK.schalterLeserSetzen(null); });

// une semaine du Wochenplan au format de App.jsx (q.leitstand.weeks), deux Kästen
const woche = (montag) => ({ monday: montag, blocks: [
  { titles: ["NORDRING 12 (erfunden)", "Nordring 12 (erfunden)", "", "", "", "", ""], days: [{ uhrzeit: "7:00" }, { uhrzeit: "06:30" }, {}, {}, {}, {}, {}],
    pers: [{ perDay: [{ maId: "m1", stundenlohn: 99, abgerechnet: true }, { gemeldet: "Person B (erfunden)" }, null, null, null, null, null] }] },
  { titles: ["Hafenweg (erfunden)", "hafenweg  (erfunden)", "", "", "", "", ""], days: [{}, { status: "storniert" }, {}, {}, {}, {}, {}], pers: [] },
] });

describe("⑦ la clé du moteur", () => {
  it("littérale ; AN seulement si la carte dit vrai ; illisible = AUS", () => {
    expect(INNEN_MOTOR_SCHALTER).toBe("planspiel:innen_ansicht_1218");
    expect(innenMotorAn(nurMotor)).toBe(true);
    for (const an of [() => false, () => "an", () => { throw new Error("x"); }]) expect(innenMotorAn(an)).toBe(false);
  });
});

describe("⑧ les Baustellen des intérieurs", () => {
  it("le carnet d'abord ; chaque graphie du Wochenplan retrouve la clé du carnet ; hors carnet : le premier nom écrit", () => {
    const l = innenBaustellen({ carnet: ["Nordring 12 (erfunden)"], weeks: [woche("2026-12-14")] });
    expect(l[0]).toEqual({ id: "Nordring 12 (erfunden)", name: "Nordring 12 (erfunden)" });
    const id = (n) => l.find((x) => x.name === n)?.id;
    expect(id("NORDRING 12 (erfunden)")).toBe("Nordring 12 (erfunden)");
    expect(id("Hafenweg (erfunden)")).toBe("Hafenweg (erfunden)");
    expect(id("hafenweg  (erfunden)")).toBe("Hafenweg (erfunden)");
    expect(new Set(l.map((x) => x.id))).toEqual(new Set(["Nordring 12 (erfunden)", "Hafenweg (erfunden)"]));
  });
  it("rien lu → null ; un carnet seul ; un plan seul", () => {
    expect(innenBaustellen({})).toBeNull();
    expect(innenBaustellen({ carnet: ["A (erfunden)"] })).toEqual([{ id: "A (erfunden)", name: "A (erfunden)" }]);
    expect(innenBaustellen({ weeks: [] })).toEqual([]);
  });
  it("bau.1c36798f : une Baustelle connue par un projet actif seulement, après le carnet et le plan ; projet archivé ou supprimé : non", () => {
    const P = [{ id: "p1", baustellen: ["NORDRING 12 (erfunden)", "Südtor (erfunden)"] }, { id: "p2", archiviert: true, baustellen: ["Alt (erfunden)"] }, { id: "p3", geloescht: true, baustellen: ["Weg (erfunden)"] }];
    expect(innenBaustellen({ carnet: ["Nordring 12 (erfunden)"], weeks: [], projekte: P })).toEqual([{ id: "Nordring 12 (erfunden)", name: "Nordring 12 (erfunden)" },
      { id: "Nordring 12 (erfunden)", name: "NORDRING 12 (erfunden)" }, { id: "Südtor (erfunden)", name: "Südtor (erfunden)" }]);
    expect(innenBaustellen({ projekte: [] })).toEqual([]);
    expect(innenBaustellen({ projekte: [{ id: "p1", baustellen: ["Südtor (erfunden)"] }] })).toEqual([{ id: "Südtor (erfunden)", name: "Südtor (erfunden)" }]);
    const q = innenQuellen({ leitstand: { weeks: [], projekte: [{ id: "p1", baustellen: ["Südtor (erfunden)"] }] } }, { baustellenNamen: ["Nordring 12 (erfunden)"] });
    expect(q.baustellen.map((x) => x.name)).toEqual(["Nordring 12 (erfunden)", "Südtor (erfunden)"]);
    expect(innenQuellen({ leitstand: { weeks: [] } }, { baustellenNamen: ["Nordring 12 (erfunden)"] }).baustellen.map((x) => x.name)).toEqual(["Nordring 12 (erfunden)"]);
  });
});

describe("⑨ ce qu'un clic ouvre", () => {
  const appBaustellen = { wochen: [{ mit: [{ id: "bau.0000beef", name: "NORDRING 12 (erfunden)" }], ohne: [{ id: "bau.0000cafe", name: "Hafenweg (erfunden)" }] }] };
  const quellen = { baustellen: innenBaustellen({ carnet: ["Nordring 12 (erfunden)"], weeks: [woche("2026-12-14")] }) };
  const [kraftId] = Object.entries(E).find(([, x]) => x.domaene === "kraftstoff");
  const [keinId, kein] = Object.entries(E).find(([, x]) => typeof x.keinInneres === "string");
  it("moteur AUS : rien, pour tout élément (la fiche d'hier)", () => {
    const an = (k) => k !== INNEN_MOTOR_SCHALTER;
    for (const id of [kraftId, keinId, "bau.0000beef", "prof.chefin"]) expect(innenWas(id, { an, appBaustellen, quellen })).toBeNull();
  });
  it("domaine AUS : rien ; AN : l'élément lui-même", () => {
    expect(innenWas(kraftId, { an: nurMotor })).toBeNull();
    expect(innenWas(kraftId, { an: alleAn })).toEqual({ art: "innen", ref: kraftId });
    expect(innenWas("gibt.es.nicht", { an: alleAn })).toBeNull();
  });
  it("une Baustelle de la table : sans ziel, l'aperçu de la KW ; un ziel que l'app ne connaît pas (« Baustelle A ») → rien", () => {
    const bau = Object.entries(E).filter(([, x]) => x.domaene === "baustelle");
    expect(bau.length).toBeGreaterThan(0);
    for (const [id, x] of bau) expect([id, x.ziel || null]).toEqual([id, null]);   // la table n'a plus de ziel inventé (4285f576e3)
    for (const [id] of bau) expect(innenWas(id, { an: alleAn, appBaustellen, quellen })).toEqual({ art: "innen", ref: id });
    const tabelle = { elemente: {
      "bs.X": { domaene: "baustelle", datei: "lesen/innen/baustelle.js", leser: "lesenInnenBaustelle", ziel: "nordring 12 (erfunden)" },
      "bs.Y": { domaene: "baustelle", datei: "lesen/innen/baustelle.js", leser: "lesenInnenBaustelle", ziel: "Baustelle A" } } };
    expect(innenWas("bs.X", { an: alleAn, quellen, tabelle })).toEqual({ art: "innen", ref: { domaene: "baustelle", ziel: "Nordring 12 (erfunden)" } });
    expect(innenWas("bs.Y", { an: alleAn, quellen, tabelle })).toBeNull();
  });
  it("« kein Inneres » : la raison telle quelle", () => {
    expect(innenWas(keinId, { an: alleAn })).toEqual({ art: "kein", text: kein.keinInneres });
  });
  it("« bau.* » : l'intérieur de SA Baustelle, par la clé du carnet ; inconnue ou sans nom : rien", () => {
    expect(bauName("bau.0000beef", appBaustellen)).toBe("NORDRING 12 (erfunden)");
    expect(innenWas("bau.0000beef", { an: alleAn, appBaustellen, quellen })).toEqual({ art: "innen", ref: { domaene: "baustelle", ziel: "Nordring 12 (erfunden)" } });
    expect(innenWas("bau.0000cafe", { an: alleAn, appBaustellen, quellen })).toEqual({ art: "innen", ref: { domaene: "baustelle", ziel: "Hafenweg (erfunden)" } });
    expect(innenWas("bau.ffffffff", { an: alleAn, appBaustellen, quellen })).toBeNull();
    expect(innenWas("bau.ohne-name", { an: alleAn, appBaustellen, quellen })).toBeNull();
    expect(innenWas("bau.0000beef", { an: (k) => k !== "planspiel:innen_baustelle_1218", appBaustellen, quellen })).toBeNull();
  });
});

describe("⑩ les Schichten à plat", () => {
  it("la Baustelle par la clé du carnet, le Mitarbeiter par son id ; abwesend « nicht gelesen » (null) sans sperren ; storniert ne sort pas", () => {
    const q = innenQuellen({ leitstand: { weeks: [woche("2026-12-14")] } }, { stammdatenMitarbeiter: [{ id: "m1", name: "Person A (erfunden)" }, { id: "m2", name: "Person B (erfunden)" }], baustellenNamen: ["Nordring 12 (erfunden)"] });
    expect(q.schichten).toEqual([
      { baustelle: "Nordring 12 (erfunden)", baustelleName: "NORDRING 12 (erfunden)", datum: "2026-12-14", von: "07:00", bis: null, kasten: 0, ma: "m1", abwesend: null },
      { baustelle: "Nordring 12 (erfunden)", baustelleName: "Nordring 12 (erfunden)", datum: "2026-12-15", von: "06:30", bis: null, kasten: 0, ma: "m2", abwesend: null },
      { baustelle: "Hafenweg (erfunden)", baustelleName: "Hafenweg (erfunden)", datum: "2026-12-14", von: null, bis: null, kasten: 1, ma: null, abwesend: null },
    ]);
    // les semaines restent celles du Leitstand (le lecteur du Wochenplan a sa liste blanche) ; ce que l'hôte bâtit n'en garde rien
    expect(JSON.stringify({ s: q.schichten, m: q.mitarbeiter, b: q.baustellen })).not.toMatch(/stundenlohn|abgerechnet|strasse/);
  });
  it("une lecture du carnet : les noms des Baustellen et { id, name } des Mitarbeiter, rien d'autre", async () => {
    gelesen.length = 0;
    const st = await innenStammdatenLesen();
    expect(gelesen).toEqual(["app:stammdaten"]);
    expect(st.mitarbeiter).toEqual([{ id: "m1", name: "Person A (erfunden)" }, { id: "m2", name: "Person B (erfunden)" }]);
    expect(st.carnet).toContain("Nordring 12 (erfunden)");
    expect(await innenStammdatenLesen({ lesen: async () => { throw new Error("x"); } })).toEqual({ carnet: null, mitarbeiter: null });
  });
});

describe("⑪ le pont donné à la ville", () => {
  const bauen = () => {
    const wurzeln = [];
    const wurzelBauen = (el) => { const w = { el, render: vi.fn(), unmount: vi.fn() }; wurzeln.push(w); return w; };
    const app = { baustellen: null, _innenQ: {} };
    SK.schalterLeserSetzen(() => ({ [INNEN_MOTOR_SCHALTER]: "an", "planspiel:innen_zwilling_1218": "an" }));
    const I = innenMotorBauen({ app, profil: "chefin", heute: "2026-12-18", ansichtLaden: async () => null, wurzelBauen });
    return { app, I, wurzeln };
  };
  it("« domaine:ziel » → { domaene, ziel } ; un id de la ville reste tel quel", () => {
    expect(refAus("mitarbeiter:m1")).toEqual({ domaene: "mitarbeiter", ziel: "m1" });
    expect(refAus("baustelle:Nordring 12 (erfunden)")).toEqual({ domaene: "baustelle", ziel: "Nordring 12 (erfunden)" });
    expect(refAus("prof.chefin")).toBe("prof.chefin");
    expect(refAus("kat:3")).toBe("kat:3");
    expect(refAus("innen:fuhrpark")).toEqual({ domaene: "fuhrpark", ziel: null });
    expect(refAus("innen:gibtsnicht")).toBe("innen:gibtsnicht");
    expect(refAus("fahrzeug:F-XY 12")).toBe("fahrzeug:F-XY 12");
    expect(refAus("kraftstoff:a1")).toEqual({ domaene: "kraftstoff", ziel: null, filter: { element: "kraftstoff:a1" }, anker: "objekte" });
  });
  it("une sorte de lien de la vue (PLANSPIEL-2 zielDomaene) : l'intérieur de son domaine, l'objet marqué ; sans domaine : tel quel", async () => {
    const { zielDomaene } = await import("../../lesen/innen/ansicht/InnenAnsicht.jsx");
    expect(refAus("fahrzeug:F-XY 12", zielDomaene)).toEqual({ domaene: "fuhrpark", ziel: null, filter: { element: "fahrzeug:F-XY 12" }, anker: "objekte" });
    expect(refAus("rechnung:R-1", zielDomaene)).toMatchObject({ domaene: "finanzen", filter: { element: "rechnung:R-1" } });
    expect(refAus("mitarbeiter:m1", zielDomaene)).toEqual({ domaene: "mitarbeiter", ziel: "m1" });
    expect(refAus("protokoll:p1", zielDomaene)).toBe("protokoll:p1");
    expect(refAus("innen:zwilling", zielDomaene)).toEqual({ domaene: "zwilling", ziel: null });
  });
  it("rien à ouvrir : false, rien monté ; « kat » : la couche montée avec le titre de la ville", () => {
    const { app, I, wurzeln } = bauen();
    expect(I.oeffnen({}, "gibt.es.nicht", {})).toBe(false);
    expect(I.oeffnen(null, "kat", {})).toBe(false);
    expect(wurzeln).toHaveLength(0);
    const el = {};
    expect(I.oeffnen(el, "kat", { titel: "Katalog (erfunden)", kw: "2026-12-14" })).toBe(true);
    expect(wurzeln).toHaveLength(1);
    expect(wurzeln[0].el).toBe(el);
    const p = wurzeln[0].render.mock.calls[0][0].props;
    expect(p).toMatchObject({ start: "kat", startTitel: "Katalog (erfunden)", thema: "dunkel", stand: 0, einstellen: null });
    expect(app._innenKw).toBe("2026-12-14");
  });
  it("« neu » relit le niveau affiché ; « zu » démonte puis rend la ville ; « Einstellen » ferme puis ouvre la fiche", async () => {
    const { I, wurzeln } = bauen();
    const zu = vi.fn(), einstellen = vi.fn();
    I.oeffnen({}, "kat", { zu, einstellen });
    I.neu();
    expect(wurzeln[0].render.mock.calls[1][0].props.stand).toBe(1);
    wurzeln[0].render.mock.calls[1][0].props.zu();
    expect(zu).toHaveBeenCalledTimes(1);
    await Promise.resolve();
    expect(wurzeln[0].unmount).toHaveBeenCalledTimes(1);
    I.neu();   // plus rien d'ouvert : rien ne se repeint
    expect(wurzeln[0].render).toHaveBeenCalledTimes(2);
    I.oeffnen({}, "kat", { zu, einstellen });
    wurzeln[1].render.mock.calls[0][0].props.einstellen();
    expect(einstellen).toHaveBeenCalledTimes(1);
    await Promise.resolve();
    expect(wurzeln[1].unmount).toHaveBeenCalledTimes(1);
  });
  it("« lesen » : un objet « mitarbeiter:… » ouvre le lecteur des Mitarbeiter ; un élément « kein » dit sa raison", async () => {
    const { I } = bauen();
    SK.schalterLeserSetzen(() => ({ [INNEN_MOTOR_SCHALTER]: "an", "planspiel:innen_mitarbeiter_1218": "an" }));
    const r = await I.lesen("mitarbeiter:m1");
    expect(r.domaene).toBe("mitarbeiter");
    expect(["innen", "verweigert"]).toContain(r.art);
    const [keinId, kein] = Object.entries(E).find(([, x]) => typeof x.keinInneres === "string");
    expect(await I.lesen(keinId)).toEqual({ art: "kein", id: keinId, text: kein.keinInneres });
  });
});

describe("⑫ la couche (rendu serveur)", () => {
  const html = (p) => renderToStaticMarkup(<InnenSchicht lesen={async () => null} ansichtLaden={async () => null} zu={() => {}} {...p} />).replace(/<style>[\s\S]*?<\/style>/, "");
  it("avant la lecture : un dialogue, « ← Zurück », le fil « Stadt › Quartier › titre », « Wird gelesen … »", () => {
    const h = html({ start: "kat", startTitel: "Katalog (erfunden)", viertel: "Zentrale (erfunden)", einstellen: () => {} });
    expect(h).toMatch(/role="dialog"/);
    expect(h).toMatch(/aria-modal="true"/);
    expect(h).toMatch(/aria-label="Inneres: Katalog \(erfunden\)"/);
    expect(h).toMatch(/<button type="button" class="pli-kn"><span aria-hidden="true">←<\/span> Zurück<\/button>/);
    expect(h).toMatch(/<li><button type="button">Stadt<\/button><\/li><li><span>Zentrale \(erfunden\)<\/span><\/li><li><span aria-current="page">Katalog \(erfunden\)<\/span><\/li>/);
    expect(h).toContain(TEXT.laden);
    expect(h).not.toContain("Einstellen");   // « Einstellen » vient avec la vue montée (banc Chromium)
  });
  it("le fil donné à la vue : la ville, le quartier sans lien, chaque niveau d'avant par « ebene:<i> »", () => {
    expect(pfadAus([{ ref: "kat", titel: "Katalog" }], { viertel: "Zentrale" })).toEqual([{ titel: "Stadt", ziel: STADT }, { titel: "Zentrale" }, { titel: "Katalog" }]);
    expect(pfadAus([{ ref: "kat", titel: "Katalog" }, { ref: "mitarbeiter:m1", titel: null }], { titel: "Person A (erfunden)" })).toEqual([
      { titel: "Stadt", ziel: "stadt" }, { titel: "Katalog", ziel: "ebene:0" }, { titel: "Person A (erfunden)" }]);
    expect(EBENE.exec("ebene:3")[1]).toBe("3");
  });
  it("les textes d'état, dits tels quels", () => {
    expect(standText({ art: "verweigert", modell: { text: "Das Innere dieser Baustelle darf dein Profil nicht sehen." } })).toBe("Das Innere dieser Baustelle darf dein Profil nicht sehen.");
    expect(standText({ art: "verweigert", modell: {} })).toBe(TEXT.verweigert);
    expect(standText({ art: "aus" })).toBe(TEXT.aus);
    expect(standText({ art: "fehler" })).toBe(TEXT.fehler);
    expect(standText({ art: "kein", text: "kein Inneres (Lohn)" })).toBe("Kein eigenes Inneres. kein Inneres (Lohn)");
    expect(standText(null)).toBe(TEXT.kein);
    expect(standText({ art: "innen" })).toBeNull();
  });
  it("la feuille : rem seulement (1px pour les traits), focus visible, tout sous .ps1215 ; aucun <select>", () => {
    expect([...SCHICHT_CSS.matchAll(/(\d*\.?\d+)px/g)].map((m) => m[1]).filter((n) => n !== "1")).toEqual([]);
    expect(SCHICHT_CSS).toMatch(/:focus-visible/);
    const sel = SCHICHT_CSS.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@keyframes[^{]*\{[^{}]*(\{[^{}]*\}[^{}]*)*\}/g, "");
    for (const m of sel.matchAll(/(?:^|[{}])\s*([^{}@]+?)\s*\{/g)) for (const x of m[1].split(",")) expect(x.trim()).toMatch(/^\.ps1215 /);
    expect(html({ start: "kat" })).not.toMatch(/<select/i);
  });
});

describe("⑬ appDatenLaden", () => {
  const LEITSTAND = { weeks: [woche("2026-12-14")], projekte: [] };
  it("clé AUS (absente, « aus », « ja », domaines seuls) : aucune lecture de plus, aucun champ", async () => {
    const { appDatenLaden } = await import("../PlanspielTor.jsx");
    for (const karte of [{}, { [INNEN_MOTOR_SCHALTER]: "aus" }, { [INNEN_MOTOR_SCHALTER]: "ja" }, { "planspiel:innen_baustelle_1218": "an", "planspiel:innen_zwilling_1218": "an" }]) {
      SK.schalterLeserSetzen(() => karte);
      gelesen.length = 0;
      const app = {};
      await appDatenLaden(app, "chefin", async () => ({ soll: null, leitstand: LEITSTAND }));
      expect([karte, gelesen.includes("app:stammdaten")]).toEqual([karte, false]);
      for (const k of ["innen", "_innenQ", "_innenSchicht", "_innenKw"]) expect([karte, k, k in app]).toEqual([karte, k, false]);
      expect("innenStamm" in app._q).toBe(false);
    }
  });
  it("clé AN : le pont et les sources ; la couche ouverte se relit à la lecture suivante", async () => {
    SK.schalterLeserSetzen(() => ({ [INNEN_MOTOR_SCHALTER]: "an", "planspiel:innen_zwilling_1218": "an" }));
    gelesen.length = 0;
    const { appDatenLaden } = await import("../PlanspielTor.jsx");
    const app = {};
    await appDatenLaden(app, "chefin", async () => ({ soll: null, leitstand: LEITSTAND }));
    expect(gelesen.filter((k) => k === "app:stammdaten")).toHaveLength(1);
    expect(typeof app.innen.was).toBe("function");
    expect(app._innenQ.mitarbeiter).toEqual([{ id: "m1", name: "Person A (erfunden)" }, { id: "m2", name: "Person B (erfunden)" }]);
    expect(app._innenQ.schichten.length).toBe(3);
    expect(app.innen.was("kat")).toEqual({ art: "innen", ref: "kat" });
    // une couche ouverte (témoin) : la lecture suivante la relit
    const w = { render: vi.fn(), unmount: vi.fn() };
    app._innenSchicht = { wurzel: w, props: { start: "kat", stand: 0 } };
    await appDatenLaden(app, "chefin", async () => ({ soll: null, leitstand: LEITSTAND }));
    expect(w.render).toHaveBeenCalledTimes(1);
    expect(w.render.mock.calls[0][0].props.stand).toBe(1);
  });
});
