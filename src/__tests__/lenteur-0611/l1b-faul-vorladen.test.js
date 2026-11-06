// ============================================================
//  LENTEUR 06.11 · RELECTURE T2 B-1 — les 14 écrans faul se préchargent au
//  repos, une fois la session établie (src/lib/faulVorladen.js, appelé par
//  AuthGate.maSchlankNachProfil). Sans cela, un écran jamais ouvert en ligne
//  ne s'ouvre pas hors ligne (le SW ne précache que KERN).
//  Preuve navigateur : scripts/lenteur/faul-offline.mjs (build + SW + hors ligne).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { FAUL_LADER, faulVorladen, _faulVorladenVergessen, VERZOEGERUNG_MS } from "../../lib/faulVorladen.js";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const lies = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const APP = lies("src/legacy/App.jsx");
const VOR = lies("src/lib/faulVorladen.js");
const GATE = lies("src/AuthGate.jsx");

// les 14 du point 1 = les lignes marquées « LENTEUR 06.11 » (les 55 autres faul d'App sont antérieurs au lot)
const L1 = ["AssistentPanel", "DurchfuehrungBoard", "Zeiterfassung", "LageMitarbeiter", "KatalogSchirm", "DossierSchirm", "BueroPersonal",
  "ImportVorschau", "FahrzeugProtokollSheet", "SaatPanel", "GeoLauf", "AdressenErfassen", "VertragsWochenstunden", "LagerAbgleich"];
const appZiele = [...APP.matchAll(/const (\w+)=faul\(\(\)=>import\("\.\.\/(modules\/[^"]+)"\)\);/g)].filter((m) => L1.includes(m[1])).map((m) => m[2]).sort();
const vorZiele = [...VOR.matchAll(/import\("\.\.\/(modules\/[^"]+)"\)/g)].map((m) => m[1]).sort();

beforeEach(() => _faulVorladenVergessen());

describe("lenteur B-1 · préchargement des écrans faul", () => {
  it("la liste = exactement les 14 écrans faul du point 1, chemins d'App.jsx", () => {
    expect(appZiele.length).toBe(14);
    expect(vorZiele).toEqual(appZiele);
    expect(FAUL_LADER.length).toBe(14);
  });
  it("AuthGate le lance avec le profil (ligne du profil « ok »), quel que soit le schalter — la ligne maSchlankNachProfil reste figée (r355)", () => {
    const z = GATE.split("\n").find((l) => l.includes('if (erg.zustand === "ok") maSchlankNachProfil(data && data.role);'));
    expect(z).toMatch(/maSchlankNachProfil\(data && data\.role\); if \(erg\.zustand === "ok"\) faulVorladen\(\);/);
    expect(GATE.split("\n").find((l) => l.startsWith("const maSchlankNachProfil"))).not.toMatch(/faulVorladen/);
    // chargé À LA DEMANDE : un import statique depuis AuthGate (chunk de démarrage) mettrait les 14 écrans dans
    // l'enveloppe du boot (scripts/lib/chunk-plan.mjs, HÜLLE) — mesuré : 4 écrans passent dans `geteilt`, +63 ko br au démarrage.
    expect(GATE).not.toMatch(/import \{[^}]*\bfaulVorladen\b[^}]*\} from/);
    expect(GATE).toMatch(/const faulVorladen = \(\) => \{ import\("\.\/lib\/faulVorladen\.js"\)\.then\(\(m\) => m\.faulVorladen\(\), \(\) => \{\}\); \};/);
  });
  it("au repos, après le délai : chaque écran importé, une seule fois par chargement", () => {
    const appels = [];
    let fn = null, opt = null;
    const nach = (f, o) => { fn = f; opt = o; return () => {}; };
    const lader = Array.from({ length: 14 }, (_, i) => () => { appels.push(i); return Promise.resolve({}); });
    faulVorladen({ nach, lader });
    expect(appels).toEqual([]);           // rien avant le repos
    expect(opt.verzoegerung).toBe(VERZOEGERUNG_MS);
    expect(VERZOEGERUNG_MS).toBeGreaterThan(0);
    fn();
    expect(appels.length).toBe(14);
    let zweiter = false;
    faulVorladen({ nach: () => { zweiter = true; return () => {}; }, lader });
    expect(zweiter).toBe(false);
  });
  it("un import qui échoue (rejet ou exception) n'empêche pas les autres", async () => {
    const ok = [];
    let fn = null;
    const lader = [() => Promise.reject(new Error("x")), () => { throw new Error("y"); }, () => { ok.push(1); return Promise.resolve(); }];
    faulVorladen({ nach: (f) => { fn = f; return () => {}; }, lader });
    expect(() => fn()).not.toThrow();
    await Promise.resolve();
    expect(ok).toEqual([1]);
  });
});
