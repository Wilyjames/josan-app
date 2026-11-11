// AV-16 — le prédicat du bouton dit exactement ce que dit la porte de la cascade. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import { setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { verwaltungRepository } from "../repository.js";
import { darfMitarbeiterEntfernen } from "../mitarbeiterEntfernenDarf.js";

describe("AV-16 — darfMitarbeiterEntfernen = porte de mitarbeiterEntfernt", () => {
  afterEach(() => setVerlaufAkteur(null));
  for (const rolle of Object.keys(DROLE_LABEL)) {
    it(rolle, async () => {
      setDemo(true);
      setVerlaufAkteur({ name: "Erfunden", drole: rolle });
      let tuer = true;
      try { await verwaltungRepository.mitarbeiterEntfernt("m-erf", "Erfunden", "Erfunden Max", "Austritt", { nurPruefen: true }); }
      catch { tuer = false; }
      expect(darfMitarbeiterEntfernen(rolle)).toBe(tuer);
    });
  }
  it("Teamleiter : fermé (la cascade reste au domaine verwaltung)", () => {
    expect(darfMitarbeiterEntfernen("teamleiter")).toBe(false);
    expect(darfMitarbeiterEntfernen("")).toBe(false);
  });
});
