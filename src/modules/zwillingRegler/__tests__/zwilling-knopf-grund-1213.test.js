// ============================================================
//  fix:zwilling_knopf_grund_1213 (Z1, 13.12) — audit-knopf-ohne-grund : 7 boutons du Zwilling refusaient sans motif.
//   AUS (défaut) : knopfGrundAn() = false, chaque title vaut "" (l'écran d'aujourd'hui).   AN : le motif est dit.
//  Les conditions `disabled` ne changent pas : on vérifie qu'elles sont les mêmes qu'avant, mot pour mot.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";

async function lade(karte) {
  vi.resetModules();
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  return import("../knopfGrund.js");
}
afterEach(() => { vi.resetModules(); });
const lies = (f) => fs.readFileSync(path.join(process.cwd(), "src/modules/zwillingRegler", f), "utf8");

describe("fix:zwilling_knopf_grund_1213", () => {
  it("AUS : éteinte par défaut", async () => { expect((await lade({})).knopfGrundAn()).toBe(false); });
  it("AN : allumée par la clé seule", async () => {
    expect((await lade({ "fix:zwilling_knopf_grund_1213": "an" })).knopfGrundAn()).toBe(true);
  });
  it("les 7 boutons : condition disabled d'hier intacte, et un title gardé par la clé", () => {
    const D = {
      "components/StundenKette.jsx": ["disabled={laeuft || !gueltig(entwurf)}"],
      "components/VerteilungRegler.jsx": ["disabled={cockpit}", "disabled={laeuft || !wahl.size || gleich}"],
      "etape4/ProfilRegelkreis.jsx": ["disabled={!geh(a)}"],
      "etape7/ReglerSeite.jsx": ["disabled={laeuft || soll === \"\" || !(Number(soll.replace(\",\", \".\")) >= 0 && Number(soll.replace(\",\", \".\")) <= 100)}",
        "disabled={laeuft || !abw.length}", "disabled={laeuft === z.id || n === 5 || n > z.grenze || (n > 2 && n > z.stufe && n > z.verlauf.erlaubt)}"],
    };
    let n = 0;
    for (const [f, conds] of Object.entries(D)) {
      const s = lies(f);
      expect(s).toContain('from "../knopfGrund.js"');
      for (const c of conds) { expect(s, `${f} : ${c}`).toContain(c + " title={knopfGrundAn() && "); n++; }
    }
    expect(n).toBe(7);
  });
});
