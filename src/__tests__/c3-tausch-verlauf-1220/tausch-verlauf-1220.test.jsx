// ============================================================
//  C3 · concept §4.1 l.250 « Planning : accord · inscription au plan · confirmation au salarié · résultat » — clé
//  concept:v2_tausch_verlauf_1220 (AUS), fiche docs/schalter/concept-v2-tausch-verlauf-1220.md. Hôte : PlanungsPanel (1 import, 1 appel).
//  Demandes INVENTÉES au format de l'app (typ, status, schichtRef), sans nom ni motif à l'écran. Preuve AUS = octet : IDENTITÉ
//  (`toBe(null)`) et rendu calculé à l'exécution, clé absente comparée à « aus » et à un lecteur de clés qui lève.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { tauschVerlaufLesen, vierStaende, V2_TAUSCH_VERLAUF, profilAusAkteur } from "../../modules/v2/ansicht/tausch/tauschVerlaufEcht.js";
import { TauschVerlauf, tauschVerlaufDazu } from "../../modules/v2/ansicht/tausch/TauschVerlauf.jsx";

const ECHT = "concept:v2_echte_daten_1217";
const TAUSCH = "concept:v2_tausch_echt_1219";
const AN = { [V2_TAUSCH_VERLAUF]: "an", [TAUSCH]: "an", [ECHT]: "an" };
const text = (html) => html.replace(/<style[^]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const ANTRAEGE = [
  { id: "t1", typ: "tausch", status: "genehmigt", name: "MA-7", grund: "Arzt", schichtRef: { datum: "2026-12-16", baustelle: "Baustelle A" } },
  { id: "t2", typ: "tausch", status: "umgesetzt", name: "MA-8", grund: "Familie", schichtRef: { datum: "2026-12-15" } },
  { id: "t3", typ: "tausch", status: "beantragt", schichtRef: { datum: "2026-12-17" } },
  { id: "t4", typ: "tausch", status: "abgelehnt", schichtRef: { datum: "2026-12-18" } },
  { id: "u1", typ: "urlaub", status: "genehmigt", grund: "Kur" },
];
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); _appStandLeeren(); });
const karte = (k) => schalterLeserSetzen(() => k);
const als = (drole) => akteurLeserSetzen(() => ({ drole }));
const stand = (s = { antraege: ANTRAEGE }) => appStandMelden(s, { an: () => true });
const szene = (k = AN, drole = "einsatzleiter", s = { antraege: ANTRAEGE }) => { karte(k); als(drole); if (s) stand(s); return tauschVerlaufDazu(); };
const html = (el) => renderToStaticMarkup(h("section", null, h("div", null, "Planung"), el));

describe("AUS = octet (identité et rendu calculé)", () => {
  it("clé absente, « aus », autre valeur, lecteur qui lève : tauschVerlaufDazu() === null (même valeur)", () => {
    for (const k of [{}, { [V2_TAUSCH_VERLAUF]: "aus", [TAUSCH]: "an", [ECHT]: "an" }, { [V2_TAUSCH_VERLAUF]: "ja", [TAUSCH]: "an", [ECHT]: "an" }]) {
      expect(szene(k)).toBe(null);
    }
    schalterLeserSetzen(() => { throw new Error("illisible"); }); als("einsatzleiter"); stand();
    expect(tauschVerlaufDazu()).toBe(null);
    expect(tauschVerlaufLesen({ profil: "einsatzleiter" })).toEqual({ aus: true });
  });
  it("rendu de l'hôte : clé absente = « aus » = illisible = le même HTML qu'sans l'appel", () => {
    const ohne = renderToStaticMarkup(h("section", null, h("div", null, "Planung"), null));
    const absent = html(szene({}));
    const aus = html(szene({ ...AN, [V2_TAUSCH_VERLAUF]: "aus" }));
    schalterLeserSetzen(() => { throw new Error("illisible"); }); als("einsatzleiter");
    const kaputt = html(tauschVerlaufDazu());
    expect(absent).toBe(ohne); expect(aus).toBe(ohne); expect(kaputt).toBe(ohne);
  });
  it("tausch_echt ou echte_daten absente : rien, clé verlauf AN seule ne lit rien", () => {
    expect(szene({ [V2_TAUSCH_VERLAUF]: "an" })).toBe(null);
    expect(szene({ [V2_TAUSCH_VERLAUF]: "an", [ECHT]: "an" })).toBe(null);
    expect(szene({ [V2_TAUSCH_VERLAUF]: "an", [TAUSCH]: "an" })).toBe(null);
  });
  it("hôte PlanungsPanel : exactement 1 import et 1 appel, rien d'autre ne nomme le lot", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/einsatzsteuerung/components/PlanungsPanel.jsx"), "utf8");
    expect(src.match(/tauschVerlaufDazu/g).length).toBe(2);   // 1 import, 1 appel
    expect(src.match(/import \{ tauschVerlaufDazu \} from/g).length).toBe(1);
    expect(src.match(/\{tauschVerlaufDazu\(\)\}/g).length).toBe(1);
  });
});

