// l-revue-b (11.11.2026) · revue de src/lib/dokument/unterwegs-sync.js (gesteUrteil).
//  Un Mitarbeiter signe SA LIGNE hors ligne. Pendant ce temps la Sakra et le
//  Bauüberwacher signent les zones du total : le document passe « unterschrieben ».
//  Au retour du réseau, le geste était jugé « nicht_mehr_unterschreibbar » : la
//  signature de la ligne n'était jamais transmise. Or la porte l'accepte
//  (`darfZoneUnterschreiben`, BUGS-947/S057-5 : un document signé n'est fermé
//  que pour les zones du TOTAL). Le jugement de la file suit la porte.
import { describe, it, expect } from "vitest";
import * as S from "../../lib/dokument/unterwegs-sync.js";

const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAAABJRU5ErkJggg==";
const AM = "2026-10-06T07:12:00.000Z";
const entwurf = { id: "d1", wurzel: "d1", version: 1, vorlage: "lnw-infrago", zustand: "Entwurf",
  felder: { baustelle: "Musterstadt" }, tabellen: null, zuErgaenzen: null, unterschriften: [], entscheidungen: [] };
const geste = (zone) => ({ ereignisId: "unt-1", art: "unterschreiben", dokumentId: "d1", wurzel: "d1", version: 1, zone,
  revision: 5, inhaltSchluessel: S.inhaltSchluessel(entwurf), pdfEmpreinte: null, person: { name: "Berta Muster", maId: "ma-berta", drole: "mitarbeiter" }, gesteAm: AM });
const total = [{ zone: "sakra", name: "Cem Muster", ereignisId: "x1", zeit: AM, bild: STRICH }, { zone: "kunde", name: "Herr Beispiel", ereignisId: "x2", zeit: AM, bild: STRICH }];
const urteil = (g, zustand) => S.gesteUrteil(g, { dokumente: [{ ...entwurf, zustand, unterschriften: zustand === "Entwurf" ? [] : total }], revision: { v: 6 } });

describe("geste hors ligne · une signature de LIGNE part encore sur un document « unterschrieben »", () => {
  it("zone de ligne, document unterschrieben : « senden »", () => {
    expect(urteil(geste("zeile:tage:0"), "unterschrieben").art).toBe("senden");
  });
  it("témoin : zone du total, document unterschrieben : réexamen", () => {
    expect(urteil(geste("sa"), "unterschrieben")).toEqual({ art: "reexamen", grund: "nicht_mehr_unterschreibbar" });
  });
  it("témoin : zone de ligne, document archivé ou refusé : réexamen", () => {
    expect(urteil(geste("zeile:tage:0"), "archiviert").grund).toBe("nicht_mehr_unterschreibbar");
    expect(urteil(geste("zeile:tage:0"), "abgelehnt").grund).toBe("nicht_mehr_unterschreibbar");
  });
});
