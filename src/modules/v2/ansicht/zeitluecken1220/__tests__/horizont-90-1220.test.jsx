// ============================================================
//  COMPTE 3 · 20.12.2026 · lot concept:v2_horizont_90_1220 (concept §13.1 l. 935 « 13-08 ») — la carte « 90 Tage · Spannen und
//  Annahmen » de l'écran Zeit (zeit/horizont90.js, ansicht/zeitluecken1220/horizont90.js, Horizont90.jsx, dazu.js).
//  ① clé AUS (absente, « aus », « AN », « true », lecteur qui lève) ou monde fiktiv : v2ZeitDazu = la RÉFÉRENCE calculée dans ce
//     processus (même carte, clés des lots Zeit 1220 ABSENTES), à l'OCTET ; identité (toBe) ;
//  ② AN : la carte est montée (mêmes octets que l'hôte), 0 requête ; ③ le calcul : fourchette des semaines lues, durée sur des
//     instants Berlin (nuit, changement d'heure), stornierte exclues, heure illisible comptée à part ; ④ le modèle : méthode et
//     hypothèse écrites, aucune valeur par Schicht ; ⑤ texte visible ; ⑥ graphe sans paie.
//  Données INVENTÉES (_echtWelt.js et une semaine dérivée). UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { appTorSetzen, _appTorLeeren } from "../../../kern/appTor.js";
import { v2ZeitDazu, ZeitAnsicht, V2_ECRAN_ZEIT, V2_ZEIT_SCHNITT } from "../../zeit/V2ZeitBand.jsx";
import { ZEIT_GENAU_SCHLUESSEL } from "../../../zeit/genau.js";
import { MS_JE_MINUTE } from "../../../kern/zeit.js";
import { appStandMelden, _appStandLeeren } from "../../../anschluss/appStand.js";
import { echtStand, echtWoche } from "../../../anschluss/__tests__/_echtWelt.js";
import { alsProfil as mitRechten, rechteLeeren } from "../../../anschluss/__tests__/_rechte.js";
import { horizont90, schichtDauer, TAGE_90 } from "../../../zeit/horizont90.js";
import { horizont90Dazu } from "../dazu.js";
import { horizont90Modell, horizont90An, wochenDaten, V2_HORIZONT_90, KEINE_SCHICHT } from "../horizont90.js";
import { Horizont90Ansicht, Horizont90Host } from "../Horizont90.jsx";

const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|^src\/__tests__\/(?:[^/]+\/)*[^/]*lohn[^/]*\/|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
const ECHT = "concept:v2_echte_daten_1217";
const ZEIT = { [V2_ECRAN_ZEIT]: "an", [ZEIT_GENAU_SCHLUESSEL]: "an" };
const JETZT = new Date("2026-12-15T11:00:00Z");   // = 15.12.2026 12:00 Berlin
const EL = h("div", { "data-host": "" }, "Wochenplan");
const html = (x) => renderToStaticMarkup(h(Fragment, null, x));
const alsProfil = (drole) => akteurLeserSetzen(() => ({ name: "", rolle: drole, drole }));
afterEach(() => { schalterLeserSetzen(null); _appTorLeeren(); akteurLeserSetzen(null); rechteLeeren(); _appStandLeeren(); vi.useRealTimers(); });

/** La référence, calculée dans CE processus à chaque appel : v2ZeitDazu(EL) avec la MÊME carte de clés, mais SANS la clé de ce
 *  lot ni celles des autres lots Zeit 1220 (clé absente = la prod). Jamais une copie du rendu ni une empreinte figée. */
const ZEIT_LOTS_1220 = ["concept:v2_wissen_am_1220", "concept:v2_vergleich_folgewoche_1220", "concept:v2_gesamt_frisch_1220", "concept:v2_naechste_24_std_1220", "concept:v2_plan_staende_1220", V2_HORIZONT_90];
function referenz(karte) {
  const ohne = Object.fromEntries(Object.entries(karte).filter(([s]) => !ZEIT_LOTS_1220.includes(s)));
  schalterLeserSetzen(() => ohne);
  try { return html(v2ZeitDazu(EL)); } finally { schalterLeserSetzen(() => karte); }
}

