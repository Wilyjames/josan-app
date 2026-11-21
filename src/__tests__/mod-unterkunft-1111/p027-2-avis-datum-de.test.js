// P027-2 — les avis Unterkunft (Zuordnung, Entscheidung) écrivent les dates
// « 09.11.2026 » et la décision « Unterkunft » / « Fahrt », plus l'ISO ni le
// code brut. Les données (Verlauf, magasin) restent en ISO.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { unterkunftRepository, unterkunftZuordnungRepository, unterkunftEntscheidungRepository,
  UNTERKUNFT_ZUORDNUNG_EMPFAENGER, _ukGlockenRuhe } from "../../modules/unterkunft/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

beforeEach(() => { setDemo(true); _resetDemo(); Object.keys(MEM).forEach((k) => delete MEM[k]); });
const avis = async (drole, typ) => ((await notificationsRepository.list({ drole, art: "dispo", kind: "dispo" })) || [])
  .filter((n) => n.typ === typ || String(n.id).startsWith(typ));

describe("P027-2 · dates et mots allemands dans les avis Unterkunft", () => {
  it("Zuordnung : « 2 Mitarbeiter geplant, 02.11.2099 → 22.11.2099. »", async () => {
    const u = await unterkunftRepository.anlegen({ name: "P027-HAUS", plaetze: 4 }, "banc"); await _ukGlockenRuhe();
    const z = await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "P027-BAU", von: "2099-11-02", bis: "2099-11-22", geplant: 2 }, "banc"); await _ukGlockenRuhe();
    expect(z.von).toBe("2099-11-02");   // la donnée reste ISO
    const l = await avis(UNTERKUNFT_ZUORDNUNG_EMPFAENGER[0], "unterkunft_zuordnung_geaendert");
    expect(l.map((n) => n.text)).toContain("2 Mitarbeiter geplant, 02.11.2099 → 22.11.2099.");
  });
  it("Zuordnung ouverte : « … → offen. »", async () => {
    const u = await unterkunftRepository.anlegen({ name: "P027-HAUS-2", plaetze: 4 }, "banc"); await _ukGlockenRuhe();
    await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "P027-BAU", von: "2099-11-02", bis: "", geplant: 1 }, "banc"); await _ukGlockenRuhe();
    const l = await avis(UNTERKUNFT_ZUORDNUNG_EMPFAENGER[0], "unterkunft_zuordnung_geaendert");
    expect(l.map((n) => n.text)).toContain("1 Mitarbeiter geplant, 02.11.2099 → offen.");
  });
  it("Entscheidung : « Testa Muster — Fahrt, ab 05.10.2099. »", async () => {
    await unterkunftEntscheidungRepository.entscheidungFesthalten({ mitarbeiterName: "Testa Muster",
      baustelle: "P027-BS", von: "2099-10-05", bis: "2099-10-09", wahl: "fahrt",
      entschiedenVon: "P027-DISPO", signalStark: true, notiz: "fährt" }, "P027-DISPO"); await _ukGlockenRuhe();
    const l = await avis("unterkunft", "uk-entscheidung:");
    expect(l).toHaveLength(1);
    expect(l[0].text).toMatch(/^Testa Muster — Fahrt.*, ab 05\.10\.2099\. Entschieden von P027-DISPO\.$/);
    expect(l[0].text).not.toMatch(/fahrt,|2099-10-05/);
  });
});
