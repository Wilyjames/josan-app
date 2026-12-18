// ============================================================
//  VITESSE 1218 — lot 1 (le JS du démarrage) : le relais du pont, « même résultat », prouvé.
//  pontHoerer.js (chargé au démarrage) charge pont.js par le relais pontLaden.js : même condition (les trois clés),
//  même mémoire (installé une fois), même installation (pontInstallieren de pont.js, valeur rendue telle quelle).
//  Ce qui change : le découpage. pont.js n'est plus un import() du démarrage, sa fermeture quitte la « Hülle »
//  (scripts/lib/chunk-plan.mjs) et ≈ 0,9 Mo bruts quittent `geteilt`, chargé à chaque démarrage (clé AUS en prod).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";

const ROOT = path.resolve(__dirname, "../../..");
const lies = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const AN = { "concept:vernetzung_1217": "an", "vernetzung:ereignis_1217": "an", "vernetzung:pont_1218": "an" };

afterEach(() => { vi.doUnmock("../../lib/vernetzung/pont.js"); vi.resetModules(); });

describe("relais du pont", () => {
  it("pontLaden() rend ce que rend pontInstallieren() de pont.js", async () => {
    vi.resetModules();
    vi.doMock("../../lib/vernetzung/pont.js", () => ({ pontInstallieren: () => "installé" }));
    const { pontLaden } = await import("../../lib/vernetzung/pontLaden.js");
    expect(await pontLaden()).toBe("installé");
  });
  it("le chargeur par défaut de pontHoerer passe par le relais (navigateur simulé), une seule fois", async () => {
    vi.resetModules();
    const installieren = vi.fn(() => "installé");
    vi.doMock("../../lib/vernetzung/pont.js", () => ({ pontInstallieren: installieren }));
    const avant = globalThis.window; globalThis.window = {};
    try {
      const h = await import("../../lib/vernetzung/pontHoerer.js");
      h._bancPontLeeren();
      await h.pontKarteGekommen(AN);
      await h.pontKarteGekommen(AN);
      expect(installieren).toHaveBeenCalledTimes(1);
      expect(h.pontKarteGekommen({ ...AN, "vernetzung:pont_1218": "aus" })).toBeNull();   // AUS : rien
    } finally { if (avant === undefined) delete globalThis.window; else globalThis.window = avant; }
  });
  it("clé AUS (prod) : le relais n'est jamais chargé", async () => {
    vi.resetModules();
    const installieren = vi.fn();
    vi.doMock("../../lib/vernetzung/pont.js", () => ({ pontInstallieren: installieren }));
    const avant = globalThis.window; globalThis.window = {};
    try {
      const h = await import("../../lib/vernetzung/pontHoerer.js");
      h._bancPontLeeren();
      expect(h.pontKarteGekommen({ "concept:vernetzung_1217": "an", "vernetzung:ereignis_1217": "an" })).toBeNull();
      expect(installieren).not.toHaveBeenCalled();
    } finally { if (avant === undefined) delete globalThis.window; else globalThis.window = avant; }
  });
  it("source : pontHoerer importe le relais, plus pont.js ; le relais importe pont.js", () => {
    const h = lies("src/lib/vernetzung/pontHoerer.js");
    expect(h).toContain('import("./pontLaden.js").then((m) => m.pontLaden())');
    expect(h).not.toContain('import("./pont.js")');
    expect(lies("src/lib/vernetzung/pontLaden.js")).toContain('export const pontLaden = () => import("./pont.js").then((m) => m.pontInstallieren());');
  });
});
