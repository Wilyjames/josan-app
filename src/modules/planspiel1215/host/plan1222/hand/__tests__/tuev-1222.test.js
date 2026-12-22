// AU-4.2e (C4, 22.12) : la serrure du Fuhrpark (TÜV expiré) est dite avant le « Ja », avec sa phrase. Porte factice.
import { describe, it, expect } from "vitest";
import { handPlan } from "../index.js";
import { falscheWelt } from "./_falsch.js";
const schritt = async (tuevBis, werte = { mitarbeiterId: "m2", mitarbeiterName: "Berta Muster" }) => { const x = falscheWelt(); x.welt.fz[0].tuevBis = tuevBis; return (await handPlan([{ id: "a", art: "fahrzeug.zuordnen", werte: { fahrzeugId: "f1", ...werte } }], { porten: x.p })).schritte[0]; };
describe("Fahrzeug zuordnen : TÜV", () => {   // jetzt : 22.12.2026
  it("expiré : refusé avant le Ja, avec la phrase de l'app", async () => { const s = await schritt("2026-12-16"); expect(s.stand).toBe("gesperrt"); expect(s.grund).toContain("TÜV abgelaufen — Fahrzeug darf nicht genutzt/zugeordnet werden"); });
  it("valable jusqu'à aujourd'hui, ou non renseigné : prêt", async () => { expect((await schritt("2026-12-22")).stand).toBe("bereit"); expect((await schritt(undefined)).stand).toBe("bereit"); });
  it("le rendre libre reste possible", async () => { expect((await schritt("2026-12-16", { mitarbeiterId: "", mitarbeiterName: "" })).stand).toBe("bereit"); });
});
