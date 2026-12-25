// C2-PS-INNEN-W2 · 22.12.2026 — banc du modèle « Unterkunft » (données inventées).
import { describe, it, expect } from "vitest";
import { modell, PLAN, NACHFASS_TAGE, VERTRAG_TAGE } from "../unterkunft.js";
import { NACHFASS_TAGE as APP_NACHFASS, VERTRAG_WARNUNG_TAGE, nachfassLage, bettenNamen, kuendigungsDeadline } from "../../../../../../unterkunft/logic.js";
import { haeltVertrag, reineQuelle, finde, gesten } from "./_vertragW2.js";

const HEUTE = "2026-12-22";   // Dienstag, KW 52
const O = { heute: HEUTE, rechte: ["unterkunft"], profil: "unterkunft" };
const U1 = { id: "u1", name: "Haus Eiche", adresse: "Geheimweg 3", kostenMonat: 987, baustelle: "BS Nord", plaetze: 4, status: "Aktiv", belegungen: [
  { id: "b1", maId: "m1", bett: "B1", von: "2026-12-18", bis: "" },
  { id: "b2", maId: "m2", bett: "B2", von: "2026-12-20", bis: "2026-12-23" },
  { id: "b3", maId: "m3", bett: "B2", von: "2026-12-23", bis: "2026-12-30" },
  { id: "b4", maId: "m4", bett: "B3", von: "2026-12-25", bis: "" },
] };
const Q = {
  unterkuenfte: [U1],
  zuordnungen: [{ id: "z1", unterkunftId: "u1", baustelle: "BS Nord", von: "2026-12-21", bis: "2026-12-27", geplant: 3 }, { id: "z2", unterkunftId: "u1", baustelle: "BS Süd", von: "2026-12-01", bis: "2026-12-22", geplant: 1, beendet: true }],
  vertraege: [{ id: "v1", unterkunftId: "u1", von: "2026-01-01", bis: "2027-01-31", kuendigungsfristTage: 30, kosten: 987 }],
  probleme: [{ id: "p1", unterkunftId: "u1", haus: "Haus Eiche", text: "Heizung kalt geheim", status: "offen", maId: "m1", ts: "2026-12-20T23:30:00.000Z" },
    { id: "p2", unterkunftId: "u1", text: "x", status: "in_bearbeitung", inBearbeitungAm: "2026-12-21T09:00:00Z", ts: "2026-12-19T09:00:00Z" }, { id: "p3", status: "erledigt", ts: "2026-12-19T09:00:00Z" }],
  schichten: [{ baustelle: "bs1", datum: "2026-12-22", ma: "m1", von: "20:00", bis: "04:00", abwesend: null }, { baustelle: "bs1", datum: "2026-12-22", ma: "m9", von: "20:00", bis: null, abwesend: null }],
  baustellen: [{ id: "bs1", name: "BS Nord" }],
  mitarbeiter: [["m1", "Anna Muster"], ["m2", "Bert Beispiel"], ["m3", "Cora Probe"], ["m4", "Dirk Test"], ["m9", "Ella Neu"]].map(([id, name]) => ({ id, name })),
};

