// ============================================================
//  COMPTE 3 · 20.12.2026 · lot concept:v2_gesamt_frisch_1220 (concept §13.1 l. 931 « 13-04 ») — la ligne « Gesamtstand der Quellen »
//  de l'écran Zeit (ansicht/zeitluecken1220/gesamtFrisch.js, GesamtFrisch.jsx, dazu.js ; QuellenBand.jsx n'est PAS modifié).
//  ① clé AUS (absente, « aus », « AN », « true », lecteur qui lève) ou monde fiktiv : v2ZeitDazu = le rendu d'hier, à l'OCTET ;
//  ② AN : la ligne est montée (mêmes octets que l'hôte), « nicht gelesen » sans Wochenplan déposé, 0 requête ;
//  ③ le modèle : jamais « aktuell » si une source critique n'est pas lue, périmée, partielle, non permise ou absente ; toutes lues
//     mais sans durée de validité décidée → « Frische nicht gemessen », jamais « aktuell » ; la liste critique = ZEIGEN du bandeau ;
//  ④ texte visible : 0 id, 0 px, 0 select ; ⑤ graphe d'import sans paie. Données INVENTÉES. UTC et Europe/Berlin.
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
import { gesamtFrischDazu } from "../dazu.js";
import { gesamtFrischModell, gesamtFrischAn, KRITISCH, V2_GESAMT_FRISCH } from "../gesamtFrisch.js";
import { GesamtFrischAnsicht, GesamtFrischHost } from "../GesamtFrisch.jsx";
import { FELD_JE_QUELLE } from "../../../anschluss/quellenZeit.js";
import { QUELLEN } from "../../../anschluss/quellen.js";

const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|^src\/__tests__\/(?:[^/]+\/)*[^/]*lohn[^/]*\/|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
const ECHT = "concept:v2_echte_daten_1217";
const ZEIT = { [V2_ECRAN_ZEIT]: "an", [ZEIT_GENAU_SCHLUESSEL]: "an" };
const JETZT = new Date("2026-12-20T11:00:00Z");   // = 12:00 Berlin
const EL = h("div", { "data-host": "" }, "Wochenplan");
const html = (x) => renderToStaticMarkup(h(Fragment, null, x));
const alsProfil = (drole) => akteurLeserSetzen(() => ({ name: "", rolle: drole, drole }));
afterEach(() => { schalterLeserSetzen(null); _appTorLeeren(); akteurLeserSetzen(null); vi.useRealTimers(); });

/** La référence, calculée dans CE processus à chaque appel : v2ZeitDazu(EL) avec la MÊME carte de clés, mais SANS aucune clé des
 *  lots Zeit 1220 (clé absente = la prod). Jamais une copie du rendu ni une empreinte figée. Le lecteur de clés est remis ensuite. */
const ZEIT_LOTS_1220 = ["concept:v2_wissen_am_1220", "concept:v2_vergleich_folgewoche_1220", "concept:v2_gesamt_frisch_1220"];
function referenz(karte) {
  const ohne = Object.fromEntries(Object.entries(karte).filter(([s]) => !ZEIT_LOTS_1220.includes(s)));
  schalterLeserSetzen(() => ohne);
  try { return html(v2ZeitDazu(EL)); } finally { schalterLeserSetzen(() => karte); }
}

