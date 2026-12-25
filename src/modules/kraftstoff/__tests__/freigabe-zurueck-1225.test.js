// JUMEAU-1 · 25.12.2026 — « Rückgängig » auf eine Freigabe : die Anfrage ist wieder offen, solange nichts darauf aufbaut (freigabeZurueck1225.js).
import { beforeEach, describe, expect, it } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository as K } from "../repository.js";
import { freigabeStand } from "../logic.js";
const S = () => MEM["state:fuelreq"], A = () => S().anfragen[0], T = new Date().toISOString();
const setz = (mehr = {}) => { MEM["state:fuelreq"] = { anfragen: [{ id: "a1", maId: "m1", name: "Max Muster", status: "eingereicht", createdAt: T, betragVorschlag: 40, notizMa: "Fahrt" }], transaktionen: [], belege: [], bewegungen: [], konten: {}, rueckzahlungen: [], ...mehr }; };
const frei = () => K.annehmen({ anfrageId: "a1", betragFreigegeben: 40, notiz: "passt", bearbeiter: "Kim", rolle: "kraftstoff" }), zurueck = (mehr = {}) => K.freigabeZuruecknehmen({ anfrageId: "a1", grund: "Rückgängig gemacht", bearbeiter: "Kim", rolle: "kraftstoff", ...mehr });
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setz(); });

describe("Freigabe zurücknehmen", () => {
  it("die Anfrage steht wie vorher da, nur mit ihrer Geschichte ; danach lässt sie sich neu entscheiden", async () => {
    const vorher = structuredClone(A()); await frei(); expect(S().transaktionen).toHaveLength(1); const stand = freigabeStand(A()); await zurueck({ stand });
    const { revisionen, updatedAt, ...rest } = A(); expect(rest).toEqual(vorher); expect(updatedAt).toBeTruthy(); expect(revisionen).toHaveLength(1); expect(revisionen[0]).toMatchObject({ aktion: "freigabe_zurueckgenommen", betragAlt: 40, betragNeu: null, akteur: "Kim", notizAlt: "passt", auszahlungAlt: { betrag: 40 } });
    expect([S().transaktionen, S().belege, S().bewegungen]).toEqual([[], [], []]); await frei(); expect(A().status).toBe("angenommen"); expect(S().transaktionen).toHaveLength(1);
  });
  it("eine Verrechnung wird gegengebucht, nie gelöscht : der Kontostand ist wieder der alte", async () => {
    setz({ konten: { m1: { aufrechnungFreigeschaltet: true } }, bewegungen: [{ id: "b0", maId: "m1", betrag: -15, grund: "korrektur", createdAt: T }] }); await frei(); expect(S().transaktionen[0].betrag).toBe(25); await zurueck();
    expect(S().bewegungen).toHaveLength(3); expect(S().bewegungen.reduce((n, b) => n + b.betrag, 0)).toBe(-15); await frei(); expect(S().transaktionen[0].betrag).toBe(25);
  });
  it("Tankbeleg da, schon korrigiert, zurückgefordert, von anderen geändert : es bleibt, und der Satz sagt warum", async () => {
    const nein = async (vor, satz, mehr) => { setz(); await frei(); const stand = freigabeStand(A()); await vor(); const bild = JSON.stringify(S()); await expect(zurueck({ ...mehr, ...(mehr === undefined ? {} : { stand }) })).rejects.toThrow(satz); expect(JSON.stringify(S())).toBe(bild); };
    await nein(async () => { S().belege[0].status = "eingereicht"; }, "Tankbeleg ist schon da"); await nein(async () => { S().belege[0].status = "geprueft"; A().status = "abgeschlossen"; }, "Tankbeleg ist schon da");
    await nein(() => K.freigabeKorrigieren({ anfrageId: "a1", betragNeu: 30, grund: "zu viel", bearbeiter: "Kim", rolle: "kraftstoff" }), "schon korrigiert"); await nein(async () => { S().rueckzahlungen = [{ id: "r", anfrageId: "a1", status: "offen", betrag: 40 }]; }, "schon zurückgefordert");
    await nein(async () => { A().revisionen = [{ id: "x", aktion: "wieder_geoeffnet" }]; }, "inzwischen geändert", {}); await frei().catch(() => {}); setz(); await expect(zurueck()).rejects.toThrow("schon wieder offen");
  });
  it("ohne das Recht, oder ohne Grund : nichts", async () => { await frei(); await expect(zurueck({ rolle: "mitarbeiter" })).rejects.toThrow("Nur der Kraftstoff-Manager"); await expect(zurueck({ grund: " " })).rejects.toThrow("Grund ist Pflicht"); expect(A().status).toBe("angenommen"); });
});