describe("Unterkunft — les nuits et les lits", () => {
  const m = modell({ gelesen: Q, ...O });
  it("tient le contrat ; sept nuits du lundi au dimanche", () => {
    haeltVertrag(m); reineQuelle("unterkunft.js"); reineQuelle("_hilfeW2.js");
    expect(m.achse.stufen.map((s) => s.id)).toEqual(PLAN.raeume.map((r) => r.id));
    expect(finde(m, "bett:u1:B2").naechte).toHaveLength(7);
    expect(finde(m, "bett:u1:B2").naechte[1].tag).toBe("2026-12-22");
  });
  it("un lit occupé sans fin : Auszug heute, jamais « Auszug zurücknehmen » ni « Einquartieren »", () => {
    const o = finde(m, "bett:u1:B1");
    expect(o.zustand).toBe("ok");
    expect(gesten(o)).toEqual(["unterkunft.freigeben", "unterkunft.belegungAendern"]);
    expect(o.stunden).toBe(8);
    expect(o.naechte.map((n) => n.zustand)).toEqual(Array(7).fill("belegt"));
    expect(o.links).toEqual(["haus:u1", "baustelle:bs1", "mitarbeiter:m1"]);
  });
  it("deux personnes la même nuit : blockiert, posé sur cette nuit, les deux noms", () => {
    const o = finde(m, "bett:u1:B2");
    expect(o).toMatchObject({ zustand: "blockiert", stufe: "zuweisen", tag: "2026-12-23", frist: "23.12.2026" });
    expect(o.grund).toContain("Bert Beispiel und Cora Probe");
    expect(o.naechte.map((n) => n.zustand)).toEqual(["belegt", "belegt", "doppelt", "belegt", "belegt", "belegt", "belegt"]);
  });
  it("un séjour à venir se retire, il ne se termine pas ; des nuits restent libres", () => {
    const o = finde(m, "bett:u1:B3");
    expect([o.stufe, o.tag]).toEqual(["bewohnt", "2026-12-25"]);
    expect(gesten(o)).toEqual(["unterkunft.aufenthaltEntfernen", "unterkunft.belegungAendern", "unterkunft.belegen"]);
  });
  it("un lit libre propose seulement d'y loger quelqu'un", () => {
    const o = finde(modell({ gelesen: { ...Q, zuordnungen: [] }, ...O }), "bett:u1:B4");
    expect(o.zustand).toBe("ok"); expect(o.grund).toBe("Die ganze Woche frei."); expect(gesten(o)).toEqual(["unterkunft.belegen"]);
  });
  it("25.12 : une place réservée à une Baustelle n'est pas « frei » (la règle de l'écran) ; on peut toujours y loger quelqu'un", () => {
    const o = finde(m, "bett:u1:B4");   // z1 : trois places pour BS Nord, une à trois personnes déjà là selon la nuit
    expect([o.zustand, gesten(o)]).toEqual(["ok", ["unterkunft.belegen"]]); expect(o.grund).toMatch(/^\d Nächte reserviert für BS Nord, noch niemand eingetragen/);
    expect(new Set(o.naechte.map((n) => n.zustand))).toEqual(new Set(["reserviert", "frei"]));
  });
  it("Auszug inscrit : il se reprend, il ne s'inscrit pas une seconde fois", () => {
    const eins = { ...Q, unterkuenfte: [{ ...U1, belegungen: [U1.belegungen[1]] }] };
    const o = finde(modell({ gelesen: eins, ...O }), "bett:u1:B2");
    expect(gesten(o)).toEqual(["unterkunft.belegungWiederOeffnen", "unterkunft.belegungAendern", "unterkunft.belegen"]);
    expect(o.frist).toBe("23.12.2026");
  });
  it("Noch aktuell : le même jour que la relance de l'app", () => {
    expect([NACHFASS_TAGE, VERTRAG_TAGE]).toEqual([APP_NACHFASS, VERTRAG_WARNUNG_TAGE]);
    for (const [von, erwartet] of [["2026-12-15", true], ["2026-12-16", false]]) {
      const u = { ...U1, belegungen: [{ id: "b1", maId: "m1", bett: "B1", von, bis: "" }] };
      const o = finde(modell({ gelesen: { ...Q, unterkuenfte: [u] }, ...O }), "bett:u1:B1");
      expect(nachfassLage(u, HEUTE).scharf[0].faellig).toBe(erwartet);
      expect(gesten(o)[0] === "unterkunft.nachfassBestaetigen").toBe(erwartet);
      expect(o.zustand).toBe(erwartet ? "offen" : "ok");
    }
  });
  it("un séjour sans lit : dit, et les lits « libres » de la maison ne sont pas promis", () => {
    const u = { ...U1, plaetze: 2, belegungen: [{ id: "b5", maId: "m1", von: "2026-12-20", bis: "" }] };
    const r = modell({ gelesen: { ...Q, unterkuenfte: [u] }, ...O });
    haeltVertrag(r);
    expect(finde(r, "belegung:b5")).toMatchObject({ zustand: "offen", art: "bett" });
    expect(gesten(finde(r, "belegung:b5"))[0]).toBe("unterkunft.belegungAendern");
    expect(finde(r, "bett:u1:B1").grund).toMatch(/steht nicht fest/);
  });
  it("les noms des lits sont ceux de l'app", () => {
    const u = { id: "u2", name: "Haus", betten: ["Zimmer 1", { name: "Zimmer 2" }], belegungen: [{ id: "x", maId: "m1", bett: "M06", von: "2026-12-21" }] };
    const r = modell({ gelesen: { ...Q, unterkuenfte: [u] }, ...O });
    expect(r.objekte.filter((o) => o.id.startsWith("bett:u2:")).map((o) => o.id.slice(8)).sort()).toEqual([...bettenNamen(u)].sort());
  });
  it("Haus voll et Haus beendet : blockiert", () => {
    const voll = modell({ gelesen: { ...Q, unterkuenfte: [{ ...U1, plaetze: 1 }] }, ...O });
    haeltVertrag(voll);
    expect(finde(voll, "ueberbelegt:u1")).toMatchObject({ zustand: "blockiert", stufe: "zuweisen" });
    const zu = modell({ gelesen: { ...Q, unterkuenfte: [{ ...U1, status: "Beendet" }] }, ...O });
    expect(finde(zu, "bett:u1:B1").zustand).toBe("blockiert");
    expect(gesten(finde(zu, "bett:u1:B4"))).toEqual([]);
  });
  it("Zuordnung : la première nuit où il manque du monde ; terminée = absente", () => {
    expect(finde(m, "zuordnung:z1")).toMatchObject({ zustand: "offen", stufe: "bedarf", art: "baustelle" });
    expect(finde(m, "zuordnung:z2")).toBeUndefined();
  });
  it("qui travaille sans lit sur une Baustelle logée est nommé ; heures sans fin de Schicht = non lues", () => {
    const o = finde(m, "ohnebett:m9");
    expect(o).toMatchObject({ art: "person", stufe: "bedarf", stunden: null, zustand: "offen" });
    expect(finde(m, "ohnebett:m1")).toBeUndefined();
    expect(m.nichtGelesen).toEqual(["Ende der Schichten (Stunden)"]);
  });
  it("problèmes : gestes selon l'état, texte libre jamais repris, jour de Berlin", () => {
    expect(gesten(finde(m, "problem:p1"))).toEqual(["unterkunft.problemUebernehmen", "unterkunft.problemErledigen"]);
    expect(finde(m, "problem:p1").stufe).toBe("klaeren");
    expect(gesten(finde(m, "problem:p2"))).toEqual(["unterkunft.problemErledigen"]);
    expect(finde(m, "problem:p3")).toBeUndefined();
  });
  it("Vertrag : le délai de congé de l'app, aucun montant", () => {
    expect(kuendigungsDeadline(Q.vertraege[0])).toBe("2027-01-01");
    expect(finde(m, "vertrag:v1").frist).toBe("01.01.2027");
    expect(JSON.stringify(m)).not.toMatch(/geheim|Geheim|987/i);
  });
  it("rien lu : aucun objet, chaque source nommée ; pas de droit : rien ; sans profil : aucun nom", () => {
    const leer = modell({ ...O });
    haeltVertrag(leer);
    expect(leer.objekte).toEqual([]);
    expect(leer.nichtGelesen).toEqual(["Unterkünfte", "Zuordnung der Häuser zu Baustellen", "Verträge der Unterkünfte", "Gemeldete Probleme", "Schichten im Wochenplan", "Mitarbeiter"]);
    expect(modell({ gelesen: Q, ...O, rechte: ["fuel"] })).toMatchObject({ verweigert: true, objekte: [] });
    expect(JSON.stringify(modell({ gelesen: Q, ...O, profil: null }))).not.toMatch(/Anna|Bert|Cora|Dirk|Ella/);
  });
  it("un Mitarbeiter ne voit que son propre séjour", () => {
    const r = modell({ gelesen: Q, ...O, profil: "mitarbeiter", selbst: "m1" });
    haeltVertrag(r);
    expect(r.objekte.map((o) => o.id).sort()).toEqual(["belegung:b1", "problem:p1"]);
    expect(JSON.stringify(r)).not.toMatch(/Bert|Cora|Dirk|Ella/);
  });
});

