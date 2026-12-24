// A6 24.12.2026 — la réponse du serveur se perd après « Verlust buchen » et la personne reclique :
// une seule perte, le Bestand ne baisse qu'une fois. Mesuré sur l'app : 30 → 29 → 28 pour une perte. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { materialRepository } from "../../modules/material/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const R = { rolle: "material", wer: "P-Bank-Lager", grund: "nicht gefunden", menge: 1 };
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "P-Bank-Lager", rolle: "Material", drole: "material" });
});
const gitter = () => materialRepository.inventarSpeichern({ rolle: "material", name: "A6-Gitter", kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 0, preis: 40 });
const stand = async (id) => { const u = await materialRepository.uebersicht(); return { u, bestand: u.inventar.find((x) => x.id === id).bestand }; };

describe("Verlust buchen — derselbe Versuch zählt einmal", () => {
  it("vergangene Baustelle: gleicher Schlüssel → dieselbe Zeile, Bestand 9", async () => {
    const a = await gitter(), v = { ...R, artikelId: a.id, baustelle: "A6-ALT", clientRequestId: "vl-1" };
    const e1 = await materialRepository.verlustFeststellen(v), e2 = await materialRepository.verlustFeststellen(v);
    expect(e2.eintrag.id).toBe(e1.eintrag.id);
    const { u, bestand } = await stand(a.id);
    expect(bestand).toBe(9); expect(u.verlusteNachtraeglich).toHaveLength(1);
  });
  it("offene Ausgabe: gleicher Schlüssel → eine Bewegung", async () => {
    const a = await gitter();
    await materialRepository.bewegungBuchen({ rolle: "material", artikelId: a.id, typ: "ausgabe", menge: 3, baustelle: "A6-OFFEN", wer: "Lager", empfaenger: "P-Bank-Bea" });
    const v = { ...R, artikelId: a.id, baustelle: "A6-OFFEN", clientRequestId: "vl-2" };
    await materialRepository.verlustFeststellen(v); await materialRepository.verlustFeststellen(v);
    const { u, bestand } = await stand(a.id);
    expect(bestand).toBe(9); expect(u.bewegungen.filter((b) => b.typ === "verlust")).toHaveLength(1);
  });
  it("zwei gewollte Verluste (zwei Schlüssel, oder keiner) bleiben zwei", async () => {
    const a = await gitter(), v = { ...R, artikelId: a.id, baustelle: "A6-ALT" };
    await materialRepository.verlustFeststellen({ ...v, clientRequestId: "vl-3" }); await materialRepository.verlustFeststellen({ ...v, clientRequestId: "vl-4" });
    await materialRepository.verlustFeststellen(v); await materialRepository.verlustFeststellen(v);
    expect((await stand(a.id)).bestand).toBe(6);
  });
});
