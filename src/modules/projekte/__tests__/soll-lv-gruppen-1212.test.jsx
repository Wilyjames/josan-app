// ============================================================
//  12.12 · projekte:soll_lv_gruppen_1212 — banc PUR + rendu de la grille, données INVENTÉES (fixtures/soll-lv-1212.js).
//  Ordre de la propriétaire : « tous les Soll de toutes les fonctions doivent être remplis ».
//  ① pools 01.01 / 01.02 (heures partagées, prix du LV) ; ② 250 BAE = Zulage 03.02.0010 ; ③ sans position = 0 h ;
//  ④ une saisie l'emporte (égale au pool : reste au pool ; différente : Soll propre) ; ⑤ Soll gesamt = 22 500 (pools une fois) ;
//  ⑥ Nachtrag : UN candidat par pool dépassé, ff:<code> pour l'Ist sans position, rien pour BAE ;
//  ⑦ AUS (absente / « aus ») et projet non visé : candidats et Soll d'hier, à l'identique ; rien n'est écrit (projet gelé).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { nachtragKandidaten } from "../logic.js";
import { sollStundenVon } from "../projektPremium.js";
import { sollLvGruppen, sollGesamtLv, sollKandidatenLv, SOLL_LV_GRUPPEN_SCHALTER, sollLvGruppenAn } from "../sollLvGruppen1212.js";
import SollLvMatrix from "../components/SollLvMatrix.jsx";
import { projektLv } from "./fixtures/soll-lv-1212.js";

const AN = { [SOLL_LV_GRUPPEN_SCHALTER]: "an" };
const tief = (o) => { Object.freeze(o); for (const v of Object.values(o)) if (v && typeof v === "object" && !Object.isFrozen(v)) tief(v); return o; };
const ALLE = ["100", "150", "175", "200", "225", "250", "275", "300", "325", "350", "375", "400", "425"];
beforeEach(() => { _readFromFuerBank({}); });
afterEach(() => { _readFromFuerBank(null); });

describe("① ② ③ ⑤ le Soll effectif de chaque fonction", () => {
  const lv = sollLvGruppen(tief(projektLv()));
  it("chaque code du catalogue a un Soll", () => {
    for (const c of ALLE) expect(lv.funktionen[c], c).toBeTruthy();
    expect(lv.reihenfolge).toEqual(["150", "300", "100", "325", "350", "375", "250", "175", "200", "225", "275", "400", "425"]);
  });
  it("pool 01.01 = 13 750 h à 26 €, partagé SA / SAS", () => {
    expect(lv.funktionen["150"]).toMatchObject({ art: "pool", gruppe: "01.01", soll: 13750, preis: 26, explizit: true, geteiltMit: ["300"] });
    expect(lv.funktionen["300"]).toMatchObject({ art: "pool", gruppe: "01.01", soll: 13750, preis: 26, preisQuelle: "lv", explizit: false, geteiltMit: ["150"] });
  });
  it("pool 01.02 = 8 750 h à 25 €, partagé SI / BÜP / HBÜP / HIB", () => {
    for (const c of ["100", "325", "350", "375"]) expect(lv.funktionen[c]).toMatchObject({ art: "pool", gruppe: "01.02", soll: 8750, preis: 25 });
    expect(lv.funktionen["325"].geteiltMit).toEqual(["100", "350", "375"]);
  });
  it("250 BAE : la Zulage 03.02.0010 (250 ZSS × 20 €), aucune heure", () => {
    expect(lv.funktionen["250"]).toMatchObject({ art: "zulage", soll: null, nr: "03.02.0010", zulage: { menge: 250, einheit: "ZSS", preis: 20 } });
  });
  it("sans position : 0 h « nicht im LV »", () => {
    for (const c of ["175", "200", "225", "275", "400", "425"]) expect(lv.funktionen[c]).toMatchObject({ art: "ohne", soll: 0 });
  });
  it("Soll gesamt = 13 750 + 8 750 = 22 500 (chaque pool une fois)", () => {
    expect(lv.sollGesamt).toBe(22500);
    _readFromFuerBank(AN);
    expect(sollGesamtLv(projektLv())).toBe(22500);
    expect(sollStundenVon(projektLv())).toBe(22500);
  });
  it("la position lue dans le Los : sans pool en heures → null (rien d'inventé)", () => {
    expect(sollLvGruppen(projektLv({ lose: [{ id: "x", positionen: [{ nr: "03.02.0010", einheit: "ZSS", preis: 20, mengeLV: 5 }] }] }))).toBe(null);
    expect(sollLvGruppen(projektLv({ nachtragModell: false }))).toBe(null);
    const nur0101 = sollLvGruppen(projektLv({ lose: [{ id: "x", positionen: [{ nr: "01.01.0010.", einheit: "h", preis: 26, mengeLV: 100, mengeNT: 20, kurztext: "[h] Einsatz Sicherungsaufsicht" }] }] }));
    expect(nur0101.funktionen["300"]).toMatchObject({ art: "pool", soll: 120, preis: 26 });   // mengeLV + mengeNT, nr avec point final
    expect(nur0101.funktionen["150"]).toMatchObject({ art: "eigen", soll: 13750 });   // saisi ≠ pool → la saisie l'emporte, hors pool
    expect(nur0101.funktionen["100"]).toMatchObject({ art: "eigen", soll: 8750 });   // saisi, sa position absente → Soll propre
    expect(nur0101.funktionen["325"]).toMatchObject({ art: "ohne", soll: 0 });
    expect(nur0101.funktionen["250"]).toMatchObject({ art: "ohne", soll: 0 });
  });
});

