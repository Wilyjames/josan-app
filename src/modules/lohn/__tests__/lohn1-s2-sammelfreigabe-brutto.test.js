// ============================================================
//  PR-gf-c-07 (M2.p-gf-c, 11.11.2026) — ROUGE VOULU. PAIE, PRIORITÉ HAUTE.
//  Lohn › « Alle prüfbaren freigeben » (Sammelfreigabe), pendant que le Büro
//  corrige des heures.
//  La Freigabe individuelle écrit le Brutto libéré (`repository.js:608`, L-M8) :
//  si la ligne est recalculée à un autre montant, `freigabeVeraltet` la périme
//  et l'écran la repropose. La Sammelfreigabe n'écrit PAS `brutto` : sa
//  Freigabe ne périme jamais. La Geschäftsführung libère 150 € ; le Büro ajoute
//  une Schicht (300 €) pendant la question ou juste après : la ligne reste
//  « freigegeben » et part à l'export sur un montant que personne n'a vu.
//
//  Cause : src/modules/lohn/sammelfreigabe.js:176-185 (`rec` sans `brutto`) et
//  :138 (`if (f && f.status === FREIGEGEBEN) { schon.push(z); continue; }` —
//  ne lit pas `freigabeVeraltet`) ; src/modules/lohn/components/SammelFreigabeKnopf.jsx:33
//  (`istFreigegeben` appelé sans la ligne).
//  À verdir : `rec.brutto` = même calcul que repository.js:608 sur la ligne de
//  `lohnRes` ; l.138 : `if (f && f.status === FREIGEGEBEN && !freigabeVeraltet(f, zeile))` ;
//  SammelFreigabeKnopf.jsx:33 passe la ligne.
//  Modèle : src/modules/lohn/__tests__/audit/lm8-freigabe-haelt-den-betrag.test.js. MONDE INVENTÉ.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { statusWirkung } from "../../../lib/lohn.js";
import { berechneLohnMonat } from "../logic.js";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, sendeAlle: async (l) => l, zurueckziehen: async () => {}, zurueckziehenAlle: async () => {} } };
});
const { lohnRepository, istFreigegeben, freigabeSchluessel } = await import("../repository.js");
const { lohnSammelRepository } = await import("../sammelfreigabe.js");

const MONAT = "2026-09";
const MA = { id: "ma-gfc7", name: "P-GFC7-ERFUNDEN", personalnr: "P-8807", steuerklasse: 1, vertrag: "vollzeit_168" };
const SD = { mitarbeiter: [MA], loehne: { [MA.id]: { std: 20 } } };
const schicht = (tag) => ({ id: `gfc7-${tag}`, date: new Date(2026, 8, tag), name: MA.name, funktion: "100 SI",
  von: "07:00", bis: "15:00", net: 450, uhrzeit: "07:00-15:00", status: "", wirk: statusWirkung("") });
const RES = (tage) => berechneLohnMonat({ einsaetze: tage.map(schicht), sd: SD, konfig: {}, monat: MONAT });

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de"); queryClient.clear(); });

describe("PR-gf-c-07 · la Sammelfreigabe garde le montant libéré", () => {
  it("libérée à 150 €, la ligne recalculée à 300 € n'est plus « freigegeben »", async () => {
    const vorher = RES([8]);
    const r = await lohnSammelRepository.sammelFreigeben({ monat: MONAT, kandidaten: [{ name: MA.name, mitarbeiterId: MA.id }],
      akteur: "GF", drole: "chefin", stammdaten: SD, lohnRes: vorher });
    const liste = await lohnRepository.freigaben();
    const f = Object.values(liste)[0];
    expect(f, "témoin : la Sammelfreigabe a bien libéré la ligne — " + JSON.stringify(r).slice(0, 300)).toBeTruthy();
    expect(f.status).toBe("freigegeben");
    expect(f.brutto).toBe(150);
    expect(istFreigegeben(liste, MONAT, MA.id, RES([8, 9]).rows[0])).toBe(false);
  });
});

describe("S4 · la re-Freigabe en lot après une Rücknahme sonne à nouveau", () => {
  it("les deux cloches d'avant se retirent, la neuve dit « erneut freigegeben »", async () => {
    const { notificationsRepository } = await import("../../notifications/repository.js");
    const weg = vi.spyOn(notificationsRepository, "zurueckziehenAlle");
    const alle = vi.spyOn(notificationsRepository, "sendeAlle");
    const res = RES([8]);
    await lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: MA.id, name: MA.name, akteur: "GF", drole: "chefin", lohnRes: res });
    await lohnRepository.freigabeZuruecknehmen({ monat: MONAT, mitarbeiterId: MA.id, grund: "Korrektur", akteur: "GF", drole: "chefin" });
    weg.mockClear();
    await lohnSammelRepository.sammelFreigeben({ monat: MONAT, kandidaten: [{ name: MA.name, mitarbeiterId: MA.id }],
      akteur: "GF", drole: "chefin", stammdaten: SD, lohnRes: res });
    expect(weg).toHaveBeenCalledTimes(1); expect(weg.mock.calls.flatMap((c) => c[0]).sort()).toEqual([`lohn-freigabe-zurueck:${freigabeSchluessel(MONAT, MA.id)}`, `lohn-freigabe:${freigabeSchluessel(MONAT, MA.id)}`].sort());
    expect(alle.mock.calls.at(-1)[0][0].text).toContain("erneut freigegeben nach Rücknahme");
  });
});
