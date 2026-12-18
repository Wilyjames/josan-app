// PLANSPIEL-3 · 18.12.2026 — banc de l'intérieur Unterkunft (lesen/innen/unterkunft.js).
import { describe, it, expect } from "vitest";
import { lesenInnenUnterkunft, INNEN_SCHLUESSEL, INNEN_UNTERKUNFT_SCHALTER } from "../unterkunft.js";
import { NICHT_GELESEN } from "../_innen.js";
import { VERTRAG, quellePur, daten } from "./_domaenen-hilfe.js";

const Q = {
  unterkuenfte: [{ id: "u1", name: "Haus Eiche", adresse: "Lindenweg 3, 34117 Kassel", kontakt: "0561 123", kostenMonat: 900, baustelle: "BS Nord", plaetze: 4, status: "Aktiv",
    zahlungen: [{ betrag: 900 }],
    belegungen: [
      { id: "b1", maId: "m1", name: "Anna Muster", von: "2026-12-01", bis: "" },
      { id: "b2", maId: "m2", name: "Bert Beispiel", von: "2026-12-10", bis: "2026-12-16" },
      { id: "b3", maId: "m3", name: "Cora C", von: "2026-12-22", bis: "2026-12-30" },
    ] }],
  baustellen: [{ id: "bs1", name: "BS Nord" }],
  mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }, { id: "m3", name: "Cora C" }],
  signale: [{ code: "unterkunft_fehlt", objektId: "baustelle:bs1" }],
};
const O = { heute: "2026-12-18", rechte: ["unterkunft", "plan"] };

describe("Unterkunft", () => {
  it("contrat, clé, KW de heute : 2 Belegungen en KW 51 (période + belegt), lien Baustelle", () => {
    expect(INNEN_SCHLUESSEL).toBe("planspiel:innen_unterkunft_1218");
    expect(INNEN_UNTERKUNFT_SCHALTER).toBe(INNEN_SCHLUESSEL);
    const r = lesenInnenUnterkunft(Q, { ...O, profil: "unterkunft" });
    for (const k of VERTRAG) expect(r).toHaveProperty(k);
    expect(r.stand.kw).toBe("2026-W51");
    const bel = r.objekte.filter((o) => o.art === "belegung");
    expect(bel.map((o) => o.id)).toEqual(["belegung:b1", "belegung:b2"]);
    expect(bel[1]).toMatchObject({ zustand: "endet", werte: { von: "2026-12-10", bis: "2026-12-16", belegt: true } });
    expect(r.objekte.find((o) => o.art === "haus").werte).toEqual({ plaetze: 4, belegtInKw: 2 });
    expect(r.links).toContainEqual({ von: "haus:u1", nach: "baustelle:bs1", art: "fuer_baustelle" });
    expect(r.ablaeufe.find((a) => a.ablaufId === "unterkunft_ablauf_belegung").laufend).toBe(2);
    expect(r.signale[0]).toMatchObject({ code: "unterkunft_fehlt", anzahl: 1 });
    expect(r.gesten.length).toBeGreaterThan(0);
  });
  it("KW 52 : la Belegung qui commence", () => {
    const r = lesenInnenUnterkunft(Q, { ...O, heute: "2026-12-23", profil: "unterkunft" });
    expect(r.objekte.filter((o) => o.art === "belegung").map((o) => o.id)).toEqual(["belegung:b1", "belegung:b3"]);
  });
  it("noms : bureau oui (namenRegel) ; MA « Du » ; sans droit d'écran : verweigert", () => {
    expect(lesenInnenUnterkunft(Q, { ...O, profil: "qm" }).namen).toEqual({ "mitarbeiter:m1": "Anna Muster", "mitarbeiter:m2": "Bert Beispiel" });
    const m = lesenInnenUnterkunft(Q, { ...O, profil: "mitarbeiter", selbst: "m2" });
    expect(m.namen).toEqual({ "mitarbeiter:m2": "Du" });
    expect(JSON.stringify(m)).not.toMatch(/Anna|Bert/);
    expect(lesenInnenUnterkunft(Q, { heute: O.heute, profil: "qm", rechte: ["plan"] })).toEqual({ domaene: "unterkunft", verweigert: true });
  });
  it("aucune ville, adresse, montant, contact", () => {
    const s = daten(lesenInnenUnterkunft(Q, { ...O, profil: "chefin" }));
    expect(s).not.toMatch(/Kassel|Lindenweg|34117|0561|900|kosten|zahlung|adresse/i);
  });
  it("sources absentes : « nicht gelesen »", () => {
    const r = lesenInnenUnterkunft({}, { ...O, profil: "unterkunft" });
    expect(r.objekte).toEqual([]);
    expect(r.nichtGelesen.map((x) => x.id)).toEqual(["unterkuenfte", "baustellen", "mitarbeiter", "signale"]);
    expect(r.signale[0].anzahl).toBe(NICHT_GELESEN);
    expect(r.ablaeufe.find((a) => a.ablaufId === "unterkunft_ablauf_belegung").laufend).toBe(NICHT_GELESEN);
  });
  it("source pure", () => quellePur("unterkunft.js"));
});
