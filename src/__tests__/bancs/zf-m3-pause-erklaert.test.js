// ZF-m3 (B.zf01, 07.11.2026) — Wortlaut, réponse 24 : « Sur le LNW signé, inscrire la pause réellement
// déclarée et vérifiée, pas une pause inventée depuis le planning. Le brouillon peut proposer la règle …
// en la marquant « prévue ». L'exemple Lohr indique 45 min pour 21:00–09:45 : cette divergence avec la
// proposition de 60 doit être signalée et vérifiée, jamais corrigée silencieusement. » Données inventées.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lnwZeile } from "../../lib/lnw.js";

const ID = "zf-m3-erfunden";
const e = { id: ID, datum: "2026-11-10", name: "Nora Falkenbach (erfunden)", von: "21:00", bis: "09:45", funktion: "100 SI", status: "" };
const kunde = { name: "Prüfkunde (erfunden)", lnwMitIstzeiten: true };
const zeile = (rec) => lnwZeile(e, { kunde, ist: { [ID]: rec } }).zeile;

describe("ZF-m3 · la pause déclarée et vérifiée sur le LNW", () => {
  it("Ist vérifié avec une pause déclarée de 45 min : le LNW porte 45, pas la règle (60)", () => {
    const z = zeile({ von: "21:00", bis: "09:45", st: "ok", pause: 45 });
    expect(z.pause).toBe("45");
    expect(z.pauseQuelle).toBe("erklaert");
  });
  it("… et la divergence avec la règle est SIGNALÉE (jamais corrigée en silence)", () => {
    const z = zeile({ von: "21:00", bis: "09:45", st: "ok", pause: 45 });
    expect(z.pauseRegel).toBe("60");
    expect(z.pauseAbweichung).toBe(true);
  });
  it("sans pause déclarée : la règle, marquée « prévue »", () => {
    const z = zeile({ von: "21:00", bis: "09:45", st: "ok" });
    expect(z.pause).toBe("60");
    expect(z.pauseQuelle).toBe("regel");
  });
  it("pause déclarée mais Ist NON vérifié (offen) : la règle, marquée « prévue »", () => {
    const z = zeile({ von: "21:00", bis: "09:45", st: "offen", pause: 45 });
    expect(z.pauseQuelle).toBe("regel");
  });
  it("la Zeiterfassung a un champ de saisie de la pause", () => {
    const src = readFileSync(new URL("../../modules/zeitbefund/components/Zeiterfassung.jsx", import.meta.url), "utf8");
    expect(src).toContain('data-anker="ze-ist-pause"');
  });
});
