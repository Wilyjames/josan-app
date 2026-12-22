// C2-PS-INNEN-W1 — audit du Chef §4 : le remplaçant depuis la Schicht, le contrat face au travail, la correction attendue. Données inventées.
import { describe, it, expect } from "vitest";
import { modell as wochenplan } from "../wochenplan.js"; import { modell as projekte } from "../projekte.js"; import { modell as baustelle } from "../baustelle.js"; import { modell as berichte } from "../berichte.js"; import { modell as sakra } from "../sakra.js";
import { ausblick, lvBedingungen } from "../_auftrag1222.js"; import { ersatzFlach, auftraegeFlach } from "../../../../../host/innenW1Rechnen1222.js"; import { normFunktion } from "../../../../../../../lib/funktionen.js"; import { kandidatPruefen, grundText, RUHE_STANDARD } from "../../../../../../v2/personal/motor.js"; import { losVerbrauch } from "../../../../../../projekte/lvVerbrauch1213.js";
import { GELESEN, opt, obj, bed, vertragPruefen } from "./_welt.js";
const MO = "2026-12-14", mit = (x) => opt({ gelesen: { ...GELESEN, ...x } });
const Z = (x) => [{ montag: MO, bi: 0, d: 3, funktion: "300 SAS", personen: [], weitere: 0, nein: 0, rest: [], ...x }];
describe("le remplaçant depuis la Schicht", () => {
  const schicht = (ersatz) => { const M = wochenplan(mit({ ersatz })); vertragPruefen(M); return M.objekte.find((o) => o.art === "schicht" && o.zustand === "blockiert" && o.bedingungen.some((b) => b.id === "doppelt") && /-3$/.test(o.id)); };
  const ALLE = [...new Set(GELESEN.weeks.flatMap((w) => w.blocks).flatMap((b) => b.pers || []).flatMap((p) => p.perDay || []).map((x) => normFunktion(x && x.funktion)).filter(Boolean))];
  const satz = (ersatz) => bed(schicht(ersatz), "ersatz");
  it("réponse déjà donnée, ce qui reste à éclaircir, personne, pas calculé : jamais l'un pour l'autre", () => {
    const zeilen = (x) => ALLE.flatMap((funktion) => Z({ funktion, ...x }));
    expect(satz(zeilen({ personen: [{ ma: "m4", frei: true, klaeren: [] }, { ma: "m5", frei: false, klaeren: ["Verfügbarkeit nicht erklärt"] }], weitere: 2 })).name).toMatch(/möglich: Dora Demo \(hat sich frei gemeldet\) · .* \(noch zu klären: Verfügbarkeit nicht erklärt\) · 2 weitere$/);
    expect(satz(zeilen({ personen: ["m4", "m5"].map((ma) => ({ ma, frei: false, klaeren: ["Verfügbarkeit nicht erklärt"] })), weitere: 9 })).name).toMatch(/möglich: [^(]*\. Bei allen noch zu klären: Verfügbarkeit nicht erklärt · 9 weitere$/);
    expect(satz(zeilen({ nein: 2 })).name).toMatch(/niemand frei und geeignet, 2 Personen haben für den Tag „nein“ gemeldet$/);
    expect(satz([])).toMatchObject({ zustand: "ohne", name: "Ersatz: für diese Schicht nicht gerechnet" });
    expect(satz(null).name).toMatch(/Nachweise hier nicht geprüft/); expect(wochenplan(mit({ ersatz: null })).nichtGelesen).toContain("Suche nach Ersatz");
    const o = schicht(zeilen({ rest: ["Fahrzeug oder Fahrer fehlt"] })); expect(bed(o, "ersatz_rest").name).toBe("Auch mit Ersatz noch offen: Fahrzeug oder Fahrer fehlt"); expect(o.bedingungen.filter((b) => b.id === "ersatz")).toHaveLength(1);
  });
  it("le vrai juge de la V2 : titre, absence, repos, autre Schicht, « nein » déclaré ; une Schicht finie n'est pas cherchée", () => {
    const H = 60, seg = (a, b) => ({ von: a * H, bis: b * H }), p = (id, x = {}) => ({ id, typ: "person", verfuegbar: [], eigenschaften: { funktionen: { "100 SI": { gueltig: [seg(0, 900)], offen: [] } }, sperren: [], nein: [], unsicher: [], ...x } });
    const welt = { engagements: [{ engagementId: "w|0|3", segment: seg(100, 108), posten: [{ funktion: "100 SI", anzahl: 2 }] }, { engagementId: "w|0|0", segment: seg(1, 9), posten: [{ funktion: "100 SI", anzahl: 1 }] }],
      personal: { quellen: { "Verfügbarkeit": "gelesen" }, zuteilungen: [{ engagementId: "w|0|3", ressourceId: "team", rolle: "100 SI", segment: seg(100, 108) }, { engagementId: "w|1|3", ressourceId: "woanders", rolle: "100 SI", segment: seg(102, 110) }, { engagementId: "w|1|2", ressourceId: "muede", rolle: "100 SI", segment: seg(85, 95) }],
        ressourcen: [p("team"), p("woanders"), p("muede"), p("frei"), p("stumm", { unsicher: [seg(90, 114)] }), p("nein", { nein: [seg(90, 114)] }), p("krank", { sperren: [seg(90, 114)] }), p("ohneTitel", { funktionen: {} })] } };
    const r = ersatzFlach([{ tag: "w", monday: MO }], { gelesen: true, welt }, { jetzt: 50 * H, pruefen: (x, s, plan) => kandidatPruefen(x, s, plan, RUHE_STANDARD), grundText, normFunktion, lage: new Map([["w|0|3", { gruende: [{ text: "Material fehlt", bedingung: "material" }, { text: "1 × 100 SI fällt aus", bedingung: null }] }]]) });
    expect(r).toEqual([{ montag: MO, bi: 0, d: 3, funktion: "100 SI", personen: [{ ma: "frei", frei: true, klaeren: [] }, { ma: "stumm", frei: false, klaeren: ["Verfügbarkeit nicht erklärt"] }], weitere: 0, nein: 1, rest: ["Material fehlt"] }]);
    expect(ersatzFlach([{ tag: "w", monday: MO }], { gelesen: false })).toBeNull();
  });
});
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
    const o = berichte(opt()).objekte.find((x) => x.stufe === "frueher"); expect(o.fuenf.fehlt).toBe("Erwartet: ein korrigierter Nachweis. Grund der Ablehnung: Unterschrift unleserlich."); expect(o.tuer.name).toBe("Tür zu LN-Management");
    const s = sakra(opt()).objekte.find((x) => x.id === o.id); expect(s).toMatchObject({ stufe: "nachweis", grund: o.grund });
  });
});