describe("① clé AUS ou monde fiktiv : l'écran Zeit d'hier, à l'octet", () => {
  const varianten = [{}, { [V2_GESAMT_FRISCH]: "aus" }, { [V2_GESAMT_FRISCH]: "AN" }, { [V2_GESAMT_FRISCH]: "true" }];
  for (const welt of [{ [ECHT]: "an" }, {}]) {
    for (const v of varianten) {
      it(`${welt[ECHT] ? "echt" : "fiktiv"} · ${JSON.stringify(v)}`, () => {
        vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); alsProfil("chefin");
        const k = { ...ZEIT, ...welt, ...v, [V2_ZEIT_SCHNITT]: "an", "concept:v2_zeit_audit13_1219": "an" };
        schalterLeserSetzen(() => k);
        let tor = 0; appTorSetzen({ supabase: () => { tor += 1; return {}; } });
        expect(html(v2ZeitDazu(EL))).toBe(referenz(k));
        expect(tor).toBe(0);
      });
    }
  }
  it("fiktiv, clé AN : rien de plus", () => {
    const k = { ...ZEIT, [V2_GESAMT_FRISCH]: "an" }; schalterLeserSetzen(() => k);
    const x = html(v2ZeitDazu(EL));
    expect(x).toBe(referenz(k)); expect(x).not.toContain("data-v2-gesamt-frisch");
  });
  it("lecteur de clés qui lève, ou clé fausse : dazu = null ; écran Zeit AUS : l'élément de l'hôte, même objet", () => {
    schalterLeserSetzen(() => { throw new Error("karte"); });
    expect(v2ZeitDazu(EL)).toBe(EL); expect(gesamtFrischAn()).toBe(false);
    expect(gesamtFrischDazu({ an: () => { throw new Error("x"); } })).toBe(null);
    expect(gesamtFrischDazu({ an: () => false })).toBe(null);
    schalterLeserSetzen(() => ({ [ECHT]: "an", [V2_GESAMT_FRISCH]: "an" }));
    expect(v2ZeitDazu(EL)).toBe(EL);
  });
  it("clé seule, monde fiktiv : gesamtFrischAn() = false", () => {
    schalterLeserSetzen(() => ({ [V2_GESAMT_FRISCH]: "an" })); expect(gesamtFrischAn()).toBe(false);
    schalterLeserSetzen(() => ({ [V2_GESAMT_FRISCH]: "an", [ECHT]: "an" })); expect(gesamtFrischAn()).toBe(true);
  });
});

describe("② AN : la ligne est montée, « nicht gelesen » sans Wochenplan déposé, aucune requête", () => {
  it("mêmes octets que l'hôte", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); alsProfil("chefin");
    const k = { ...ZEIT, [ECHT]: "an", [V2_GESAMT_FRISCH]: "an" }; schalterLeserSetzen(() => k);
    let tor = 0; appTorSetzen({ supabase: () => { tor += 1; return {}; } });
    const x = html(v2ZeitDazu(EL));
    const zeit = renderToStaticMarkup(h(ZeitAnsicht, { jetzt: Math.floor(JETZT.getTime() / MS_JE_MINUTE), kopie: false }));
    expect(x).toBe(zeit + renderToStaticMarkup(h(GesamtFrischHost)) + renderToStaticMarkup(EL));
    expect(x).not.toBe(referenz(k));
    expect(x).toContain("data-v2-gesamt-frisch"); expect(x).toContain("Gesamtstand: nicht gelesen"); expect(x).toContain('data-frisch="nein"');
    expect(x).not.toMatch(/Gesamtstand: aktuell|Kopie/);
    expect(tor).toBe(0);
  });
});

// -- le modèle ------------------------------------------------------------------------------------------------
const T = Math.floor(Date.UTC(2026, 11, 15, 7, 30) / 60000);
const ALLE = { gelesen: true, darf: { plan: true, antraege: true, verwaltung: true, personalakte: true, fuhrpark: true, unterkunft: true, material: true } };
const zeitenAlle = (t = T) => Object.fromEntries([...new Set(Object.values(FELD_JE_QUELLE).flat())].map((f) => [f, t]));
const standAlle = (ohne = []) => QUELLEN.filter((x) => !ohne.includes(x.name)).map((x) => ({ quelle: x.name, stand: "gelesen" }));
const wochen = [{ monday: "2026-12-07T11:00:00.000Z" }, { monday: "2026-12-14T11:00:00.000Z" }, { monday: "2026-12-21T11:00:00.000Z" }];
const qv = (ohne = []) => ({ a: { stand: standAlle(ohne) }, von: "2026-12-14" });
const dauer = Object.fromEntries(KRITISCH.map((n) => [n, 24 * 60]));
const M = (o = {}) => gesamtFrischModell({ q: qv(), stand: { weeks: wochen }, L: ALLE, zeiten: zeitenAlle(), jetzt: T + 60, maxAlter: dauer, ...o });

