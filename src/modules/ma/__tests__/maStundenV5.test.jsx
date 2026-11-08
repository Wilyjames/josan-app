// d-1 · MA v22 « Stunden v5 » (07.11.2026, B.dispo) — banc de la logique et de l'écran.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";

vi.mock("../../abschluss/repository.js", () => ({
  abschlussRepository: { istGeschlossen: vi.fn(async (m) => m === "2026-10") },
}));

const L = await import("../maStundenV5Logik.js");
const { default: MaStundenV5, TagBlatt } = await import("../MaStundenV5.jsx");


const JETZT = new Date(2026, 10, 7, 12, 0);   // Sa 07.11.2026 12:00
const ein = (tag, extra = {}) => ({
  wi: 0, block: 0, tag: 0, baustelle: "BS-021", funktion: "200", von: "07:00", bis: "15:30", net: 480,
  date: new Date(2026, 10, tag), sp: { echt: 480, istZeit: false, abrechnung: null, gemessen: true, von: "07:00", bis: "15:30" }, ...extra,
});

describe("maStundenV5Logik · la source de chaque ligne, dans l'ordre de la paie", () => {
  it("① abgerechnet passe avant Ist, Ist avant relevé à prüfen, relevé avant plan", () => {
    expect(L.quelleVon({ sp: { abrechnung: { minuten: 1 }, istZeit: true, gemessen: true } }, null, false, false)).toBe("korr");
    expect(L.quelleVon({ sp: { istZeit: true, gemessen: true } }, { von: "7", bis: "8", abgleich: "offen" }, false, false)).toBe("ist");
    expect(L.quelleVon({ sp: { istZeit: false, gemessen: true } }, { von: "07:05", bis: "16:00", abgleich: "offen" }, false, false)).toBe("pruef");
    expect(L.quelleVon({ sp: { istZeit: false, gemessen: true } }, null, false, false)).toBe("plan");
  });
  it("② un Befund pas encore lu ne fabrique pas « Ist fehlt »", () => {
    expect(L.quelleVon({ sp: { gemessen: false } }, null, false, false)).toBe("offen");
    expect(L.istFehltZahl({ geleistet: [{ quelle: "offen", imZeitraum: true }, { quelle: "plan", imZeitraum: true }] })).toBe(1);
  });
  it("③ le futur est « geplant », aujourd'hui « läuft heute »", () => {
    expect(L.quelleVon({ sp: {} }, null, true, false)).toBe("geplant");
    expect(L.quelleVon({ sp: {} }, null, true, true)).toBe("heute");
  });
  it("④ la marque se lit comme lib/lohn.js : st, sinon abgleich", () => {
    expect(L.releveMarke({ st: "ok", abgleich: "offen" })).toBe("ok");
    expect(L.releveMarke({ abgleich: " ok " })).toBe("ok");
    expect(L.releveMarke(null)).toBe("");
  });
  it("⑤ zeileVon : la plage, la nuit, la correction du Lohn-Manager", () => {
    const r = L.zeileVon(ein(5, { von: "22:00", bis: "06:00", sp: { echt: 540, istZeit: true, gemessen: true, von: "22:00", bis: "06:00", abrechnung: { minuten: 540, label: "Lohnbuchhaltung", text: "Ende laut LN" } } }), { jetzt: JETZT });
    expect(r.quelle).toBe("korr");
    expect(r.nacht).toBe(true);
    expect(r.korr).toEqual({ net: 540, grund: "Ende laut LN", von: "Lohnbuchhaltung" });
    expect(r.wt).toBe("Do");
    expect(r.tm).toBe("05.11.");
  });
  it("⑥ mois, sommes, semaines ISO", () => {
    const z = L.stundenZeilen({ geleistet: [ein(2), ein(3)], geplant: [ein(10)] }, { jetzt: JETZT });
    expect(z.geleistet.map((r) => r.tm)).toEqual(["03.11.", "02.11."]);
    expect(L.monatSumme(z, "2026-11", JETZT)).toEqual({ net: 960, n: 2, plan: 480 });
    expect(L.monateFuer(z, JETZT)).toEqual(["2026-11"]);
    expect(L.kwVon("2026-11-02")).toBe(45);
    expect(L.kwVon("2026-01-05")).toBe(2);
    const ws = L.wochenBalken([{ monday: "2026-11-02", net: 600, plan: 300 }], JETZT);
    expect(ws[0]).toMatchObject({ kw: 45, v: 600, plan: 300, cur: true });
  });
  it("⑦ la géométrie reste dans le cadre, même au-delà de 48 h", () => {
    const g = L.balkenGeometrie([{ v: 70 * 60, plan: 0 }, { v: 0, plan: 10 * 60 }]);
    for (const b of g.balken) { expect(b.yp).toBeGreaterThanOrEqual(16); expect(b.x + b.w).toBeLessThanOrEqual(320); }
  });
});

