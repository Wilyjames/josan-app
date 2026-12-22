// C2-PS-INNEN-W2 · 22.12.2026 — les pièces jointes sont des objets de leur pièce, avec leurs quatre états (données inventées).
import { describe, it, expect } from "vitest";
import { stueck } from "../_belegeW2.js";
import { modell as fuhrpark } from "../fuhrpark.js";
import { modell as unterkunft } from "../unterkunft.js";
import { modell as material } from "../material.js";
import { modell as kraftstoff } from "../kraftstoff.js";
import { quellenFuer, WELT, OPT } from "./_weltW2.js";
import { haeltVertrag, finde } from "./_vertragW2.js";

const opt = { ...OPT, rechte: [...OPT.rechte, "fzfuehrerschein"] };
const bau = (f, d, dazu = {}) => { const m = f({ gelesen: { ...quellenFuer(d), ...dazu }, ...opt }); haeltVertrag(m); return m; };
const stand = (o) => Object.fromEntries(o.bedingungen.map((b) => [b.id, b.zustand]));
const FREI = { "fuhrpark:gf11_reparatur_freigabe": "an" };
const panne = (x, karte = FREI) => ({ karte, uebersicht: { ...WELT.fuhrpark, ereignisse: [{ ...WELT.fuhrpark.ereignisse[0], ...x }] } });

describe("stueck : aucun pas ne se saute", () => {
  const b = { id: "foto:1", art: "dokument", name: "Foto", stufe: "s", verantwortlich: "Fuhrpark" }, ziel = { id: "panne:1", wort: "Panne" };
  it("sans affaire : erhalten seulement ; contrôlé : angenommen ; pas de contrôle dans l'app : dit, jamais compté fait", () => {
    expect(stand(stueck({ ...b, ziel: null, pruefung: true }))).toEqual({ erhalten: "ok", zugeordnet: "offen", geprueft: "offen", akzeptiert: "offen" });
    expect(stand(stueck({ ...b, ziel, pruefung: true }))).toEqual({ erhalten: "ok", zugeordnet: "ok", geprueft: "ok", akzeptiert: "ok" });
    const o = stueck({ ...b, ziel, gefuehrt: false }); expect([o.zustand, stand(o).geprueft, o.bedingungen[2].name]).toEqual(["ok", "ohne", "Geprüft: wird nicht eingetragen"]);
  });
});
describe("les pièces dans leur bâtiment", () => {
  it("Fuhrpark : Rechnung et photo d'une Panne, la Rechnung suit la décision de la Leitung", () => {
    const warten = bau(fuhrpark, "fuhrpark", panne({})), r = finde(warten, "rechnung:e1");
    expect([r.stufe, r.zustand, r.verantwortlich, stand(r).zugeordnet, stand(r).geprueft]).toEqual(["werkstatt", "offen", "Leitung", "ok", "offen"]); expect(r.links).toEqual(["panne:e1", "fahrzeug:f2"]);
    expect(finde(warten, "foto:e1").stufe).toBe("werkstatt");
    expect(stand(finde(bau(fuhrpark, "fuhrpark", panne({ panneStatus: "freigegeben" })), "rechnung:e1"))).toMatchObject({ geprueft: "ok", akzeptiert: "ok" });
    expect(stand(finde(bau(fuhrpark, "fuhrpark", panne({ panneStatus: "abgelehnt" })), "rechnung:e1"))).toMatchObject({ geprueft: "blockiert", akzeptiert: "ohne" });
    expect(bau(fuhrpark, "fuhrpark", panne({ fotoId: null, rechnungDateiId: null })).objekte.some((o) => /^(foto|rechnung):/.test(o.id))).toBe(false);
  });
  it("Fuhrpark : le Führerschein de qui a un véhicule, jamais son numéro ; pas lu : pas d'objet, « nicht gelesen »", () => {
    const m = bau(fuhrpark, "fuhrpark"); expect(m.objekte.filter((o) => o.id.startsWith("schein:")).map((o) => [o.id, o.zustand, o.stufe])).toEqual([["schein:m1", "ok", "pruefen"], ["schein:m2", "ok", "pruefen"], ["schein:m3", "ok", "pruefen"]]);
    expect(JSON.stringify(m)).not.toMatch(/PROBE|2030/);
    const alt = bau(fuhrpark, "fuhrpark", { uebersicht: { ...WELT.fuhrpark, fuehrerscheine: { m1: { nummer: "PROBE", gueltigBis: "2026-12-01" }, m3: { nummer: "PROBE" } } } });
    expect(finde(alt, "schein:m1").grund).toBe("Der Führerschein ist abgelaufen."); expect(finde(alt, "schein:m2").grund).toBe("Kein Führerschein eingetragen.");
    const ohne = bau(fuhrpark, "fuhrpark", { uebersicht: { ...WELT.fuhrpark, fuehrerscheine: undefined } }); expect(ohne.objekte.some((o) => o.id.startsWith("schein:"))).toBe(false); expect(ohne.nichtGelesen).toContain("Führerscheine");
  });
  it("Unterkunft : le Vertrag qui court est avec sa maison, celui qui finit à la sortie ; ni montant ni adresse", () => {
    const m = bau(unterkunft, "unterkunft", { vertraege: [...WELT.vertraege.map((v) => ({ ...v, miete: 987, adresse: "Geheimweg" })), { id: "v3", unterkunftId: "u1", status: "Aktiv" }] });
    expect(["v1", "v2", "v3"].map((v) => finde(m, `vertrag:${v}`).stufe)).toEqual(["auszug", "bewohnt", "bewohnt"]); expect(finde(m, "vertrag:v2").links).toEqual(["haus:u1"]);
    expect(finde(m, "vertrag:v3").grund).toBe("Der Vertrag läuft, ein Ende ist nicht eingetragen."); expect(JSON.stringify(m)).not.toMatch(/987|Geheimweg/);
  });
  it("Material : photo de la Rückgabe, Mietvertrag ; Kraftstoff : le Tankbeleg reçu dit à quelle Fahrt il appartient", () => {
    const m = bau(material, "material"); expect([finde(m, "foto:rueckgabe:r1").stufe, finde(m, "mietvertrag:g1").stufe]).toEqual(["rueckgabe", "baustelle"]);
    const k = finde(bau(kraftstoff, "kraftstoff"), "anfrage:a4"); expect(stand(k)).toMatchObject({ beleg: "ok", zugeordnet: "ok", geprueft: "offen" });
  });
  it("une pièce ne gonfle pas la phrase du haut : son affaire y est déjà", () => {
    const mit = bau(fuhrpark, "fuhrpark", panne({})), ohne = bau(fuhrpark, "fuhrpark", panne({ fotoId: null, rechnungDateiId: null }));
    expect(mit.objekte.length).toBe(ohne.objekte.length + 2); expect(mit.antwort).toBe(ohne.antwort);
  });
});
