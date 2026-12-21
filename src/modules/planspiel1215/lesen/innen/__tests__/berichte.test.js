// PLANSPIEL-3 · 18.12.2026 — banc de l'intérieur Tagesberichte / LN (lesen/innen/berichte.js).
import { describe, it, expect } from "vitest";
import { lesenInnenBerichte, INNEN_SCHLUESSEL, INNEN_BERICHTE_SCHALTER, KEIN_RECHT } from "../berichte.js";
import { NICHT_GELESEN } from "../_innen.js";
import { VERTRAG, quellePur, daten, wocheKw51 } from "./_domaenen-hilfe.js";

const Q = {
  tbStand: { personen: [
    { profil_id: "p2", email: "carla@firma.de", soll: 20, erfasst: 18, offen: ["2026-12-15", "2026-12-02"], letzter_tag: "2026-12-17", letzte_erinnerung: "2026-12-16" },
    { profil_id: "p1", email: "david@firma.de", soll: 20, erfasst: 20, offen: [], letzter_tag: "2026-12-17" },
  ] },
  weeks: wocheKw51(),
  baustellen: [{ id: "bs1", name: "BS Nord" }],
  signale: [{ code: "ln_abgelehnt", objektId: "ln:0-1" }, { code: "bericht_kritisch" }],
};
const O = { heute: "2026-12-18" };

describe("Tagesberichte / LN", () => {
  it("contrat, clé ; les deux parties avec les deux écrans", () => {
    expect(INNEN_SCHLUESSEL).toBe("planspiel:innen_berichte_1218");
    expect(INNEN_BERICHTE_SCHALTER).toBe(INNEN_SCHLUESSEL);
    const r = lesenInnenBerichte(Q, { ...O, profil: "chefin", rechte: ["berichte", "ln"] });
    for (const k of VERTRAG) expect(r).toHaveProperty(k);
    const o = Object.fromEntries(r.objekte.map((x) => [x.id, x]));
    expect(o["tagesbericht:p2"]).toMatchObject({ zustand: "offen", werte: { soll: 20, erfasst: 18, offenInKw: 1 } });
    expect(o["tagesbericht:p1"].zustand).toBe("vollstaendig");
    expect(o["ln:0-0"].zustandText).toBe("eingereicht");
    expect(o["ln:0-1"].zustand).toBe("abgelehnt");
    expect(o["ln:0-2"].zustandText).toBe("noch kein LN");
    expect(r.links).toContainEqual({ von: "ln:0-0", nach: "baustelle:bs1", art: "baustelle" });
    const ab = Object.fromEntries(r.ablaeufe.map((a) => [a.ablaufId, a.laufend]));
    expect(ab).toMatchObject({ d2_ln_pruefung: 1, d1_app_ln_eskalation: 1, d2_tagesbericht_tagesbericht_schreiben: 1 });
    expect(r.stand.teile).toEqual({ tagesberichte: "Recht", ln: "Recht" });
  });
  it("LN-Management seul : pas de Tagesberichte (« kein Recht »), ni leurs Abläufe ni leur signal", () => {
    const r = lesenInnenBerichte(Q, { ...O, profil: "lnb", rechte: ["ln"] });
    expect(r.objekte.some((o) => o.art === "tagesbericht")).toBe(false);
    expect(r.stand.teile.tagesberichte).toBe(KEIN_RECHT);
    expect(r.ablaeufe.some((a) => /tagesbericht/.test(a.ablaufId))).toBe(false);
    expect(r.signale.some((s) => s.code === "bericht_kritisch")).toBe(false);
  });
  it("sans écran : verweigert", () => {
    expect(lesenInnenBerichte(Q, { ...O, profil: "kraftstoff", rechte: ["plan"] })).toEqual({ domaene: "berichte", verweigert: true });
  });
  it("jamais : e-mail, rappel, texte libre, adresse", () => {
    const s = daten(lesenInnenBerichte(Q, { ...O, profil: "chefin", rechte: ["berichte", "ln"] }));
    expect(s).not.toMatch(/@|firma|erinnerung|Nachtarbeit|geheim|Kassel/i);
  });
  it("sources absentes : « nicht gelesen »", () => {
    const r = lesenInnenBerichte({}, { ...O, profil: "qm", rechte: ["berichte", "ln"] });
    expect(r.objekte).toEqual([]);
    expect(r.nichtGelesen.map((x) => x.id)).toEqual(["tbStand", "weeks", "baustellen", "signale"]);
    expect(r.ablaeufe.every((a) => a.laufend === NICHT_GELESEN)).toBe(true);
  });
  it("source pure", () => quellePur("berichte.js"));
});
