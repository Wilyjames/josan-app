// ============================================================
//  PORTE-3 · 13.12.2026 — point 4 du hotfix prod 19:05 : une durée s'écrit « Std. », jamais « h »,
//  dans les écrans du Zwilling, du Leitstand, de la Lage, du Regler, de la Bilanz et de Mein Zwilling.
//  Le formateur commun est premium/zahlen.js (std, STD, einheitText). La paie (src/modules/lohn/**,
//  AbwesenheitenView, lohn*) n'est PAS concernée : ses empreintes sont gelées, ce banc ne la lit pas.
//  Une heure d'horloge reste « 19:05 Uhr ». Données INVENTÉES, aucune personne réelle.
//  Rouge si « \d h » (chiffre, espace, h) arrive au rendu, ou si une source de ces écrans l'écrit.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const WURZEL = path.resolve(__dirname, "../../..");
const P = { "zwilling:premium_ueberall_1213": "an" };
// « 48 h », « 0 h », « 1.052 h », « +2,4 h » — mais pas « 19:05 Uhr », ni « 8 heute »
const DAUER_H = /\d h(?![a-zäöüß])/i;
const text = (html) => html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;| /g, " ").replace(/\s+/g, " ");

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("le motif lui-même", () => {
  it("attrape « 48 h », « ≈ 0 h », « −8,4 h » ; laisse « 19:05 Uhr », « 48 Std. », « 3 heute »", () => {
    for (const t of ["≈ 48 h", "0 h frei", "−8,4 h unter Soll", "1.052 h"]) expect(t).toMatch(DAUER_H);
    for (const t of ["19:05 Uhr", "48 Std.", "3 heute", "2 hat"]) expect(t).not.toMatch(DAUER_H);
  });
});

describe("le formateur commun (premium/zahlen.js)", () => {
  it("std → « Std. », einheitText traduit l'unité « h » d'une donnée, signiert suit STD", async () => {
    const Z = await import("../../modules/zwillingRegler/premium/zahlen.js");
    expect(Z.std(1052)).toBe("1.052 Std.");
    expect(Z.std(55.6)).toBe("55,6 Std.");
    expect(Z.std(null)).toBe("—");
    expect(Z.einheitText("h")).toBe("Std.");
    expect(Z.einheitText("Fälle")).toBe("Fälle");
    expect(Z.signiert(-8.4, Z.STD)).toBe("−8,4 Std.");
  });
  it("ZpZahl / ZpHeld : une unité « h » passée en donnée s'affiche « Std. »", async () => {
    await lade({});
    const T = await import("../../modules/zwillingRegler/premium/Teile.jsx");
    const zahl = r(h("ul", null, h(T.ZpZahl, { label: "Stunden im Spiel", wert: "12,5", einheit: "h" })));
    const held = r(h(T.ZpHeld, { wert: "48", einheit: "h", ungefaehr: true, label: "blockiert" }));
    for (const html of [zahl, held]) { expect(text(html)).not.toMatch(DAUER_H); expect(html).toContain("Std."); }
  });
});