describe("③ le modèle : jamais « aktuell » à tort", () => {
  it("tout lu, durées décidées, dans la durée → aktuell", () => {
    const m = M(); expect(m.art).toBe("aktuell"); expect(m.frisch).toBe(true);
    expect(m.text).toBe("Gesamtstand: aktuell · alle kritischen Quellen gelesen, alle innerhalb ihrer Gültigkeit");
  });
  it("tout lu mais SANS durée de validité décidée → gelesen_ohne_dauer, jamais « aktuell »", () => {
    const m = M({ maxAlter: {} });
    expect(m.art).toBe("gelesen_ohne_dauer"); expect(m.frisch).toBe(false);
    expect(m.text).toBe(`Gesamtstand: alle kritischen Quellen gelesen · Gültigkeitsdauer nicht festgelegt für ${KRITISCH.length} von ${KRITISCH.length} Quellen: Frische nicht gemessen`);
    expect(m.text).not.toMatch(/Gesamtstand: aktuell/);
  });
  it("une durée décidée pour une partie seulement → compte exact des sources sans durée", () => {
    const m = M({ maxAlter: { [KRITISCH[0]]: 1440 } });
    expect(m.ohneDauer).toHaveLength(KRITISCH.length - 1); expect(m.art).toBe("gelesen_ohne_dauer");
  });
  it("une source critique non lue (absente de la lecture) → nicht aktuell, nommée", () => {
    const m = M({ q: qv(["Verfügbarkeit"]) });
    expect(m.art).toBe("nicht_aktuell"); expect(m.frisch).toBe(false); expect(m.schlecht).toContain("Verfügbarkeit");
    expect(m.text).toBe("Gesamtstand: nicht aktuell · Nicht aktuell: Verfügbarkeit");
  });
  it("une source critique périmée (plus vieille que sa durée) → nicht aktuell", () => {
    const m = M({ jetzt: T + 25 * 60 });
    expect(m.art).toBe("nicht_aktuell"); expect(m.schlecht.length).toBeGreaterThan(0);
    expect(m.schlecht.every((n) => KRITISCH.includes(n))).toBe(true);
  });
  it("Wochenplan sans Vorwoche/Folgewoche lues (teilweise) → nicht aktuell", () => {
    const m = M({ stand: { weeks: [wochen[1]] } });
    expect(m.art).toBe("nicht_aktuell"); expect(m.schlecht).toContain("Wochenplan");
  });
  it("profil sans droit sur une source critique (nicht erlaubt) → nicht aktuell", () => {
    const m = M({ L: { gelesen: true, darf: { plan: true } } });
    expect(m.art).toBe("nicht_aktuell");
  });
  it("aucune source lue du tout → nicht aktuell, toutes nommées ; sans lecture ou sans heure : null", () => {
    const m = M({ q: { a: { stand: [] }, von: "2026-12-14" } });
    expect(m.art).toBe("nicht_aktuell"); expect(m.schlecht).toEqual([...KRITISCH]);
    expect(M({ q: null })).toBeNull(); expect(M({ jetzt: undefined })).toBeNull(); expect(M({ q: {} })).toBeNull();
  });
});

describe("③bis la liste critique = celle du bandeau (ZEIGEN)", () => {
  it("QuellenBand.jsx porte exactement la définition recopiée ; la liste n'est pas vide, sans doublon", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/v2/anschluss/QuellenBand.jsx"), "utf8");
    expect(src).toContain('const ZEIGEN = [...pflichtQuellen(["personal"]), "Verfügbarkeit", "Mitarbeiter-Dokumente", "Schulungen"];');
    expect(KRITISCH.length).toBeGreaterThan(3); expect(new Set(KRITISCH).size).toBe(KRITISCH.length);
    expect(KRITISCH).toContain("Wochenplan");
  });
});

describe("④ le texte visible", () => {
  it("la ligne : 0 id, 0 px, 0 select, pas de date ISO, aucun 0 inventé", () => {
    for (const m of [M(), M({ maxAlter: {} }), M({ q: qv(["Schulungen"]) }), null]) {
      const x = renderToStaticMarkup(h(GesamtFrischAnsicht, { m })).replace(/<style[\s\S]*?<\/style>/g, "");
      expect(x).toContain("data-v2-gesamt-frisch"); expect(x).toContain("Gesamtstand");
      expect(x).not.toMatch(/\d+px|<select|uuid|[0-9a-f]{8}-[0-9a-f]{4}-|\d{4}-\d{2}-\d{2}|Kopie/i);
    }
    expect(renderToStaticMarkup(h(GesamtFrischAnsicht, { m: null }))).toContain("Gesamtstand: nicht gelesen");
    expect(renderToStaticMarkup(h(GesamtFrischAnsicht, { m: M() }))).toContain('data-frisch="ja"');
  });
});

describe("⑤ graphe d'import sans paie (noms seulement, la paie n'est jamais ouverte)", () => {
  it("depuis dazu.js et V2ZeitBand.jsx : 0 fichier de paie, 0 fichier de v2/vergleich", () => {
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
    expect([...gesehen].map(rel).filter((x) => /(^|\/)supabase\.js$|backendFlag\.js$|src\/modules\/v2\/vergleich\//.test(x))).toEqual([]);
  });
});