describe("MJ-D1 (C.rel-dt 07.11) · les mois suivent le Zeitraum FIXE (W1-i · Audit 03-H1/03-M4)", () => {
  // Zeitraum « seit 07.09. » : un Einsatz d'août (hors Zeitraum), deux de septembre et un de novembre (dedans).
  const aug = ein(1, { date: new Date(2026, 7, 20) }), sep1 = ein(1, { date: new Date(2026, 8, 8) }), sep2 = ein(1, { date: new Date(2026, 8, 9) }), nov = ein(2);
  const teil = { geleistet: [aug, sep1, sep2, nov], imZeitraum: [sep1, sep2, nov], geplant: [] };
  const z = L.stundenZeilen(teil, { jetzt: JETZT });
  it("⑫ aucun mois d'avant le Zeitraum : ni dans la navigation, ni dans la vue Monat, ni dans un héros", () => {
    expect(L.monateFuer(z, JETZT)).toEqual(["2026-09", "2026-11"]);
    expect(L.monateImZeitraum(z).map((m) => [m.mk, m.n, m.net])).toEqual([["2026-11", 1, 480], ["2026-09", 2, 960]]);
    expect(L.monatSumme(z, "2026-08", JETZT)).toEqual({ net: 0, n: 0, plan: 0 });
    expect(L.geleistetImMonat(z, "2026-09", JETZT)).toHaveLength(2);
  });
  it("⑬ le mois courant garde la règle de l'ancien héros (teil.geleistet du mois)", () => {
    const nov0 = ein(1);   // fini, ce mois-ci, mais hors imZeitraum (Zeitraum fictif plus court)
    const zz = L.stundenZeilen({ geleistet: [nov0], imZeitraum: [], geplant: [] }, { jetzt: JETZT });
    expect(L.monatSumme(zz, "2026-11", JETZT).n).toBe(1);
    expect(L.monateImZeitraum(zz)).toEqual([]);
  });
  it("⑭ m-D2 : « Ist-Zeit fehlt » ne compte ni un mois clos ni un jour d'avant le Zeitraum", () => {
    const zz = { geleistet: [{ quelle: "plan", imZeitraum: true, mk: "2026-10" }, { quelle: "plan", imZeitraum: true, mk: "2026-11" }, { quelle: "plan", imZeitraum: false, mk: "2026-08" }] };
    expect(L.istFehltZahl(zz, { jetzt: JETZT })).toBe(2);
    expect(L.istFehltZahl(zz, { zu: { "2026-10": true }, jetzt: JETZT })).toBe(1);
  });
});

