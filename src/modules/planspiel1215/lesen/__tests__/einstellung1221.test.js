// ============================================================
//  C2-PS-EING (21.12.2026) — clé planspiel:eingestellt_1221 : un Planspiel NEUF, sans aucun réglage manuel, a une valeur
//  pour chaque paramètre (Standard ou Automatisch) et l'écran dit « Standard », « Automatisch » ou « Manuell ».
//  Lecture ratée → « nicht gemessen / nicht gelesen », jamais un faux chiffre. Clé AUS : rien ne change.
//  DONNÉES INVENTÉES, aucun nom, aucun montant.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import GEN from "../pupitre.gen.json";
import { lesenRegelkreis } from "../regelkreis.js";
import { pupitreLesen, DOMAENEN } from "../pupitre.js";
import { lesenZentrale } from "../zentrale.js";
import { quellen as zQuellen, HEUTE, KARTE as ZKARTE } from "../innen/ansicht/__tests__/_zentrale-demo.js";
import { EINGESTELLT_SCHALTER, HERKUNFT, STUFE_STANDARD, GESAMT_STANDARD, STARTWERTE, gesamtAbgeleitet, zielOhneEinstellung, lesenEinstellung1221, autopilotStufe, historie, herkunftKlasse, stufeHerkunft } from "../einstellung1221.js";
import { STARTWERTE as SK_START, historienSoll } from "../../../zwillingRegler/stundenKette.js";
import { gesamtAbgeleitet as q1Abgeleitet } from "../../../zwillingRegler/q1Konzept/q1Konzept.js";

const AN = { [EINGESTELLT_SCHALTER]: "an" };
const NEU = { soll: [], darf_regeln: false };   // Planspiel neuf : la lecture réussit, personne n'a rien réglé
const eintrag = (r, id) => r.eintraege.find((e) => e.id === id);

describe("① la clé et les copies pures", () => {
  it("clé littérale, Standard 4 (ordre du Chef), Gesamt 95 %", () => {
    expect(EINGESTELLT_SCHALTER).toBe("planspiel:eingestellt_1221");
    expect(STUFE_STANDARD).toBe(4);
    expect(GESAMT_STANDARD).toBe(0.95);
    expect(fs.existsSync("docs/schalter/planspiel-eingestellt-1221.md")).toBe(true);
  });
  it("concordance avec stundenKette (Startwerte, Historie) et q1Konzept (gesamtAbgeleitet)", () => {
    expect(STARTWERTE).toEqual(SK_START);
    for (const w of [[0.9, 0.8, 0.95, 0.85, 0.7], [1, 1, 1], [0.5, 0.6, 0.7, 0.8, 0.9, 0.99, 0.2]]) expect(historie(w)).toBe(historienSoll(w));
    for (const g of [0.95, 0.9, 0.5, 1, 0, 1.2]) expect(gesamtAbgeleitet(g, STARTWERTE)).toEqual(q1Abgeleitet(g, SK_START));
  });
});

describe("② Regelkreis : jamais un Ziel vide quand personne n'a rien réglé", () => {
  it("Planspiel neuf : Gesamt 95 % Standard, maillons = Startwerte, rien dans « nicht gemessen »", () => {
    const r = lesenRegelkreis({ schalter: AN, soll: NEU }, { profil: "chefin" });
    const g = eintrag(r, "rk.soll.gesamt");
    expect(g.wert).toBe("95 %");
    expect(g.einstellung).toBe(HERKUNFT.standard);
    expect(g.gemessen).toBe(true);
    expect(eintrag(r, "rk.soll.glied.3").wert).toBe("97 %");
    for (let n = 2; n <= 7; n += 1) expect(eintrag(r, `rk.soll.glied.${n}`).einstellung).toBe(HERKUNFT.standard);
    expect(r.nichtGemessen.filter((x) => /^rk\.soll\.(gesamt|glied)/.test(x.id))).toEqual([]);
    expect(JSON.stringify(r)).not.toMatch(/kein eigenes Ziel/);
  });
  it("Gesamt-Ziel réglé à la main → Manuell ; les maillons en sont déduits (Automatisch)", () => {
    const r = lesenRegelkreis({ schalter: AN, soll: { soll: [{ ziel: "gesamt", wert: 0.9, einheit: "anteil", art: "ersetzt" }], darf_regeln: true } }, { profil: "chefin" });
    expect(eintrag(r, "rk.soll.gesamt").einstellung).toBe(HERKUNFT.manuell);
    const g7 = eintrag(r, "rk.soll.glied.7");
    expect(g7.einstellung).toBe(HERKUNFT.auto);
    expect(g7.wert).toBe("90 %");
  });
  it("données réelles des semaines (anteile) → Automatisch, médiane des 4 meilleures", () => {
    const r = lesenRegelkreis({ schalter: AN, soll: NEU, anteile: { 4: [0.9, 0.92, 0.94, 0.96, 0.5] } }, { profil: "chefin" });
    const e = eintrag(r, "rk.soll.glied.4");
    expect(e.einstellung).toBe(HERKUNFT.auto);
    expect(e.wert).toBe("93 %");
  });
  it("lecture ratée → « nicht gemessen », jamais un chiffre", () => {
    const r = lesenRegelkreis({ schalter: AN }, { profil: "chefin" });
    expect(eintrag(r, "rk.soll.gesamt").wert).toBe("nicht gemessen");
    expect(eintrag(r, "rk.soll.gesamt").einstellung).toBeUndefined();
  });
  it("clé AUS : l'écran d'hier (« kein eigenes Ziel »)", () => {
    const r = lesenRegelkreis({ schalter: {}, soll: NEU }, { profil: "chefin" });
    expect(eintrag(r, "rk.soll.gesamt").wert).toBe("nicht gemessen");
    expect(eintrag(r, "rk.soll.gesamt").text).toMatch(/kein eigenes Ziel/);
  });
});