describe("④ la saisie de la Leitung l'emporte", () => {
  it("une valeur différente du pool : Soll propre, hors pool, comptée à part", () => {
    const lv = sollLvGruppen(tief(projektLv({ sollStunden: { "150": 13750, "100": 8750, "300": "1.200" }, preise: { "150": 26, "100": 25, "300": 31 } })));
    expect(lv.funktionen["300"]).toMatchObject({ art: "eigen", soll: 1200, preis: 31, preisQuelle: "projekt" });
    expect(lv.funktionen["150"].geteiltMit).toEqual([]);
    expect(lv.sollGesamt).toBe(22500 + 1200);
  });
  it("un prix saisi l'emporte sur le prix du LV", () => {
    const lv = sollLvGruppen(projektLv({ preise: { "150": 26, "100": 25, "375": 22.5 } }));
    expect(lv.funktionen["375"]).toMatchObject({ art: "pool", preis: 22.5, preisQuelle: "projekt" });
  });
  it("une heure saisie sur un code sans position : Soll propre, comparé comme hier", () => {
    const lv = sollLvGruppen(projektLv({ sollStunden: { "150": 13750, "100": 8750, "200": 40 } }));
    expect(lv.funktionen["200"]).toMatchObject({ art: "eigen", soll: 40 });
  });
  it("rien n'est écrit : le projet gelé passe partout", () => {
    _readFromFuerBank(AN);
    const p = tief(projektLv());
    expect(() => { sollLvGruppen(p); nachtragKandidaten({ projekt: p, ist: { stunden: { "150": 20000, "200": 3 } } }); sollStundenVon(p); }).not.toThrow();
    expect(p.sollStunden).toEqual({ "150": 13750, "100": 8750 });
  });
});

