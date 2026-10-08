// ============================================================
//  WORTLAUT 473, LOT H3 (08.10.2026) : ue-r2, arbitrage de la coordination.
//  « Entscheidung zurücknehmen » sans motif : le bouton RESTE ACTIF et le clic
//  REFUSE avec la phrase nommée. Règle de la maison : un refus exige son motif,
//  et un bouton grisé ne dit rien (son title ne se lit pas au doigt).
//  Le banc garde les deux moitiés : l'écran ne grise plus le bouton faute de
//  motif, et la porte refuse avec sa phrase, sans rien écrire.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { setDemo } from "../../../lib/storage.js";
import { unterkunftEntscheidungRepository } from "../repository.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const SRC = readFileSync(join(ICI, "..", "components", "UnterkunftEntscheidung.jsx"), "utf8");

describe("ue-r2 · la reprise sans motif refuse en le disant", () => {
  it("le bouton fall.zuruecknehmen n'est pas grisé faute de motif", () => {
    const i = SRC.indexOf('data-anker="unterkunft-entscheidung.fall.zuruecknehmen"');
    expect(i).toBeGreaterThan(0);
    const knopf = SRC.slice(SRC.lastIndexOf("<button", i), SRC.indexOf("</button>", i));
    expect(knopf).not.toMatch(/disabled=\{!clean\(gruende\[k\]\)\}/);
    expect(knopf).toContain("onClick={() => zuruecknehmen(d, eintrag)}");
  });

  it("le clic passe par la porte, et l'erreur de la porte s'affiche dans fall.fehler", () => {
    const f = SRC.slice(SRC.indexOf("async function zuruecknehmen"), SRC.indexOf("async function zuruecknehmen") + 1400);
    expect(f).toContain("entscheidungZuruecknehmen");
    expect(f).toMatch(/catch \(e\) \{ sage\(k,/);
  });

  it("le motif d'une reprise s'efface avec elle : la décision suivante du même cas en exige un nouveau", () => {
    const f = SRC.slice(SRC.indexOf("async function zuruecknehmen"), SRC.indexOf("async function zuruecknehmen") + 1400);
    const iTor = f.indexOf("entscheidungZuruecknehmen");
    const iWeg = f.indexOf("delete n[k]");
    expect(iWeg, "gruende[k] doit s'effacer après une reprise réussie").toBeGreaterThan(iTor);
    expect(iWeg).toBeLessThan(f.indexOf("catch (e)"));
  });

  it("la porte refuse sans motif, avec la phrase nommée", async () => {
    setDemo(true);
    await expect(unterkunftEntscheidungRepository.entscheidungZuruecknehmen({ id: "x", grund: "  " }))
      .rejects.toThrow("Eine Rücknahme braucht einen Grund — bitte die Notiz ausfüllen.");
  });
});
