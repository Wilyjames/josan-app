// C2-EINSTELLEN W8 (23.12.2026) — le catalogue, le lecteur, et chaque calcul qui s'en sert : clé éteinte = hier. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { STANDARDWERTE, STANDARD_SCHALTER, standardLesen, standardSatz, artikelPreis, fahrtMitStandard, funktionStandard, budgetStandard, standardSatzText } from "../katalog.js";
import { standardLaden, standardJetzt, standardSpeichern, standardRpcErsetzen } from "../repository.js";
import { lagerInventar, inventarRadar } from "../../material/logic.js";
import { kostenAusMaterial } from "../../statistik/sammler.js";
import { budgetStand, budgetHinweis } from "../../projekte/logic.js";
import { fuerKern, tarifAus } from "../../planspielFassung/direkt/kosten/kostenWelt.js";

let rufe, werte;
const an = () => schalterLeserSetzen(() => ({ [STANDARD_SCHALTER]: "an" })), aus = () => schalterLeserSetzen(() => ({}));
beforeEach(() => { rufe = []; werte = []; an(); standardRpcErsetzen(async (n, a) => { rufe.push(n); if (n === "standardwert_setzen") { werte = werte.filter((z) => z.schluessel !== a.p_schluessel); if (a.p_wert != null) werte.push({ schluessel: a.p_schluessel, wert: a.p_wert }); return {}; } return { werte: [...werte], darf_regeln: true }; }); });
afterEach(() => schalterLeserSetzen(null));

describe("le catalogue et le lecteur", () => {
  it("chaque valeur : positive, source, effet ; la source commence par « Standardwert »", () => {
    for (const d of STANDARDWERTE) { expect(d.wert).toBeGreaterThan(0); expect(d.quelle.length * d.wirkung.length).toBeGreaterThan(0); expect(standardSatz()[d.key].quelle).toMatch(/^Standardwert, /); expect(standardLesen(d.key, String(d.wert).replace(".", ","))).toBe(d.wert); }
  });
  it("saisie allemande ; zéro, texte, trop grand, demi-pièce : refusés", () => {
    expect(standardLesen("material", "1.234,50")).toBe(1234.5);
    for (const [k, t] of [["nacht", "0"], ["nacht", "abc"], ["nacht", "501"], ["nacht", "1.2"], ["mindest", "1,5"], ["lohn", "5"], ["nacht", ""]]) expect([k, t, standardLesen(k, t)]).toEqual([k, t, null]);
  });
  it("lit une fois, enregistre, remet ; un serveur en panne laisse les valeurs de l'app", async () => {
    expect((await standardLaden()).nacht.wert).toBe(35); await standardLaden(); expect(rufe).toEqual(["standardwerte_lesen"]);
    expect((await standardSpeichern("nacht", 42)).nacht).toMatchObject({ wert: 42, eigen: true }); expect(standardJetzt().nacht.wert).toBe(42);
    expect((await standardSpeichern("nacht", null)).nacht.wert).toBe(35);
    standardRpcErsetzen(async () => { throw new Error("weg"); }); expect((await standardLaden()).nacht.wert).toBe(35);
  });
  it("clé éteinte : aucune lecture, null", async () => { aus(); expect(await standardLaden()).toBe(null); expect(standardJetzt()).toBe(null); expect(rufe).toEqual([]); });
});

describe("les règles", () => {
  it("article : son prix, puis le Richtpreis de l'app, puis le prix général", () => {
    const S = standardSatz();
    expect(artikelPreis({ name: "Box", preis: 60 }, S)).toMatchObject({ preis: 60, standard: false }); expect(artikelPreis({ name: " box " }, S)).toMatchObject({ preis: 45, standard: true });
    expect(artikelPreis({ name: "Eimer", preis: 0 }, S)).toMatchObject({ preis: 25, standard: true }); expect(artikelPreis({ name: "Box" }, null).preis).toBe(0);
  });
  it("trajet : une règle complète reste le MÊME objet ; incomplète, 0,30 € par kilomètre, marqué", () => {
    const S = standardSatz(), t = { fahrtRegel: "tankgeld", verbrauchL100: 8, preisEurL: 1.8 }, k = { fahrtRegel: "km_satz", kmSatzEuro: 0.42 };
    expect(fahrtMitStandard(t, S)).toBe(t); expect(fahrtMitStandard(k, S)).toBe(k); expect(fahrtMitStandard(null, S)).toBe(null); expect(fahrtMitStandard({ fahrtRegel: "tankgeld" }, null)).toEqual({ fahrtRegel: "tankgeld" });
    for (const r of [{ fahrtRegel: "tankgeld", verbrauchL100: 8 }, { fahrtRegel: "km_satz" }, {}]) expect(fahrtMitStandard(r, S)).toMatchObject({ fahrtRegel: "km_satz", kmSatzEuro: 0.3, regelQuelle: "standard" });
  });
  it("fonction sans prix : la moyenne du projet ; aucun prix : rien d'inventé", () => { expect(funktionStandard({ preise: { 100: 40, 150: 50, 210: 0 } })).toBe(45); expect(funktionStandard({ preise: {} })).toBe(null); });
  it("budget du mois : moyenne des trois mois précédents + 10 %, même au changement d'année", () => {
    const S = { "2026-12": { eur: 1000 }, "2026-11": { eur: 0 }, "2026-10": { eur: 2000 }, "2026-09": { eur: 9000 }, "2027-01": { eur: 7000 } }, f = (m) => S[m] || { eur: 0 };
    expect(budgetStandard(f, "2027-01")).toBe(1650); expect(budgetStandard(() => ({ eur: 0 }), "2027-01")).toBe(0); expect(budgetStandard(f, "")).toBe(0); aus(); expect(budgetStandard(f, "2027-01")).toBe(0);
  });
});

