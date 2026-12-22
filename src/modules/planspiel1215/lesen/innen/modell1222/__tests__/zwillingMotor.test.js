// C2-PS-INTERIEURS-3 · 22.12.2026 — les pièces du Zwilling disent ce que le moteur a lu ; rien de lu : la raison, rien d'inventé.
import { describe, it, expect } from "vitest";
import { ORTE, MOTOR_QUELLEN, JETZT, motorVon } from "./_orte.js";
import { zwillingMotor } from "../zwillingMotor.js";
import { vertragFehler } from "../_vertrag.js";
import { modell1222Fertig } from "../../../../host/innenModell1222.js";
import { lesenInnenZwilling } from "../../zwilling.js";

const je = (M, s) => M.objekte.filter((o) => o.stufe === s), leer = (M, s) => M.achse.stufen.find((x) => x.id === s).leer;
const KREIS = new Set(["stoerungen", "sinne", "regler", "vorausschau", "vorschlaege", "probe", "haende", "stimme", "gedaechtnis"]), WERK = new Set(["zeit", "katalog", "netz", "kanal", "fenster", "umsetzung"]);
const kreis = (x = {}, o = {}) => zwillingMotor(motorVon({ ...MOTOR_QUELLEN, ...x }, o), false, KREIS);
describe("le Zwilling, pièce par pièce", () => {
  it("les neuf pièces sont lues", () => {
    const Z = ORTE.zwilling(); expect(vertragFehler(Z)).toEqual([]); expect(Z.achse.stufen.filter((s) => s.leer === "Stand nicht gelesen").map((s) => s.id)).toEqual([]);
    expect(je(Z, "stoerungen").map((o) => o.zustand)).toEqual(["blockiert", "offen"]); expect(je(Z, "stoerungen")[0]).toMatchObject({ stunden: 15, verantwortlich: "Einsatzleitung" });
    expect(je(Z, "vorschlaege").length).toBe(40); expect(je(Z, "vorschlaege")[0].gesten.length).toBe(1);
    expect(je(Z, "regler").map((o) => o.kurz)).toEqual(expect.arrayContaining(["Fehler zuerst klären", "könnte mehr allein"]));
    expect(je(Z, "haende").filter((o) => o.id.startsWith("hand:")).map((o) => o.kurz)).toEqual(["Einspruch noch 2 Std.", "ausgeführt"]);
    expect(je(Z, "vorausschau").some((o) => o.id === "voraus:f3" && o.frist === "24.12.2026")).toBe(true);
    for (const o of Z.objekte) expect(Array.isArray(o.gesten) && !!o.fuenf, o.id).toBe(true);
  });
  it("la Werkstatt : ce qui vient, l'Autonomie, les Fenster, les sept Anschlüsse", () => {
    const W = ORTE.werkstatt(); expect(vertragFehler(W)).toEqual([]); expect(W.achse.stufen.filter((s) => s.leer === "Stand nicht gelesen").map((s) => s.id)).toEqual([]);
    expect(je(W, "zeit").length).toBe(1); expect(je(W, "katalog").length).toBeGreaterThan(0); expect(je(W, "fenster").length).toBeGreaterThan(3); expect(je(W, "umsetzung").length).toBe(7);
  });
  it("une lecture tombée : aucun objet, la raison ; un profil sans droit : pour qui c'est lisible", () => {
    for (const w of [false, true]) expect(zwillingMotor(null, w, w ? WERK : KREIS)).toEqual({ objekte: [], leer: {}, nichtGelesen: [] });
    const r = zwillingMotor(motorVon({}), false, KREIS); expect(r.objekte).toEqual([]); for (const k of ["stoerungen", "regler", "vorschlaege"]) expect(r.leer[k]).toBe("Stand nicht gelesen");
    expect(zwillingMotor(motorVon({}, { profil: "qm", leitung: false }), false, KREIS).leer.regler).toBe("nur für Geschäftsführung und Administrator lesbar");
    expect(kreis({ stand: null }).objekte.some((o) => o.stufe === "stoerungen")).toBe(false);
  });
  it("un Alarm du jour est là ; la paie n'a ni heures ni montant ; un autre profil ne voit pas l'Alarm", () => {
    const fakten = [{ id: "r", quelle: "assistent", herkunft: "sicherheitsrisiko", erste_am: "2026-12-22T08:00:00Z", objekt_art: "schicht", objekt_ref: "Muster" }, { id: "l", quelle: "assistent", herkunft: "lohn_pruefung", titel: "Lohn-Prüfung · Auffälligkeit", schwere: "orange", daten: { stunden: 4 } }];
    const o = kreis({ stand: { fakten }, unfaelle: [] }).objekte; expect(o.find((x) => x.unter === "Alarm")).toMatchObject({ zustand: "blockiert", stufe: "stoerungen" }); expect(o.find((x) => x.id === "stoerungen:l").stunden).toBeNull();
    expect(kreis({ stand: { fakten } }, { profil: "qm" }).objekte.some((x) => x.unter === "Alarm")).toBe(false);
  });
  it("l'hôte passe le moteur au bâtiment ; illisible : le bâtiment reste", async () => {
    const o = { profil: "chefin", heute: "2026-12-22", kw: "2026-W52", rechte: ["lage"], an: () => false, selbst: null, jetzt: JETZT }, e = { domaene: "zwilling", ziel: "org.sinne" }, alt = lesenInnenZwilling({}, { ...o, ziel: "org.sinne" });
    const M = (await modell1222Fertig(e, alt, {}, { ...o, motor: async () => MOTOR_QUELLEN })).modell1222; expect(je(M, "vorschlaege").length).toBe(40);
    const N = (await modell1222Fertig(e, alt, {}, { ...o, motor: async () => { throw new Error("weg"); } })).modell1222; expect(leer(N, "vorschlaege")).toBe("Stand nicht gelesen");
  }, 60000);   // charge le vrai moteur de l'hôte
});
