// AUDIT 1111 · aup-uk-04 — « ⏹ Vertrag beenden » sur un bail DÉJÀ expiré le
// PROLONGE jusqu'à aujourd'hui. UnterkunftVertraege.jsx appelle
// beenden(v.id, heute()) dès que !beendet && !vorBeginn (donc aussi sur un
// bail « Abgelaufen ») ; la porte (repository.js beenden) pose bis = ende
// sans le comparer à l'ancien terme. Un mois de loyer naît.
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { unterkunftVertragRepository, UNTERKUNFT_VERTRAG_KEY, UNTERKUNFT_KEY } from "../../modules/unterkunft/repository.js";
import { sollKostenMonat } from "../../modules/unterkunft/logic.js";

const u = { id: "u1", name: "Haus Test", plaetze: 2, belegungen: [], zahlungen: [] };
beforeEach(() => {
  setDemo(true);
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-11T10:00:00"));
  MEM[UNTERKUNFT_KEY] = { unterkuenfte: [u] };
  MEM[UNTERKUNFT_VERTRAG_KEY] = { vertraege: [{ id: "v1", unterkunftId: "u1", von: "2026-01-01", bis: "2026-10-31", betrag: 1000, status: "Aktiv" }] };
});
afterEach(() => vi.useRealTimers());

describe("aup-uk-04 · clore un bail expiré ne crée pas de loyer", () => {
  it("le terme reste au 31.10 et novembre ne coûte rien", async () => {
    expect(sollKostenMonat(u, MEM[UNTERKUNFT_VERTRAG_KEY].vertraege, "2026-11")).toBe(0);
    await unterkunftVertragRepository.beenden("v1", "2026-11-11", "Test", "Auszug", "ruf-1");
    const v = MEM[UNTERKUNFT_VERTRAG_KEY].vertraege.find((x) => x.id === "v1");
    expect(v.bis).toBe("2026-10-31");
    expect(sollKostenMonat(u, MEM[UNTERKUNFT_VERTRAG_KEY].vertraege, "2026-11")).toBe(0);
  });
});

// Même faute sur la Zuordnung (UnterkunftZuordnungen.jsx beenden(z.id, heute()),
// bouton offert aussi sur une ligne « abgelaufen ») : la part de la Baustelle
// s'allonge sur des mois où elle n'était plus là.
import { unterkunftZuordnungRepository, UNTERKUNFT_ZUORDNUNG_KEY } from "../../modules/unterkunft/repository.js";
describe("aup-uk-04b · clore une Zuordnung expirée ne la prolonge pas", () => {
  it("le terme reste au 30.09", async () => {
    MEM[UNTERKUNFT_ZUORDNUNG_KEY] = { zuordnungen: [{ id: "z1", unterkunftId: "u1", baustelle: "Baustelle Test", von: "2026-09-01", bis: "2026-09-30", geplant: 2 }] };
    await unterkunftZuordnungRepository.beenden("z1", "2026-11-11", "Test", "Ende");
    const z = MEM[UNTERKUNFT_ZUORDNUNG_KEY].zuordnungen.find((x) => x.id === "z1");
    expect(z.bis).toBe("2026-09-30");
  });
});
