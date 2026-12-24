// MA-1 · 23.12.2026 — INFO-STANDARD : les cinq lignes pauvres de Heute, Plan et Schicht (inventaire INFO-MA-1223 de MA-RECETTE). DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { antwortFrist, istPrueft, funktionSatz, nummern, nummernSatz, tagWort } from "../../modules/maDesign2/plan/infoZeilen.js";
import { maKette, ersteOffene } from "../../modules/maHeute/maKette.js";
const JETZT = new Date("2026-12-23T09:00:00Z"), tag = (d) => new Date(`2026-12-${d}T12:00:00Z`);

describe("INFO-STANDARD", () => {
  it("« warten auf deine Antwort » dit quand commence la première, et ce qui se passe sinon", () => {
    const ende = " Ohne deine Antwort weiß die Einsatzleitung nicht, ob du kommst.";
    expect(antwortFrist([{ tag: tag(29), uhrzeit: "06:00-14:00" }, { tag: tag(28), uhrzeit: "22:00-06:00" }], JETZT)).toBe("Die erste: Mo. 28.12., 22:00." + ende);
    expect(antwortFrist([{ tag: tag(24), uhrzeit: "07:00-15:00" }], JETZT)).toBe("Beginn: morgen, 07:00." + ende);
    expect(antwortFrist([{ tag: tag(23), uhrzeit: "" }], JETZT)).toBe("Beginn: heute." + ende); expect(antwortFrist([], JETZT)).toBe("");
  });
  it("l'Ist déclaré dit qui vérifie et depuis quand ; sans date, il ne l'invente pas", () => {
    expect(istPrueft({ st: "offen", meldung: { ts: "2026-12-21T16:00:00Z" } }, JETZT)).toBe("Einsatzleitung prüft deine Zeit · seit Mo. 21.12.");
    expect(istPrueft({ st: "offen", ts: "2026-12-23T07:00:00Z" }, JETZT)).toBe("Einsatzleitung prüft deine Zeit · seit heute"); expect(istPrueft({ st: "offen" }, JETZT)).toBe("Einsatzleitung prüft deine Zeit");
  });
  it("la fonction en toutes lettres ; inconnue : telle quelle", () => {
    expect(funktionSatz("100 SI")).toBe("Du bist Sicherungsposten (100 SI)"); expect(funktionSatz("150 SA")).toBe("Du bist Sakra (150 SA)"); expect(funktionSatz("Übungsrolle")).toBe("Übungsrolle"); expect(funktionSatz("")).toBe("");
  });
  it("un numéro absent se tait ; le Sakra lit qu'il manque", () => {
    const m = { sap: "", shareId: "", anr: "9001" }; expect(nummern(m).map((x) => x[0])).toEqual(["SAP-Nr.", "Share-ID", "A-Nr."]); expect(nummern({ sap: "", shareId: "" }).map((x) => x[0])).toEqual(["SAP-Nr.", "Share-ID"]);   // 24.12. : für alle wieder da, nicht nur für den Sakra
  });
  it("la pièce qui expire nomme le jour de la PREMIÈRE Schicht, aussi quand le dossier donne des Date", () => {
    const k = maKette({ heute: "2026-12-23", dokumente: { unterschreiben: 0, aushaenge: 0, ablauf: [{ name: "Übungsschein", bis: "2027-01-01", schichtTage: [new Date(2027, 0, 5), new Date(2027, 0, 4)], sperrt: true }] } });
    expect(k.glieder.find((g) => g.id === "dokumente").wert).toContain("am Mo 04.01.");
  });
  it("« Als Nächstes » dit jusqu'à quelle heure", () => {
    expect(ersteOffene({ liste: [{ id: "psa-x", verb: "PSA & Kleidung bestätigen", sub: "8 Punkte", due: "vor 07:00", g: 0 }] }).sub).toBe("Heute vor 07:00 · 8 Punkte");
    expect(ersteOffene({ liste: [{ id: "psa-x", verb: "PSA", sub: "8 Punkte", due: "offen", g: 0 }] }).sub).toBe("Heute · 8 Punkte");
  });
  it("jour : heute, morgen, sinon la date", () => { expect([23, 24, 28].map((d) => tagWort(tag(d), JETZT))).toEqual(["heute", "morgen", "Mo. 28.12."]); expect(tagWort("x", JETZT)).toBe(""); });
});

describe("une Schicht dont un numéro manque dit qui le saisit", () => {
  it("un, deux, aucun ; un Sicherungsposten n'a pas la phrase", () => {
    expect(nummernSatz(nummern({ sap: "1" }))).toBe("Die fehlende Nummer trägt die Einsatzleitung ein. Brauchst du sie jetzt, frag im Team nach.");
    expect(nummernSatz(nummern({}))).toMatch(/^Beide Nummern trägt die Einsatzleitung ein\./);
    expect(nummernSatz(nummern({ sap: "1", shareId: "2" }))).toBe(null);
  });
});