describe("Unterkunft — le même lit jamais retiré deux fois (concept 7.8, C2-LUECKEN-A)", () => {
  const lage = (belegungen, dazu = []) => modell({ gelesen: { ...Q, unterkuenfte: [{ ...U1, plaetze: 2, belegungen }, ...dazu] }, ...O });
  const b = (id, maId, bett, x = {}) => ({ id, maId, bett, von: "2026-12-21", bis: "2026-12-27", ...x });
  it("la même personne inscrite deux fois dans le même lit : un lit pris, pas « doppelt »", () => {
    const m = lage([b("b1", "m1", "B1"), b("b2", "m1", "B1")]);
    expect(finde(m, "bett:u1:B1").zustand).toBe("ok"); expect(finde(m, "bett:u1:B1").naechte[0].zustand).toBe("belegt");
    expect(finde(m, "haus:u1").grund).toBe("Höchstens 1 von 2 Plätzen belegt."); expect(finde(m, "zweibetten:m1")).toBeUndefined(); haeltVertrag(m);
  });
  it("un séjour annulé ne tient aucun lit", () => {
    const m = modell({ gelesen: { ...Q, zuordnungen: [], unterkuenfte: [{ ...U1, plaetze: 2, belegungen: [b("b1", "m1", "B1", { status: "storniert" })] }] }, ...O });
    expect(finde(m, "bett:u1:B1").naechte[0].zustand).toBe("frei"); haeltVertrag(m);
  });
  it("la même personne dans deux maisons : bloquée, les deux lits nommés, aucun déclaré libre", () => {
    const m = lage([b("b1", "m1", "B1")], [{ id: "u2", name: "Haus Linde", plaetze: 1, status: "Aktiv", belegungen: [b("b9", "m1", "B1", { von: "2026-12-24" })] }]);
    const o = finde(m, "zweibetten:m1");
    expect(o).toMatchObject({ zustand: "blockiert", stufe: "zuweisen", frist: "24.12.2026", links: ["bett:u1:B1", "bett:u2:B1", "mitarbeiter:m1"] });
    expect(o.grund).toBe("Anna Muster steht für 4 Nächte ab 24.12.2026 gleichzeitig in Haus Eiche · B1 und Haus Linde · B1. Welches Bett gilt, ist zu klären.");
    expect(finde(m, "bett:u2:B1").naechte[3].zustand).toBe("belegt"); haeltVertrag(m);
  });
  it("plus de têtes que de places : la maison ne se dit plus « in Ordnung »", () => {
    const m = lage([b("b1", "m1", "B1"), b("b2", "m2", "B2"), b("b3", "m3", "")]);
    expect(finde(m, "haus:u1")).toMatchObject({ zustand: "blockiert", grund: "Höchstens 3 von 2 Plätzen belegt." }); expect(finde(m, "ueberbelegt:u1").zustand).toBe("blockiert"); haeltVertrag(m);
  });
  it("un Mitarbeiter ne voit rien d'autrui", () => {
    const m = modell({ gelesen: { ...Q, unterkuenfte: [{ ...U1, belegungen: [b("b1", "m1", "B1"), b("b2", "m1", "B2")] }] }, ...O, profil: "mitarbeiter", selbst: "m2" });
    expect(finde(m, "zweibetten:m1")).toBeUndefined();
  });
});
