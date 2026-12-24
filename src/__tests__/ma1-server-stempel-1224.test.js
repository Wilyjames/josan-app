// MA-1 (24.12.2026) — la réponse d'une Kraftstoff-Anfrage se perd : le serveur l'a, avec SON heure. Ce n'est pas un désaccord ; une vraie différence en reste un.
import { describe, it, expect } from "vitest";
import { sensibleKonflikte, nurServerStempel } from "../lib/offlineSensibel.js";
import { dreiWegeZusammenfuehren } from "../lib/storage.js";

const ANFRAGE = { id: "a1", maId: "m1", status: "eingereicht", betragVorschlag: 12, createdAt: "2026-12-24T14:00:00.000Z" }, basis = { anfragen: [], belege: [] };
const felder = (meins, server, key = "state:fuelreq") => sensibleKonflikte(key, dreiWegeZusammenfuehren(basis, { ...basis, anfragen: [meins] }, { ...basis, anfragen: [server] }, { meinsGewinnt: false }).konflikte).felder.map((f) => f.feld);
const server = { ...ANFRAGE, eingegangenAm: "2026-12-24T14:00:02.000Z" };

describe("L'heure posée par le serveur", () => {
  it("n'est pas un désaccord, et la réunion garde une seule Anfrage, avec cette heure", () => {
    expect(felder(ANFRAGE, server)).toEqual([]); expect(felder(ANFRAGE, { ...server, createdAt: "2026-12-24T14:00:02.000Z", createdAtGeraet: ANFRAGE.createdAt })).toEqual([]);
    expect(dreiWegeZusammenfuehren(basis, { ...basis, anfragen: [ANFRAGE] }, { ...basis, anfragen: [server] }, { meinsGewinnt: false }).wert.anfragen).toEqual([server]);
  });
  it("le montant, le statut, une heure que le téléphone connaît autrement, une autre clé : toujours à décider", () => {
    expect(felder(ANFRAGE, { ...server, betragVorschlag: 20 })).toEqual(["betragVorschlag"]); expect(felder(ANFRAGE, { ...server, status: "genehmigt" })).toEqual(["status"]);
    expect(felder({ ...ANFRAGE, eingegangenAm: "2026-12-24T13:00:00.000Z" }, server)).toEqual(["eingegangenAm"]); expect(felder(ANFRAGE, server, "state:antraege")).toEqual(["eingegangenAm"]);
  });
  it("déjà garée pour cela : elle repart ; garée pour autre chose : la personne décide", () => {
    const f = { pfad: "anfragen[a1].eingegangenAm", feld: "eingegangenAm", meins: null, server: "2026-12-24T14:00:02.000Z" }, g = (felder, mehr) => ({ ursache: "sensibel", felder, weitere: 0, ...mehr });
    expect(nurServerStempel(g([f]))).toBe(true); expect([g([f, { ...f, pfad: "anfragen[a1].status", feld: "status" }]), g([f], { weitere: 1 }), g([]), g([{ ...f, meins: "x" }]), { ...g([f]), ursache: "schleife" }, null].map(nurServerStempel)).toEqual([false, false, false, false, false, false]);
  });
});
