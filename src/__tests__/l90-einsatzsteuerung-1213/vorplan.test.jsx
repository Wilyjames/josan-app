// ============================================================
//  Z1 · LIGNE 90 (13.12.2026) — LE PRÉ-PLAN D'UN NOUVEAU CHANTIER (conceptReste/vorplan.js, VorplanNeueBaustelle.jsx).
//   ① le calcul pur : vivier (4 semaines avant + les 4 lues), jours-personnes, libres au minimum, libres toute la
//      semaine, couverture de la Sollbesetzung ; une Schicht storniert n'occupe personne ; dates et KW justes.
//   ② la clé zwilling:concept_reste_1213 : AUS → null (aucun nœud), AN → le tableau des 4 semaines, en allemand,
//      sans <select> ni champ de date natif ; AkteAnsicht ne gagne que le montage (une ligne d'import, une ligne).
//   ③ rien de la paie n'est lu (aucun import lohn, aucun montant).
//   ④ (a) « Schicht besetzen » (Einsatztabelle, ImpaktVorschau geste schicht_besetzung, montage Z1R7 d'App.jsx, non
//      touché) suit AUSSI zwilling:concept_reste_1213 ; les deux clés AUS : rien ; « urlaub » ne suit pas concept_reste.
//  DONNÉES INVENTÉES. Bancs UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { emptyBlock } from "../../lib/woche.js";
import { vorplanNeueBaustelle, montagVon, plusTage, kwVon } from "../../modules/zwillingRegler/conceptReste/vorplan.js";

const lokal = (iso) => new Date(iso + "T00:00:00").toISOString();
function block(titel, plan, status = "") {   // plan : [{ name, funktion, tage: [0..6] }]
  const b = emptyBlock();
  for (let d = 0; d < 7; d++) if (plan.some((p) => p.tage.includes(d))) { b.titles[d] = titel; b.days[d] = { ...b.days[d], uhrzeit: "06:00-14:30", status }; }
  b.pers = plan.map((p) => ({ perDay: Array.from({ length: 7 }, (_, d) => (p.tage.includes(d) ? { gemeldet: p.name, abgerechnet: "", funktion: p.funktion } : { gemeldet: "", abgerechnet: "", funktion: "" })) }));
  return b;
}
const SOLL = [{ funktion: "100 SI", anzahl: 2 }, { funktion: "150 SA", anzahl: 1 }];
function welt({ bStorniert = false } = {}) {
  return [
    { tag: "KW30", monday: lokal("2026-07-20"), blocks: [block("Alt", [{ name: "Cora Feldt", funktion: "100 SI", tage: [0, 1, 2] }])] },
    { tag: "KW32", monday: lokal("2026-08-03"), blocks: [
      block("Kaiserslautern Hbf", [{ name: "Anton Brede", funktion: "150 SA", tage: [0, 1, 2, 3, 4] }]),
      block("Landau", [{ name: "Berit Kolm", funktion: "100 SI", tage: [0] }], bStorniert ? "Storniert" : ""),
    ] },
  ];
}

