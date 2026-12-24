// A4 (24.12.2026) — die Mietpreise des Statistikers : nur wenn sie fehlen, nur was der Server gibt ; der Zwischenspeicher bleibt unberührt. Der Server : scripts/statistik-mietpreise-1224/server.pglite.mjs. Erfunden.
import { it, expect, vi } from "vitest"; import { mitMietpreisen, mietpreiseDa } from "../mietpreise1224.js";
it("wer die Preise schon hat, fragt nicht ; wer sie nicht hat, bekommt sie ; ohne Antwort bleibt alles", async () => {
  const lesen = vi.fn(async () => [{ id: "a", preis: 5, nebenkosten: [{ art: "lieferung", betrag: 2 }] }]), ganz = { miete: [{ id: "a", preis: 1 }] }, ohne = { inventar: [1], miete: [{ id: "a" }, { id: "b" }] };
  expect(await mitMietpreisen(ganz, { lesen })).toBe(ganz); expect(await mitMietpreisen({}, { lesen })).toEqual({}); expect(lesen).not.toHaveBeenCalled(); expect(mietpreiseDa()).toBe(false);
  expect(await mitMietpreisen(ohne, { lesen })).toEqual({ inventar: [1], miete: [{ id: "a", preis: 5, nebenkosten: [{ art: "lieferung", betrag: 2 }] }, { id: "b" }] }); expect(mietpreiseDa()).toBe(true); expect(ohne.miete[0]).toEqual({ id: "a" });
  for (const nichts of [async () => null, async () => { throw new Error("weg"); }]) { expect(await mitMietpreisen(ohne, { lesen: nichts })).toBe(ohne); expect(mietpreiseDa()).toBe(false); }
});
