// PLANSPIEL-3 · 18.12.2026 — banc de l'intérieur Kommunikation (lesen/innen/kommunikation.js).
import { describe, it, expect } from "vitest";
import { lesenInnenKommunikation, INNEN_SCHLUESSEL, INNEN_KOMMUNIKATION_SCHALTER } from "../kommunikation.js";
import { NICHT_GELESEN } from "../_innen.js";
import { VERTRAG, quellePur, daten } from "./_domaenen-hilfe.js";

const Q = {
  nachrichten: [
    { id: "x1", faden: "team", art: "text", ts: "2026-12-15T08:00:00Z", text: "Baustelle Nord morgen um 6", von: "anna@firma.de" },
    { id: "x2", faden: "team", art: "umfrage", ts: "2026-12-16T08:00:00Z", dringend: true, text: "Weihnachtsfeier?" },
    { id: "x3", faden: "anna@firma.de|bert@firma.de", art: "aufgabe", ts: "2026-12-01T08:00:00Z", text: "Rechnung prüfen", aufgabe: { erledigt: false } },
    { id: "x4", faden: "alle", art: "text", ts: "2026-11-01T08:00:00Z", text: "alt" },
  ],
  faeden: [{ id: "team", art: "team", name: "Ganzes Team" }],
  signale: [],
};
const O = { heute: "2026-12-18", rechte: ["msgs"] };

describe("Kommunikation", () => {
  it("contrat, clé ; fils de la KW et Aufgabe ouverte ; fil direct jamais nommé", () => {
    expect(INNEN_KOMMUNIKATION_SCHALTER).toBe(INNEN_SCHLUESSEL);
    const r = lesenInnenKommunikation(Q, { ...O, profil: "einsatzleiter" });
    for (const k of VERTRAG) expect(r).toHaveProperty(k);
    expect(r.objekte).toHaveLength(2);
    const team = r.objekte.find((o) => o.titel === "Ganzes Team");
    expect(team.werte).toEqual({ nachrichtenInKw: 2, dringend: 1, aufgabenOffen: 0, umfragen: 1, art: "Ganzes Team" });
    const dm = r.objekte.find((o) => o.titel === "Direktnachricht");
    expect(dm).toMatchObject({ zustand: "aufgabe_offen", werte: { nachrichtenInKw: 0, aufgabenOffen: 1 } });
    expect(r.ablaeufe.find((a) => a.ablaufId === "d1_dispoteam_aufgabe_erledigen").laufend).toBe(1);
  });
  it("jamais : texte, e-mail, expéditeur", () => {
    const s = daten(lesenInnenKommunikation(Q, { ...O, profil: "chefin" }));
    expect(s).not.toMatch(/@|firma|Baustelle Nord|Weihnacht|Rechnung|anna|bert|alt"/i);
  });
  it("sans écran : verweigert ; sources absentes : « nicht gelesen »", () => {
    expect(lesenInnenKommunikation(Q, { ...O, profil: "x", rechte: [] })).toEqual({ domaene: "kommunikation", verweigert: true });
    const r = lesenInnenKommunikation({}, { ...O, profil: "chefin" });
    expect(r.objekte).toEqual([]);
    expect(r.ablaeufe.every((a) => a.laufend === NICHT_GELESEN)).toBe(true);
  });
  it("source pure", () => quellePur("kommunikation.js"));
});