describe("rendu des écrans (Lage · Regelkreis, Dein Gewicht), AUS et AN", () => {
  const A = (regel, t, extra = {}) => ({ id: regel + (extra.n || ""), regel, text: t, rang: 1, aktion: { view: "plan" }, ...extra });
  const K = { gelesen: true, stumm: [], aufgaben: [A("schicht_problem", "Schicht ohne Besetzung", { anzahl: 2 }), A("einweisung_fehlt", "Einweisung fehlt"), A("schicht_unbestaetigt", "Schicht unbestätigt", { anzahl: 3 })] };
  const LEER = { gelesen: true, aufgaben: [], stumm: [] };
  for (const [name, karte] of [["AUS", {}], ["AN", P]]) {
    it(`${name} : Mein Regelkreis — chargé et vide — sans « \\d h »`, async () => {
      await lade({ "zwilling:profil_regelkreis_1213": "an", ...karte });
      const { default: PR } = await import("../../modules/zwillingRegler/etape4/ProfilRegelkreis.jsx");
      const voll = r(h(PR, { drole: "einsatzleiter", kompass: K, onGehZu: () => {} }));
      const leer = r(h(PR, { drole: "einsatzleiter", kompass: LEER, onGehZu: () => {} }));
      for (const html of [voll, leer]) expect(text(html).match(new RegExp(".{0,40}" + DAUER_H.source + ".{0,20}", "gi"))).toBeNull();
      expect(voll).toContain("Std.");
    });
    it(`${name} : Dein Gewicht — sans « \\d h »`, async () => {
      const W = { jetzt: "2026-12-13T08:00:00.000Z", tauschOffen: [], bestaetigungOffen: 4, problemSchichten: [] };
      await lade({ "zwilling:raccord_7_1213": "an", ...karte });
      const Z = await import("../../modules/zwillingRegler/raccord7/ZwillingAccueil.jsx");
      const st = await import("../../modules/zwillingRegler/raccord7/stimme.js");
      const g = st.profilGewicht({ profil: "einsatzleiter", welt: W });
      const html = r(h(Z.GewichtKarte, { drole: "einsatzleiter", g }));
      expect(text(html).match(new RegExp(".{0,40}" + DAUER_H.source + ".{0,20}", "gi"))).toBeNull();
      expect(html).toContain("Std.");
    });
  }
  it("Leitstand : la tuile « Lücke der Woche » dit « Std. verloren »", async () => {
    const src = fs.readFileSync(path.join(WURZEL, "src/modules/zwillingRegler/leitstand/ausnahmen.js"), "utf8");
    expect(src).toContain("Std. verloren");
    expect(src).not.toMatch(/\} h verloren/);
  });
});

describe("balayage des sources de ces écrans (paie exclue)", () => {
  const RACINES = ["src/modules/zwillingRegler", "src/modules/zwillingMa", "src/modules/zwillingZustand", "src/modules/zwillingRechner",
    "src/modules/tagesbericht/components/DigZwLage.jsx", "src/modules/tagesbericht/components/MeinZwilling.jsx", "src/modules/tagesbericht/components/MeinZwillingFokus.jsx",
    "src/modules/maHeute/components/MeinZwillingPlatz.jsx"];
  const PAIE = /(^|\/)(lohn[^/]*|AbwesenheitenView[^/]*)$|\/lohn\//;
  const fichiers = (p) => {
    const abs = path.join(WURZEL, p);
    if (!fs.existsSync(abs)) return [];
    if (fs.statSync(abs).isFile()) return [p];
    return fs.readdirSync(abs).filter((n) => n !== "__tests__").flatMap((n) => fichiers(path.join(p, n)));
  };
  const SOURCES = RACINES.flatMap(fichiers).filter((f) => /\.(jsx?|mjs)$/.test(f) && !PAIE.test(f));
  // ce qui ÉCRIT une durée « h » à l'écran : `${x} h`, {x} h, « als 8 h », signiert(x, "h") — hors CSS (« h2 »)
  const MOTIFS = [/\} h(?=[\s`"<)])/, /\d h(?![a-zA-Zäöüß0-9])/, /signiert\([^)]*,\s*"h"\)/];
  it("le balayage voit bien les écrans", () => {
    expect(SOURCES.length).toBeGreaterThan(50);
    expect(SOURCES.some((f) => f.endsWith("premium/Lage.jsx"))).toBe(true);
    expect(SOURCES.some((f) => f.endsWith("premium/BilanzPremium.jsx"))).toBe(true);
    expect(SOURCES.some((f) => /lohn/i.test(f))).toBe(false);
  });
  it("aucune source n'écrit « <chiffre> h » (hors commentaires)", () => {
    const fautes = [];
    for (const f of SOURCES) {
      fs.readFileSync(path.join(WURZEL, f), "utf8").split("\n").forEach((ligne, i) => {
        const code = ligne.replace(/\/\/.*$/, "").replace(/\/\*.*?\*\//g, "").replace(/^\s*\*.*$/, "").replace(/^\s*\/\*.*$/, "");
        if (MOTIFS.some((m) => m.test(code))) fautes.push(`${f}:${i + 1}`);
      });
    }
    expect(fautes).toEqual([]);
  });
});
