// ============================================================
//  Z1 · AUTO-1214 (14.12.2026) — « Wie selbstständig arbeitet dein Zwilling? » (client).
//   ① clé AUS : jamais monté, rien n'est lu ; Regler › Selbstständigkeit et la page de réglage : le rendu d'hier
//   ② clé AN : cinq gros choix, l'aperçu en une ligne, un seul « Ja, so einstellen » (Geschäftsführung) ; Lohn « immer Stufe 1 »
//   (le geste, cliqué pour de vrai : banc Chromium selbst-wahl-browser.test.js)
//   ④ pas la Geschäftsführung, ou exercice : aucun bouton ; refus du serveur (55000) : rien
//   ⑤ charte : pas de <select>, pas d'input date/time, pas de px sauf 1px, pas de #000
//  Données inventées.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { autopilotLeserSetzen } from "../../../../lib/autopilot/autopilot.js";
import SelbstWahl from "../SelbstWahl.jsx";
import { vorschauSatz, SELBST_TEXT } from "../selbst.js";

afterEach(() => { schalterLeserSetzen(null); autopilotLeserSetzen(null); });
const an = (wert) => autopilotLeserSetzen((k) => k === "zwilling:autopilot_1214" && wert === "an");
const V = (n, allein, bleiben, nachJa = 0) => ({ stufe: n, aktionen: 765, allein, bleiben, nach_ja: nachJa, vorschlag: 765 - allein - nachJa,
  warum: { lohn: 14, projekte: 52, eigene: 38, zeilen: 0, bereich: 0, stufe: bleiben - 104 } });
const D = (darf = true) => ({ global: 4, version: 1, lohn: 1, darf,
  vorschau: [V(1, 0, 765), V(2, 0, 765), V(3, 0, 765, 661), V(4, 661, 104), V(5, 661, 104)], jetzt: V(4, 661, 104),
  bereiche: [{ bereich: "planung", stufe: null, wirksam: 4, aktionen: 42 }, { bereich: "projekte", stufe: 2, wirksam: 2, aktionen: 52 }] });

describe("AUTO-1214 · Selbstständigkeit 1–5", () => {
  it("① clé AUS : rien rendu, rien lu", async () => {
    an(undefined);
    const lesen = vi.fn(async () => D());
    expect(renderToStaticMarkup(<SelbstWahl start={D()} porten={{ lesen, setzen: vi.fn() }} />)).toBe("");
    expect(renderToStaticMarkup(<SelbstWahl porten={{ lesen, setzen: vi.fn() }} />)).toBe("");
    expect(lesen).not.toHaveBeenCalled();
  });
  it("② clé AN : cinq choix, l'aperçu en une ligne, un seul Ja, Lohn immer Stufe 1", () => {
    an("an");
    const h = renderToStaticMarkup(<SelbstWahl start={D()} porten={{ lesen: vi.fn(), setzen: vi.fn() }} />);
    for (const s of ["Ich informiere", "Ich schlage vor", "Ich mache es nach deinem Ja", "Ich mache es selbst, du kannst widersprechen", "Ich passe auch meine Schwellen an"]) expect(h).toContain(s);
    expect(h).toContain("661 Aktionen laufen von allein · 104 bleiben bei dir: Projekte, deine Zeilen, Lohn");
    expect((h.match(/Ja, so einstellen/g) || []).length).toBe(1);
    expect(h).toContain("Lohn: immer Stufe 1");
    expect(h).toMatch(/data-stufe="4" aria-pressed="true"/);
  });
  it("④ pas la Geschäftsführung, ou exercice : aucun bouton actif ; refus du serveur : rien", () => {
    an("an");
    for (const props of [{ start: D(false) }, { start: D(true), nurLesen: true }]) {
      const h = renderToStaticMarkup(<SelbstWahl {...props} porten={{ lesen: vi.fn(), setzen: vi.fn() }} />);
      expect(h).not.toContain("Ja, so einstellen");
      expect(h).toContain("Nur die Geschäftsführung stellt das ein.");
      expect((h.match(/<button[^>]*disabled/g) || []).length).toBe((h.match(/<button/g) || []).length - 1);   // seul le lien « Für einen Bereich anders » reste
    }
    expect(renderToStaticMarkup(<SelbstWahl start={{ fehler: true, code: "55000" }} porten={{ lesen: vi.fn(), setzen: vi.fn() }} />)).toBe("");
  });
  it("vorschauSatz : pur, singulier, vide sans chiffres", () => {
    expect(vorschauSatz(null)).toBe("");
    expect(vorschauSatz({ allein: 1, bleiben: 0, warum: {} })).toBe("1 Aktion läuft von allein");
  });
  it("⑤ charte", () => {
    for (const f of ["SelbstWahl.jsx", "selbst.js"]) {
      const src = fs.readFileSync(path.join(process.cwd(), "src/modules/zwillingRegler/selbst", f), "utf8");
      expect(src, f).not.toMatch(/<select|type="date"|type="time"|#000\b/);
      expect(src.replace(/\b1px\b/g, ""), f).not.toMatch(/\d+(\.\d+)?px/);
    }
  });
});

describe("AUTO-1214 · l'accroche d'un interrupteur de fenêtre", () => {
  it("enregistrement : forme stricte ; montré seulement clé AN ; éteint tant que la fenêtre ne dit rien", async () => {
    const { selbstSchalterRegistrieren, selbstSchalterListe, selbstSchalterLeeren } = await import("../selbst.js");
    selbstSchalterLeeren();
    expect(selbstSchalterRegistrieren({ id: "x", lesen: () => false, setzen: () => ({}) })).toBe(false);
    expect(selbstSchalterRegistrieren({ id: "terrain:eskalation_gf", bereich: "terrain", titel: "Eskalation an die GF", lesen: async () => false, setzen: async () => ({}) })).toBe(true);
    expect(selbstSchalterListe().map((s) => s.id)).toEqual(["terrain:eskalation_gf"]);
    an(undefined);
    expect(renderToStaticMarkup(<SelbstWahl start={D()} porten={{ lesen: vi.fn(), setzen: vi.fn() }} />)).toBe("");
    an("an");
    expect(renderToStaticMarkup(<SelbstWahl start={D()} porten={{ lesen: vi.fn(), setzen: vi.fn() }} />)).toContain('data-anker="zwilling.selbststaendigkeit.zusatz"');
    selbstSchalterLeeren();
    expect(renderToStaticMarkup(<SelbstWahl start={D()} porten={{ lesen: vi.fn(), setzen: vi.fn() }} />)).not.toContain("zusatz");
  });
});

describe("AUTO-1214 · la convention de chargement des interrupteurs de fenêtre", () => {
  it("SelbstWahl charge src/modules/*/autopilot*/selbst.js (motif publié dans INTERFACE-1214.md)", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/zwillingRegler/selbst/SelbstWahl.jsx"), "utf8");
    expect(src).toContain('import.meta.glob(["../../*/autopilot*/selbst.js", "!../../*[lL][oO][hH][nN]*/**", "!../../*[lL][oO][hH][nN]*"], { eager: true })');   // 2dda070cb5 (K-TROUS-FILS) : le motif publié, les modules de paie exclus par le nom
    const doc = fs.readFileSync(path.join(process.cwd(), "docs/autopilot/INTERFACE-1214.md"), "utf8");
    expect(doc).toContain("src/modules/<module>/autopilot*/selbst.js");
  });
});
