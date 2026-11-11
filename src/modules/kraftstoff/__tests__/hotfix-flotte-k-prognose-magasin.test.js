// ============================================================
//  HOTFIX-FLOTTE · K-PROGNOSE — le livre de la semaine au magasin
//  (state:fuelreq, mode démo). Begründung : auteur (profil), horodatage,
//  Verlauf ; classement d'une dépense ; porte de droit. Données fictives.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("K-PROGNOSE · Begründung par semaine, stockée", () => {
  it("vide au départ", async () => {
    expect(await kraftstoffRepository.wochenBuch()).toEqual({ begruendungen: {}, klassen: {} });
  });
  it("le Tank-Manager écrit ; auteur et horodatage ; la seconde version garde la première", async () => {
    const a = await kraftstoffRepository.wochenBegruendungSpeichern({ weekTag: "KW47-2026", text: "Umleitung wegen Vollsperrung", akteur: "Profil K", akteurId: "u-k", rolle: "kraftstoff" });
    expect(a).toMatchObject({ text: "Umleitung wegen Vollsperrung", von: "Profil K", vonId: "u-k", rolle: "kraftstoff" });
    expect(Date.parse(a.am)).toBeGreaterThan(0);
    await kraftstoffRepository.wochenBegruendungSpeichern({ weekTag: "KW47-2026", text: "Umleitung und Zusatzfahrt", akteur: "Profil K", rolle: "kraftstoff" });
    const b = (await kraftstoffRepository.wochenBuch()).begruendungen["KW47-2026"];
    expect(b.text).toBe("Umleitung und Zusatzfahrt");
    expect(b.verlauf.map((v) => v.text)).toEqual(["Umleitung wegen Vollsperrung"]);
  });
  it("la porte refuse un texte trop court et un rôle sans droit", async () => {
    await expect(kraftstoffRepository.wochenBegruendungSpeichern({ weekTag: "KW47-2026", text: "kurz", rolle: "kraftstoff" })).rejects.toThrow(/mindestens/);
    await expect(kraftstoffRepository.wochenBegruendungSpeichern({ weekTag: "KW47-2026", text: "lang genug als Text", rolle: "material" })).rejects.toThrow();
    expect((await kraftstoffRepository.wochenBuch()).begruendungen).toEqual({});
  });
  it("le classement d'une dépense se range, le second clic n'écrit rien", async () => {
    await kraftstoffRepository.ausgabeKlassieren({ anfrageId: "a-1", typ: "punktuell", akteur: "Profil K", rolle: "kraftstoff" });
    const z = await kraftstoffRepository.ausgabeKlassieren({ anfrageId: "a-1", typ: "punktuell", akteur: "Profil K", rolle: "kraftstoff" });
    expect(z.unveraendert).toBe(true);
    expect((await kraftstoffRepository.wochenBuch()).klassen["a-1"].typ).toBe("punktuell");
    await expect(kraftstoffRepository.ausgabeKlassieren({ anfrageId: "a-1", typ: "raten", rolle: "kraftstoff" })).rejects.toThrow(/Typ/);
  });
});