describe("③ Steuerpult et Zentrale : niveau 4 par défaut, origine dite", () => {
  const VKARTE = { "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", ...Object.fromEntries(DOMAENEN.map((d) => [`vernetzung:wirkung_${d}_1217`, "an"])) };
  it("Planspiel neuf (aucun niveau réglé, autopilot {}) : chaque Ablauf hors paie au Standard 4, borné par son plafond", () => {
    const p = pupitreLesen({ gen: GEN, karte: { ...VKARTE, ...AN }, autopilot: {} });
    const alle = p.domaenen.flatMap((d) => d.ablaeufe);
    expect(alle.length).toBeGreaterThan(500);
    for (const a of alle) {
      expect(a.stufe).toBe(4);
      expect(a.einstellung).toBe(HERKUNFT.standard);
      expect(a.wirksam).toBe(4);
    }
    expect(p.lohn.ablaeufe.every((a) => a.stufe == null)).toBe(true);
  });
  it("clé AUS : le défaut d'hier (1), aucune origine ajoutée", () => {
    const p = pupitreLesen({ gen: GEN, karte: VKARTE, autopilot: {} });
    const a = p.domaenen.flatMap((d) => d.ablaeufe)[0];
    expect(a.stufe).toBe(1);
    expect(a.einstellung).toBeUndefined();
  });
  it("Zentrale : plus jamais « nicht eingestellt » ; réglé → Manuell ; non lu → nicht gelesen", () => {
    const r = lesenZentrale(zQuellen({ karte: { ...ZKARTE, ...AN } }), { profil: "chefin", heute: HEUTE });
    const o = r.quartiere.find((q) => q.id === "quartier:eingestellt").innen.objekte;
    const w = (id) => o.find((x) => x.id === `bereich:${id}`).werte.selbststaendigkeit;
    expect(JSON.stringify(o)).not.toMatch(/nicht eingestellt/);
    expect(w("netz")).toMatch(/^Stufe 4 · .* · Standard$/);
    expect(w("plan")).toMatch(/^Stufe 4 · .* · Manuell$/);
    const r2 = lesenZentrale(zQuellen({ karte: { ...ZKARTE, ...AN }, autopilotStufen: null }), { profil: "chefin", heute: HEUTE });
    expect(r2.quartiere.find((q) => q.id === "quartier:eingestellt").innen.objekte.find((x) => x.id === "bereich:netz").werte.selbststaendigkeit).toBe("nicht gelesen");
  });
});

describe("④ résolutions pures", () => {
  it("autopilotStufe, zielOhneEinstellung, herkunftKlasse, stufeHerkunft", () => {
    expect(autopilotStufe(3)).toEqual({ stufe: 3, herkunft: "Manuell" });
    expect(autopilotStufe(null, 2)).toEqual({ stufe: 2, herkunft: "Automatisch" });
    expect(autopilotStufe(null)).toEqual({ stufe: 4, herkunft: "Standard" });
    expect(zielOhneEinstellung("glied:9")).toBeNull();
    expect(zielOhneEinstellung("gesamt", { anteile: { 7: [0.8, 0.9, 0.85, 0.95] } }).herkunft).toBe("Automatisch");
    expect(herkunftKlasse("standard")).toBe("Standard");
    expect(herkunftKlasse("verlauf")).toBe("Automatisch");
    expect(herkunftKlasse("leitung")).toBe("Manuell");
    expect(stufeHerkunft("standard")).toBe("Standard");
    expect(stufeHerkunft("domaene")).toBe("Automatisch");
    expect(stufeHerkunft("ablauf")).toBe("Manuell");
  });
});

describe("⑤ le relevé lesenEinstellung1221 (contrat des lecteurs)", () => {
  it("clé AUS → null ; Planspiel neuf → aucune valeur vide ; non lu → nicht gelesen", () => {
    expect(lesenEinstellung1221({ schalter: {} })).toBeNull();
    const r = lesenEinstellung1221({ schalter: AN, soll: NEU, autopilotStufen: {} }, { profil: "chefin" });
    expect(r.ohneWert).toEqual([]);
    expect(r.eintraege.every((e) => ["Standard", "Automatisch", "Manuell"].includes(e.einstellung))).toBe(true);
    expect(r.eintraege.find((e) => e.id === "stufe.komm").wert).toBe("Stufe 4");
    const n = lesenEinstellung1221({ schalter: AN }, { profil: "chefin" });
    expect(n.ohneWert.length).toBe(n.eintraege.length);
    expect(n.eintraege.every((e) => e.wert === "nicht gelesen")).toBe(true);
  });
});