/** Une 2e semaine inventée, dérivée de la première : KW 52, seulement les Kästen Nord et Süd (3 Schichten de nuit). */
const woche52 = () => ({ ...echtWoche(), tag: "KW52-2026", monday: "2026-12-21T11:00:00.000Z", blocks: echtWoche().blocks.slice(0, 2) });
const zweiWochen = () => ({ ...echtStand(), weeks: [echtWoche(), woche52()] });
const LESER = { gelesen: true, darf: { plan: true } };

describe("① clé AUS ou monde fiktiv : l'écran Zeit de la prod, à l'octet", () => {
  const varianten = [{}, { [V2_HORIZONT_90]: "aus" }, { [V2_HORIZONT_90]: "AN" }, { [V2_HORIZONT_90]: "true" }];
  for (const welt of [{ [ECHT]: "an" }, {}]) {
    for (const v of varianten) {
      it(`${welt[ECHT] ? "echt" : "fiktiv"} · ${JSON.stringify(v)}`, () => {
        vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); alsProfil("chefin");
        const k = { ...ZEIT, ...welt, ...v, [V2_ZEIT_SCHNITT]: "an", "concept:v2_zeit_audit13_1219": "an" };
        schalterLeserSetzen(() => k);
        let tor = 0; appTorSetzen({ supabase: () => { tor += 1; return {}; } });
        const x = html(v2ZeitDazu(EL));
        expect(x).toBe(referenz(k));
        expect(x).not.toContain("data-v2-horizont90");
        expect(tor).toBe(0);
      });
    }
  }
  it("AUS avec deux semaines déposées : toujours la référence, à l'octet", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); mitRechten("chefin");
    const k = { ...ZEIT, [ECHT]: "an" }; schalterLeserSetzen(() => k);
    appStandMelden(zweiWochen());
    expect(html(v2ZeitDazu(EL))).toBe(referenz(k));
  });
  it("fiktiv, clé AN : rien de plus", () => {
    const k = { ...ZEIT, [V2_HORIZONT_90]: "an" }; schalterLeserSetzen(() => k);
    const x = html(v2ZeitDazu(EL));
    expect(x).toBe(referenz(k)); expect(x).not.toContain("data-v2-horizont90");
  });
  it("lecteur de clés qui lève, ou clé fausse : dazu = null ; écran Zeit AUS : l'élément de l'hôte, même objet", () => {
    schalterLeserSetzen(() => { throw new Error("karte"); });
    expect(v2ZeitDazu(EL)).toBe(EL); expect(horizont90An()).toBe(false);
    expect(horizont90Dazu({ an: () => { throw new Error("x"); } })).toBe(null);
    expect(horizont90Dazu({ an: () => false })).toBe(null);
    expect(horizont90Dazu({ an: () => "an" })).toBe(null);
    schalterLeserSetzen(() => ({ [ECHT]: "an", [V2_HORIZONT_90]: "an" }));
    expect(v2ZeitDazu(EL)).toBe(EL);
  });
  it("clé seule, monde fiktiv : horizont90An() = false ; avec echte_daten : true", () => {
    schalterLeserSetzen(() => ({ [V2_HORIZONT_90]: "an" })); expect(horizont90An()).toBe(false);
    schalterLeserSetzen(() => ({ [V2_HORIZONT_90]: "an", [ECHT]: "an" })); expect(horizont90An()).toBe(true);
  });
});

