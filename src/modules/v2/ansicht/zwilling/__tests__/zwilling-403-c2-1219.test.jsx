// ============================================================
//  C2-403-C2 (lot I27, 19.12.2026) — la GARDE CLIENT de zwilling_buero_offen_lesen (AUDIT-403-C2).
//  Le scan (scripts/c2-403/scan.mjs --gegen) : la porte rend 42501 (= 403) au compte SANS profil et au Mitarbeiter.
//  ① bueroKonto : qui est un compte du bureau (droles, drole, chaîne) ; pas d'acteur = pas de session = faux ;
//  ② le TEXTE RÉEL de rpcLesen (BueroEcht.jsx, ReelModi.jsx), exécuté avec la porte réseau remplacée par un témoin :
//     Mitarbeiter / sans profil / pas d'acteur → AUCUN appel, refus 42501 « ohne Aufruf » ; bureau → un appel ;
//  ③ bueroPorten → { fehler, code 42501 } → « Nur für das Büro. » ; l'écran Büro dit « nicht gelesen » ;
//  ④ clé AUS : les écrans ne sont pas montés (V2Szenarien / V2Modi = rien) → aucune lecture, comme avant.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { bueroKonto, nichtBueroFehler } from "../bueroTor.js";
import { bueroPorten, bueroFehlerText } from "../echt.js";
import { V2Szenarien, V2Modi } from "../V2Zwilling.jsx";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
afterEach(() => { akteurLeserSetzen(null); schalterLeserSetzen(null); });

/** Le corps réel de `async function rpcLesen(name, args) { … }` d'un fichier, la porte réseau remplacée par `laden`. */
function rpcLesenAus(datei, laden) {
  const src = lies(datei);
  const m = src.match(/async function rpcLesen\(name, args\) \{\n([\s\S]*?)\n\}\n/);
  if (!m) throw new Error(`rpcLesen introuvable dans ${datei}`);
  const koerper = m[1].replace(/await import\(["'][^"']*supabase\.js["']\)/, "await laden()")
    .replace(/appSupabase\(\)/, "(await laden()).supabase");   // C2-INT (I136) : ReelModi lit le client par kern/appTor.js (keine-paie A61)
  expect(koerper).toContain("await laden()");
  // eslint-disable-next-line no-new-func
  return new Function("bueroKonto", "nichtBueroFehler", "laden", `return async function rpcLesen(name, args) {\n${koerper}\n};`)(bueroKonto, nichtBueroFehler, laden);
}

const DATEIEN = ["src/modules/v2/ansicht/zwilling/BueroEcht.jsx", "src/modules/v2/ansicht/zwilling/ReelModi.jsx"];
const BUERO15 = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];

describe("C2-403-C2 ① bueroKonto", () => {
  it("les 15 profils du bureau : vrai ; Mitarbeiter, sans profil, pas d'acteur : faux", () => {
    for (const d of BUERO15) expect(bueroKonto({ name: "x", rolle: "disposition", drole: d, droles: [] }), d).toBe(true);
    expect(bueroKonto({ name: "x", rolle: "mitarbeiter", drole: "mitarbeiter", droles: [] })).toBe(false);
    expect(bueroKonto({ name: "x", rolle: "", drole: "", droles: [] })).toBe(false);
    expect(bueroKonto(null)).toBe(false);
    expect(bueroKonto("chefin")).toBe(true);
    expect(bueroKonto({ drole: "mitarbeiter", droles: ["mitarbeiter", "qm"] })).toBe(true);   // l'union des profils du compte
  });
  it("sans argument : l'acteur courant (akteurKarte)", () => {
    expect(bueroKonto()).toBe(false);
    akteurLeserSetzen(() => ({ name: "A", rolle: "disposition", drole: "einsatzleiter", droles: [] }));
    expect(bueroKonto()).toBe(true);
    akteurLeserSetzen(() => ({ name: "M", rolle: "mitarbeiter", drole: "mitarbeiter", droles: [] }));
    expect(bueroKonto()).toBe(false);
  });
});