describe("MaStundenV5 · l'écran", () => {
  const teil = { geleistet: [ein(2), ein(3, { sp: { echt: 480, istZeit: true, gemessen: true, von: "07:00", bis: "15:30", abrechnung: null } })], geplant: [ein(10)] };
  const urlaub = { jahr: 2026, anspruch: 24, genommen: 13, gebucht: 14, verdraengt: 1, uebertrag: 0, rest: 11, saldo: 210, gutschrift: 960, vertragH: 40, kontoLabel: "8 abgeschlossene Wochen" };
  const html = (p) => renderToStaticMarkup(<MaStundenV5 teil={teil} urlaub={urlaub} jetzt={JETZT} {...p}/>);

  it("⑧ héros, compteurs, Verlauf, Urlaub — dans l'ordre de la maquette", () => {
    const h = html({ proWoche: [{ monday: "2026-11-02", net: 960, plan: 0 }], gesamt: { label: "seit 14.09.", net: 960 } });
    expect(h).toMatch(/<h2>16:00 <small>h<\/small><\/h2>/);
    expect(h).toContain("+3:30 h");
    expect(h).toMatch(/seit 14\.09\.: 16:00 h/);
    const ordre = ["s5-hero", "s5-kpis", "ma-stunden-graph", "mitarbeiter-stunden-verlauf", "mitarbeiter-stunden-urlaub"].map((k) => h.indexOf(k));
    expect(ordre.every((x, i) => x > 0 && (i === 0 || x > ordre[i - 1]))).toBe(true);
    expect([...h.matchAll(/data-quelle="([a-z]+)"/g)].map((m) => m[1])).toEqual(["geplant", "ist", "plan"]);
    expect(h).toMatch(/data-testid="ma-stunden-kpi-fehlt"[^>]*>.*?<b>1<\/b>/);
    expect(h).toContain(L.QUELLE.plan[0]);
  });

  it("⑨ Nur-Ansicht (onUrlaub null) : pas de « Urlaub beantragen » ; sinon le bouton est là", () => {
    expect(html({})).not.toContain("ma-stunden-urlaub-beantragen");
    expect(html({ onUrlaub: () => {} })).toContain("ma-stunden-urlaub-beantragen");
  });

  it("⑩ feuille du jour : Ist fehlt → « Zeiten erfassen » ; mois clos → aucune correction ; corrigé → abgerechnet en dernier", () => {
    const z = L.stundenZeilen(teil, { jetzt: JETZT });
    const fehlt = z.geleistet.find((r) => r.quelle === "plan");
    const a = renderToStaticMarkup(<TagBlatt r={fehlt} zu={false} onClose={() => {}} onZuSchicht={() => {}}/>);
    expect(a).toContain("Ist-Zeit fehlt. Bis dahin zählt der Plan.");
    expect(a).toContain("ma-stunden-erfassen");
    const b = renderToStaticMarkup(<TagBlatt r={fehlt} zu onClose={() => {}} onZuSchicht={() => {}}/>);
    expect(b).toContain("ma-stunden-monat-zu");
    expect(b).not.toContain("Bis dahin");   // m-D2 : un mois clos ne promet plus rien
    expect(b).toContain("Der Monat ist abgeschlossen: es zählt der Plan.");
    expect(b).not.toContain("ma-stunden-erfassen");
    const korr = L.zeileVon(ein(4, { sp: { echt: 540, istZeit: true, gemessen: true, von: "07:00", bis: "17:10", abrechnung: { minuten: 540, label: "Lohnbuchhaltung", text: "Ende laut LN 16:45" } } }), { jetzt: JETZT });
    const c = renderToStaticMarkup(<TagBlatt r={korr} zu={false} onClose={() => {}} onZuSchicht={() => {}}/>);
    expect(c).toMatch(/<div class="on"><small>Abgerechnet<\/small><b>9:00 h<\/b>/);
    expect(c).not.toContain("Im Plan öffnen");
  });

  it("⑮ W3b : les couleurs des soldes viennent de MaStunden (jeton du thème, kvFarbe) et sont appliquées", () => {
    const h = html({ urlaub: { ...urlaub, restStil: { color: "var(--green)" }, saldoStil: { color: "#c00" },
      saldoWert: <b data-testid="saldo-app" style={{ color: "#c00" }}>−1:00 h</b> } });
    expect(h).toContain('data-testid="saldo-app"');
    expect(h.match(/style="color:var\(--green\)"/g)).toHaveLength(2);   // KPI Resturlaub + ligne Resturlaub
    expect(h).toMatch(/data-testid="ma-stunden-kpi-konto"[\s\S]*?<b style="color:#c00">/);
    const src = readFileSync(join(process.cwd(), "src/modules/ma/MaStundenV5.jsx"), "utf8");
    expect(src).not.toMatch(/var\(--green,/);   // aucune valeur claire figée derrière le jeton
  });

  it("⑪ aucun calcul de paie dans le module (le reflet vient de MaStunden)", () => {
    const src = readFileSync(join(process.cwd(), "src/modules/ma/MaStundenV5.jsx"), "utf8") + readFileSync(join(process.cwd(), "src/modules/ma/maStundenV5Logik.js"), "utf8");
    const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    expect(code).not.toMatch(/\b(istEinsatz|spiegelFuer|netMinutes|lohnVoll|urlaubRest)\b/);
    expect(src).not.toMatch(/z-index/);
  });
});

// ------------------------------------------------------------
//  MJ-D3 (C.rel-dt 9etj, 08.11) — les rouges de Stunden v5 en SOMBRE.
//  « var(--red,#B42318) » : --red n'existe nulle part, le repli en dur
//  s'appliquait aussi en sombre (2,43:1 sur « Ist-Zeit fehlt »,
//  « Jetzt nachtragen › », « Vertrag 40 h/Woche »). La sonde résout chaque
//  couleur rouge du module dans le thème sombre de la feuille, comme le
//  navigateur : variable définie → sa valeur sombre ; sinon → le repli.
// ------------------------------------------------------------
describe("MJ-D3 · les rouges de Stunden v5 se lisent en sombre (≥ 4,5:1)", () => {
  const MOD = readFileSync(join(process.cwd(), "src/modules/ma/MaStundenV5.jsx"), "utf8");
  const FEUILLE = readFileSync(join(process.cwd(), "src/styles.js"), "utf8");
  const i = FEUILLE.indexOf("[data-theme=dark]{\n /* Les six surfaces sombres");
  const SOMBRE = FEUILLE.slice(i, FEUILLE.indexOf("\n}", i));
  const sombre = Object.fromEntries([...SOMBRE.matchAll(/(--[a-z0-9-]+):(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]));
  const definie = (v) => new RegExp(`${v.replace(/-/g, "\\-")}:`).test(FEUILLE);
  const resoudre = (val) => {
    let m;
    while ((m = /var\((--[a-z0-9-]+)(?:,([^()]*(?:\([^()]*\))?[^()]*))?\)/.exec(val))) {
      const [tout, nom, repli] = m;
      const v = sombre[nom] || (definie(nom) ? null : (repli || "").trim());
      if (v == null) throw new Error(`${nom} est défini mais sans valeur sombre littérale`);
      val = val.replace(tout, v);
    }
    return val.trim();
  };
  const rgb = (c) => {
    let m = /^#([0-9a-f]{6})$/i.exec(c); if (m) return [0, 2, 4].map((k) => parseInt(m[1].slice(k, k + 2), 16));
    m = /^rgba?\((\d+),(\d+),(\d+)(?:,([\d.]+))?\)$/.exec(c.replace(/\s/g, "")); if (m) return { rgb: [+m[1], +m[2], +m[3]], a: m[4] == null ? 1 : +m[4] };
    throw new Error("couleur illisible : " + c);
  };
  const plat = (c, fond) => { const r = rgb(c); if (Array.isArray(r)) return r; return r.rgb.map((x, k) => Math.round(r.a * x + (1 - r.a) * fond[k])); };
  const lum = (c) => { const [r, g, b] = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const kontrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const ROUGE = /var\(--red|var\(--st-gefahr\)|#B42318|180,\s*35,\s*24/i;
  const regeln = [...MOD.slice(MOD.indexOf("STUNDEN_V5_CSS = `")).matchAll(/([^{}`]+)\{([^{}]+)\}/g)]
    .map((m) => ({ sel: m[1].trim(), decl: Object.fromEntries(m[2].split(";").filter((d) => d.includes(":")).map((d) => [d.slice(0, d.indexOf(":")).trim(), d.slice(d.indexOf(":") + 1).trim()])) }))
    .filter((r) => r.decl.color && ROUGE.test(r.decl.color));
  const SURFACES = ["--grund", "--flaeche", "--flaeche-hoch", "--flaeche-tief"];

  it("⑯ chaque texte rouge du module, sur chaque surface sombre (ou sur son propre fond), ≥ 4,5:1", () => {
    expect(regeln.length).toBeGreaterThanOrEqual(4);
    const faible = [];
    for (const r of regeln) for (const s of SURFACES) {
      const base = rgb(sombre[s]);
      const fond = r.decl.background ? plat(resoudre(r.decl.background), base) : base;
      const k = kontrast(plat(resoudre(r.decl.color), fond), fond);
      if (k < 4.5) faible.push(`${r.sel} sur ${s} : ${k.toFixed(2)}`);
    }
    expect(faible).toEqual([]);
  });
  it("⑰ aucun rouge en dur ni variable inexistante : le jeton du thème, sans repli", () => {
    expect(MOD).not.toMatch(/var\(--red\b/);
    expect(MOD).not.toMatch(/#B42318|rgba\(180,\s*35,\s*24/i);
    expect(MOD).not.toMatch(/var\(--st-gefahr(-fl)?,/);
    expect(MOD.match(/var\(--st-gefahr\)/g).length).toBeGreaterThanOrEqual(6);
  });
});
