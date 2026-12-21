// ============================================================
//  PUPITRE 1217 (clé planspiel:pupitre_1217) — l'hôte du Steuerpult.
//   ① AUS : PlanspielTor rend exactement ce qu'il rendait (la porte pultAn n'est même pas lue hors onglet Planspiel) ;
//   ② les lectures : seulement par des RPC qui existent et servent déjà un écran ; clés AUS → rien n'est appelé ;
//      une lecture tombée → null (« nicht gemessen ») ;
//   ③ l'écran : domaines, Lohn « manuell », aucun <select>, aucun px sauf 1px, « nicht gemessen » au lieu de 0.
//  DONNÉES INVENTÉES, aucun nom.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import Pupitre, { PULT_CSS } from "../Pupitre.jsx";
import { pultLesen, PULT_RPC } from "../pupitreDaten.js";
import { pupitreLesen, DOMAENEN } from "../../../lesen/pupitre.js";
import GEN from "../../../lesen/pupitre.gen.json";
import { mitPlanspiel, altLaden } from "../../PlanspielTor.jsx";
import { PUPITRE_SCHALTER, pupitreAn } from "../../schalter.js";

vi.setConfig({ testTimeout: 120000 });
const WURZEL = path.resolve(__dirname, "../../../../../..");
const AN = { "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:ereignis_1217": "an", "vernetzung:kette_1217": "an", ...Object.fromEntries(DOMAENEN.map((d) => [`vernetzung:wirkung_${d}_1217`, "an"])) };

describe("① AUS : rien ne change", () => {
  it("la clé : seul « an » allume", () => {
    expect(PUPITRE_SCHALTER).toBe("planspiel:pupitre_1217");
    expect(pupitreAn(() => false)).toBe(false);
    expect(pupitreAn(() => { throw new Error("x"); })).toBe(false);
    expect(pupitreAn((k) => k === PUPITRE_SCHALTER)).toBe(true);
  });
  it("PlanspielTor : même HTML, porte du pupitre AN ou AUS (onglet « Mein Zwilling » d'abord)", () => {
    const Gestern = () => h("div", { "data-anker": "mein-zwilling" }, "Mein digitaler Zwilling");
    const o = { an: () => true, akteur: () => ({ drole: "chefin" }), starten: () => {} };
    const aus = r(h(mitPlanspiel(Gestern, { ...o, pultAn: () => false })));
    const an = r(h(mitPlanspiel(Gestern, { ...o, pultAn: () => true })));
    expect(an).toBe(aus);
    expect(aus).not.toContain("planspiel-pupitre");
  });
});

describe("② lectures par les portes existantes", () => {
  it("chaque RPC existe dans supabase/migrations et sert déjà un écran de l'app", () => {
    // GARDE DE PAIE (B → PLANSPIEL-3, 19.12) : une migration de paie n'est JAMAIS ouverte — filtre sur le NOM, insensible à la
    // casse, AVANT toute lecture (« lohn » n'importe où dans le nom : 2026…_lohn_….sql compris ; PAIE_NAME du dépôt en plus)
    const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
    const paie = (f) => PAIE_NAME.test(f) || /lohn/i.test(f);
    const mig = fs.readdirSync(path.join(WURZEL, "supabase/migrations")).filter((f) => !paie(f)).map((f) => fs.readFileSync(path.join(WURZEL, "supabase/migrations", f), "utf8")).join("\n");
    const ecrans = ["src/modules/zwillingRegler/vernetzung/KettenRegler.jsx", "src/modules/planspiel1215/host/appDaten.jsx"].map((f) => fs.readFileSync(path.join(WURZEL, f), "utf8")).join("\n");
    for (const n of Object.values(PULT_RPC)) {
      expect(mig).toContain(`function public.${n}(`);
      expect(ecrans).toContain(`"${n}"`);
    }
  });
  it("clés AUS, profil hors Leitung : seule la Netz-Steuerung est lue", async () => {
    const appel = [];
    const leser = { karte: () => ({}), stufen: () => appel.push("stufen"), autopilot: () => appel.push("autopilot"), auftraege: () => appel.push("auftraege"), netzVerlauf: async () => { appel.push("netz"); return null; } };
    const p = await pultLesen({ profil: "einsatzleiter", leser });
    expect(appel).toEqual(["netz"]);
    expect(p.gelesen).toEqual({ stufen: false, autopilot: false, auftraege: false, netz: false });
  });
  it("clés AN, Geschäftsführung : tout est lu ; une lecture tombée vaut null", async () => {
    const leser = { karte: () => AN, stufen: async () => ({ stufen: {}, darf: true }), autopilot: async () => { throw new Error("weg"); }, auftraege: async () => ({ fehler: true, code: "55000" }), netzVerlauf: async () => ({ stufen: [] }) };
    const p = await pultLesen({ profil: "chefin", leser });
    expect(p.gelesen).toEqual({ stufen: true, autopilot: false, auftraege: false, netz: true });
    expect(p.darf).toBe(true);
    expect(p.summe.wartetJa).toBe(null);
  });
});

