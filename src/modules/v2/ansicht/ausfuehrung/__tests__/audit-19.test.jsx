// ============================================================
//  AUDIT §19 (18.12.2026, fenêtre DOSSIER) — docs/plan-1217/audit/AUDIT-19.md.
//   ① §19.2 : chaque terme du glossaire du concept a son entrée dans le GLOSSAR du code (23/23), lu dans le concept lui-même
//   ② §19.3 : les trois questions d'un dossier terminé (dreiFragen) — promis, fait, données ; « nicht gelesen » sans rien déduire
//   ③ clé concept:v2_audit_19_1218 AUS : l'écran d'exécution rend exactement le même texte ; AN : les trois lignes en plus
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { GLOSSAR } from "../../../zeit/glossar.js";
import { SPEICHER_SCHALTER } from "../../../dossier/speicher.js";
import { AUSFUEHRUNG_SCHALTER, AUDIT19_SCHALTER, audit19An } from "../schalter.js";
import { dreiFragen } from "../stand.js";
import { V2Ausfuehrung } from "../V2Ausfuehrung.jsx";

afterEach(() => abbauen());
const KONZEPT = fs.readFileSync("docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md", "utf8");
// le concept (français) → le mot du code (allemand) quand ils diffèrent
const ALS = { "Journée-personne": "Personentag", "Nuitée-personne": "Personen-Nacht", Bloc: "Block", "Exposition unique": "Einmalige Belastung",
  "Gain marginal": "Grenzgewinn", "Résilience": "Resilienz", "LV · Leistungsverzeichnis": "LV", "LN · Leistungsnachweis": "LN", "R, SI et SA": "R, SI, SA" };

describe("AUDIT 19 · ① glossaire 19.2", () => {
  it("chaque terme du tableau 19.2 a son entrée dans GLOSSAR", () => {
    const teil = KONZEPT.slice(KONZEPT.indexOf("### 19.2 Glossaire de travail"), KONZEPT.indexOf("### 19.3"));
    const begriffe = [...teil.matchAll(/^\| ([^|]+?) \| [^|]+ \|$/gm)].map((m) => m[1].replace(/\*/g, "").trim()).filter((b) => b !== "Terme" && !/^-+$/.test(b));
    expect(begriffe.length).toBe(23);
    const code = new Set(GLOSSAR.map((g) => g.begriff));
    expect(begriffe.map((b) => [b, code.has(ALS[b] || b)]).filter(([, da]) => !da)).toEqual([]);
  });
});

const D = { id: "ent-0000000000000001", objekt: "Baustelle B-7", phase: "entschieden", gewaehlt: "var-a", effekt: "wartet_ja",
  mandat: { ziel: "Schicht B besetzt" }, optionen: [{ id: "var-a", name: "Erinnern" }], entschieden_am: "2026-12-18T20:05:00Z",
  diagnose: { quellen: { wochenplan: "gelesen", fuhrpark: "nicht gelesen" }, versionen: { wochenplan: "v12" }, fehlendeLesung: ["fuhrpark"] },
  auftrag: { id: "a1", geste: "x", status: "ausgefuehrt", ausgefuehrt_am: "2026-12-18T21:30:00Z" } };

describe("AUDIT 19 · ② les trois questions (19.3)", () => {
  it("promis, fait, données — avec version et sources non lues", () => {
    expect(dreiFragen(D)).toEqual({ versprochen: "Ziel: Schicht B besetzt · gewählt: Erinnern", getan: "Ausgeführt am 18.12. 22:30",
      belege: "gelesen: wochenplan (v12) · nicht gelesen: fuhrpark" });
  });
  it("rien d'inventé : sans objectif, sans ordre, sans sources → « nicht gelesen » ; en attente : l'état de l'ordre", () => {
    expect(dreiFragen({ ...D, mandat: {}, diagnose: {}, auftrag: null })).toEqual({ versprochen: "Ziel: nicht gelesen · gewählt: Erinnern", getan: "nicht gelesen", belege: "nicht gelesen" });
    expect(dreiFragen({ ...D, auftrag: { ...D.auftrag, status: "wartet_ja" } }).getan).toBe("Wartet");
    expect(dreiFragen(null)).toEqual({ versprochen: "nicht gelesen", getan: "nicht gelesen", belege: "nicht gelesen" });
  });
});

describe("AUDIT 19 · ③ clé concept:v2_audit_19_1218", () => {
  const dienste = { rpc: async () => [D], gesteVon: () => null, ja: async () => ({}), nein: async () => ({}), rueckgaengig: async () => ({}), auftragLesen: async () => null };
  const text = async (karte) => {
    const el = createElement(V2Ausfuehrung, { dienste, karte, adresse: "" });
    let r = zeichnen(el); await ruhe(); await ruhe(); r = zeichnen(el);
    const t = r.allesText(); abbauen(); return t;
  };
  it("AUS : même texte que sans la clé ; AN : les trois lignes en plus, rien d'autre ne change", async () => {
    const basis = (k) => k === AUSFUEHRUNG_SCHALTER || k === SPEICHER_SCHALTER;
    expect(audit19An(basis)).toBe(false);
    expect(audit19An()).toBe(false);
    const aus = await text(basis);
    expect(aus).not.toContain("Versprochen");
    expect(await text((k) => basis(k) || (k === AUDIT19_SCHALTER ? "aus" : false))).toBe(aus);
    const an = await text((k) => basis(k) || k === AUDIT19_SCHALTER);
    expect(an).toContain("Versprochen: Ziel: Schicht B besetzt · gewählt: Erinnern");
    expect(an).toContain("Getan: Ausgeführt am 18.12. 22:30");
    expect(an).toContain("Belegt durch: gelesen: wochenplan (v12) · nicht gelesen: fuhrpark");
    const ohne = ["Versprochen: Ziel: Schicht B besetzt · gewählt: Erinnern", "Getan: Ausgeführt am 18.12. 22:30", "Belegt durch: gelesen: wochenplan (v12) · nicht gelesen: fuhrpark"]
      .reduce((t, x) => t.split(` · ${x}`).join(""), an);
    expect(ohne).toBe(aus);
  });
});
