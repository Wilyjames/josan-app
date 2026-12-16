// V2 · T-C · Derniers instants encore utiles (8.4), Europe/Berlin, nuit à cheval sur lundi, changement d'heure (R05).
import { describe, it, expect } from "vitest";
import { letzterMoment, optionenNachDringlichkeit, uhrText } from "../index.js";
import { berlinMinuten, berlinTeile, schichtSegment, dauer } from "../../kern/index.js";

const uhr = (m) => berlinTeile(m).uhr;
const V = { name: "Vorbereitung", art: "vorbereitung", dauerMin: 30 };
const F = { name: "Fahrt", art: "fahrt", dauerMin: 75 };

describe("8.4 — l'exemple du concept", () => {
  const beginn = berlinMinuten("2026-12-14", "22:00");
  it("prise de poste 22 h, 30 min de préparation + 75 min de trajet → 20:15 (départ 20:45)", () => {
    const r = letzterMoment({ beginn, stufen: [V, F] });
    expect(uhr(r.spaetesterStart)).toBe("20:15");
    expect(uhr(r.abfahrt)).toBe("20:45");
    expect(uhr(r.entscheidungBis)).toBe("20:15");
    expect(r.margeMin).toBeNull();
    expect(r.text[2]).toMatch(/nicht gemessen/);
  });
  it("renfort qui expire à 18 h → décision à 18 h, départ physique inchangé ; marge = 18 h − 16 h = 2 Std.", () => {
    const r = letzterMoment({ beginn, stufen: [V, F], fristen: [{ name: "Angebot Verstärkung", bis: berlinMinuten("2026-12-14", "18:00") }], jetzt: berlinMinuten("2026-12-14", "16:00") });
    expect(uhr(r.entscheidungBis)).toBe("18:00");
    expect(r.bindend).toMatchObject({ art: "frist", name: "Angebot Verstärkung" });
    expect(uhr(r.spaetesterStart)).toBe("20:15");
    expect(r.margeMin).toBe(120);
    expect(r.zustand).toBe("bereit");
    expect(r.text.join(" ")).toMatch(/Noch 2 Std\. Zeit/);
    expect(r.text.join(" ")).not.toMatch(/\d h\b/);
  });
  it("activités parallèles : la plus longue compte", () => {
    const r = letzterMoment({ beginn, stufen: [[{ name: "Material laden", art: "vorbereitung", dauerMin: 30 }, { name: "Einweisung", art: "vorbereitung", dauerMin: 45 }], F] });
    expect(uhr(r.spaetesterStart)).toBe("20:00");
    expect(r.schritte[0]).toMatchObject({ parallel: true, laengste: "Einweisung", dauerMin: 45 });
  });
  it("validations successives et marge : décision avant les validations, départ physique après", () => {
    const r = letzterMoment({ beginn, margeMin: 15, stufen: [{ name: "Freigabe GF", art: "freigabe", dauerMin: 20 }, { name: "Freigabe Dispo", art: "freigabe", dauerMin: 10 }, V, F] });
    expect(uhr(r.spaetesterStart)).toBe("20:00");
    expect(uhr(r.entscheidungBis)).toBe("19:30");
  });
  it("option expirée : nicht_moeglich ; tri par urgence", () => {
    const r = letzterMoment({ beginn, stufen: [V, F], jetzt: berlinMinuten("2026-12-14", "21:00") });
    expect(r.zustand).toBe("nicht_moeglich");
    expect(r.text[2]).toMatch(/seit 0,8 Std\. abgelaufen/);
    const o = optionenNachDringlichkeit([
      { id: "spaet", beginn, stufen: [V, F] },
      { id: "frueh", beginn, stufen: [V, F], fristen: [{ name: "Angebot", bis: berlinMinuten("2026-12-14", "17:00") }] },
      { id: "weg", beginn, stufen: [V, F], fristen: [{ name: "Angebot", bis: berlinMinuten("2026-12-14", "15:00") }] }], berlinMinuten("2026-12-14", "16:00"));
    expect(o.map((x) => x.id)).toEqual(["frueh", "spaet", "weg"]);
  });
  it("donnée absente : zu_bestaetigen, « Daten fehlen »", () => {
    expect(letzterMoment({ beginn, stufen: [{ name: "Fahrt", art: "fahrt" }] })).toMatchObject({ zustand: "zu_bestaetigen", gruende: ["Daten fehlen: Dauer von „Fahrt“"] });
  });
});

describe("Europe/Berlin — nuit à cheval sur lundi, R05", () => {
  it("dimanche 22 h → lundi 6 h = UNE mission de 8 Std. ; préparation dimanche 20:15", () => {
    const s = schichtSegment("2026-12-13", "22:00", "06:00");
    expect(dauer(s)).toBe(480);
    const r = letzterMoment({ beginn: s.von, stufen: [V, F] });
    expect(uhrText(r.spaetesterStart)).toBe("20:15 Uhr (13.12.)");
  });
  it("passage à l'heure d'été (29.03.2026) : début 04:00, 2 Std. de trajet → départ 01:00 (pas 02:00)", () => {
    const beginn = berlinMinuten("2026-03-29", "04:00");
    const r = letzterMoment({ beginn, stufen: [{ name: "Fahrt", art: "fahrt", dauerMin: 120 }] });
    expect(uhr(r.abfahrt)).toBe("01:00");
    expect(beginn - r.abfahrt).toBe(120);
    expect(dauer(schichtSegment("2026-03-28", "22:00", "06:00"))).toBe(420);
  });
  it("retour à l'heure d'hiver (25.10.2026) : début 03:00, 90 min → 02:30 de la PREMIÈRE occurrence ; nuit de 9 Std.", () => {
    const beginn = berlinMinuten("2026-10-25", "03:00");
    const r = letzterMoment({ beginn, stufen: [{ name: "Fahrt", art: "fahrt", dauerMin: 90 }] });
    expect(beginn - r.abfahrt).toBe(90);
    expect(uhr(r.abfahrt)).toBe("02:30");
    expect(berlinTeile(r.abfahrt).minute + 0).toBe(30);
    expect(r.abfahrt).toBe(berlinMinuten("2026-10-25", "02:30", { wahl: "frueh" }));
    expect(dauer(schichtSegment("2026-10-24", "22:00", "06:00"))).toBe(540);
  });
});