describe("③ l'écran", () => {
  const pult = pupitreLesen({ gen: GEN, karte: AN, ablaufStufen: { stufen: {}, darf: true }, autopilot: { plan: 2 }, auftraege: [] });
  it("les 10 domaines et Lohn, la mention « Lohn: manuell »", () => {
    const html = r(h(Pupitre, { start: pult, profil: "chefin" }));
    for (const n of ["Verwaltung", "Planung", "Terrain", "Ressourcen", "Kommunikation", "Netz", "Geld", "Leistungsnachweise", "Projekte", "Bewertung", "Lohn"]) expect(html).toContain(n);
    expect(html).toContain("Steuerpult des Zwillings");
    const lohn = r(h(Pupitre, { start: pult, profil: "chefin", bereich: "lohn" }));
    expect(lohn).toContain("Lohn: manuell");
  });
  it("non lu → « nicht gemessen », jamais 0", () => {
    const leer = pupitreLesen({ gen: GEN, karte: AN, ablaufStufen: null, autopilot: null, auftraege: null });
    const html = r(h(Pupitre, { start: leer, profil: "chefin" }));
    expect(html).toContain("nicht gemessen");
    expect(html).not.toMatch(/<b>0<\/b>/);
  });
  it("aucun <select>, aucun px sauf 1px", () => {
    const html = r(h(Pupitre, { start: pult, profil: "chefin" }));
    expect(html).not.toMatch(/<select/i);
    expect([...PULT_CSS.matchAll(/(\d*\.?\d+)px/g)].filter((m) => Number(m[1]) !== 1)).toEqual([]);
  });
});

describe("④ purge des Modelle v1 (K8) : la ville sans les anciens Abläufe, clé AN seulement", () => {
  it("clé AUS : rien n'est chargé (null) ; clé AN : le Set généré (altWeg1217.gen.json)", async () => {
    expect(await altLaden(() => false)).toBe(null);
    const s = await altLaden(() => true);
    const ALT = JSON.parse(fs.readFileSync(path.join(WURZEL, "src/lib/altWeg1217.gen.json"), "utf8"));
    expect(s instanceof Set).toBe(true);
    expect([...s].sort()).toEqual([...ALT.alt].sort());
  });
  it("la ville générée filtre sur app.ohneAlt (source adapter.js reprise telle quelle par app-bauen.mjs)", () => {
    const gen = fs.readFileSync(path.join(WURZEL, "src/modules/planspiel1215/host/planspiel.gen.js"), "utf8");
    const src = fs.readFileSync(path.join(WURZEL, "docs/planspiel-1215/adapter.js"), "utf8");
    for (const z of ["ablaeufe: () => ohneAlt(", "starter: () => ohneAlt(", "registerListe: () => ohneAlt("]) { expect(src).toContain(z); expect(gen).toContain(z); }
    expect(gen).toContain("window.PL_APP && window.PL_APP.ohneAlt");
  });
});
