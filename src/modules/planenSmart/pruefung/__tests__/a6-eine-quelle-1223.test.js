// A6-LEITUNG · 23.12.2026 — le Prüfassistent disait « Alle Schichten sind bestätigt » et « Es fehlen keine Ist-Zeiten » à côté de « 24 nicht bestätigt » et « 7 offen » :
// il lisait les Schichten PAYÉES, où une Schicht non confirmée n'existe pas. Il lit maintenant les listes de la clôture ; leur longueur EST le nombre de l'écran.
import { describe, it, expect } from "vitest";
import { lohnZeilenAus, lohnAnomalien, pruefPunkte, beifahrerKopf } from "../../../lohn/pruefassistent.js";
import { monate, SD, abschlussWelt } from "./_lohn.js";
import { istFehltImMonat } from "../../../abschluss/offen.js";
import { befundKarte } from "../../../zeitbefund/leser.js";
import { pruefAntwort, abschlussOffen, vorschau } from "../pruefung.js";

const HEUTE = "2026-12-27", M = monate(), A = abschlussWelt({ mehr: true }), offen = A.offenIm("2026-12");
const zeilen = lohnZeilenAus({ res: M.res, statusMap: M.statusMap, sd: SD }), punkte = pruefPunkte(lohnAnomalien(zeilen, null, HEUTE), M.res), kopf = beifahrerKopf(punkte);
const welt = { zeilen, punkte, kopf, res: M.res, monat: "2026-12", sd: SD, heute: HEUTE, offen, pruefung: A.pruefung }, F = (q, w = {}) => pruefAntwort(q, { ...welt, ...w });
const amAbschluss = (id) => A.pruefung.punkte.find((p) => p.id === id).offen;

describe("une seule source", () => {
  it("Bestätigung : le nombre de la réponse est celui de la clôture, la Schicht sans heures payées comprise", () => {
    expect(amAbschluss("bestaetigt")).toBe(4); expect(offen.bestaetigung).toHaveLength(4);
    const a = F("Welche Schichten sind nicht bestätigt?"); expect(a.titel).toBe("4 Schichten nicht bestätigt (2 Personen)"); expect(a.zeilen.map((z) => z.text)).toContain("Malik Beispiel · 18.12.2026 · Kandel");
    expect(a.bitte.personen.map((p) => [p.maId, p.schichten.length])).toEqual([["ma2", 1], ["ma4", 2]]); expect(a.hinweis).toMatch(/1 Schicht hat die Person abgelehnt/);
  });
  it("Ist-Zeiten : ce qui manque se demande, ce qui est gemeldet se tranche", () => {
    expect(amAbschluss("ist")).toBe(1); const a = F("Welche Ist-Zeiten fehlen?");
    expect(a.titel).toBe("1 Ist-Zeit fehlt (1 Person), 1 ist noch nicht entschieden"); expect(a.bitte).toMatchObject({ art: "ist", personen: [{ maId: "ma1" }] }); expect(a.bitte.personen[0].schichten.map((s) => s.datum)).toEqual(["2026-12-03"]);
    expect(a.ziel).toEqual({ view: "cockpit" }); expect(F("Wer hat Ist unter Plan?").hinweis).toMatch(/1 Ist-Zeit ist noch nicht entschieden/);
  });
  it("ce qui retient le mois : le Lohn ET les autres points de la clôture, sans compter deux fois", () => {
    const l = F("Was blockiert den Abschluss?"); expect(l.titel).toBe(`Der Monat ist noch nicht abschließbar: ${kopf.punkte.length + A.pruefung.punkte.filter((p) => p.offen && p.id !== "lohnpruefung").length} Ursachen`);
    expect(l.zeilen.map((z) => z.text)).toEqual(expect.arrayContaining(["4 Schichten sind nicht bestätigt", "1 Ist-Zeit ist nicht entschieden"]));
    expect(F("Ist der Monat fertig?").titel).toBe(l.titel); expect(F("Bereite den Abschluss vor").zeilen).toEqual(l.zeilen); expect(F("Schließ den Monat ab").hinweis).toMatch(/schließt immer ein Mensch/);
  });
  it("rien au Lohn mais 4 confirmations ouvertes : jamais « Nichts blockiert »", () => {
    expect(abschlussOffen({ kopf: { abschliessbar: true, punkte: [] }, pruefung: A.pruefung }).punkte.length).toBeGreaterThan(0);
    expect(F("Was blockiert den Abschluss?", { kopf: { abschliessbar: true, punkte: [] } }).titel).toMatch(/nicht abschließbar/);
  });
});
describe("nicht gelesen n'est jamais « keine »", () => {
  const leer = abschlussWelt({ mehr: true, gelesen: false }).offenIm("2026-12");
  it("chaque réponse le dit", () => {
    expect(leer).toEqual({ bestaetigung: null, istOffen: null, istFehlt: null });
    for (const o of [leer, null]) { expect(F("Ist alles bestätigt?", { offen: o }).titel).toBe("Die Bestätigungen sind hier nicht gelesen."); expect(F("Welche Ist-Zeiten fehlen?", { offen: o }).titel).toBe("Die Ist-Zeiten sind hier nicht gelesen."); expect(F("Was blockiert Ion Muster?", { offen: o, punkte: [] }).titel).not.toMatch(/ist nichts offen/); }
    const ohne = F("Was blockiert den Abschluss?", { pruefung: null, kopf: { abschliessbar: true, punkte: [] } }); expect(ohne.titel).toBe("Im Lohn blockiert nichts den Abschluss."); expect(ohne.hinweis).toMatch(/nicht gelesen/);
    expect(vorschau({ monat: "2026-12", heute: HEUTE, punkte: [], offen: leer }).unbestaetigt).toBeNull();
  });
  it("tout lu et rien d'ouvert : la bonne nouvelle reste dite", () => {
    const o = { bestaetigung: [], istOffen: [], istFehlt: [] }; expect(F("Ist alles bestätigt?", { offen: o }).titel).toBe("Alle Schichten sind bestätigt."); expect(F("Welche Ist-Zeiten fehlen?", { offen: o }).titel).toBe("Es fehlen keine Ist-Zeiten.");
  });
});
it("le montant d'une personne : refusé avec le chemin ; un ordre de planification : renvoyé au Wochenplan", () => {
  expect(F("Wie viel verdient Malik?")).toMatchObject({ titel: "Beträge einer Person nenne ich hier nicht.", ziel: { lohnSeg: "nachweis" } }); expect(F("Fülle die offenen Posten").ziel).toEqual({ view: "plan" });
});
it("fehlt = beendet, à l'heure de Berlin : la nuit qui court encore ne doit rien, la Schicht finie ce matin oui", () => {
  const e = (id, von, bis, d) => ({ id, name: "Adel Muster", date: new Date(2026, 11, d, 12), von, bis, wirk: { zaehlt: true } }), einsaetze = [e("nacht", "22:00", "06:00", 22), e("frueh", "06:00", "14:00", 23)], befund = befundKarte({ ist: {} });
  const um = (t) => istFehltImMonat({ einsaetze, befund, monat: "2026-12", jetztMs: Date.parse(t) }).map((x) => x.id);
  expect(um("2026-12-23T02:00:00+01:00")).toEqual([]); expect(um("2026-12-23T07:00:00+01:00")).toEqual(["nacht"]); expect(um("2026-12-23T14:05:00+01:00")).toEqual(["nacht", "frueh"]);
});
