// ============================================================
//  BANC · K3/fn-assistent, M1 — UN SEUL contexte de planification.
//
//  Le Wochenplan (PlanEdit, `assistCtx`, App.jsx) et le grand écran de
//  l'assistant (Dispo, l.5973) passent tous deux par lib/assistent/assistCtx.js.
//  Chemin A = la VRAIE ligne `const assistCtx=…` d'App.jsx, extraite du source
//  et évaluée avec les valeurs que PlanEdit tient. Chemin B = la VRAIE
//  expression `ctxFuer:…` de la ligne 5973. Même question, même réponse.
//  « Malik Beispiel » a déjà 59 h cette semaine-là : il est ÉCARTÉ (limite
//  60 h/semaine), par les deux chemins. Une source non lue = « nicht gemessen ».
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { frageStellen } from "../faktenraum.js";
import { formulieren } from "../formulierung.js";
import * as assistCtxModul from "../assistCtx.js";
import { wasWaereWenn } from "../../planung/wochenLots.js";
import { allEinsaetze, weekAuslastung, buildAbsences } from "../../woche.js";
import { gemerkt, wochenFuerMonate } from "../../planSelektoren.js";
import { wochenMonate } from "../../bugs947/monatsgarde.js";
import { monthKey, dayDate, isoDay } from "../../dates.js";
import { namensSchluessel } from "../../format.js";
import { arbzgMap, qualisMitDokumenten } from "../../planungsAssistent.js";
import { baustellenPersonal } from "../../einsatzbereich.js";
import { maByName } from "../../lohn.js";
import { vorwocheVon } from "../../wochenplanZeilen.js";
import { schulungsSperren } from "../../../modules/verwaltung/logic.js";
import { planungsKontext } from "../../../modules/einsatzsteuerung/logic.js";
import { woche, MITARBEITER, QUALIS, ANTRAEGE, VERF, EINSATZLEITUNG } from "./s8-welt.js";

const SRC = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8").split("\n");
const zeileMit = (re) => SRC.findIndex((l) => re.test(l)) + 1;
const ZEILE_A = zeileMit(/^\s*const assistCtx=/);
const WELT_ZEILEN = [5973, 6167];

// ---------- le monde : la semaine KW40, plus 59 h pour Malik (jeudi à dimanche) ----------
function monde() {
  const w = woche();
  const leer = () => Array.from({ length: 7 }, () => ({}));
  const titles = Array(7).fill(""), days = leer(), z = { perDay: leer() };
  for (const d of [3, 4, 5, 6]) {
    titles[d] = "Hochlast Süd";
    days[d] = { uhrzeit: "05:00-18:45", kunde: "Musterbahn", anr: "H-1", ln: "", status: "", ap: "" };
    z.perDay[d] = { gemeldet: "Malik Beispiel", funktion: "150 SA", abgerechnet: "", maId: "" };
  }
  w.blocks.push({ addr: "Hochlast Süd, 76870 Musterstadt", rechnr: "", titles, days, pers: [z] });
  return { weeks: [w], stammdaten: { mitarbeiter: MITARBEITER.map((m) => ({ ...m })) } };
}
const VW = { laedt: false, maDokumente: [], dokumentTypen: [], schulungen: [], maFunktionen: undefined };
const quellen = (data, extra = {}) => ({ data, antraege: ANTRAEGE, verf: VERF, qualis: QUALIS, vw: VW, unterkuenfte: [], ...extra });

// ---------- chemin A : la ligne d'App.jsx, évaluée ----------
function wegA(data) {
  const week = data.weeks[0];
  const abs = buildAbsences(ANTRAEGE);
  const arbzg = arbzgMap(week);
  const maNames = baustellenPersonal(data.stammdaten.mitarbeiter).map((m) => m.name);
  const monthH = gemerkt(data, "monthH|" + week.monday, () => { const h = {}; allEinsaetze({ ...data, weeks: wochenFuerMonate(data.weeks, wochenMonate(week.monday)) }).forEach((x) => { if (!x.wirk.zaehlt) return; const dd = dayDate(x.monday, x.tag); if (dd && week.monday && wochenMonate(week.monday).includes(monthKey(dd))) { const k = namensSchluessel(x.name); h[k] = (h[k] || 0) + x.net; } }); return h; });
  const weekH = weekAuslastung(week);
  const noten = data.stammdaten.noten || {};
  const vw = VW, verf = VERF;
  const qualisPlan = qualisMitDokumenten(QUALIS, vw.maDokumente, vw.dokumentTypen);
  const tuerKontext = planungsKontext({ stammdaten: data.stammdaten, maDokumente: vw.maDokumente, dokumentTypen: vw.dokumentTypen, maFunktionen: vw.maFunktionen, antraege: ANTRAEGE, schulungen: vw.schulungen, verfuegbarkeit: verf, qualis: QUALIS, arbzg, unterkuenfte: [], distanzMatrix: {} });
  const verfAmTag = (n, dd) => { const m = maByName(data.stammdaten, n); return dd && m ? (((verf || {})[m.id] || {})[isoDay(dd)] || "") : ""; };
  const zeile = SRC[ZEILE_A - 1];
  const f = new Function("data", "noten", "monthH", "weekH", "qualisPlan", "arbzg", "maNames", "abs", "vorwocheVon", "week", "verfAmTag", "vw", "tuerKontext", "schulungsSperren", "assistentCtx",
    `${zeile}\nreturn assistCtx;`);
  return f(data, noten, monthH, weekH, qualisPlan, arbzg, maNames, abs, vorwocheVon, week, verfAmTag, vw, tuerKontext, schulungsSperren, assistCtxModul.assistentCtx);
}

