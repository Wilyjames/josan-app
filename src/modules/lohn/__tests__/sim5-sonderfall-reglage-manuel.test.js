// ============================================================
//  22.10.2026 · ORDRE DE LE PROPRIÉTAIRE (15 h 05) — LE RÉGLAGE MANUEL DES
//  SONDERFAELLE : « on doit avoir un reglage manuel pour manuellement
//  parametrer les sonderfall ». Ce banc tient la PORTE du réglage :
//   ① un Sonderfall sans grund est REFUSÉ (c'est de l'argent : motivé) ;
//   ② l'écriture passe la garde du Bereich EXISTANT `lohn` (torWache) —
//     le Lohnbüro écrit, un profil étranger est refusé avec son motif ;
//   ③ chaque écriture rafraîchit le drapeau de module : un calcul qui n'a
//     pas la carte en main (App.jsx, Nachweis) voit le réglage AUSSITÔT ;
//   ④ la trace part au Verlauf (lohn_sonderfall_gesetzt / _aufgehoben).
// ============================================================
import "../../../__tests__/_ln-konformitaet-aus.js";   // LN-KONFORMITÄT 05.11.2026 : geeicht vor dem Rejeu der Nachweise (die sechs neuen Regeln aus)
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { normSd, statusWirkung, geldLinie } from "../../../lib/lohn.js";
import { berechneLohnMonat, setLohnSonderfaelle } from "../logic.js";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { sonderfallRepository, SONDERFALL_GRUND_FEHLT } = await import("../sonderfall.js");

const NAME = "P-SIM5-SONDER";
const SD = normSd({
  mitarbeiter: [{ id: "m9", name: NAME, vertrag: "vollzeit_168" }],
  loehne: { m9: { std: 20 } },
  zuschlaege: { regeln: [], feiertage: [] },
});
const KONFIG = { nurBestaetigt: false };
const TAG = "2026-11-03";
const EINSAETZE = [{ id: "sf-0", name: NAME, monday: new Date("2026-11-02T00:00:00.000Z").toISOString(),
  tag: 1, funktion: "225 ARB W", von: "06:00", bis: "12:30", net: 360, baustelle: "Speyer Bf",
  wirk: statusWirkung(""), uhrzeit: "06:00-12:30", date: new Date(Date.UTC(2026, 10, 3)) }];

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur(null);
  setLohnSonderfaelle(null);
});

describe("le réglage manuel des Sonderfaelle (ordre du 22.10, 15 h 05)", () => {
  it("① sans grund, refus en toutes lettres — rien n'est écrit", async () => {
    await expect(sonderfallRepository.setzen({ name: NAME, datum: TAG, grund: "  " }))
      .rejects.toThrow(SONDERFALL_GRUND_FEHLT);
    expect(await sonderfallRepository.alle()).toEqual({});
  });

  it("①bis la LEVÉE sans grund est refusée pareil — lever un Sonderfall change la paie du jour autant que le poser", async () => {
    setVerlaufAkteur({ person: "Lora Lohn", drole: "lohn" });
    await sonderfallRepository.setzen({ name: NAME, datum: TAG,
      grund: "Kurzeinsatz vereinbart", akteur: "Lora Lohn" });
    await expect(sonderfallRepository.aufheben({ name: NAME, datum: TAG }))
      .rejects.toThrow(SONDERFALL_GRUND_FEHLT);
    // rien n'est levé : la journée reste Sonderfall
    const karte = await sonderfallRepository.alle();
    expect(Object.keys(karte).length).toBe(1);
  });

  it("② la garde du Bereich lohn : le Lohnbüro écrit, le Fuhrpark est refusé", async () => {
    setVerlaufAkteur({ person: "Lora Lohn", drole: "lohn" });
    const r = await sonderfallRepository.setzen({ name: NAME, datum: TAG,
      grund: "Kurzeinsatz vereinbart", akteur: "Lora Lohn" });
    expect(r.tag).toBe(TAG);
    setVerlaufAkteur({ person: "Frank Fuhrpark", drole: "fuhrpark" });
    await expect(sonderfallRepository.aufheben({ name: NAME, datum: TAG }))
      .rejects.toThrow(/Keine Berechtigung/);
  });

  it("③ l'écriture rafraîchit le drapeau : la paie SANS carte en main obéit aussitôt", async () => {
    setVerlaufAkteur({ person: "Lora Lohn", drole: "lohn" });
    // avant le réglage : la journée de 6 h est aplanie à 8 h (plancher)
    const avant = berechneLohnMonat({ einsaetze: EINSAETZE, sd: SD, konfig: KONFIG, monat: "2026-11" });
    expect(avant.rows[0].mindest).toBe(geldLinie(120 / 60 * 20)); // 40,00 €
    await sonderfallRepository.setzen({ name: NAME, maId: "m9", datum: TAG,
      grund: "Kurzeinsatz vereinbart", akteur: "Lora Lohn" });
    // après : AUCUN argument ne change chez l'appelant — le drapeau suffit
    const nach = berechneLohnMonat({ einsaetze: EINSAETZE, sd: SD, konfig: KONFIG, monat: "2026-11" });
    expect(nach.rows[0].mindest || 0).toBe(0);
    expect(nach.rows[0].brutto).toBe(geldLinie(360 / 60 * 20)); // 120,00 € — le réel
    // et la levée rend le plancher
    await sonderfallRepository.aufheben({ name: NAME, datum: TAG, grund: "Irrtum" });
    const wieder = berechneLohnMonat({ einsaetze: EINSAETZE, sd: SD, konfig: KONFIG, monat: "2026-11" });
    expect(wieder.rows[0].mindest).toBe(40);
  });

  it("④ la trace vit au Verlauf, motivée, domaine lohn", async () => {
    setVerlaufAkteur({ person: "Lora Lohn", drole: "lohn" });
    await sonderfallRepository.setzen({ name: NAME, datum: TAG,
      grund: "Kurzeinsatz vereinbart", akteur: "Lora Lohn" });
    await sonderfallRepository.aufheben({ name: NAME, datum: TAG, grund: "Irrtum", akteur: "Lora Lohn" });
    const akten = (await verlaufListe()).filter((a) => a && String(a.aktion || "").startsWith("lohn_sonderfall"));
    expect(akten.map((a) => a.aktion).sort())
      .toEqual(["lohn_sonderfall_aufgehoben", "lohn_sonderfall_gesetzt"]);
    const gesetzt = akten.find((a) => a.aktion === "lohn_sonderfall_gesetzt");
    expect(gesetzt.nachher).toBe("Kurzeinsatz vereinbart");
  });
});
