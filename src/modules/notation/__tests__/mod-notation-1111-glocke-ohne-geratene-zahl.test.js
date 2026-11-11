// ============================================================
//  MOD-NOTATION 1111 · ⑤ — LA CLOCHE ANNONÇAIT UN CHIFFRE QUE LE TÉLÉPHONE
//  NE CONNAÎT PAS.
//
//  En production c'est le compte MITARBEITER qui joue `puenktlichkeitBuchen`
//  (cascade de son check-in). Sa lecture de `state:notation` est une
//  PROJECTION sans barème (notation-brett 07.11, migration 20261107132500 :
//  « le serveur pose delta et minutes ») : `S.regeln` y est absent, le client
//  calcule donc au barème STANDARD, et le serveur réécrit ensuite le vrai
//  delta dans la proposition. La cloche, elle, part du téléphone avec le
//  chiffre du client : barème maison −7 → la proposition porte −7 et la
//  cloche de l'Einsatzleitung disait « -5 · zu entscheiden ».
//  La cloche d'un compte Mitarbeiter ne nomme donc plus de chiffre ; celle
//  d'un poste qui TIENT le barème (correction de check-in par la Dispo)
//  garde le sien. Monde inventé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const meldungen = new Map();
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: {
    async sende(m) { meldungen.set(m.id, m); return m; },
    async zurueckziehen(id) { meldungen.delete(id); return { id }; },
  },
}));
const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { notationRepository } = await import("../repository.js");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); meldungen.clear();
});
afterEach(() => setVerlaufAkteur(null));
const glocke = (v) => meldungen.get("notenvorschlag:" + v.id);

describe("mod-notation 1111 ⑤ · la cloche de proposition ne devine pas le chiffre", () => {
  it("compte Mitarbeiter : le fait (les minutes), pas de points", async () => {
    setVerlaufAkteur({ name: "Tomasz Banc", rolle: "Mitarbeiter", drole: "mitarbeiter" });
    const v = await notationRepository.puenktlichkeitBuchen({
      mitarbeiterId: "m1", minutenVerspaetung: 40, refId: "ci-1" });
    expect(glocke(v).text).toBe("Check-in: 40 Min. später — zu entscheiden.");
    expect(glocke(v).an).toBe("dispo:einsatzleiter");
  });

  it("poste qui tient le barème : le chiffre du barème de la MAISON", async () => {
    setVerlaufAkteur({ name: "Banc", rolle: "Einsatzleiter", drole: "einsatzleiter" });
    await notationRepository.regelnSpeichern({ puenktlichkeit: { starkDelta: -7 } });
    const v = await notationRepository.puenktlichkeitBuchen({
      mitarbeiterId: "m1", minutenVerspaetung: 40, refId: "ci-2" });
    expect(v.delta).toBe(-7);
    expect(glocke(v).text).toBe("Check-in: 40 Min. später — -7 · zu entscheiden.");
  });
});