describe("② AN : la carte est montée, aucune requête", () => {
  it("sans Wochenplan déposé : mêmes octets que l'hôte, « Spanne nicht gelesen »", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); mitRechten("chefin");
    const k = { ...ZEIT, [ECHT]: "an", [V2_HORIZONT_90]: "an" }; schalterLeserSetzen(() => k);
    let tor = 0; appTorSetzen({ supabase: () => { tor += 1; return {}; } });
    const x = html(v2ZeitDazu(EL));
    const zeit = renderToStaticMarkup(h(ZeitAnsicht, { jetzt: Math.floor(JETZT.getTime() / MS_JE_MINUTE), kopie: false }));
    expect(x).toBe(zeit + renderToStaticMarkup(h(Horizont90Host)) + renderToStaticMarkup(EL));
    expect(x).not.toBe(referenz(k));
    expect(x).toContain("90 Tage (15.12.2026 – 14.03.2027): Spanne nicht gelesen · keine Woche im Wochenplan gelesen");
    expect(x).toContain(KEINE_SCHICHT);
    expect(tor).toBe(0);
  });
  it("deux semaines déposées : la fourchette, la méthode, l'hypothèse, aucune requête", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); mitRechten("chefin");
    schalterLeserSetzen(() => ({ ...ZEIT, [ECHT]: "an", [V2_HORIZONT_90]: "an" }));
    let tor = 0; appTorSetzen({ supabase: () => { tor += 1; return {}; } });
    appStandMelden(zweiWochen());
    const x = renderToStaticMarkup(h(Horizont90Host));
    expect(x).toContain("Spanne je Woche 48 Std. – 81 Std. · über 90 Tage 617,1 Std. – 1041,4 Std.");
    expect(x).toContain("aus 2 gelesenen Wochen (14.12.2026 – 27.12.2026)");
    expect(x).toContain("im Wochenplan gelesen: 2 von 13 Wochen des Zeitraums");
    expect(tor).toBe(0);
  });
  it("Mitarbeiter (sans droit plan) : rien d'autre ; table des droits non lue : « Rechte nicht gelesen »", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); mitRechten("mitarbeiter");
    schalterLeserSetzen(() => ({ ...ZEIT, [ECHT]: "an", [V2_HORIZONT_90]: "an" }));
    appStandMelden(zweiWochen());
    const x = renderToStaticMarkup(h(Horizont90Host)).replace(/<style[\s\S]*?<\/style>/g, "");
    expect(x).toContain("keine Berechtigung für den Wochenplan"); expect(x).not.toMatch(/Spanne je Woche|\d{2}\.\d{2}\.\d{4}/);
    rechteLeeren(); alsProfil("chefin");
    expect(renderToStaticMarkup(h(Horizont90Host))).toContain("90 Tage: nicht gelesen · Rechte nicht gelesen");
  });
});

