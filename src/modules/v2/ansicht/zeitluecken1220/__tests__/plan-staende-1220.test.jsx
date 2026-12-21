// ============================================================
//  COMPTE 3 · 20.12.2026 · lot concept:v2_plan_staende_1220 (concept §13.1 l. 934 « 13-07 ») — la carte « Plan in 30 Tagen » de
//  l'écran Zeit (zeit/planStaende1220.js, ansicht/zeitluecken1220/planStaende.js, PlanStaende.jsx, dazu.js).
//  ① clé AUS (absente, « aus », « AN », « true », lecteur qui lève) ou monde fiktiv : v2ZeitDazu = la RÉFÉRENCE calculée dans ce
//     processus (même carte, clés des lots Zeit 1220 ABSENTES), à l'OCTET ; identité (toBe) ;
//  ② AN : la carte est montée (mêmes octets que l'hôte), 0 requête ; ③ les trois états séparés, chacun « nicht gelesen » avec sa
//     raison, jamais 0, jamais additionnés ; les semaines du créneau déposées ou non ; ④ texte visible ; ⑤ graphe sans paie.
//  Données INVENTÉES (_echtWelt.js). UTC et Europe/Berlin.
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
import { ZEIT_GENAU_SCHLUESSEL, PLAN_STAENDE, planStaende } from "../../../zeit/genau.js";
import { MS_JE_MINUTE } from "../../../kern/zeit.js";
import { appStandMelden, _appStandLeeren } from "../../../anschluss/appStand.js";
import { echtStand } from "../../../anschluss/__tests__/_echtWelt.js";
import { alsProfil as mitRechten, rechteLeeren } from "../../../anschluss/__tests__/_rechte.js";
import { planStaende30, montagDes, TAGE_30, GRUND_STAND, GRUND_ANNAHME, STAENDE_30 } from "../../../zeit/planStaende1220.js";
import { planStaendeDazu } from "../dazu.js";
import { planStaendeModell, planStaendeAn, V2_PLAN_STAENDE } from "../planStaende.js";
import { PlanStaendeAnsicht, PlanStaendeHost } from "../PlanStaende.jsx";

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
const ZEIT_LOTS_1220 = ["concept:v2_wissen_am_1220", "concept:v2_vergleich_folgewoche_1220", "concept:v2_gesamt_frisch_1220", "concept:v2_naechste_24_std_1220", V2_PLAN_STAENDE];
function referenz(karte) {
  const ohne = Object.fromEntries(Object.entries(karte).filter(([s]) => !ZEIT_LOTS_1220.includes(s)));
  schalterLeserSetzen(() => ohne);
  try { return html(v2ZeitDazu(EL)); } finally { schalterLeserSetzen(() => karte); }
}