describe("C2-403-C2 ② le texte réel de rpcLesen : aucun appel hors bureau", () => {
  for (const datei of DATEIEN) {
    it(`${path.basename(datei)} : Mitarbeiter, sans profil, pas d'acteur → 0 appel, 42501 ; bureau → 1 appel`, async () => {
      const rufe = [];
      const laden = async () => ({ supabase: { rpc: async (n, a) => { rufe.push(n); return { data: { profile: [] }, error: null }; } } });
      const rpc = rpcLesenAus(datei, laden);
      for (const akteur of [{ drole: "mitarbeiter", rolle: "mitarbeiter" }, { drole: "", rolle: "" }, null]) {
        akteurLeserSetzen(() => akteur);
        let fehler = null;
        try { await rpc("zwilling_buero_offen_lesen", {}); } catch (e) { fehler = e; }
        expect(fehler && fehler.code).toBe("42501");
        expect(fehler.ohneAufruf).toBe(true);
      }
      expect(rufe).toEqual([]);
      for (const d of BUERO15) {
        akteurLeserSetzen(() => ({ drole: d, rolle: "disposition" }));
        expect(await rpc("zwilling_buero_offen_lesen", {})).toEqual({ profile: [] });
      }
      expect(rufe).toHaveLength(15);
      // la garde ne relâche pas l'autre : un autre nom reste refusé, sans appel
      await expect(rpc("zwilling_fakten_lesen", {})).rejects.toMatchObject({ code: "42501" });
      expect(rufe).toHaveLength(15);
    });
  }
  it("la garde est AVANT le chargement du client réseau, une fois par fichier ; toujours un seul .rpc(", () => {
    for (const datei of DATEIEN) {
      const src = lies(datei);
      const g = src.indexOf("if (!bueroKonto()) throw nichtBueroFehler();");
      expect(g, datei).toBeGreaterThan(0);
      expect(src.indexOf("if (!bueroKonto())", g + 1), datei).toBe(-1);
      const c = Math.max(src.indexOf('await import("../../../../supabase.js")'), src.indexOf("const supabase = appSupabase();"));   // C2-INT (I136) : import() ou porte kern/appTor.js
      expect(c, datei).toBeGreaterThan(0);
      expect(g, datei).toBeLessThan(c);
      // I149 (porté d'I107 842f15494e) : UN SEUL chargement du client par fichier (import() OU porte, jamais les deux, jamais deux fois) —
      // sinon un second chemin vers le client pourrait passer avant la garde sans que Math.max le voie.
      const laden = ['await import("../../../../supabase.js")', "appSupabase()"].map((x) => src.split(x).length - 1);
      expect(laden[0] + laden[1], datei).toBe(1);
      expect(src.match(/\.rpc\(/g), datei).toHaveLength(1);
    }
  });
});

describe("C2-403-C2 ③ l'écran dit « nicht gelesen »", () => {
  it("bueroPorten sur le refus client → { fehler, 42501 } → « Nur für das Büro. »", async () => {
    const a = await bueroPorten(async () => { throw nichtBueroFehler(); }).lesen();
    expect(a).toMatchObject({ fehler: true, code: "42501" });
    expect(bueroFehlerText(a)).toBe("Nur für das Büro.");
  });
  it("bueroTor.js : pur — aucun réseau, aucune paie, un seul import (akteurKarte)", () => {
    const src = lies("src/modules/v2/ansicht/zwilling/bueroTor.js");
    const imp = [...src.matchAll(/^import .* from ["']([^"']+)["']/gm)].map((m) => m[1]);
    expect(imp).toEqual(["../../../../lib/akteurKarte.js"]);
    expect(src.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n")).not.toMatch(/supabase|fetch\(|lohn|woche\.js|vertretungQuelle|AbwesenheitenView/i);
  });
});

describe("C2-403-C2 ④ clé AUS : rien n'est monté, rien n'est lu", () => {
  it("V2Szenarien et V2Modi rendent rien, quel que soit l'acteur", () => {
    for (const akteur of [null, { drole: "mitarbeiter" }, { drole: "chefin" }]) {
      akteurLeserSetzen(() => akteur);
      schalterLeserSetzen(() => ({}));
      expect(r(h(V2Szenarien))).toBe("");
      expect(r(h(V2Modi))).toBe("");
    }
  });
});
