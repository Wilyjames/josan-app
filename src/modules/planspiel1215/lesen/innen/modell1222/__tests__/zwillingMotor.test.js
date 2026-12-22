// C2-PS-INTERIEURS-3 · 22.12.2026 — les pièces du Zwilling disent ce que le moteur a lu ; rien de lu : rien d'inventé.
import { describe, it, expect } from "vitest";
import { ORTE, MOTOR_QUELLEN, JETZT } from "./_orte.js";
import { zwillingMotor } from "../zwillingMotor.js";
import { vertragFehler } from "../_vertrag.js";
import { motorModell } from "../../../../host/plan1222/motor/modell.js";
import { modell1222Fertig } from "../../../../host/innenModell1222.js";
import { lesenInnenZwilling } from "../../zwilling.js";

const je = (M, s) => M.objekte.filter((o) => o.stufe === s), leer = (M, s) => M.achse.stufen.find((x) => x.id === s).leer;
const mo = (x = {}, o = {}) => motorModell({ ...MOTOR_QUELLEN, ...x }, { jetzt: JETZT, profil: "chefin", namen: true, ...o });
describe("le Zwilling, pièce par pièce", () => {
  const Z = ORTE.zwilling();
  it("les neuf pièces sont lues", () => {
    expect(vertragFehler(Z)).toEqual([]); expect(Z.achse.stufen.filter((s) => s.leer === "Stand nicht gelesen")).toEqual([]);
    expect(je(Z, "stoerungen").map((o) => [o.id, o.zustand])).toEqual([["stoerung:f1", "blockiert"], ["stoerung:f2", "offen"]]); expect(je(Z, "stoerungen")[0]).toMatchObject({ stunden: 15, verantwortlich: "Einsatzleitung" });
    expect(je(Z, "vorschlaege").length).toBe(40); expect(je(Z, "vorschlaege")[0].grund).toBe("Wartet auf dein Ja");
    expect(je(Z, "regler").map((o) => o.kurz).sort()).toEqual(["Fehler zuerst klären", "Schutz: neu, noch nicht eingestuft", "könnte mehr allein"].sort());
    expect(je(Z, "haende").filter((o) => o.id.startsWith("motor:")).map((o) => o.kurz)).toEqual(["Einspruch noch 2 Std.", "ausgeführt"]);
    expect(je(Z, "vorausschau").some((o) => o.id === "stoerung:f3" && o.frist === "24.12.2026")).toBe(true);
    expect(leer(Z, "probe")).toMatch(/^Wartet/); expect(leer(Z, "stimme")).toBe("3 Glocken im letzten Durchgang");
  });
  it("la Werkstatt : le Takt, les Glocken, les sept Anschlüsse, le relevé", () => {
    const W = ORTE.werkstatt(); expect(vertragFehler(W)).toEqual([]); expect(W.achse.stufen.filter((s) => s.leer === "Stand nicht gelesen")).toEqual([]);
    expect(leer(W, "zeit")).toMatch(/^Letzter Durchgang vor/); expect(leer(W, "kanal")).toBe("3 Glocken im letzten Durchgang"); expect(leer(W, "fenster")).toMatch(/gebaut$/);
    expect(je(W, "umsetzung").find((o) => o.id === "anschluss:2")).toMatchObject({ zustand: "offen", grund: "Der Schalter ist aus" });
  });
  it("une lecture tombée : aucun objet, aucun « keine »", () => {
    for (const werk of [false, true]) { expect(zwillingMotor(null, werk)).toEqual({ objekte: [], leer: {} }); const r = zwillingMotor(motorModell({}, { jetzt: JETZT, profil: "chefin" }), werk); expect(r.objekte).toEqual([]); expect(Object.keys(r.leer)).toEqual(werk ? [] : ["probe"]); }
    const r = zwillingMotor(mo({ stand: null }), false); expect(r.objekte.some((o) => o.stufe === "stoerungen")).toBe(false); expect(r.leer.stoerungen).toBeUndefined();
  });
  it("un Alarm du jour est devant ; la paie n'a ni heures ni montant ; un autre profil ne voit pas l'Alarm", () => {
    const fakten = [{ id: "r", quelle: "assistent", herkunft: "sicherheitsrisiko", erste_am: "2026-12-22T08:00:00Z", objekt_art: "schicht", objekt_ref: "Muster" }, { id: "l", quelle: "assistent", herkunft: "lohn_pruefung", titel: "Lohn-Prüfung · Auffälligkeit", schwere: "orange", daten: { stunden: 4 } }];
    const o = zwillingMotor(mo({ stand: { fakten }, unfaelle: [] }), false).objekte; expect(o.find((x) => x.unter === "Alarm")).toMatchObject({ zustand: "blockiert", stufe: "stoerungen" }); expect(o.find((x) => x.id === "stoerung:l").stunden).toBeNull();
    expect(zwillingMotor(mo({ stand: { fakten } }, { profil: "qm" }), false).objekte.some((x) => x.unter === "Alarm")).toBe(false);
  });
  it("l'hôte passe le moteur au bâtiment ; illisible : le bâtiment reste", async () => {
    const o = { profil: "chefin", heute: "2026-12-22", kw: "2026-W52", rechte: ["lage"], an: () => false, selbst: null }, e = { domaene: "zwilling", ziel: "org.sinne" }, alt = lesenInnenZwilling({}, { ...o, ziel: "org.sinne" });
    const M = (await modell1222Fertig(e, alt, {}, { ...o, motor: async () => mo() })).modell1222; expect(je(M, "vorschlaege").length).toBe(40);
    const N = (await modell1222Fertig(e, alt, {}, { ...o, motor: async () => { throw new Error("weg"); } })).modell1222; expect(leer(N, "vorschlaege")).toBe("Stand nicht gelesen");
  });
});