describe("① clé AUS ou monde fiktiv : l'écran Zeit de la prod, à l'octet", () => {
  const varianten = [{}, { [V2_PLAN_STAENDE]: "aus" }, { [V2_PLAN_STAENDE]: "AN" }, { [V2_PLAN_STAENDE]: "true" }];
  for (const welt of [{ [ECHT]: "an" }, {}]) {
    for (const v of varianten) {
      it(`${welt[ECHT] ? "echt" : "fiktiv"} · ${JSON.stringify(v)}`, () => {
        vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); alsProfil("chefin");
        const k = { ...ZEIT, ...welt, ...v, [V2_ZEIT_SCHNITT]: "an", "concept:v2_zeit_audit13_1219": "an" };
        schalterLeserSetzen(() => k);
        let tor = 0; appTorSetzen({ supabase: () => { tor += 1; return {}; } });
        const x = html(v2ZeitDazu(EL));
        expect(x).toBe(referenz(k));
        expect(x).not.toContain("data-v2-plan-staende");
        expect(tor).toBe(0);
      });
    }
  }
  it("AUS avec la semaine déposée : toujours la référence, à l'octet", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); mitRechten("chefin");
    const k = { ...ZEIT, [ECHT]: "an" }; schalterLeserSetzen(() => k);
    appStandMelden(echtStand());
    expect(html(v2ZeitDazu(EL))).toBe(referenz(k));
  });
  it("fiktiv, clé AN : rien de plus", () => {
    const k = { ...ZEIT, [V2_PLAN_STAENDE]: "an" }; schalterLeserSetzen(() => k);
    const x = html(v2ZeitDazu(EL));
    expect(x).toBe(referenz(k)); expect(x).not.toContain("data-v2-plan-staende");
  });
  it("lecteur de clés qui lève, ou clé fausse : dazu = null ; écran Zeit AUS : l'élément de l'hôte, même objet", () => {
    schalterLeserSetzen(() => { throw new Error("karte"); });
    expect(v2ZeitDazu(EL)).toBe(EL); expect(planStaendeAn()).toBe(false);
    expect(planStaendeDazu({ an: () => { throw new Error("x"); } })).toBe(null);
    expect(planStaendeDazu({ an: () => false })).toBe(null);
    expect(planStaendeDazu({ an: () => "an" })).toBe(null);
    schalterLeserSetzen(() => ({ [ECHT]: "an", [V2_PLAN_STAENDE]: "an" }));
    expect(v2ZeitDazu(EL)).toBe(EL);
  });
  it("clé seule, monde fiktiv : planStaendeAn() = false ; avec echte_daten : true", () => {
    schalterLeserSetzen(() => ({ [V2_PLAN_STAENDE]: "an" })); expect(planStaendeAn()).toBe(false);
    schalterLeserSetzen(() => ({ [V2_PLAN_STAENDE]: "an", [ECHT]: "an" })); expect(planStaendeAn()).toBe(true);
  });
  it("planStaende de genau.js et le 30 j de l'écran Zeit : inchangés (appelés sans données, comme hier) ; mêmes trois états", () => {
    expect(STAENDE_30).toEqual(PLAN_STAENDE); expect(Object.keys(STAENDE_30)).toEqual(Object.keys(PLAN_STAENDE));
    expect(planStaende([]).zeilen.map((z) => z.text)).toEqual(["veröffentlichter Plan: nicht gemessen", "Planentwurf: nicht gemessen", "Annahme: nicht gemessen"]);
  });
});

describe("② AN : la carte est montée, aucune requête", () => {
  it("sans Wochenplan déposé : mêmes octets que l'hôte, 0 von 5 Wochen gelesen", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); mitRechten("chefin");
    const k = { ...ZEIT, [ECHT]: "an", [V2_PLAN_STAENDE]: "an" }; schalterLeserSetzen(() => k);
    let tor = 0; appTorSetzen({ supabase: () => { tor += 1; return {}; } });
    const x = html(v2ZeitDazu(EL));
    const zeit = renderToStaticMarkup(h(ZeitAnsicht, { jetzt: Math.floor(JETZT.getTime() / MS_JE_MINUTE), kopie: false }));
    expect(x).toBe(zeit + renderToStaticMarkup(h(PlanStaendeHost)) + renderToStaticMarkup(EL));
    expect(x).not.toBe(referenz(k));
    expect(x).toContain("Plan in 30 Tagen (15.12.2026 – 13.01.2027): 0 von 5 Wochen im Wochenplan gelesen · Stand je Woche nicht gelesen");
    expect(tor).toBe(0);
  });
  it("avec la semaine déposée : 1 von 5 Wochen, les trois états « nicht gelesen »", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); mitRechten("chefin");
    schalterLeserSetzen(() => ({ ...ZEIT, [ECHT]: "an", [V2_PLAN_STAENDE]: "an" }));
    let tor = 0; appTorSetzen({ supabase: () => { tor += 1; return {}; } });
    appStandMelden(echtStand());
    const x = renderToStaticMarkup(h(PlanStaendeHost));
    expect(x).toContain("1 von 5 Wochen im Wochenplan gelesen");
    expect(x).toContain("Woche 14.12.2026 – 20.12.2026: gelesen · veröffentlicht oder Entwurf: nicht gelesen");
    expect(x).toContain("Woche 21.12.2026 – 27.12.2026: nicht gelesen");
    for (const n of Object.values(PLAN_STAENDE)) expect(x).toContain(`${n}: nicht gelesen`);
    expect(tor).toBe(0);
  });
  it("Mitarbeiter (sans droit plan) : rien d'autre ; table des droits non lue : « Rechte nicht gelesen »", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); mitRechten("mitarbeiter");
    schalterLeserSetzen(() => ({ ...ZEIT, [ECHT]: "an", [V2_PLAN_STAENDE]: "an" }));
    appStandMelden(echtStand());
    const x = renderToStaticMarkup(h(PlanStaendeHost)).replace(/<style[\s\S]*?<\/style>/g, "");
    expect(x).toContain("keine Berechtigung für den Wochenplan"); expect(x).not.toMatch(/Woche \d|\d{2}\.\d{2}\.\d{4}/);
    rechteLeeren(); alsProfil("chefin");
    expect(renderToStaticMarkup(h(PlanStaendeHost))).toContain("Plan in 30 Tagen: nicht gelesen · Rechte nicht gelesen");
  });
});

