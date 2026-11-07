// lohn-ouverts (07.11.2026) — réserve 2 de L-B4 : refaire le `vertragVerlauf` des contrats changés AVANT le
// correctif, depuis le journal de paie (`vertragsart_geaendert`). Données inventées (« P-Vic », « P-Ole »).
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, netMinutes } from "../../../../lib/lohn.js";
import { nachweisMonat, azkVormonatAuto } from "../../nachweis.js";
import { vertragVerlaufAusJournal } from "../../../../lib/vertragVerlaufNachtrag.js";

const montag = (iso) => { const d = new Date(iso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const ein = (name, iso, i) => { const d = new Date(iso + "T00:00:00.000Z"); return { id: "v" + i, name, monday: montag(iso) + "T00:00:00.000Z", tag: (d.getUTCDay() + 6) % 7, date: d, funktion: "100 SI", von: "07:00", bis: "15:30", uhrzeit: "07:00-15:30", net: netMinutes("07:00", "15:30", d), baustelle: "P", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") }; };
const werktage = (j, m) => { const out = []; const n = new Date(Date.UTC(j, m, 0)).getUTCDate(); for (let t = 1; t <= n; t++) { const d = new Date(Date.UTC(j, m - 1, t)); if (d.getUTCDay() % 6) out.push(d.toISOString().slice(0, 10)); } return out; };
const NAME = "P-Vic";
const ALLE = [...werktage(2026, 10).slice(0, 15).map((d, i) => ein(NAME, d, "o" + i)), ...werktage(2026, 11).slice(0, 10).map((d, i) => ein(NAME, d, "n" + i))];
const FICHE = { id: "p-vic", name: NAME, vertrag: "vollzeit_168" };   // fiche d'AVANT le correctif : aucun Verlauf
const J = (ts, vorher, nachher, ref = { mitarbeiter: NAME }) => ({ domaene: "lohn", aktion: "vertragsart_geaendert", ref, vorher, nachher, ts });
const nov = (ma) => { const sd = normSd({ mitarbeiter: [ma], loehne: { "p-vic": { std: 15 } } });
  const k = azkVormonatAuto({ monat: "2026-11", name: NAME, sd, einsaetze: ALLE, maId: "p-vic", bereich: "baustelle", mitAufbau: true });
  return nachweisMonat({ monat: "2026-11", name: NAME, sd, einsaetze: ALLE, azkVormonat: k.vormonat, azkVormonatAufbau: k.vormonatAufbau, azkBezahlbar: k.bezahlbar }); };

describe("réserve L-B4 · Verlauf refait depuis le journal", () => {
  it("témoin du défaut : la fiche nue perd les 600 € d'octobre (1280 €)", () => {
    expect(nov(FICHE).lohnkosten.gesamt).toBe(1280);
  });
  it("journal « werkstudent_80 → vollzeit_168 » le 01.11 (ts 23:30Z du 31.10 = 01.11 à Berlin) → novembre verse les 600 € (1880 €)", () => {
    const r = vertragVerlaufAusJournal(FICHE, [J("2026-10-31T23:30:00Z", "werkstudent_80", "vollzeit_168")]);
    expect(r.patch.vertragVerlauf).toEqual([{ bis: "2026-10-31", vertrag: "werkstudent_80" }]);
    expect(nov({ ...FICHE, ...r.patch }).lohnkosten.gesamt).toBe(1880);
  });
  it("deux gestes en chaîne, dans le désordre du journal → deux paliers", () => {
    const r = vertragVerlaufAusJournal({ ...FICHE, vertrag: "teilzeit_80" }, [J("2026-09-10T08:00:00Z", "vollzeit_168", "teilzeit_80"), J("2026-03-02T08:00:00Z", "werkstudent_80", "vollzeit_168")]);
    expect(r.patch.vertragVerlauf).toEqual([{ bis: "2026-03-01", vertrag: "werkstudent_80" }, { bis: "2026-09-09", vertrag: "vollzeit_168" }]);
  });
  it("chaîne cassée ou fin différente de la fiche → aucun patch, raison dite", () => {
    expect(vertragVerlaufAusJournal(FICHE, [J("2026-11-01T08:00:00Z", "werkstudent_80", "teilzeit_80")]).ohne).toMatch(/Fiche sagt/);
    expect(vertragVerlaufAusJournal(FICHE, [J("2026-03-01T08:00:00Z", "werkstudent_80", "teilzeit_80"), J("2026-11-01T08:00:00Z", "geringfuegig_40", "vollzeit_168")]).ohne).toMatch(/bricht/);
  });
  it("un autre MA, une fiche qui a déjà son Verlauf, aucun geste → rien", () => {
    expect(vertragVerlaufAusJournal(FICHE, [J("2026-11-01T08:00:00Z", "werkstudent_80", "vollzeit_168", { mitarbeiter: "P-Ole" })]).ohne).toMatch(/keine Spur/);
    expect(vertragVerlaufAusJournal({ ...FICHE, vertragVerlauf: [{ bis: "2026-01-01", vertrag: "teilzeit_80" }] }, [J("2026-11-01T08:00:00Z", "werkstudent_80", "vollzeit_168")]).ohne).toMatch(/schon da/);
    expect(vertragVerlaufAusJournal(FICHE, []).ohne).toMatch(/keine Spur/);
  });
});