describe("③ le calcul (pur)", () => {
  it("durée sur des instants Berlin : jour, nuit, nuit du changement d'heure (printemps et automne), heure illisible", () => {
    expect(schichtDauer("2026-12-16", "06:00", "14:00")).toBe(480);
    expect(schichtDauer("2026-12-14", "22:00", "06:00")).toBe(480);
    expect(schichtDauer("2027-03-27", "22:00", "06:00")).toBe(420);
    expect(schichtDauer("2026-10-24", "22:00", "06:00")).toBe(540);
    for (const [d, a, b] of [["2026-12-16", "", "14:00"], ["2026-12-16", "6 Uhr", "14:00"], ["x", "06:00", "14:00"], ["2026-12-16", "25:00", "14:00"]]) expect(schichtDauer(d, a, b)).toBeNull();
  });
  it("fourchette = plus petite et plus grande somme hebdomadaire ; × 90 / 7 ; stornierte exclues ; illisibles comptées", () => {
    const S = [
      { datum: "2026-12-14", von: "22:00", bis: "06:00", posten: 2 }, { datum: "2026-12-16", von: "06:00", bis: "14:00", posten: 3 },
      { datum: "2026-12-17", von: "06:00", bis: "14:00", posten: 5, storniert: true }, { datum: "2026-12-18", von: "", bis: "", posten: 2 },
      { datum: "2026-12-22", von: "08:00", bis: "12:00", posten: 1 }, { datum: "2027-02-01", von: "08:00", bis: "12:00", posten: 9 },
    ];
    const h90 = horizont90({ schichten: S, wochen: ["2026-12-21", "2026-12-14", "2026-12-14", "kaputt"], heute: "2026-12-15" });
    expect(TAGE_90).toBe(90); expect(h90.von).toBe("2026-12-15"); expect(h90.bis).toBe("2027-03-14");
    expect(h90.jeWoche).toEqual([{ montag: "2026-12-14", minuten: 480 * 2 + 480 * 3 }, { montag: "2026-12-21", minuten: 240 }]);
    expect(h90.spanne).toEqual({ min: 240, max: 2400 }); expect(h90.spanne90).toEqual({ min: (240 * 90) / 7, max: (2400 * 90) / 7 });
    expect(h90.ohneUhrzeit).toBe(1); expect(h90.n).toBe(2); expect(h90.imFenster).toBe(2); expect(h90.wochenImFenster).toBe(13);
  });
  it("une semaine déposée sans Schicht compte 0 (lue et vide) ; aucune semaine : pas de fourchette ; sans jour : null", () => {
    expect(horizont90({ schichten: [], wochen: ["2026-12-14"], heute: "2026-12-15" }).spanne).toEqual({ min: 0, max: 0 });
    expect(horizont90({ schichten: [{ datum: "2026-12-16", von: "06:00", bis: "14:00", posten: 2 }], wochen: [], heute: "2026-12-15" }).spanne).toBeNull();
    expect(horizont90({ heute: "x" })).toBeNull();
  });
});

describe("④ le modèle sur des semaines inventées", () => {
  it("la semaine _echtWelt : 81 Std. (4 nuits × 8 Std. × 2 Posten + 8,5 Std. × 2 Posten), Ost avec un poste ouvert compte 2 Posten", () => {
    const d = wochenDaten(echtStand().weeks);
    expect(d.wochen).toEqual(["2026-12-14"]);
    const h1 = horizont90({ ...d, heute: "2026-12-15" });
    expect(h1.jeWoche).toEqual([{ montag: "2026-12-14", minuten: 81 * 60 }]);
    const m = horizont90Modell({ stand: echtStand(), L: LESER, heute: "2026-12-15" });
    expect(m.art).toBe("spanne");
    expect(m.text).toBe("90 Tage (15.12.2026 – 14.03.2027): Spanne je Woche 81 Std. – 81 Std. · über 90 Tage 1041,4 Std. – 1041,4 Std.");
    expect(m.methode).toBe("Methode: kleinste und größte Wochensumme (Dauer der Schicht × Posten im Plan, ohne stornierte Schichten) aus 1 gelesenen Woche (14.12.2026 – 20.12.2026); 90 Tage = Wochenspanne × 90 / 7");
    expect(m.annahme).toBe("Annahme: die kommenden Wochen bleiben in dieser Spanne · im Wochenplan gelesen: 1 von 13 Wochen des Zeitraums");
    expect(m.hinweis).toEqual([KEINE_SCHICHT]);
  });
  it("une Schicht sans heure lisible : nommée à part, pas dans la somme", () => {
    const w = echtWoche(); w.blocks[3].days[3] = { uhrzeit: "später" };
    const m = horizont90Modell({ stand: { weeks: [w] }, L: LESER, heute: "2026-12-15" });
    expect(m.text).toContain("Spanne je Woche 64 Std. – 64 Std.");
    expect(m.hinweis).toEqual([KEINE_SCHICHT, "1 Schicht ohne lesbare Uhrzeit: nicht in der Summe"]);
  });
  it("aucune valeur par Schicht, aucun nom, aucune Baustelle dans le modèle", () => {
    const s = JSON.stringify(horizont90Modell({ stand: zweiWochen(), L: LESER, heute: "2026-12-15" }));
    expect(s).not.toMatch(/MA-0|Person |Nord|Süd|Ost|West|SIPO|SAKRA|e0\d|KW5/);
  });
});

