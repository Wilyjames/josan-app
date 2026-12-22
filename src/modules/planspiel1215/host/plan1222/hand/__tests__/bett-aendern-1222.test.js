// AU-2.4 / AU-4.2g (C4, 22.12) : « Belegung ändern » dit avant le « Ja » qui, le séjour d'aujourd'hui, les nuits qui sortent du registre et le lit déjà pris.
// Rien n'est interdit de plus (règle 15 de l'app : melden statt blockieren). Porte factice, noms inventés.
import { describe, it, expect } from "vitest";
import { handPlan } from "../index.js";
import { falscheWelt } from "./_falsch.js";

const schritt = async (werte, art = "unterkunft.aendern") => {
  const x = falscheWelt(); x.welt.haeuser = [{ id: "u1", name: "Haus Probe", plaetze: 4, belegungen: [
    { id: "b1", maId: "m1", name: "Anton Beispiel", von: "2026-12-18", bis: "", bett: "Bett 2" }, { id: "b2", maId: "m2", name: "Berta Muster", von: "2026-12-20", bis: "2026-12-24", bett: "Bett 3" }] }];
  return (await handPlan([{ id: "a", art, werte: { unterkunftId: "u1", ...(art === "unterkunft.aendern" ? { belegungId: "b1" } : {}), ...werte } }], { porten: x.p })).schritte[0];
};
describe("Belegung ändern : tout est dit avant le Ja", () => {
  it("un début plus tard : les nuits du 18. au 22.12. sont nommées ; le geste reste possible", async () => {
    const s = await schritt({ von: "2026-12-23" });
    expect(s.stand).toBe("bereit");
    expect(s.satz).toBe("Anton Beispiel in Haus Probe: neu ab 23.12.2026. Bisher: 18.12.2026 bis offen, Bett 2. Achtung: Die Nächte vom 18.12.2026 bis 22.12.2026 stehen dann nicht mehr im Verzeichnis. Hat Anton Beispiel dort geschlafen: den Beginn stehen lassen.");
  });
  it("un début plus tôt : aucune nuit perdue, aucun avertissement", async () => { expect((await schritt({ von: "2026-12-17" })).satz).not.toContain("Achtung"); });
  it("un lit déjà pris : qui et quand, avant le Ja ; un lit libre : rien", async () => {
    const s = await schritt({ bett: "Bett 3" });
    expect(s.satz).toContain("neu Bett 3."); expect(s.satz).toMatch(/Achtung: Bett 3 belegt 20\.12\.2026–24\.12\.2026 · Berta Muster\.$/);
    expect((await schritt({ bett: "Bett 4" })).satz).not.toContain("Achtung");
  });
  it("une arrivée dans un lit pris le dit aussi", async () => {
    expect((await schritt({ maId: "m3", name: "Carl Neu", von: "2026-12-22", bis: "2026-12-23", bett: "Bett 3" }, "unterkunft.belegen")).satz).toContain("Achtung: Bett 3 belegt");
  });
});
