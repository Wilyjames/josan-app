// mod-statistik 31 (11.11.2026) — POUR LE PROPRIÉTAIRE (H6) : la cloche d'un Befund part vers le PORTEUR (lnb, material,
// teamleiter…) avec le MONTANT du chantier. Retirer ce montant, c'est cacher à un profil ce qu'il voit : la
// décision reste chez le propriétaire. Livré derrière un interrupteur ÉTEINT (`v2:befund_glocke_ohne_betrag`) :
// éteint = la cloche d'aujourd'hui, au caractère près ; allumé = « Betrag im Befund » à la place du montant.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { befundRepository, BEFUND_GLOCKE_OHNE_BETRAG } from "../../modules/statistik/befunde.js";

const BEFUND = { baustelle: "BAU-MS31", titel: "Kran doppelt", besitzerRolle: "teamleiter", frist: "2026-12-10",
  nachweis: "Storno liegt vor.", betrag: 500, vorherWert: -1000, monat: "2026-11", ursacheArt: "bestaetigt",
  belege: [{ art: "kostenposition", id: "KP-MS31" }] };
let gesendet; let lager;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setVerlaufAkteur({ name: "Probe MS31", rolle: "Statistiker", drole: "statistiker" });
  gesendet = []; vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { gesendet.push(n); });
  lager = {}; vi.stubGlobal("localStorage", { getItem: (k) => (k in lager ? lager[k] : null), setItem: (k, v) => { lager[k] = String(v); }, removeItem: (k) => { delete lager[k]; } });
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe("mod-statistik 31 · cloche du Befund", () => {
  it("interrupteur ÉTEINT (défaut) : la cloche porte le montant, comme avant", async () => {
    await befundRepository.befundAnlegen(BEFUND, "Probe MS31");
    const n = gesendet.find((x) => x.typ === "statistik_befund");
    expect(n.an).toBe("dispo:teamleiter");
    expect(n.text).toMatch(/500,00/);
    expect(n.text).not.toContain("Betrag im Befund");
  });
  it("interrupteur ALLUMÉ : plus de montant dans la cloche, le reste inchangé", async () => {
    lager[BEFUND_GLOCKE_OHNE_BETRAG] = "1";
    await befundRepository.befundAnlegen(BEFUND, "Probe MS31");
    const n = gesendet.find((x) => x.typ === "statistik_befund");
    expect(n.text).not.toMatch(/500/);
    expect(n.text).toContain("Betrag im Befund");
    expect(n.text).toContain("Frist 2026-12-10");
  });
  it("le Befund lui-même garde son montant dans les deux cas (aucune donnée perdue)", async () => {
    lager[BEFUND_GLOCKE_OHNE_BETRAG] = "1";
    const b = await befundRepository.befundAnlegen(BEFUND, "Probe MS31");
    expect(b.betrag).toBe(500);
  });
});
