// r29b (11.11.2026) — LE SERVEUR REFUSE LA FICHE, LA PORTE DISAIT « bestätigt ».
//
// `sSet` rend `false` quand l'écriture est refusée (403 de la RLS, collision
// n°428 avec le rôle lohn qui écrit `app:stammdaten` au même moment). Les
// portes voisines le lisent (`stammdatenSchreiben`, `dokumentRegelSetzen`,
// `mitarbeiterAnlegen` : « nicht gespeichert »). `funktionenBestaetigen` et
// `funktionenZuruecknehmen` jetaient la réponse : la Zuordnung était quand
// même nachgezogen, le Verlauf écrivait « funktionen_bestaetigt », le
// Mitarbeiter recevait la cloche « Funktionen bestätigt » et l'écran lisait
// `geaendert: true` — pour une fiche restée telle quelle.
import { describe, it, expect, beforeEach, vi } from "vitest";

const lage = vi.hoisted(() => ({ ablehnen: false }));
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sSet: (key, ...rest) => (lage.ablehnen && key === "app:stammdaten" ? Promise.resolve(false) : echt.sSet(key, ...rest)) };
});

import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { STAMMDATEN_KEY } from "../../../lib/lohnsaetze.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { VERWALTUNG_KEY } from "../repository.js";
import { funktionenRepository, funktionenGlockeId } from "../funktionenRepository.js";

const MA = { id: "ma-r29b-1", name: "Nord Alma" };
const fiche = async () => ((await sGet(STAMMDATEN_KEY, null)).mitarbeiter || []).find((m) => m.id === MA.id);
const spuren = async (aktion) => (await verlaufListe("verwaltung")).filter((e) => e.aktion === aktion);
const glocken = async () => (await notificationsRepository.list({ art: "ma", id: MA.id })).filter((n) => n.typ === "funktionen_bestaetigt");
const zuordnung = () => (((MEM[VERWALTUNG_KEY] || {}).maFunktionen) || {})[MA.id];

beforeEach(async () => {
  lage.ablehnen = false;
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "P-r29b Verwalterin", rolle: "Verwaltung", drole: "verwaltung" });
  expect(STAMMDATEN_KEY).toBe("app:stammdaten");
  await sSet(STAMMDATEN_KEY, { mitarbeiter: [{ id: MA.id, name: MA.name, funktionen: ["100 SI"] }] });
  await notificationsRepository.zurueckziehen(funktionenGlockeId(MA.id));
});

describe("r29b — une fiche refusée par le serveur n'est pas « bestätigt »", () => {
  it("bestätigen : refus nommé ; ni Zuordnung, ni Verlauf, ni cloche", async () => {
    lage.ablehnen = true;
    await expect(funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA"], von: "Ida" }))
      .rejects.toThrow(/nicht gespeichert/);
    lage.ablehnen = false;
    expect((await fiche()).funktionen).toEqual(["100 SI"]);
    expect(zuordnung(), "la Zuordnung ne doit pas avancer seule").toBe(undefined);
    expect(await spuren("funktionen_bestaetigt")).toEqual([]);
    expect(await glocken()).toEqual([]);
  });

  it("zurücknehmen : refus nommé ; ni Verlauf, ni Zuordnung", async () => {
    lage.ablehnen = true;
    await expect(funktionenRepository.funktionenZuruecknehmen({ maId: MA.id, grund: "Versehen", von: "Ida" }))
      .rejects.toThrow(/nicht gespeichert/);
    lage.ablehnen = false;
    expect((await fiche()).funktionen).toEqual(["100 SI"]);
    expect(zuordnung()).toBe(undefined);
    expect(await spuren("funktionen_zurueckgenommen")).toEqual([]);
  });

  it("témoin : quand le serveur accepte, tout part comme avant", async () => {
    const r = await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA"], von: "Ida" });
    expect(r.geaendert).toBe(true);
    expect((await fiche()).funktionen).toEqual(["150 SA"]);
    expect((await spuren("funktionen_bestaetigt")).length).toBe(1);
    expect((await glocken()).length).toBe(1);
  });
});
