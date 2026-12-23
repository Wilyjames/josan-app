// A6-LEITUNG · lot 3 (23.12.) : le Kompass nomme le responsable que la règle connaît. Données inventées.
import { describe, it, expect, vi } from "vitest";

const FAKTEN = [
  { id: "s1", regel: "ln_fehlt", text: "LN fehlt", schwere: "rot", rang: 2, anzahl: 16 },
  { id: "s2", regel: "unbekannt_xy", text: "Meldung", schwere: "orange", rang: 1 },
  { id: "s3", regel: "ln_fehlt", besitzer: "teamleiter", text: "LN fehlt", schwere: "rot", rang: 3 },
];
vi.mock("../../lib/entscheidungen.js", async (echt) => ({ ...(await echt()), entscheidungenFuer: () => FAKTEN }));
const { kompassFuerProfil } = await import("../../lib/kompass.js");

describe("Kompass : Verantwortlicher eines Fakts vom Server", () => {
  const k = kompassFuerProfil("chefin", {});
  const von = (id) => k.aufgaben.find((a) => a.id === id);
  it("ohne eigenen Verantwortlichen : der der Regel", () => expect(von("s1")).toMatchObject({ verantwortlich: "lnb", verantwortlichLabel: "LN-Management", verantwortlichFehlt: false }));
  it("der eigene Verantwortliche geht vor", () => expect(von("s3").verantwortlich).toBe("teamleiter"));
  it("unbekannte Regel : die Lücke bleibt sichtbar und gezählt", () => {
    expect(von("s2").verantwortlichFehlt).toBe(true);
    expect(k.ohneVerantwortlichen).toBe(1);
  });
});
