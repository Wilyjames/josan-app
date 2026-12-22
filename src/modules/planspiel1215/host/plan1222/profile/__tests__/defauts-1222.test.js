// PLAN 1222 · PROFILE — gel de la ville (AU-11.3) et « erreicht » sans preuve (AU-5.15). Données inventées.
import { describe, it, expect } from "vitest";
import { probeStand } from "../../stunde/_probe.js";
import { chipsAnlegen } from "../stadt.jsx";
import { modellFuer, modellZaehler } from "../quellen1222.js";
import { profileModell } from "../modell.js";
import { PROFIL_REGELKREISE } from "../../../../../zwillingRegler/etape4/profilRegelkreis.js";
import { ruhig } from "./_schirm.js";
const mitZukunft = (l) => { const s = probeStand(); s.schichten.push(...l.map((x, i) => ({ ...s.schichten[0], id: `z${i}`, gezaehlt: false, faellig: false, verlorenAn: null, offenAn: null, besetzt: false, datum: "2026-12-24", bedingungen: {}, ...x }))); return s; };

describe("die Stadt friert nicht ein", () => {
  const app = () => ({ _profil: "einsatzleiter", _heute: "2026-12-22", _q: { karte: {}, katalog: null, leitstand: { weeks: [] } }, faelleLesen: () => [] });
  it("ein Neuzeichnen fragt 250-mal: gerechnet wird einmal", async () => {
    const a = app(), s = probeStand(), b = { chips: {} }; let gefragt = 0;
    Object.defineProperty(a, "stunde", { get: () => s }); a._stunde = {};
    Object.defineProperty(a, "planStadt", { configurable: true, value: () => { gefragt += 1; return b; } });
    chipsAnlegen(a); const vorher = modellZaehler();
    const erste = a.planStadt(); for (let i = 0; i < 250; i += 1) expect(a.planStadt()).toBe(erste);
    expect(gefragt).toBe(1); expect(modellZaehler() - vorher).toBeLessThanOrEqual(1);
  });
  it("gleiche Teile in einem neuen Objekt: nicht neu gerechnet ; ein neuer Teil: neu", () => {
    const a = app(), s = probeStand(), k = (stand) => ({ app: a, profil: "einsatzleiter", stand });
    const m = modellFuer(k({ ...s })), z = modellZaehler();
    expect(modellFuer(k({ ...s }))).toBe(m); expect(modellZaehler()).toBe(z);
    expect(modellFuer(k({ ...s, schichten: [...s.schichten] }))).not.toBe(m);
  });
});

describe("eine leere Liste ist kein Beweis (AU-5.15)", () => {
  const ziele = (stand, schirme) => profileModell({ stand, profil: "einsatzleiter", heute: "2026-12-22", quellen: { regelkreise: PROFIL_REGELKREISE, faelle: { einsatzleiter: [] }, schirme, ziele: { einsatzleiter: { ziele: PROFIL_REGELKREISE.einsatzleiter.ziele.map((z) => ({ id: z.id, text: z.text, stand: "erreicht" })) } } } }).mein.kreis.ziele;
  it("zehn kommende Schichten ohne Antwort: nicht „erreicht“, die Zahl steht da", () => {
    const s = mitZukunft(Array.from({ length: 10 }, () => ({ besetzt: true, stufen: { 1: "ja", 2: "ja", 3: "offen" } }))); s.schichten = s.schichten.filter((x) => String(x.id).startsWith("z"));
    for (const sch of [null, ruhig()]) { const z = ziele(s, sch).find((x) => x.id === "plan_bestaetigt"); expect(z.stand).toBe("still"); expect(z.standText).toBe("10 Schichten nicht bestätigt, Frist läuft"); }
  });
  it("ein leerer Posten: Abweichung", () => { const z = ziele(probeStand(), ruhig()).find((x) => x.id === "unbesetzt"); expect(z).toMatchObject({ stand: "abweichung", standText: "1 Schicht nicht besetzt" }); });
});
