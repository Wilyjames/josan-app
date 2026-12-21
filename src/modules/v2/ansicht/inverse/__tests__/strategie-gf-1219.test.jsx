// concept 8.5 · C2-INVERSE (lot 5) — niveau stratégique de la direction, vue Geschäftsführung seulement.
// ① clé AUS ou autre profil : V2Vergleich identique à l'octet (même élément) ; ② AN + GF : 4 options, Std., « nicht gemessen » ;
// ③ chiffres de l'Übungswelt (30/90 jours, date trop tardive = 0 Std.) ; ④ hypothèses modifiables ; ⑤ interface (pas de <select>, pas de px).
// Monde ENTIÈREMENT FICTIF.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { V2_ECRAN_VERGLEICH } from "../../schalter.js";
import { V2Vergleich } from "../../V2Vergleich.jsx";
import { V2_INVERSE, istGeschaeftsfuehrung } from "../schalter.js";
import { mitStrategie, Inhalt } from "../StrategieGF.jsx";
import { strategieTafel, STANDARD_OPTIONEN, uebungsWelt } from "../strategieWelt.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
const als = (drole) => akteurLeserSetzen(() => (drole ? { drole } : null));
const HEUTE = "2026-12-19";
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); });

describe("concept 8.5 · ① clé AUS = même sortie qu'avant", () => {
  it("clé AUS (chefin) : V2Vergleich rend exactement ce qu'il rendait", () => {
    als("chefin");
    karte({ [V2_ECRAN_VERGLEICH]: "an" });
    const ohne = r(h(V2Vergleich));
    expect(ohne).not.toMatch(/data-v2-inverse/);
    karte({ [V2_ECRAN_VERGLEICH]: "an", [V2_INVERSE]: "aus" });
    expect(r(h(V2Vergleich))).toBe(ohne);
  });
  it("mitStrategie rend le même objet si la clé est AUS ou si le profil n'est pas la Geschäftsführung", () => {
    const el = h("div");
    karte({}); als("chefin"); expect(mitStrategie(el)).toBe(el);
    karte({ [V2_INVERSE]: "an" });
    for (const d of ["disposition", "teamleiter", "mitarbeiter", "lohn", null]) { als(d); expect(mitStrategie(el)).toBe(el); }
  });
  it("AN + Geschäftsführung : le niveau stratégique s'ajoute sous le Vergleich", () => {
    karte({ [V2_ECRAN_VERGLEICH]: "an", [V2_INVERSE]: "an" });
    for (const d of ["chefin", "master"]) { als(d); expect(r(h(V2Vergleich))).toMatch(/data-v2-inverse/); }
    als("disposition"); expect(r(h(V2Vergleich))).not.toMatch(/data-v2-inverse/);
    expect(istGeschaeftsfuehrung("chefin")).toBe(true);
    expect(istGeschaeftsfuehrung("verwaltung")).toBe(false);
    // C2-MUTATION-BANCS (I44) : la liste exacte — chefin et master seuls (un profil ajouté restait vert)
    const AUTRES = ["teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm", "sakra", "disposition", "mitarbeiter"];
    expect(AUTRES.filter((d) => istGeschaeftsfuehrung(d))).toEqual([]);
    expect([istGeschaeftsfuehrung("master"), istGeschaeftsfuehrung({ droles: ["einsatzleiter", " chefin "] })]).toEqual([true, true]);
  });
});

describe("concept 8.5 · ② ③ options, dates, Std., coûts", () => {
  const t30 = strategieTafel({ heute: HEUTE, horizontTage: 30 });
  const t90 = strategieTafel({ heute: HEUTE, horizontTage: 90 });
  const g = (t, id) => t.optionen.find((o) => o.id === id);
  it("quatre options (Einstellung, Schulung, Langzeitmiete, Umorganisation), chacune datée, coût « nicht gemessen »", () => {
    expect(t30.optionen.map((o) => o.art).sort()).toEqual(["einstellung", "langzeitmiete", "schulung", "umorganisation"]);
    for (const o of t30.optionen) { expect(o.verfuegbarAb).toMatch(/^\d{4}-\d\d-\d\d$/); expect(o.text).toMatch(/Std\./); expect(o.kosten.text).toBe("nicht gemessen"); }
  });
  it("30 jours : Schulung 128 Std., Umorganisation 32 Std. ; Einstellung (J+42) arrive trop tard : 0 Std.", () => {
    expect([g(t30, "S").gewonnenMinuten, g(t30, "U").gewonnenMinuten, g(t30, "E").gewonnenMinuten].map((m) => m / 60)).toEqual([128, 32, 0]);
  });
  it("90 jours : Schulung 448 Std., Umorganisation 336 Std., Einstellung 112 Std. ; location sans goulot : 0 Std.", () => {
    expect([g(t90, "S"), g(t90, "U"), g(t90, "E"), g(t90, "M")].map((o) => o.gewonnenMinuten / 60)).toEqual([448, 336, 112, 0]);
  });
  it("un recrutement envisagé n'est jamais du personnel confirmé ; la formation est collective, sans nom", () => {
    expect(g(t30, "E").bereitMoeglich).toBe(false);
    expect(g(t30, "E").annahmen.join(" ")).toMatch(/nie zum bestätigten Personal/);
    expect(g(t30, "S").annahmen.join(" ")).toMatch(/Bedarf der Gruppe/);
  });
  it("l'état de départ protège A (ferme) ; N est le nouveau chantier sur quatre semaines (8.1)", () => {
    const { mandat } = uebungsWelt(HEUTE);
    expect(mandat.geschuetzt).toHaveLength(28);
    expect(mandat.ziel.neue).toHaveLength(28);
  });
});

describe("concept 8.5 · ④ hypothèses modifiables", () => {
  it("avancer l'Einstellung de 21 jours lui donne du service à 30 jours", () => {
    const opt = STANDARD_OPTIONEN.map((o) => (o.id === "E" ? { ...o, ab: 21 } : o));
    expect(strategieTafel({ heute: HEUTE, horizontTage: 30, optionen: opt }).optionen.find((o) => o.id === "E").gewonnenMinuten).toBeGreaterThan(0);
  });
});

describe("concept 8.5 · ⑤ interface", () => {
  const html = r(h(Inhalt, { heute: HEUTE }));
  it("boutons 30/90 Tage, dates JJ.MM.AAAA, « nicht gemessen », aucun <select>, aucun montant", () => {
    expect(html).toMatch(/data-horizont="30"/);
    expect(html).toMatch(/data-horizont="90"/);
    expect(html).toMatch(/02\.01\.2027/);
    expect(html).toMatch(/nicht gemessen/);
    expect(html).not.toMatch(/<select/);
    expect(html).not.toMatch(/€/);
  });
  it("sources : pas de px sauf 1px, « Std. » jamais « h », pas de <select>", () => {
    for (const f of ["StrategieGF.jsx", "strategieWelt.js", "schalter.js"]) {
      const s = lies(`src/modules/v2/ansicht/inverse/${f}`);
      expect(s.match(/\d+px/g)?.filter((x) => x !== "1px") || []).toEqual([]);
      expect(s).not.toMatch(/<select/);
      expect(s).not.toMatch(/\d\s?h\b/);
    }
  });
  it("la fiche porte Profil, Rückweg, Empfehlung: an, Lohn/Projekte manuell", () => {
    const f = lies("docs/schalter/concept-v2-inverse-1219.md");
    for (const m of [/\*\*Profil\*\* :/, /Rückweg/, /Empfehlung: an/, /Lohn\/Projekte : manuell, auf Wunsch des Chefs/]) expect(f).toMatch(m);
  });
});