// ---------- chemin B : l'expression ctxFuer de la ligne 5973 / 6167 ----------
function wegB(n, data, q = {}) {
  const m = /ctxFuer:(.*?),verfuegbarGelesen:false/.exec(SRC[n - 1]);
  if (!m) return null;
  const props = { verf: q.verf === undefined ? VERF : q.verf, qualis: q.qualis === undefined ? QUALIS : q.qualis };
  const ukMenueQ = { isSuccess: q.uk !== null, data: q.uk === undefined ? [] : q.uk };
  const antraege = q.antraege === undefined ? ANTRAEGE : q.antraege;
  const vwAssistent = q.vw === undefined ? VW : q.vw;
  const f = new Function("data", "props", "antraege", "vwAssistent", "ukMenueQ", "assistentCtxFuer", `return (${m[1]});`);
  return f(data, props, antraege, vwAssistent, ukMenueQ, assistCtxModul.assistentCtxFuer);
}

const ADEL = { ohne: "Adel Muster" };
const vorschlaege = (r) => (r.zeilen || []).map((z) => z.vorschlag);

describe("ROUGE → VERT · Malik Beispiel (59 h) est écarté", () => {
  it("le monde de banc : Malik a bien 59 h cette semaine-là, avant tout remplacement", () => {
    const d = monde();
    expect(Math.round(weekAuslastung(d.weeks[0])[namensSchluessel("Malik Beispiel")] / 60)).toBe(59);
  });
  it("chemin B (ligne 5973) : le contexte est une fonction, Malik n'est proposé pour aucun poste d'Adel", () => {
    const d = monde();
    const ctxFuer = wegB(5973, d);
    expect(typeof ctxFuer).toBe("function");
    const r = wasWaereWenn({ week: d.weeks[0], ctxFuer, ...ADEL });
    expect(r.gemessen).toBe(true);
    expect(vorschlaege(r)).not.toContain("Malik Beispiel");
  });
  it("témoin : sans les heures (l'ancien contexte réduit), Malik serait proposé", () => {
    const d = monde();
    const reduit = (dd) => ({ ...wegA(d)(dd), wochenMinuten: {}, monatsMinuten: {} });
    const r = wasWaereWenn({ week: d.weeks[0], ctxFuer: reduit, ...ADEL });
    expect(vorschlaege(r)).toContain("Malik Beispiel");
  });
});

describe("même question, même réponse par les deux chemins", () => {
  it("la ligne d'App.jsx (assistCtx) appelle le module partagé", () => {
    expect(ZEILE_A).toBeGreaterThan(7000);
    expect(SRC[ZEILE_A - 1]).toContain("assistentCtx(");
  });
  for (const n of WELT_ZEILEN) {
    it(`wasWaereWenn : ligne ${n} ≡ assistCtx de PlanEdit`, () => {
      const d = monde();
      const a = wasWaereWenn({ week: d.weeks[0], ctxFuer: wegA(d), ...ADEL });
      const b = wasWaereWenn({ week: d.weeks[0], ctxFuer: wegB(n, d), ...ADEL });
      expect(a.gemessen).toBe(true);
      expect(b).toEqual(a);
    });
    it(`frageStellen : le texte est identique (ligne ${n})`, () => {
      const d = monde();
      const jetzt = new Date(2026, 9, 1, 9);
      const mk = (ctxFuer) => ({ data: d, ctxFuer, verfuegbarGelesen: false, lnState: {}, zeitbefunde: null, jetzt });
      const t = (w) => formulieren(frageStellen("Was wäre wenn Adel Muster ausfällt?", EINSATZLEITUNG, w), "de").saetze.map((s) => s.text).join("\n");
      expect(t(mk(wegB(n, d)))).toBe(t(mk(wegA(d))));
    });
  }
});

describe("une source non lue : « nicht gemessen », jamais un faux", () => {
  const FEHLEND = {
    verf: { verf: null }, qualis: { qualis: null }, antraege: { antraege: null },
    verwaltung: { vw: { laedt: true, maDokumente: null, dokumentTypen: null, schulungen: null } },
    unterkuenfte: { uk: null },
  };
  for (const [name, q] of Object.entries(FEHLEND)) {
    it(`${name} non lu : pas de contexte, la simulation dit que le contexte n'est pas lu`, () => {
      const d = monde();
      const ctxFuer = wegB(5973, d, q);
      expect(ctxFuer).toBeNull();
      const e = frageStellen("Was wäre wenn Adel Muster ausfällt?", EINSATZLEITUNG, { data: d, ctxFuer, jetzt: new Date(2026, 9, 1, 9) });
      expect(e.antwort.gemessen).toBe(false);
      expect(formulieren(e, "de").saetze.map((s) => s.text).join(" ")).toMatch(/Nicht gemessen.*Planungskontext/);
    });
  }
  it("le plan non lu (data.weeks absent) : pas de contexte non plus", () => {
    expect(assistCtxModul.assistentCtxFuer(quellen({ stammdaten: monde().stammdaten }))).toBeNull();
  });
});