describe("③ les trois états, séparés, jamais lus à tort", () => {
  it("créneau de 30 jours exactement ; les semaines qui le touchent, du lundi au dimanche", () => {
    const p = planStaende30({ weeks: [], heute: "2026-12-15" });
    expect(TAGE_30).toBe(30); expect(p.von).toBe("2026-12-15"); expect(p.bis).toBe("2027-01-13");
    expect(p.wochen.map((w) => w.von)).toEqual(["2026-12-14", "2026-12-21", "2026-12-28", "2027-01-04", "2027-01-11"]);
    expect(p.wochen.every((w) => w.gelesen === false)).toBe(true); expect(p.gelesen).toBe(0);
    expect(montagDes("2026-12-20")).toBe("2026-12-14"); expect(montagDes("2026-12-21")).toBe("2026-12-21");
    expect(planStaende30({ weeks: null, heute: "x" })).toBeNull();
  });
  it("chaque état « nicht gelesen » avec sa raison ; jamais 0, jamais une somme", () => {
    const p = planStaende30({ weeks: echtStand().weeks, heute: "2026-12-15" });
    expect(p.gelesen).toBe(1);
    expect(p.staende).toEqual([
      { stand: "veroeffentlicht", name: "veröffentlichter Plan", wert: "nicht gelesen", grund: GRUND_STAND },
      { stand: "entwurf", name: "Planentwurf", wert: "nicht gelesen", grund: GRUND_STAND },
      { stand: "annahme", name: "Annahme", wert: "nicht gelesen", grund: GRUND_ANNAHME },
    ]);
    const m = planStaendeModell({ stand: echtStand(), L: { gelesen: true, darf: { plan: true } }, heute: "2026-12-15" });
    expect(m.art).toBe("teilweise");
    expect(m.staende.map((s) => s.text)).toEqual([
      `veröffentlichter Plan: nicht gelesen (${GRUND_STAND}) · Std. nicht gemessen`,
      `Planentwurf: nicht gelesen (${GRUND_STAND}) · Std. nicht gemessen`,
      `Annahme: nicht gelesen (${GRUND_ANNAHME}) · Std. nicht gemessen`,
    ]);
    expect(JSON.stringify(m)).not.toMatch(/Summe|gesamt|: 0 Std\./i);
  });
  it("toutes les semaines déposées → « wochen_gelesen », l'état reste « nicht gelesen »", () => {
    const weeks = ["2026-12-14", "2026-12-21", "2026-12-28", "2027-01-04", "2027-01-11"].map((d) => ({ monday: `${d}T11:00:00.000Z` }));
    const m = planStaendeModell({ stand: { weeks }, L: { gelesen: true, darf: { plan: true } }, heute: "2026-12-15" });
    expect(m.art).toBe("wochen_gelesen"); expect(m.text).toContain("5 von 5 Wochen"); expect(m.text).toContain("Stand je Woche nicht gelesen");
  });
});

describe("④ le texte visible", () => {
  it("0 id, 0 px, 0 select, pas de date ISO, dates TT.MM.JJJJ", () => {
    const L = { gelesen: true, darf: { plan: true } };
    for (const m of [planStaendeModell({ stand: echtStand(), L, heute: "2026-12-15" }), planStaendeModell({ stand: null, L, heute: "2026-12-15" }), null]) {
      const x = renderToStaticMarkup(h(PlanStaendeAnsicht, { m })).replace(/<style[\s\S]*?<\/style>/g, "");
      expect(x).toContain("data-v2-plan-staende"); expect(x).toContain("Plan in 30 Tagen");
      expect(x).not.toMatch(/\d+px|<select|uuid|[0-9a-f]{8}-[0-9a-f]{4}-|\d{4}-\d{2}-\d{2}|Kopie|KW51|\d\s?h\b/i);
    }
  });
});

describe("⑤ graphe d'import sans paie (noms seulement, la paie n'est jamais ouverte)", () => {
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
    expect([...gesehen].map(rel)).toContain("src/modules/v2/zeit/planStaende1220.js");
    expect([...gesehen].map(rel).filter((x) => /(^|\/)supabase\.js$|backendFlag\.js$|src\/modules\/v2\/vergleich\//.test(x))).toEqual([]);
  });
});
