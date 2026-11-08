// ============================================================
//  r35 · 27.10.2026 — « QUELLE FEHLT » STATT STILLER LEERE.
//  Le serveur marque `quelle_fehlt` quand la projection Dispo d'une clé qui a
//  des données revient vide (20261029180500) ; le client le retient et le dit
//  à ses auditeurs (OfflineLeiste), puis l'oublie à la lecture suivante pleine.
// ============================================================
import { describe, it, expect } from "vitest";
import { eigenLesen, quelleFehltListe, aufQuelleFehlt } from "../kvEigen.js";

const client = (data) => ({ rpc: async () => ({ data, error: null, status: 200 }) });

describe("r35 · Quelle fehlt", () => {
  it("une projection vide marquée par le serveur se dit, puis s'oublie", async () => {
    const gehoert = [];
    const ab = aufQuelleFehlt((l) => gehoert.push(l));
    const t = await eigenLesen(client({ value: "{}", version: 3, quelle_fehlt: true }), "state:fuhrpark");
    expect(t).toEqual({ value: "{}", version: 3, da: true });
    expect(quelleFehltListe()).toEqual(["state:fuhrpark"]);
    expect(gehoert.at(-1)).toEqual(["state:fuhrpark"]);
    await eigenLesen(client({ value: "{\"fahrzeuge\":[]}", version: 4 }), "demo:state:fuhrpark");
    expect(quelleFehltListe()).toEqual([]);
    expect(gehoert.at(-1)).toEqual([]);
    ab();
  });
});