describe("AN : les quatre états", () => {
  it("échange accepté non inscrit : Zustimmung erreicht · Im Plan offen · Bestätigung offen · Ergebnis offen", () => {
    expect(vierStaende(false).map((s) => `${s.schritt}:${s.stand}`)).toEqual(["zustimmung:erreicht", "eingetragen:offen", "bestaetigt:offen", "ergebnis:offen"]);
  });
  it("échange inscrit : Bestätigung et Ergebnis = « nicht gelesen » (aucune source), jamais « erreicht »", () => {
    expect(vierStaende(true).map((s) => `${s.schritt}:${s.stand}`)).toEqual(["zustimmung:erreicht", "eingetragen:erreicht", "bestaetigt:nicht gelesen", "ergebnis:nicht gelesen"]);
  });
  it("rendu : 2 échanges listés (genehmigt, umgesetzt), triés par jour, TT.MM.JJJJ ; les autres statuts et types absents", () => {
    const t = text(html(szene()));
    expect(t).toContain("2 akzeptierte Tausche");
    expect(t).toContain("Tausch 15.12.2026: Zustimmung · erreicht — Im Plan · erreicht — Bestätigung an die Mitarbeiter · nicht gelesen — Ergebnis · nicht gelesen");
    expect(t).toContain("Tausch 16.12.2026: Zustimmung · erreicht — Im Plan · offen — Bestätigung an die Mitarbeiter · offen — Ergebnis · offen");
    expect(t.indexOf("15.12.2026")).toBeLessThan(t.indexOf("16.12.2026"));
    expect(t).not.toContain("17.12.2026"); expect(t).not.toContain("18.12.2026");
  });
  it("jamais un nom, un motif, une Baustelle, un montant, un id technique", () => {
    const t = text(html(szene()));
    for (const m of ["MA-7", "MA-8", "Arzt", "Familie", "Kur", "Baustelle A", "t1", "t2", "€", " h "]) expect(t).not.toContain(m);
    expect(t).not.toMatch(/\d+ h\b/);
  });
  it("appStand sans antraege : « Tausch: nicht gelesen », 0 ligne, jamais 0", () => {
    const t = text(html(szene(AN, "einsatzleiter", { andere: [] })));
    expect(t).toContain("Tausch: nicht gelesen"); expect(t).not.toContain("akzeptierte"); expect(t).not.toMatch(/\b0 /);
  });
  it("liste vide lue : « 0 akzeptierte Tausche » (réel), sans ligne", () => {
    const t = text(html(szene(AN, "einsatzleiter", { antraege: [] })));
    expect(t).toContain("0 akzeptierte Tausche");
  });
});

describe("profils : un MA ne voit rien", () => {
  it("mitarbeiter et autres profils : null, rien lu ; aucun acteur : null", () => {
    for (const d of ["mitarbeiter", "ma", "fuhrpark", "buero", ""]) expect(szene(AN, d)).toBe(null);
    karte(AN); stand(); akteurLeserSetzen(null); expect(tauschVerlaufDazu()).toBe(null);
  });
  it("le premier profil avec le droit est pris (droles)", () => {
    expect(profilAusAkteur({ droles: ["mitarbeiter", "teamleiter"] })).toBe("teamleiter");
    expect(profilAusAkteur({ droles: ["mitarbeiter"] })).toBe("");
    expect(profilAusAkteur("chefin")).toBe("chefin");
  });
  it("TauschVerlauf reçoit {aus} ou pas de droit : null", () => {
    expect(TauschVerlauf({ r: { aus: true } })).toBe(null);
    expect(TauschVerlauf({ r: { aus: false, recht: false } })).toBe(null);
    expect(TauschVerlauf({ r: null })).toBe(null);
  });
});

describe("graphe d'import : aucun fichier de paie", () => {
  it("fermeture des imports relatifs des deux fichiers neufs : le NOM est testé AVANT toute lecture", () => {
    const PAIE = new RegExp("loh" + "n", "i");
    const racine = process.cwd();
    // 24.12. (Z2) : le mois demandé par un autre écran, en mémoire (zeilenWorte.js y mène) : un mois « JJJJ-MM », aucun import, aucun montant. Nommé seul, et son contenu est vérifié.
    const NUR_MONAT = path.join(racine, "src/modules/loh" + "n/monatWunsch1223.js"), monatRoh = fs.readFileSync(NUR_MONAT, "utf8");
    expect(monatRoh).not.toMatch(/\bimport\b|fetch|supabase|storage|betrag|brutto|netto|satz|€/i);
    const dep = [path.join(racine, "src/modules/v2/ansicht/tausch/tauschVerlaufEcht.js"), path.join(racine, "src/modules/v2/ansicht/tausch/TauschVerlauf.jsx")];
    const gesehen = new Set(); let gelesen = 0; const paieNamen = [];
    const aufloesen = (von, spec) => {
      const b = path.resolve(path.dirname(von), spec);
      for (const c of [b, b + ".js", b + ".jsx", path.join(b, "index.js")]) { if (c === NUR_MONAT) return null; if (PAIE.test(c)) { paieNamen.push(c); return null; } if (fs.existsSync(c) && fs.statSync(c).isFile()) return c; }
      return null;
    };
    while (dep.length) {
      const f = dep.pop(); if (gesehen.has(f)) continue; gesehen.add(f);
      if (PAIE.test(f)) { paieNamen.push(f); continue; }
      const s = fs.readFileSync(f, "utf8"); gelesen += 1;
      for (const m of s.matchAll(/(?:import|export)\s[^"';]*?from\s*["'](\.[^"']+)["']|import\s*["'](\.[^"']+)["']/g)) { const z = aufloesen(f, m[1] || m[2]); if (z) dep.push(z); }
    }
    expect(paieNamen.length).toBe(0);
    expect(gelesen).toBeGreaterThan(2);
  });
});
