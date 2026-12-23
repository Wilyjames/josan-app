// ============================================================
//  A61 (C, 19.12) — QuellenBand sans import() : la Zufuhr se charge HORS V2 (src/lib/v2Zufuhr.js), déposée dans
//  kern/appTor.js par src/supabase.js ; V2Krise lit suchLinks/suchFiche par la même porte.
//  ① QuellenBand.jsx et V2Krise.jsx : aucun import() ; aucun fichier de paie atteint (traceur _paieSpur, qui ne lit rien).
//  ② porte vide → zusatzAnstossen rend null (rien lu) ; clé AUS → null, la porte n'est pas touchée.
//  ③ porte remplie → v2ZusatzLaden({ an, sofort }) appelé une fois, son résultat rendu tel quel ; un échec → null.
//  ④ v2Zufuhr.js = le corps d'hier de zusatzAnstossen (436faa2846), seuls les chemins changent (même dossier de départ).
//  ⑤ hôtes sans ligne ajoutée : QuellenBand.jsx, V2Krise.jsx, src/supabase.js.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";
import { appTorSetzen, _appTorLeeren } from "../../kern/appTor.js";
import { zusatzAnstossen } from "../QuellenBand.jsx";
import { paieSpur } from "../../__tests__/_paieSpur.js";

const WURZEL = resolve(__dirname, "../../../../..");
const BASIS = "436faa2846";
const lies = (p) => readFileSync(join(WURZEL, p), "utf8");
const basis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
afterEach(() => _appTorLeeren());

describe("A61 (C) · QuellenBand / V2Krise par la porte", () => {
  it("① aucun import() ; plus aucune chaîne vers la paie", () => {
    for (const d of ["src/modules/v2/anschluss/QuellenBand.jsx", "src/modules/v2/ansicht/V2Krise.jsx"]) {
      expect(lies(d), d).not.toMatch(/import\(/);
      expect(paieSpur(join(WURZEL, d)).paie, d).toEqual([]);
    }
    for (const d of ["ressourcen/nachweisHost.jsx", "stadt/stadtHost.jsx", "stammqualitaet/stammHost.jsx", "tafel/tafelHost.jsx"])
      expect(paieSpur(join(WURZEL, "src/modules/v2/ansicht", d)).paie, d).toEqual([]);
  });
  it("② porte vide : null, rien lu ; clé AUS : null, la porte n'est pas touchée", () => {
    expect(zusatzAnstossen({ an: () => true })).toBe(null);
    const laden = vi.fn();
    appTorSetzen({ v2Zufuhr: laden });
    expect(zusatzAnstossen({ an: () => false })).toBe(null);
    expect(laden).not.toHaveBeenCalled();
  });
  it("③ porte remplie : v2ZusatzLaden({ an, sofort }) une fois, résultat rendu tel quel ; échec → null", async () => {
    const an = () => true;
    const v2ZusatzLaden = vi.fn(async () => "gemeldet");
    appTorSetzen({ v2Zufuhr: async () => ({ v2ZusatzLaden }) });
    await expect(zusatzAnstossen({ an, sofort: true })).resolves.toBe("gemeldet");
    expect(v2ZusatzLaden).toHaveBeenCalledTimes(1);
    expect(v2ZusatzLaden).toHaveBeenCalledWith({ an, sofort: true });
    appTorSetzen({ v2Zufuhr: async () => { throw new Error("chunk"); } });
    await expect(zusatzAnstossen({ an })).resolves.toBe(null);
    appTorSetzen({ v2Zufuhr: () => { throw new Error("sync"); } });
    await expect(zusatzAnstossen({ an })).resolves.toBe(null);
  });
  it("④ v2Zufuhr.js : le corps d'hier, mêmes modules, mêmes dépôts (seuls les chemins changent)", () => {
    const alt = basis("src/modules/v2/anschluss/QuellenBand.jsx");
    const a = alt.slice(alt.indexOf("  const werkzeuge = Promise.all("), alt.indexOf("    .catch(() => null);\n}\n") + "    .catch(() => null);\n".length);
    const neu = lies("src/lib/v2Zufuhr.js");
    const n = neu.slice(neu.indexOf("  const werkzeuge = Promise.all("), neu.indexOf("    .catch(() => null);\n}\n") + "    .catch(() => null);\n".length);
    const absolut = (t, dir) => t.replace(/import\("([^"]+)"\)/g, (_, q) => `import("${resolve(WURZEL, dir, q).slice(WURZEL.length + 1)}")`);
    // 23.12.2026 (C2-PROFILE13) : une seule chose en plus, le oui / non du serveur pour les pièces médicales ; hors du moteur du Planspiel il manque toujours
    const MED = "(medizinRichterSetzen((...a) => (mz.medizinVerdeckt() && mz.medizinServerUrteil() ? mz.maPlanbarVerdeckt(...a) : null)), ";
    expect(n.split(MED)).toHaveLength(2);
    const ohne = n.replace(MED, "").replace("!mz.medizinVerdeckt() || mz.medizinServerUrteil() })))", "!mz.medizinVerdeckt() }))").replace(/, sauf si le oui \/ non du serveur est là[^\n]*/, "");
    expect(absolut(ohne, "src/lib")).toBe(absolut(a, "src/modules/v2/anschluss"));
    expect(a.length).toBeGreaterThan(500);
    expect(neu).toMatch(/^import \{ v2WerkzeugeSetzen \} from "\.\.\/modules\/v2\/anschluss\/werkzeugTor\.js";$/m);
    expect(neu).toMatch(/^import \{ v2ZusatzMelden \} from "\.\.\/modules\/v2\/anschluss\/zusatz\.js";$/m);
    expect(lies("src/supabase.js")).toContain('v2Zufuhr: () => import("./lib/v2Zufuhr.js"), unterkunft: () => import("./modules/unterkunft/entscheidung.js")');
  });
  it("⑤ hôtes : aucune ligne ajoutée", () => {
    for (const d of ["src/modules/v2/anschluss/QuellenBand.jsx", "src/modules/v2/ansicht/V2Krise.jsx", "src/supabase.js"])
      expect(lies(d).split("\n").length, d).toBe(basis(d).split("\n").length);
  });
});
