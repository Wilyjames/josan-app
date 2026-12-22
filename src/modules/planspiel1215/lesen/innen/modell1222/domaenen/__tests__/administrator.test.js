import { describe, it, expect } from "vitest";
import { modell } from "../administrator.js";
import { vertrag, von, gesten, leer, ein } from "./_w3Pruefen.js";
describe("Administration : kann jeder arbeiten, der es soll?", () => {
  it("sources absentes", () => leer(modell, ["Konten", "Signale"]));
  it("chaque accès en défaut, son geste ; l'adresse e-mail ne sort pas", () => {
    const m = vertrag(modell(ein({ meldungen: [], konten: { verwaist: [{ id: "k1", name: "Konto Eins", email: "GEHEIM" }], doppelt: [{ akteId: "m1", anzahl: 2 }], ohneZugang: [{ id: "m2" }] } }, { profil: "master" })));
    expect(m.objekte.map((o) => [o.id, o.zustand])).toEqual([["konto:k1", "blockiert"], ["doppelt:m1", "offen"], ["zugang:m2", "offen"]]);
    expect(gesten(von(m, "konto:k1"))).toEqual(["Mit Akte verknüpfen"]);
    expect(von(m, "zugang:m2")).toMatchObject({ name: "Bernd Beispiel", links: ["mitarbeiter:m2"] });
    expect(JSON.stringify(m)).not.toContain("GEHEIM");
    expect(modell(ein({ meldungen: [], konten: { verwaist: [{ id: "k1", name: "x" }] } }, { profil: "mitarbeiter", selbst: "m1" })).objekte).toEqual([]);
  });
});
