// C2-PS-INNEN-W1 — audit du Chef §4 : le remplaçant depuis la Schicht, le contrat face au travail, la correction attendue. Données inventées.
import { describe, it, expect } from "vitest";
import { modell as wochenplan } from "../wochenplan.js"; import { modell as projekte } from "../projekte.js"; import { modell as baustelle } from "../baustelle.js"; import { modell as berichte } from "../berichte.js"; import { modell as sakra } from "../sakra.js";
import { ausblick, lvBedingungen } from "../_auftrag1222.js"; import { auftraegeFlach } from "../../../../../host/innenW1Rechnen1222.js"; import { losVerbrauch } from "../../../../../../projekte/lvVerbrauch1213.js";
import { GELESEN, opt, obj, bed, vertragPruefen } from "./_welt.js";
const mit = (x) => opt({ gelesen: { ...GELESEN, ...x } });
describe("le contrat face au travail", () => {
  const los = { id: "l1", projektNr: "L-1", positionen: [{ nr: "01.01", kurztext: "Sicherungsposten", mengeLV: 100, einheit: "Std", ep: 777 }, { nr: "01.02", kurztext: "Absperrung", mengeLV: 10, einheit: "m" }, { nr: "01.03", kurztext: "Aufsicht", mengeLV: 50, einheit: "Std" }], abrufe: [{ mengen: { "01.01": 100, "01.02": 8, "01.03": 5 } }] };
  const auftraege = auftraegeFlach([{ ...GELESEN.projekte[0], lose: [los] }, GELESEN.projekte[1]], [], losVerbrauch);
  it("la source : quantités et heures, jamais un prix ni un budget", () => { expect(JSON.stringify(auftraege)).not.toMatch(/777/); expect(auftraege[0].lose[0].positionen.map((p) => p.stufe)).toEqual(["erschoepft", "alarm", "ok"]); expect(auftraegeFlach(null)).toBeNull(); });
  it("projet : positions réunies par cause, places qui manquent, heures constatées, Nachtrag à préparer", () => {
    const M = projekte(mit({ auftraege })); vertragPruefen(M); const p = obj(M, "projekt:p1");
    expect(bed(p, "lv_leer")).toMatchObject({ zustand: "blockiert", name: "1 Position im LV aufgebraucht: 01.01 Sicherungsposten: 100 von 100 Std." }); expect(bed(p, "lv_knapp").name).toMatch(/01\.02 Absperrung: 8 von 10 m/);
    expect(bed(p, "gearbeitet").name).toMatch(/^Festgestellt: .* von .* geplanten/); expect(p.gesten.some((g) => g.id === "nachtrag")).toBe(true); expect(p.verantwortlich).toBe("Projektmanager");
    expect(bed(obj(M, "projekt:p2"), "lv").name).toBe("LV-Positionen: keine hinterlegt");
    expect(bed(obj(projekte(opt()), "projekt:p1"), "lv")).toMatchObject({ zustand: "ohne", name: "LV-Positionen: nicht gelesen" });
  });
  it("un Nachtrag dont l'app ne connaît pas l'état est dit, jamais « keine » ; « [h] » du LV se lit Std.", () => {
    const M = projekte(mit({ auftraege, nachtraege: [{ id: "x1", projektId: "p1", status: "seltsam" }] })); expect(bed(obj(M, "projekt:p1"), "nachtraege")).toMatchObject({ zustand: "offen", name: "Offene Nachträge: 1 mit unbekanntem Stand" });
    expect(auftraegeFlach([{ id: "a", lose: [{ positionen: [{ nr: "1", kurztext: "[h] Aufsicht", mengeLV: 5 }] }] }], [], losVerbrauch)[0].lose[0].positionen[0]).toMatchObject({ text: "Aufsicht", einheit: "Std." });
  });
  it("estimation : dite « geschätzt », seulement avec un contrat, un rythme et une fin", () => {
    expect(ausblick({ soll: 100, bisher: 60, woche: 30, letzter: "2026-12-18", bis: "2027-01-01" })).toEqual({ gesamt: 120, mehr: 20, name: "Geschätzt bis 01.01.2027, bei gleichem Tempo: 120 Std., 20 Std. mehr als im Vertrag" });
    expect(ausblick({ soll: 0, bisher: 60, woche: 30, letzter: "2026-12-18", bis: "2027-01-01" })).toBeNull(); expect(ausblick({ soll: 9, bisher: 1, woche: 3, letzter: "2026-12-18", bis: null })).toBeNull();
    expect(lvBedingungen(undefined)[0].zustand).toBe("ohne");
  });
  it("une Baustelle commence par son Auftrag ; sans l'écran Projekte : rien, sans lecture : nommé", () => {
    const M = baustelle({ ...mit({ auftraege: [{ ...auftraege[0], baustellen: ["Gleis Nord"] }] }), ziel: "nord" }); vertragPruefen(M); const a = obj(M, "projekt:p1"); expect(a.stufe).toBe("bedarf"); expect(bed(a, "plan").name).toMatch(/^Diese Woche geplant: 4 Schichten/);
    const ohneRecht = baustelle({ ...mit({ auftraege }), ziel: "nord", rechte: ["plan"] }); expect(ohneRecht.objekte.some((o) => o.art === "projekt")).toBe(false); expect(ohneRecht.nichtGelesen).not.toContain("Aufträge und LV");
    expect(baustelle(opt({ ziel: "nord" })).nichtGelesen).toContain("Aufträge und LV");
  });
});
describe("absence et refus", () => {
  it("qui est absent n'a rien à confirmer : jamais « nicht gelesen » pour toute l'équipe", () => {
    const bestaetigungen = GELESEN.bestaetigungen.filter((b) => !(b.bi === 3 && b.d === 3)), M = wochenplan(mit({ bestaetigungen }));
    for (const o of M.objekte.filter((x) => x.art === "schicht" && /Abwesend/.test(x.grund || ""))) expect(bed(o, "bestaetigt").name).not.toMatch(/nicht gelesen/);
  });
  it("un refus dit la correction attendue ; la porte mène au contrôle, pas au Archiv ; le Sakra voit le même arriéré", () => {
    const o = berichte(opt()).objekte.find((x) => x.stufe === "korrektur" && /^ln-woche:/.test(x.id)); expect(o.fuenf.fehlt).toBe("Erwartet: ein korrigierter Nachweis. Grund der Ablehnung: Unterschrift unleserlich."); expect(o.tuer.name).toBe("Tür zu LN-Management");
    const s = sakra(opt()).objekte.find((x) => x.id === o.id); expect(s).toMatchObject({ stufe: "nachweis", grund: o.grund });
  });
});
