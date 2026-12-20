// PLANSPIEL-3 · 18.12.2026 — banc de l'intérieur QM (lesen/innen/qm.js).
import { describe, it, expect } from "vitest";
import { lesenInnenQm, INNEN_SCHLUESSEL, INNEN_QM_SCHALTER, KEIN_INNERES } from "../qm.js";
import { NICHT_GELESEN } from "../_innen.js";
import { VERTRAG, quellePur, daten } from "./_domaenen-hilfe.js";

const Q = {
  nichtkonformitaeten: [
    { id: "n1", herkunft: "kontrolle", titel: "Absperrung fehlt bei Anna", ziel: { art: "baustelle", id: "bs1" }, erfasstAm: "2026-12-02T10:00:00Z", status: "massnahmen",
      bewertung: { schwere: "hoch", text: "grob" }, massnahmen: [{ frist: "2026-12-10", verantwortlich: "Bert" }, { frist: "2026-12-30" }] },
    { id: "n2", herkunft: "schuldfrage", ziel: { art: "person", id: "m1" }, erfasstAm: "2026-12-15T10:00:00Z", status: "erfasst" },
    { id: "n3", herkunft: "audit", erfasstAm: "2026-11-01T10:00:00Z", status: "geschlossen" },
  ],
  auditmappen: [{ id: "a1", status: "offen", von: "2026-12-14", bis: "2026-12-18" }],
  schulungen: [{ id: "s1", mitarbeiterId: "m2", thema: "G25 Untersuchung", datum: "2025-12-01", ablaufAm: "2026-12-17" }, { id: "s2", mitarbeiterId: "m1", datum: "2026-06-01", ablaufAm: "2027-06-01" }],
  einweisungen: [{ id: "e1", maId: "m1", baustelle: "BS Nord", datum: "2026-12-16", erledigt: false }],
  unfaelle: [{ id: "u1", datum: "2026-12-15", baustelle: "BS Nord", status: "gemeldet", person: "m2", verletzung: "Schnitt Hand", beschreibung: "Messer" }],
  baustellen: [{ id: "bs1", name: "BS Nord" }],
  mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }],
  signale: [{ code: "nk_frist_ueberschritten", objektId: "nk:n1" }],
};
const O = { heute: "2026-12-18", rechte: ["qmcockpit"] };

describe("QM", () => {
  it("contrat, clé ; NK ouvertes ou de la KW, audit, Schulung fällig, Einweisung fehlt, Unfall", () => {
    expect(INNEN_SCHLUESSEL).toBe("planspiel:innen_qm_1218");
    expect(INNEN_QM_SCHALTER).toBe(INNEN_SCHLUESSEL);
    const r = lesenInnenQm(Q, { ...O, profil: "qm" });
    for (const k of VERTRAG) expect(r).toHaveProperty(k);
    expect(r.objekte.map((o) => o.id)).toEqual(["audit:a1", "einweisung:e1", "nk:n1", "nk:n2", "schulung:s1", "unfall:u1"]);
    const o = Object.fromEntries(r.objekte.map((x) => [x.id, x]));
    expect(o["nk:n1"]).toMatchObject({ zustandText: "Maßnahmen laufen", werte: { schwere: "hoch", fristUeberschritten: 1 } });
    expect(o["nk:n2"].werte).toEqual({ schwere: "nicht bewertet", fristUeberschritten: 0, betrifft: "eine Person" });
    expect(o["schulung:s1"]).toMatchObject({ zustandText: "fällig", titel: "Schulung" });
    expect(r.links).toEqual(expect.arrayContaining([{ von: "nk:n1", nach: "baustelle:bs1", art: "betrifft" }, { von: "unfall:u1", nach: "baustelle:bs1", art: "baustelle" }]));
    expect(r.links.some((l) => l.von === "nk:n2")).toBe(false);
    expect(r.links.some((l) => l.von === "unfall:u1" && l.nach.startsWith("mitarbeiter:"))).toBe(false);
    expect(r.stand.keinInneres).toEqual(KEIN_INNERES);
  });
  it("jamais : titre, texte, responsable, santé, blessure, thema", () => {
    const s = daten(lesenInnenQm(Q, { ...O, profil: "chefin" }));
    expect(s).not.toMatch(/Absperrung|grob|verantwortlich|G25|Untersuchung|Schnitt|Hand|Messer|verletzung/i);
  });
  it("sans écran QM : verweigert", () => {
    expect(lesenInnenQm(Q, { ...O, profil: "kraftstoff", rechte: ["plan"] })).toEqual({ domaene: "qm", verweigert: true });
  });
  it("sources absentes : « nicht gelesen »", () => {
    const r = lesenInnenQm({}, { ...O, profil: "qm" });
    expect(r.objekte).toEqual([]);
    expect(r.ablaeufe.every((a) => a.laufend === NICHT_GELESEN)).toBe(true);
  });
  it("source pure", () => quellePur("qm.js"));
});
