// SMART-1 · 26.12.2026 — ein Auftragsbuch, eine Zahl : die Lage, die Zahl an Wily und der Reiter « Aufträge » (auch in Team) zeigen dieselben Aufträge. Alles erfunden.
import { describe, it, expect } from "vitest";
import { auftraegeMein, auftragMerken, auftragNeu, auftragTitel, auftraegeLesen, ENTWURF_PRAEFIX, STUFE } from "../auftraege.js";
import { wilyAuftraege } from "../../../modules/assistent/wilyAuftraege.js";
import { dimensionenVon } from "../../../modules/smart/lageListe.js";
import { wartenAufJa } from "../../../modules/wilyPlattform1224/daten/quellen.js";
const speicher = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const neu = (sp, person, frage, mehr = {}) => { const e = auftragNeu({ titel: `${ENTWURF_PRAEFIX}Aufgabe geben`, stufe: STUFE.VORBEREITEN, person: { name: person }, frage, zeit: "2026-12-26T08:00:00.000Z" }); const r = auftragMerken(sp, { ...(e.auftrag || e), ...mehr }); expect(r.refus).toBeFalsy(); };
describe("ein Buch für Lage, Wily und Team", () => {
  const sp = speicher(); neu(sp, "Eva Probe", "Schilder prüfen"); neu(sp, "Eva Probe", "Helme zählen"); neu(sp, "Kim Muster", "Bus waschen");
  neu(sp, "Eva Probe", "Tor schließen", { stand: "erledigt" }); neu(sp, "Eva Probe", "Tor schließen", { stand: "erledigt", titel: "Aufgabe geben" });
  const liste = { gelesen: true, eintraege: [], danach: [], nichtGelesen: [] }, mein = auftraegeMein(auftraegeLesen(sp), { name: "Eva Probe" }), wily = wilyAuftraege({ person: "Eva Probe", speicher: sp });
  it("dieselben Aufträge, dieselbe Zahl", () => {
    const d = dimensionenVon(liste, { auftraege: mein }).find((x) => x.id === "assistent"), offen = wily.filter((a) => a.stand === "offen");
    expect(mein.map((a) => a.id)).toEqual(wily.map((a) => a.id)); expect(offen).toHaveLength(2);
    expect([d.zahl, wartenAufJa(mein)]).toEqual([2, 2]); expect(d.auftraege.map((a) => a.id)).toEqual(offen.map((a) => a.id)); expect(mein.map(auftragTitel)).toEqual(wily.map((a) => a.titel));
  });
  it("nicht gelesen bleibt nicht gelesen ; ohne Namen fällt kein Auftrag weg", () => { expect(auftraegeMein(null, "Eva Probe")).toBeNull(); expect(auftraegeMein(auftraegeLesen(sp), "").filter((a) => a.stand === "offen")).toHaveLength(3); });
});