describe("⑥ les Nachtrag-Kandidaten sous AN", () => {
  it("un pool dépassé = UN candidat, Σ Ist des fonctions du groupe contre le pool, prix du LV", () => {
    _readFromFuerBank(AN);
    const k = nachtragKandidaten({ projekt: projektLv(), ist: { stunden: { "150": 10000, "300": 4000, "100": 8000, "325": 700 } }, katalogKunde: {} });
    expect(k).toEqual([{ ref: "sp:01.01", typ: "stunden", typLabel: expect.any(String), betreff: "Pool 01.01 Sicherungsaufsicht (150 SA, 300 SAS): 14.000 h geleistet, 13.750 h vereinbart", menge: 250, einheit: "h", betrag: 6500, detail: "" }]);
  });
  it("chaque fonction seule sous le pool, mais le groupe au-dessus → le candidat du groupe (code par code, aucun)", () => {
    _readFromFuerBank(AN);
    const k = nachtragKandidaten({ projekt: projektLv(), ist: { stunden: { "100": 3000, "325": 3000, "350": 2000, "375": 1000 } } });
    expect(k.map((x) => x.ref)).toEqual(["sp:01.02"]);
    expect(k[0].betreff).toBe("Pool 01.02 Sicherungspersonal (100 SI, 325 BÜP, 350 HBÜP, 375 HIB): 9.000 h geleistet, 8.750 h vereinbart");
    expect(k[0].betrag).toBe(250 * 25);
  });
  it("Ist sans position → funktion_fremd, texte d'hier, prix du projet puis du catalogue ; BAE → rien", () => {
    _readFromFuerBank(AN);
    const k = nachtragKandidaten({ projekt: projektLv(), ist: { stunden: { "150": 10, "300": 10, "200": 8, "425": 2, "250": 30 } }, katalogKunde: { "200": 40 } });
    expect(k.map((x) => [x.ref, x.typ, x.betreff, x.menge, x.betrag])).toEqual([
      ["ff:200", "funktion_fremd", "Funktion 200 ist nicht im Soll vereinbart", 8, 320],
      ["ff:425", "funktion_fremd", "Funktion 425 ist nicht im Soll vereinbart", 2, 0],
    ]);
  });
  it("un Soll propre saisi se compare code par code (ref st:<code>, comme hier)", () => {
    _readFromFuerBank(AN);
    const k = nachtragKandidaten({ projekt: projektLv({ sollStunden: { "150": 13750, "100": 8750, "300": 100 }, preise: { "300": 30 } }), ist: { stunden: { "300": 110 } } });
    expect(k.map((x) => [x.ref, x.betreff, x.betrag])).toEqual([["st:300", "Funktion 300: 110 h geleistet, 100 h vereinbart", 300]]);
  });
  it("un Nachtrag déjà au registre bloque le candidat du pool (même ref)", () => {
    _readFromFuerBank(AN);
    const k = nachtragKandidaten({ projekt: projektLv(), ist: { stunden: { "150": 14000 } }, vorhandene: [{ projektId: "p-lv-1212", ref: "sp:01.01", status: "erfasst" }] });
    expect(k).toEqual([]);
  });
  it("sollKandidatenLv seul : liste de tuples", () => {
    const lv = sollLvGruppen(projektLv());
    expect(sollKandidatenLv(lv, { stunden: { "250": 99 } }, { preisVon: () => 1, zahlDe: String })).toEqual([]);
  });
});

