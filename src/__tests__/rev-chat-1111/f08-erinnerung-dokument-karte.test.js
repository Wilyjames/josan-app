// rev-chat-1111 · F08 — une Anforderung « erinnerung » ou « dokument_anfordern »
// (types du serveur, 20261108270100) n'avait AUCUNE carte dans le chat du
// Mitarbeiter : anforderungKarte rendait null faute d'entrée dans ANFORDERUNG_TYP.
// Attendu : une carte avec le titre du serveur (titel) et details.dokument, rangée
// dans le fil de l'Einsatzleitung, SANS bouton de réponse inventé (décision du propriétaire).
import { describe, it, expect } from "vitest";
import { anforderungKarte, kartenFuerFaden } from "../../modules/chat/maKanaele/todoKarten.js";

const roh = (typ, extra = {}) => ({ id: "a_" + typ, typ, titel: typ === "erinnerung" ? "Erinnerung" : "Dokument senden", fluss: null,
  details: {}, faelligkeit: { etikett: "bis Freitag", gruppe: "diese_woche" }, von_name: "Dispo Nord", erinnert_zahl: 0, ...extra });

describe("F08 — erinnerung / dokument_anfordern ont leur carte", () => {
  it("dokument_anfordern : titre du serveur, document nommé, texte, aucun bouton", () => {
    const k = anforderungKarte(roh("dokument_anfordern", { details: { dokument: "Führerschein (Kopie)", text: "Bitte bis Freitag 📄" } }));
    expect(k).not.toBeNull();
    expect(k.titel).toBe("Dokument senden");
    expect(k.zeilen).toEqual(["Von Dispo Nord", "Dokument: Führerschein (Kopie)", "Bitte bis Freitag 📄"]);
    expect(k.knoepfe).toEqual([]);
    expect(k.frist).toBe("bis Freitag");
    expect(kartenFuerFaden([k], { abteilung: "einsatzleitung" })).toEqual([k]);
  });
  it("erinnerung : titre du serveur, texte, rangée chez l'Einsatzleitung", () => {
    const k = anforderungKarte(roh("erinnerung", { details: { text: "Helm mitbringen" }, erinnert_zahl: 2, von_name: "" }));
    expect(k && k.titel).toBe("Erinnerung");
    expect(k.zeilen).toEqual(["Von der Disposition", "Helm mitbringen"]);
    expect(k.erinnert).toBe(true);
    expect(k.knoepfe).toEqual([]);
    expect(kartenFuerFaden([k], { abteilung: "einsatzleitung" }).length).toBe(1);
    expect(kartenFuerFaden([k], { abteilung: "material" }).length).toBe(0);
  });
  it("un type inconnu reste sans carte ; un type connu garde son titre maison", () => {
    expect(anforderungKarte(roh("fantasie"))).toBeNull();
    expect(anforderungKarte({ ...roh("erinnerung"), titel: "" })).toBeNull();
    const ln = anforderungKarte(roh("ln_anfordern", { titel: "Leistungsnachweis senden" }));
    expect(ln.zeilen).toEqual(["Von Dispo Nord"]);
    expect(ln.knoepfe.length).toBe(1);
  });
});
