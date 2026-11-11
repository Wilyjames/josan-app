// l-revue-c 11.11 — R24 lot 4 (VMA, vmaRegelAm) : à AUS (défaut de `lohn_revue_lib`), le calcul d'aujourd'hui ne bouge pas.
import { describe, it, expect } from "vitest";
import { vmaRegelAm, vmaTagesSatz, lohnRevueLib } from "../../lib/lohn.js";
import { satzAbDatum, ART_VMA } from "../../modules/lohn/zuschlagSaetze.js";

describe("lohn_revue_lib AUS · vmaRegelAm comme au train", () => {
  it("AUS est le défaut", () => expect(lohnRevueLib()).toBe(false));
  it("une version « 10 € ab 01.12.2026 » : décembre retombe sur « hinweis » (comportement d'aujourd'hui)", () => {
    const { sd } = satzAbDatum({}, { art: ART_VMA, wert: "10", gueltigAb: "2026-12-01" });
    expect(vmaRegelAm(sd, "2026-12-15").modus).toBe("hinweis");
    expect(vmaTagesSatz(480, vmaRegelAm(sd, "2026-11-15"))).toBe(8);
  });
  it("un Modus « hinweis » daté au 01.12.2026 : octobre est « hinweis » aussi (comportement d'aujourd'hui)", () => {
    expect(vmaRegelAm({ vma: { modus: "hinweis", gueltigAb: "2026-12-01" } }, "2026-10-15").modus).toBe("hinweis");
    expect(vmaRegelAm({}, "2026-10-15").modus).toBe("auszahlung");
  });
});