describe("dans les écrans", () => {
  const INV = [{ id: "a", name: "Eimer", bestand: 0 }, { id: "b", name: "Box", bestand: 3, preis: 60, mindest: 2 }];
  it("dépôt : valeur et « Nachbestellen » au Standardwert, le champ saisi reste vide ; éteinte : hier", () => {
    const l = lagerInventar([{ ...INV[0], bestand: 4 }, INV[1]], null, { bewegungen: [] }).find((x) => x.id === "a");
    expect(l).toMatchObject({ preis: 0, mindest: null, preisStandard: 25, mindestStandard: 1, wertBestand: 100, unterMindest: false });
    expect(inventarRadar(lagerInventar(INV, null, { bewegungen: [] })).map((x) => [x.id, x.mindest, x.fehlt])).toEqual([["a", 1, 1]]);
    aus(); const h = lagerInventar(INV, null, { bewegungen: [] }); expect(inventarRadar(h)).toEqual([]);
    for (const x of h) { expect(x).not.toHaveProperty("preisStandard"); expect(x).not.toHaveProperty("mindestStandard"); }
  });
  it("coûts de matériel : la ligne sans prix compte et le dit ; éteinte : hier", () => {
    const m = { inventar: INV, bewegungen: [{ id: "w1", artikelId: "a", art: "ausgabe", typ: "ausgabe", menge: 2, datum: "2026-12-01", maId: "m1" }, { id: "w2", artikelId: "b", art: "ausgabe", typ: "ausgabe", menge: 1, datum: "2026-12-01", maId: "m1" }] };
    const mitS = kostenAusMaterial(m), text = JSON.stringify(mitS); aus(); const ohne = kostenAusMaterial(m);
    expect(mitS.length).toBe(ohne.length + 1); expect((text.match(/Standardwert/g) || []).length).toBe(1); expect(text).toContain("50"); expect(JSON.stringify(ohne)).not.toContain("Standardwert");
  });
  it("budget d'un projet : 10 h sans prix × 45 €, dit en toutes lettres ; sans aucun prix : « ohne Preis » ; éteinte : hier", () => {
    const p = { id: "P", budget: { gesamt: 1000 }, preise: { 100: 40, 150: 50 } }, ist = { verbraucht: 400, gesamtStunden: 20, ohnePreisStunden: 10 }, s = budgetStand(p, ist);
    expect(s).toMatchObject({ verbraucht: 850, stufe: "warnung", standard: { stunden: 10, preis: 45, betrag: 450 } }); expect(budgetHinweis({ projekt: p, ist }).standard).toEqual(s.standard);
    expect(standardSatzText(s.standard)).toMatch(/^Davon 450,00 € mit Standardwert: 10,00 Std\. ohne eigenen Preis × 45,00 €/);
    expect(budgetStand({ ...p, preise: {} }, { verbraucht: 0, gesamtStunden: 10, ohnePreisStunden: 10 }).stufe).toBe("ohne_preis");
    aus(); expect(budgetStand(p, ist)).toMatchObject({ verbraucht: 400, stufe: "ok" }); expect(budgetStand(p, ist)).not.toHaveProperty("standard");
  });
});

describe("le paquet du Planspiel", () => {
  const w = { sicht: true, km: [], kmMatrix: [], tarif: {}, vertrag: [], huellen: {}, nacht: [], vergleich: {}, fehlt: [] }, wer = { person: () => null, ort: () => null };
  it("nuit et véhicule standard voyagent à part ; sans eux, la forme d'hier", () => {
    expect(fuerKern({ ...w, standard: { nacht: 35, fahrzeug: 85 } }, wer).standard).toEqual({ nacht: 35, fahrzeug: 85 }); expect(fuerKern(w, wer)).not.toHaveProperty("standard");
  });
  it("un Tankgeld incomplet devient 0,30 € par kilomètre, rien ne manque plus", () => { expect(tarifAus(fahrtMitStandard({ fahrtRegel: "tankgeld", verbrauchL100: 8 }, standardSatz()))).toMatchObject({ regel: "km_satz", kmSatz: 0.3, fehlt: [] }); });
});
