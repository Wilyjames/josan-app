// ============================================================
//  M12 · audit Glocke (05.12, relance M3) — « Mindestbestand unterschritten » : sous material:bestand_niedrig_server_1204,
//  le serveur (20261204200140, au porteur du jour) ou, horloge arrêtée, MaterialWaechter porte la famille material-bestand:*.
//  Le GESTE de la porte (meldeNiedrigenBestand, repository.js) sonnait quand même dispo:material : deux populations
//  pour un seul fait. Sous la clé, le geste se tait ; clé AUS : le geste d'hier, mot pour mot. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { materialRepository } from "../../modules/material/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

let glocken = [];
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Frida Muster", rolle: "Material" });
  glocken = [];
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { glocken.push(n); return n; });
});
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); });

async function unterMindest() {
  const art = await materialRepository.inventarSpeichern({ rolle: "material", name: "Leitkegel (erfunden)", kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 0, preis: 5 });
  await materialRepository.inventarFeld(art.id, "mindest", 20);   // 10 < 20 : le fait naît
  return glocken.filter((n) => n.typ === "material_bestand_niedrig");
}

describe("Mindestbestand : le geste et la clé serveur", () => {
  it("clé AUS : le geste sonne dispo:material (hier, inchangé)", async () => {
    _readFromFuerBank({});
    const avis = await unterMindest();
    expect(avis.length).toBe(1);
    expect(avis[0].an).toBe("dispo:material");
  });
  it("clé AN : le geste se tait — un seul porteur de la famille (serveur, ou MaterialWaechter horloge arrêtée)", async () => {
    _readFromFuerBank({ "material:bestand_niedrig_server_1204": "an" });
    expect(await unterMindest()).toEqual([]);
  });
});
