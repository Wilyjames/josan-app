// ============================================================
//  27.10.2026 · RELEASE 3.1 — OUVRIR UNE VUE N'ÉCRIT JAMAIS (smoke 16 profils).
//
//  Le cœur est celui de la Rechte-Einheit (W4, 9c24613e7, repris ici tel quel :
//  `wache.still`, planFolger qui demande sans trace, présence et useSchreibWache
//  silencieux ; banc w4/w4-hintergrund-schreibt-still). Ce banc-ci rejoue les
//  CAS MESURÉS, profil par profil :
//   ① Baustellen-Postfach / planFolger : projektmanager, material,
//     fahrgemeinschaft, unterkunft, statistiker, qm → 0 écriture, 0 trace ;
//   ② qm : Stundenlöhne, Personalakte/Verwaltung, Postfach → 0 trace ;
//   ③ présence du plan : les profils sans droit « plan » → 0 écriture, 0 trace ;
//   ④ le Postfach ne montre plus le refus à qui ne fait que lire.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const spur = { n: 0 };
const geschrieben = { dokumente: 0, praesenz: 0 };
vi.mock("../lib/verlauf.js", async (orig) => {
  const echt = await orig();
  return { ...echt, zugriffVerweigert: () => { spur.n += 1; return null; } };
});
vi.mock("../lib/storage.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    sSet: (k, v, ...r) => {
      if (k === "state:dokumente") geschrieben.dokumente += 1;
      if (String(k).startsWith("plan:praesenz:")) geschrieben.praesenz += 1;
      return echt.sSet(k, v, ...r);
    },
  };
});

const { MEM, setDemo } = await import("../lib/storage.js");
const { setVerlaufAkteur } = await import("../lib/verlauf.js");
const { setSchreibRechteAktuell, darfSchreiben } = await import("../lib/roles.js");
const { schreibWacheFehler } = await import("../modules/verwaltung/components/schreibWache.js");
const { planungRepository } = await import("../data/repositories/planung.js");
const { dokumentAblage } = await import("../lib/dokument/ablage.js");
const { planFolgen } = await import("../lib/dokument/planFolger.js");
const { demoData } = await import("../lib/demoData.js");

const OHNE_DATEIEN = ["projektmanager", "material", "fahrgemeinschaft", "unterkunft", "statistiker", "qm"];
const OHNE_PLAN = ["projektmanager", "teamleiter", "qm", "lohn", "material", "statistiker", "fuhrpark", "verwaltung"];
const data = demoData();
const als = (drole) => setVerlaufAkteur({ name: "Test " + drole, drole });

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setSchreibRechteAktuell(null);
  spur.n = 0; geschrieben.dokumente = 0; geschrieben.praesenz = 0;
});

describe("① Postfach / planFolger, les six profils mesurés", () => {
  it("ils n'ont vraiment pas le droit « dateien » (sinon le banc ne prouve rien)", () => {
    for (const r of OHNE_DATEIEN) expect(darfSchreiben("dateien", r), r).toBe(false);
  });
  for (const r of OHNE_DATEIEN) {
    it(`${r} : deux passages → 0 écriture du catalogue, 0 trace`, async () => {
      als(r);
      await planFolgen(data, { ablage: dokumentAblage, von: "Test" });
      await planFolgen(data, { ablage: dokumentAblage, von: "Test" });
      expect(geschrieben.dokumente).toBe(0);
      expect(spur.n).toBe(0);
    });
  }
  it("avec droit (einsatzleiter) : la dérivation écrit comme avant", async () => {
    als("einsatzleiter");
    const b = await planFolgen(data, { ablage: dokumentAblage, von: "Test" });
    expect(b.ln.angelegt.length + b.checkliste.angelegt.length).toBeGreaterThan(0);
    expect(geschrieben.dokumente).toBeGreaterThan(0);
  });
});

describe("② qm ouvre ses vues : le refus se lit, il ne s'écrit pas", () => {
  for (const [bereich, porte] of [["lohn", "lohnsaetzeSetzen"], ["verwaltung", "dokumentHochladen"],
    ["akte", "akteSpeichern"], ["dateien", "fotoHinzufuegen"]]) {
    it(`qm · ${bereich}`, () => {
      als("qm");
      const t = schreibWacheFehler(bereich, porte);
      expect(t == null).toBe(darfSchreiben(bereich, "qm"));
      expect(spur.n).toBe(0);
    });
  }
});

describe("③ présence du plan : sans droit « plan », rien ne s'écrit", () => {
  for (const r of OHNE_PLAN) {
    it(`${r} : poser puis quitter → 0 écriture, 0 trace`, async () => {
      expect(darfSchreiben("plan", r), r).toBe(false);
      als(r);
      await planungRepository.praesenzSetzen("26.10-01.11.26", "K1");
      await planungRepository.praesenzVerlassen("26.10-01.11.26");
      expect(geschrieben.praesenz).toBe(0);
      expect(spur.n).toBe(0);
    });
  }
  it("einsatzleiter (droit « plan ») : la présence s'écrit", async () => {
    als("einsatzleiter");
    await planungRepository.praesenzSetzen("26.10-01.11.26", "K1");
    expect(geschrieben.praesenz).toBe(1);
  });
});

describe("④ Postfach : regarder n'est pas essayer", () => {
  const SRC = readFileSync(new URL("../modules/dateien/components/BaustellenPostfach.jsx", import.meta.url), "utf8");
  it("le refus ne paraît qu'après un geste d'écriture tenté", () => {
    expect(SRC).toContain("const refusZeile = wacheFehler && schreibVersuch");
    expect(SRC).toContain("if (!kannSchreiben && wacheFehler) setSchreibVersuch(true); return !kannSchreiben;");
    expect(SRC).not.toContain("    if (!kannSchreiben || ");
    expect((SRC.match(/ {4}if \(nichtSchreiben\(\) \|\| /g) || []).length).toBe(6);
  });
});