describe("⑦ AUS et projet non visé : hier à l'identique", () => {
  const IST = { stunden: { "150": 14000, "300": 4000, "100": 9000, "200": 8, "250": 30 } };
  const hier = (projekt) => nachtragKandidaten({ projekt, ist: IST, katalogKunde: { "200": 40, "300": 33 } });
  it("clé absente / « aus » / carte vide : les candidats d'hier (st:<code> et ff:<code>)", () => {
    const ref = hier(projektLv());
    expect(ref.map((x) => x.ref)).toEqual(["ff:300", "st:150", "st:100", "ff:200", "ff:250"]);
    for (const karte of [{}, { [SOLL_LV_GRUPPEN_SCHALTER]: "aus" }, { [SOLL_LV_GRUPPEN_SCHALTER]: true }, null]) {
      _readFromFuerBank(karte);
      expect(sollLvGruppenAn()).toBe(false);
      expect(hier(projektLv())).toEqual(ref);
      expect(sollGesamtLv(projektLv())).toBe(undefined);
      expect(sollStundenVon(projektLv({ sollStunden: { "150": 1, "100": 2 } }))).toBe(3);
    }
  });
  it("AN, projet sans Nachtrag-Modell / sans LV : hier", () => {
    _readFromFuerBank({});
    const ohneModell = projektLv({ nachtragModell: false }); const ohneLv = projektLv({ lose: [] });
    const refA = hier(ohneModell), refB = hier(ohneLv);
    _readFromFuerBank(AN);
    expect(hier(ohneModell)).toEqual(refA); expect(hier(ohneLv)).toEqual(refB);
    expect(sollGesamtLv(ohneModell)).toBe(undefined);
    expect(sollStundenVon(ohneModell)).toBe(22500);   // Σ saisi, la règle d'hier
  });
});

describe("la grille (rendu)", () => {
  const p = projektLv({ istKorrektur: {} });
  const lv = sollLvGruppen(p, { codes: ALLE });
  const html = renderToStaticMarkup(<SollLvMatrix lv={lv} projekt={p} katalog={{ "200": 40 }} planIst={{ stunden: { "150": 120, "200": 8 } }} ist={{ stunden: { "150": 120, "200": 8 } }} darf sollSetzen={() => {}} />);
  // environnement node : lecture du balisage par motifs (une colonne = de son data-fn à la suivante)
  const spalte = (c) => { const a = html.indexOf(`data-fn="${c}"`); const b = html.indexOf('class="pj-sl-spalte"', a); return html.slice(a, b < 0 ? undefined : b); };
  const feld = (c, z) => { const t = spalte(c); const m = new RegExp(`data-zeile="${z}"[^]*?<input([^>]*)>`).exec(t); return m ? m[1] : ""; };
  const attr = (x, n) => { const m = new RegExp(` ${n}="([^"]*)"`).exec(x); return m ? m[1] : null; };
  const tag = (c) => (new RegExp(`data-pj-sl-tag="${c}">([^<]*)<`).exec(html) || [])[1];
  it("chaque colonne est remplie (valeur saisie ou valeur du LV)", () => {
    const fns = [...html.matchAll(/class="pj-sl-spalte" data-fn="(\d+)"/g)].map((m) => m[1]);
    expect(fns.sort()).toEqual([...ALLE].sort());
    for (const c of ALLE) { const f = feld(c, "soll"); expect(attr(f, "value") || attr(f, "placeholder"), c).toBeTruthy(); }
    expect(attr(feld("300", "soll"), "placeholder")).toBe("13750");
    expect(attr(feld("300", "soll"), "value")).toBe("");   // affiché, pas écrit
    expect(attr(feld("150", "soll"), "value")).toBe("13750");   // la saisie
    expect(attr(feld("300", "preis"), "placeholder")).toBe("26");
    expect(attr(feld("250", "soll"), "placeholder")).toBe("Zulage");
    expect(attr(feld("400", "soll"), "placeholder")).toBe("0");
  });
  it("les badges : pool partagé, Zulage, nicht im LV ; aucune colonne repliable", () => {
    expect(tag("150")).toBe("Pool 01.01 · geteilt mit SAS");
    expect(tag("325")).toBe("Pool 01.02 · geteilt mit SI, HBÜP, HIB");
    expect(tag("250")).toBe("Zulage 03.02.0010 · 250 ZSS × 20,00 €");
    expect(tag("175")).toBe("0 h · nicht im LV");
    expect(html).not.toContain("data-leer");
    expect(attr(feld("200", "ist"), "class")).toContain("fremd");
    expect(html).toContain("22500,0 h");   // le Soll gesamt au format de la maison (= l’en-tête)
    expect(html).toContain("Pool 13.750 h");
  });
});
