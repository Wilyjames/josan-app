// PLANSPIEL-3 · 18.12.2026 — banc de l'intérieur Wochenplan (lesen/innen/wochenplan.js).
import { describe, it, expect } from "vitest";
import { lesenInnenWochenplan, INNEN_SCHLUESSEL, INNEN_WOCHENPLAN_SCHALTER } from "../wochenplan.js";
import { NICHT_GELESEN } from "../_innen.js";
import { VERTRAG, quellePur, daten, wocheKw51 } from "./_domaenen-hilfe.js";

const Q = {
  weeks: wocheKw51(),
  sperren: [{ maId: "m1", datum: "2026-12-14", grund: "Krankheit" }],
  baustellen: [{ id: "bs1", name: "BS Nord" }, { id: "bs2", name: "BS Süd" }],
  mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }],
  signale: [{ code: "schicht_unbestaetigt", objektId: "schicht:0-1" }],
};
const O = { heute: "2026-12-18", rechte: ["plan"] };

describe("Wochenplan", () => {
  it("contrat, clé ; KW 51 : Kästen, Schichten, couverture, Lücken, storniert", () => {
    expect(INNEN_SCHLUESSEL).toBe("planspiel:innen_wochenplan_1218");
    expect(INNEN_WOCHENPLAN_SCHALTER).toBe(INNEN_SCHLUESSEL);
    const r = lesenInnenWochenplan(Q, { ...O, profil: "einsatzleiter" });
    for (const k of VERTRAG) expect(r).toHaveProperty(k);
    const o = Object.fromEntries(r.objekte.map((x) => [x.id, x]));
    expect(o["woche:2026-W51"].werte).toEqual({ schichten: 4, besetzt: 2, luecken: 2 });
    expect(o["schicht:0-0"]).toMatchObject({ zustand: "besetzt", werte: { tag: "2026-12-14", uhrzeit: "07:00", personen: 1, gesperrt: 1 } });
    expect(o["schicht:0-1"].zustand).toBe("besetzt");
    expect(o["schicht:0-2"].zustand).toBe("luecke");
    expect(o["schicht:1-3"]).toMatchObject({ zustand: "storniert", titel: "BS Süd · Nacht" });
    expect(o["kasten:0"].werte).toEqual({ tage: 3, spur: "—", luecken: 1 });
    expect(o["kasten:0"].zustandText).toBe("1 Lücke");
    expect(o["woche:2026-W51"].zustandText).toBe("2 Lücken");
    expect(o["sperre:m1-2026-12-14"].titel).toBe("Gesperrt am 14.12.");
    expect(r.links).toEqual(expect.arrayContaining([
      { von: "schicht:0-0", nach: "mitarbeiter:m1", art: "eingeteilt_gesperrt" }, { von: "schicht:0-1", nach: "mitarbeiter:m2", art: "eingeteilt" },
      { von: "kasten:0", nach: "baustelle:bs1", art: "baustelle" }, { von: "sperre:m1-2026-12-14", nach: "mitarbeiter:m1", art: "gesperrt" }]));
    expect(r.ablaeufe.find((a) => a.ablaufId === "d1_app_wochenplan_aufbauen").laufend).toBe(2);
    expect(r.signale[1]).toMatchObject({ code: "schicht_unbestaetigt", anzahl: 1 });
  });
  it("KW 52 : semaine vide ; KW 50 : pas de semaine → dit, pas inventé", () => {
    const r = lesenInnenWochenplan(Q, { ...O, heute: "2026-12-23", profil: "einsatzleiter" });
    expect(r.objekte.filter((o) => o.art === "woche")[0].werte).toEqual({ schichten: 0, besetzt: 0, luecken: 0 });
    const v = lesenInnenWochenplan(Q, { ...O, heute: "2026-12-09", profil: "einsatzleiter" });
    expect(v.objekte.filter((o) => o.art !== "sperre")).toEqual([]);
    expect(v.nichtGelesen.map((x) => x.id)).toContain("woche");
  });
  it("noms : bureau oui (namenRegel) ; sans l'écran plan : verweigert", () => {
    expect(lesenInnenWochenplan(Q, { ...O, profil: "kraftstoff" }).namen).toEqual({ "mitarbeiter:m1": "Anna Muster", "mitarbeiter:m2": "Bert Beispiel" });
    expect(lesenInnenWochenplan(Q, { heute: O.heute, profil: "mitarbeiter", selbst: "m1", rechte: [] })).toEqual({ domaene: "wochenplan", verweigert: true });
  });
  it("jamais : motif de Sperre, paie (abgerechnet), texte libre, adresse", () => {
    const s = daten(lesenInnenWochenplan(Q, { ...O, profil: "chefin" }));
    expect(s).not.toMatch(/Krankheit|grund|abgerechnet|SiPo|Nachtarbeit|geheim|Hauptstraße|Kassel/i);
  });
  it("sources absentes : « nicht gelesen »", () => {
    const r = lesenInnenWochenplan({}, { ...O, profil: "einsatzleiter" });
    expect(r.objekte).toEqual([]);
    expect(r.ablaeufe.every((a) => a.laufend === NICHT_GELESEN)).toBe(true);
  });
  it("source pure", () => quellePur("wochenplan.js"));
});
