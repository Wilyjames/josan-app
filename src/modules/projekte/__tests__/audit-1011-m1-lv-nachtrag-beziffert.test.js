// ============================================================
//  Audit métier 10.11.2026 · baustelle-ln M1 — « Nachtrag beantragen » depuis le LV posait un Nachtrag à 0,00 €,
//  que la GF pouvait accorder tel quel. Désormais :
//   ① la proposition est CHIFFRÉE : Menge-NT minimale qui sort la position de l'alarme × Preis du LV ;
//   ② le Nachtrag LV porte ses positions (Nr., Menge, Preis) ;
//   ③ « genehmigt » à 0,00 € est refusé sans motif (fonction pure, commande, porte du repository).
//  ROUGE sur b3166c1009, VERT après.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { losStand, nachtragVorschlagAusLos, nachtragMindestMenge } from "../lvLose.js";
import { nachtragUebergangFehler } from "../nachtrag.js";
import { projekteRepository } from "../repository.js";
import { nachtragEinreichen } from "../../../lib/befehle.metier.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
afterEach(() => setDemo(false));

// Le parcours de l'audit : 1.1 Soll 100 h à 40 €, 80 h comptées (LN 9, Rechnung 26020 validée) → Rest 20 (20 %).
const LOS = { id: "los_P-AUD-1", projektNr: "P-AUD-1", titel: "Los 1",
  positionen: [{ nr: "1.1", kurztext: "[h] Einsatz", preis: 40, mengeLV: 100, mengeNT: 0 }],
  abrufe: [{ ln: "LN 9", rechnungNr: "26020", mengen: { "1.1": 80 } }], rechnungsSchluessel: [] };
const CTX = { reg: [{ nr: "26020", anr: "P-AUD-1", netto: 3200, status: "offen" }], zuordnung: { k: { nr: "26020", bestaetigt: true } } };

describe("audit 10.11 ln M1 — le Nachtrag LV est chiffré", () => {
  it("① proposition : Menge-NT minimale × Preis, et la position sort de l'alarme", () => {
    const s = losStand(LOS, CTX);
    expect(s.alarmPositionen.map((p) => p.nr)).toEqual(["1.1"]);
    const v = nachtragVorschlagAusLos(s);
    expect(v.positionen[0]).toMatchObject({ nr: "1.1", menge: 7, preis: 40, betrag: 280 });   // (25 − 20) / 0,75 = 6,67 → 7
    expect(v.betrag).toBe(280);
    const p = { soll: 107, rest: 27 };
    expect(p.rest / p.soll).toBeGreaterThan(0.25);
    expect(nachtragMindestMenge({ soll: 100, rest: -10 })).toBe(47);   // überschritten : (25 + 10) / 0,75 = 46,67 → 47
    expect(nachtragMindestMenge({ soll: 100, rest: 0 })).toBe(34);
  });

  it("② l'écran envoie montant et positions à la porte", () => {
    const src = readFileSync(new URL("../components/LvLosePanel.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/betreff: v\.titel, betrag: v\.betrag/);
    expect(src).toMatch(/positionen: v\.positionen\.map/);
  });

  it("② la porte garde les positions du Nachtrag LV", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "P1", ref: "lv:los_P-AUD-1", typ: "budget", betreff: "Nachtrag LV P-AUD-1",
      betrag: 280, positionen: [{ nr: "1.1", kurztext: "[h] Einsatz", einheit: "h", preis: 40, menge: 7 }] }, "PM");
    expect(n.betrag).toBe(280);
    expect(n.positionen).toEqual([{ nr: "1.1", kurztext: "[h] Einsatz", einheit: "h", preis: 40, menge: 7 }]);
  });

  it("③ 0,00 € ne s'accorde pas sans motif — fonction, commande et porte", async () => {
    expect(nachtragUebergangFehler("eingereicht", "genehmigt", { istGf: true, betrag: 0, notiz: "" })).toMatch(/0,00 €/);
    expect(nachtragUebergangFehler("eingereicht", "genehmigt", { istGf: true, betrag: 0, notiz: "Preis folgt mit Rechnung" })).toBeNull();
    expect(nachtragUebergangFehler("eingereicht", "genehmigt", { istGf: true, betrag: 280, notiz: "" })).toBeNull();

    const n = await projekteRepository.nachtragErfassen({ projektId: "P1", ref: "lv:los_X", typ: "budget", betreff: "Nachtrag LV X" }, "PM");
    expect(n.betrag).toBe(0);
    await projekteRepository.nachtragStatus(n.id, "pruefung", "PM");
    const e = await projekteRepository.nachtragStatus(n.id, "eingereicht", "PM");
    await expect(nachtragEinreichen({ nachtrag: e, status: "genehmigt", akteur: "GF", drole: "chefin", notiz: "" })).rejects.toThrow(/0,00 €/);
    await expect(projekteRepository.nachtragStatus(n.id, "genehmigt", "GF", "", { istGf: true })).rejects.toThrow(/0,00 €/);
    const g = await projekteRepository.nachtragStatus(n.id, "genehmigt", "GF", "Kunde bestätigt Menge, Preis folgt", { istGf: true });
    expect(g.status).toBe("genehmigt");
  });
});