describe("① le calcul pur", () => {
  it("dates : lundi, +n jours, KW ISO", () => {
    expect(montagVon("2026-08-06")).toBe("2026-08-03");
    expect(montagVon("2026-08-03")).toBe("2026-08-03");
    expect(montagVon("2026-08-09")).toBe("2026-08-03");
    expect(plusTage("2026-12-28", 7)).toBe("2027-01-04");
    expect(kwVon("2026-08-03")).toBe(32);
    expect(kwVon("2026-12-28")).toBe(53);
    expect(kwVon("2027-01-04")).toBe(1);
    expect(montagVon("x")).toBeNull();
  });
  it("4 semaines à partir de la semaine du jour : vivier, planifiés, libres, Sollbesetzung", () => {
    const v = vorplanNeueBaustelle(welt(), { ab: "2026-08-05", soll: SOLL });
    expect(v.vivier).toBe(3);
    expect(v.wochen.map((w) => [w.kw, w.von, w.bis])).toEqual([[32, "2026-08-03", "2026-08-07"], [33, "2026-08-10", "2026-08-14"], [34, "2026-08-17", "2026-08-21"], [35, "2026-08-24", "2026-08-28"]]);
    const [w1, w2] = v.wochen;
    expect(w1.geplant).toBe(6);                        // 5 jours d'Anton + le lundi de Berit
    expect(w1.freiMin).toBe(1);                        // lundi : seule Cora
    expect(w1.freiImmer).toEqual([{ name: "Cora Feldt", funktion: "100 SI" }]);
    expect(w1.deckung).toEqual([{ funktion: "100 SI", anzahl: 2, frei: 1, gedeckt: false }, { funktion: "150 SA", anzahl: 1, frei: 0, gedeckt: false }]);
    expect(w2.geplant).toBe(0);
    expect(w2.freiMin).toBe(3);
    expect(w2.freiImmer.map((p) => p.name)).toEqual(["Anton Brede", "Berit Kolm", "Cora Feldt"]);
    expect(w2.deckung.every((d) => d.gedeckt)).toBe(true);
  });
  it("une Schicht storniert n'occupe personne (et une personne sans autre Schicht n'entre pas au vivier)", () => {
    const v = vorplanNeueBaustelle(welt({ bStorniert: true }), { ab: "2026-08-03", soll: SOLL });
    expect(v.vivier).toBe(2);
    expect(v.wochen[0].geplant).toBe(5);
    expect(v.wochen[0].freiMin).toBe(1);
    expect(v.wochen[0].freiImmer.map((p) => p.name)).toEqual(["Cora Feldt"]);
  });
  it("sans Sollbesetzung : deckung null ; sans jour lisible : null ; plan vide : vivier 0", () => {
    expect(vorplanNeueBaustelle(welt(), { ab: "2026-08-03" }).wochen[0].deckung).toBeNull();
    expect(vorplanNeueBaustelle(welt(), { ab: "" })).toBeNull();
    const leer = vorplanNeueBaustelle([], { ab: "2026-08-03", soll: SOLL });
    expect(leer.vivier).toBe(0);
    expect(leer.wochen[0].deckung[0]).toEqual({ funktion: "100 SI", anzahl: 2, frei: 0, gedeckt: false });
  });
  it("une personne hors fenêtre (plus de 4 semaines avant) n'entre pas au vivier", () => {
    const v = vorplanNeueBaustelle(welt(), { ab: "2026-08-24" });   // fenêtre du vivier : dès le 27.07
    expect(v.wochen[0].freiImmer.map((p) => p.name)).toEqual(["Anton Brede", "Berit Kolm"]);
  });
});