describe("⑤ le texte visible", () => {
  it("0 id, 0 px, 0 select, pas de date ISO, « Std. » jamais « h »", () => {
    for (const m of [horizont90Modell({ stand: zweiWochen(), L: LESER, heute: "2026-12-15" }), horizont90Modell({ stand: null, L: LESER, heute: "2026-12-15" }), null]) {
      const x = renderToStaticMarkup(h(Horizont90Ansicht, { m })).replace(/<style[\s\S]*?<\/style>/g, "");
      expect(x).toContain("data-v2-horizont90"); expect(x).toContain("90 Tage");
      expect(x).not.toMatch(/\d+px|<select|uuid|[0-9a-f]{8}-[0-9a-f]{4}-|\d{4}-\d{2}-\d{2}|Kopie|\d\s?h\b/i);
      expect(x).not.toMatch(/\b(Nord|Süd|Ost|West)\b|MA-0|Person |\be0\d/);
    }
  });
});

describe("⑥ graphe d'import sans paie (noms seulement, la paie n'est jamais ouverte)", () => {
  it("depuis dazu.js et V2ZeitBand.jsx : 0 fichier de paie, 0 fichier de v2/vergleich, la liste exacte du dossier", () => {
    const racine = process.cwd(), rel = (f) => path.relative(racine, f).split(path.sep).join("/");
    const ext = (b) => [b, `${b}.js`, `${b}.jsx`, `${b}.mjs`, path.join(b, "index.js"), path.join(b, "index.jsx")].find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
    const gesehen = new Set(), paie = [];
    const offen = ["src/modules/v2/ansicht/zeit/V2ZeitBand.jsx", "src/modules/v2/ansicht/zeitluecken1220/dazu.js"].map((f) => path.join(racine, f));
    while (offen.length) {
      const f = offen.pop();
      if (gesehen.has(f)) continue;
      gesehen.add(f);
      if (PAIE_NAME.test(rel(f)) || /lohn/i.test(rel(f))) { paie.push(rel(f)); continue; }
      const src = fs.readFileSync(f, "utf8");
      for (const m of src.matchAll(/(?:import|export)\s[^"'`;]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) {
        const s = m[1] || m[2];
        if (!s.startsWith(".")) continue;
        const z = ext(path.resolve(path.dirname(f), s));
        if (z) offen.push(z);
      }
    }
    expect(gesehen.size).toBeGreaterThan(20);
    expect(paie).toEqual([]);
    const D = "src/modules/v2/ansicht/zeitluecken1220/";
    expect([...gesehen].map(rel).filter((x) => x.startsWith(D) && !x.includes("__tests__")).sort()).toEqual(["WissenAm.jsx", "WissenAmHost.jsx", "wissenAm.js", "dazu.js", "folgewoche.js", "Folgewoche.jsx", "gesamtFrisch.js", "GesamtFrisch.jsx", "naechste24.js", "Naechste24.jsx", "planStaende.js", "PlanStaende.jsx", "horizont90.js", "Horizont90.jsx", "variante.js", "Variante.jsx", "vierDaten.js", "VierDaten.jsx"].map((f) => D + f).sort());   // + variante.js, Variante.jsx : lot 5 n°105 (concept:v2_variante_neu_1220)   // + vierDaten.js, VierDaten.jsx : lot 16 n°105 (concept:v2_vier_daten_basis_1220)
    expect([...gesehen].map(rel)).toEqual(expect.arrayContaining(["src/modules/v2/zeit/horizont90.js", "src/modules/v2/personal/lesen/wocheLesen.js", "src/modules/v2/ziel/lesen/wocheEntpacken.js"]));
    expect([...gesehen].map(rel).filter((x) => /(^|\/)supabase\.js$|backendFlag\.js$|src\/modules\/v2\/vergleich\//.test(x))).toEqual([]);
  });
});
