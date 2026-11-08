// AUDIT L-M8 — la porte `lohnRepository.freigeben` écrit le Brutto libéré ; une ligne recalculée à un autre
// montant rend la Freigabe périmée (ni « freigegeben », ni bloquée : une nouvelle Freigabe passe).
// À BLANC : magasin en mémoire (MEM/DEMO), cloches interceptées. MONDE INVENTÉ.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../../lib/storage.js";
import { queryClient } from "../../../../data/queryClient.js";
import { setActiveLang } from "../../../../i18n.js";
import { statusWirkung } from "../../../../lib/lohn.js";
import { berechneLohnMonat } from "../../logic.js";

vi.mock("../../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { lohnRepository, istFreigegeben, freigabeVeraltet } = await import("../../repository.js");

const MONAT = "2026-09";
const MA = { id: "ma-lm8", name: "P-LM8-ERFUNDEN", personalnr: "P-8801", steuerklasse: 1, vertrag: "vollzeit_168" };
const SD = { mitarbeiter: [MA], loehne: { [MA.id]: { std: 20 } } };
const schicht = (tag) => ({ id: `lm8-${tag}`, date: new Date(2026, 8, tag), name: MA.name, funktion: "100 SI",
  von: "07:00", bis: "15:00", net: 450, uhrzeit: "07:00-15:00", status: "", wirk: statusWirkung("") });
const RES = (tage) => berechneLohnMonat({ einsaetze: tage.map(schicht), sd: SD, konfig: {}, monat: MONAT });

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de"); queryClient.clear(); });

describe("L-M8 · la Freigabe garde son montant", () => {
  it("écrit le Brutto libéré ; même ligne → freigegeben ; ligne à 300 € → périmée ; nouvelle Freigabe à 300 €", async () => {
    const vorher = RES([8]);
    await lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: MA.id, name: MA.name, akteur: "Lohn", drole: "lohn", stammdaten: SD, lohnRes: vorher });
    const liste = await lohnRepository.freigaben();
    const f = Object.values(liste)[0];
    expect(f.brutto).toBe(150);
    expect(istFreigegeben(liste, MONAT, MA.id, vorher.rows[0])).toBe(true);
    expect(istFreigegeben(liste, MONAT, MA.id)).toBe(true);   // lecture sans ligne : comme avant
    const nachher = RES([8, 9]);
    expect(freigabeVeraltet(f, nachher.rows[0])).toBe(true);
    expect(istFreigegeben(liste, MONAT, MA.id, nachher.rows[0])).toBe(false);
    await lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: MA.id, name: MA.name, akteur: "Lohn", drole: "lohn", stammdaten: SD, lohnRes: nachher });
    const neu = Object.values(await lohnRepository.freigaben())[0];
    expect(neu.brutto).toBe(300);
  });
  it("une Freigabe à jour se refuse toujours une seconde fois", async () => {
    const res = RES([8]);
    await lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: MA.id, name: MA.name, akteur: "Lohn", drole: "lohn", stammdaten: SD, lohnRes: res });
    await expect(lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: MA.id, name: MA.name, akteur: "Lohn", drole: "lohn", stammdaten: SD, lohnRes: res }))
      .rejects.toThrow(/bereits freigegeben/);
  });
});