describe("② la clé : AUS rien, AN le tableau", () => {
  let setzen;
  beforeEach(async () => { ({ schalterLeserSetzen: setzen } = await import("../../lib/schalterKarte.js")); });
  const kasten = { wi: 1, bi: 0 };
  const rendern = async (karte) => {
    const { default: V } = await import("../../modules/zwillingRegler/conceptReste/VorplanNeueBaustelle.jsx");
    const bf = await import("../../data/backendFlag.js");
    if (typeof bf._readFromFuerBank === "function") bf._readFromFuerBank(karte);
    setzen(() => karte);
    const w = welt(); w[1].blocks[0].soll = SOLL;
    return renderToStaticMarkup(createElement(V, { weeks: w, kasten, heute: "2026-08-05" }));
  };
  it("AUS (clé absente, autre valeur) : aucun nœud", async () => {
    expect(await rendern({})).toBe("");
    expect(await rendern({ "zwilling:concept_reste_1213": "aus" })).toBe("");
  });
  it("AN : 4 semaines, Sollbesetzung lue sur le Kasten, allemand, aucun champ natif", async () => {
    const h = await rendern({ "zwilling:concept_reste_1213": "an" });
    expect(h).toContain('data-anker="akte.vorplan"');
    expect((h.match(/data-kw=/g) || []).length).toBe(4);
    expect(h).toContain("Vorplan");
    expect(h).toContain("KW 32");
    expect(h).toContain("6 Personentage");
    expect(h).toContain("100 SI 1/2 1 fehlen");
    expect(h).toContain("Cora Feldt · 100 SI");
    expect(h).toContain("Abwesenheiten, Schulungen, Personalakte und Ruhezeiten prüft die Machbarkeit");
    expect(h).not.toMatch(/<select|type="date"|type="month"|type="time"|undefined|NaN|\[object/);
  });
  it("AkteAnsicht : seulement l'import et le montage (deux lignes)", async () => {
    const { execSync } = await import("node:child_process");
    let diff = "";
    try { diff = execSync("git diff --unified=0 2c33c64399 -- src/modules/projekte/components/AkteAnsicht.jsx", { encoding: "utf8" }); } catch { return; }
    const plus = diff.split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++"));
    const minus = diff.split("\n").filter((l) => l.startsWith("-") && !l.startsWith("---"));
    expect(minus).toEqual([]);
    expect(plus).toHaveLength(2);
    expect(plus.join("\n")).toMatch(/import VorplanNeueBaustelle from/);
    expect(plus.join("\n")).toMatch(/<VorplanNeueBaustelle weeks=\{weeks\} kasten=\{kasten\} \/>/);
  });
});

describe("③ rien de la paie", () => {
  it("vorplan.js et VorplanNeueBaustelle.jsx n'importent rien de lohn, ni montant", () => {
    for (const f of ["vorplan.js", "VorplanNeueBaustelle.jsx"]) {
      const q = fs.readFileSync(path.join(process.cwd(), "src", "modules", "zwillingRegler", "conceptReste", f), "utf8");
      const imports = [...q.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
      expect(imports.filter((i) => /lohn|abwesenheit|zeitbefund|stundenzettel/i.test(i))).toEqual([]);
      expect(q).not.toMatch(/€|stundensatz|lohnsatz|betrag/i);
    }
  });
});

describe("④ (a) le volet d'impact « Schicht besetzen » sous concept_reste", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
  async function lade(karte) {
    vi.resetModules();
    const ls = new Map();
    vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
    (await import("../../data/backendFlag.js"))._readFromFuerBank(karte);
    (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
    return (await import("../../modules/zwillingRegler/etape5/ImpaktVorschau.jsx")).default;
  }
  const SCH = { geste: "schicht_besetzung", schicht: { baustelle: "Baustelle Nord", datum: "2026-12-14", uhrzeit: "07:00-15:30", sid: "sid-7", personen: 2 }, welt: {}, profil: "einsatzleiter", lektionen: [] };
  const URL = { geste: "urlaub", antrag: { id: "u1", typ: "urlaub", name: "Testperson A", von: "2026-12-14", bis: "2026-12-15" }, einsaetze: [], welt: {}, profil: "verwaltung", lektionen: [] };
  it("les deux clés AUS : rien (comme hier)", async () => {
    const IV = await lade({});
    expect(renderToStaticMarkup(createElement(IV, SCH))).toBe("");
  });
  it("concept_reste AN : le volet de la Schicht, le même que sous raccord_7", async () => {
    const a = renderToStaticMarkup(createElement(await lade({ "zwilling:concept_reste_1213": "an" }), SCH));
    const b = renderToStaticMarkup(createElement(await lade({ "zwilling:raccord_7_1213": "an" }), SCH));
    expect(a).toContain('data-geste="schicht_besetzung"');
    expect(a).toContain("1 Schicht · 8,5 Std. laut Plan");
    expect(a).toBe(b);
  });
  it("« urlaub » ne suit pas concept_reste", async () => {
    const IV = await lade({ "zwilling:concept_reste_1213": "an" });
    expect(renderToStaticMarkup(createElement(IV, URL))).toBe("");
  });
  it("App.jsx : le montage Z1R7 de la ligne 10947 inchangé, aucune ligne ajoutée", () => {
    const app = fs.readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
    expect(app.split("\n").length - (app.endsWith("\n") ? 1 : 0)).toBe(22520);
    expect(app.split("\n")[10946]).toContain('<ImpaktVorschau geste="schicht_besetzung"');
  });
});

