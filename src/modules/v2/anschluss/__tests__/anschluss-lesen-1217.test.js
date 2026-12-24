// V2-RACCORD · LOT 1 · concept 16.7 : le lecteur unique des données réelles (lecture seule, format du kern).
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { resolve } from "node:path";
import { anschlussLesen, QUELLEN, pflichtQuellen, mitDatenstand, zustandZeile, fehlendeQuellen, datenWahl, V2_ECHTE_DATEN, fingerabdruck, stabilesJson } from "../index.js";
import { pruefeBedarf, pruefeRessource, pruefeVerdikt, verdikt } from "../../kern/index.js";
import { personalPruefen } from "../../personal/motor.js";
import { gesamtPruefen } from "../../szenario/gesamt.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { app, woche, OPT, richter } from "./_welt.js";

const PAIE = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?)$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/woche\.js$|vertretungQuelle\.js$|lohnPruefung\.js$/;

describe("16.7 · le lecteur unique", () => {
  it("tout lu : chaque source du registre est « gelesen », format du kern", () => {
    const a = anschlussLesen(app(), OPT);
    expect(a.stand.map((s) => s.quelle)).toEqual(QUELLEN.map((q) => q.name));
    expect(a.stand.filter((s) => s.stand !== "gelesen")).toEqual([]);
    expect(a.fehlend).toEqual([]);
    expect(a.eingabe.bedarfe.length).toBe(2);
    for (const b of a.eingabe.bedarfe) expect(pruefeBedarf(b).ok).toBe(true);
    for (const r of [...a.eingabe.ressourcen, ...a.welt.fahrzeug.fahrzeuge]) expect(pruefeRessource(r).ok).toBe(true);
    expect(a.eingabe.bedarfe[0].segment.bis - a.eingabe.bedarfe[0].segment.von).toBe(480);   // 22–6 Uhr, Berlin
    expect(a.kopie).toBe(true);
    expect(a.schreibt).toBe(false);
  });
  it("les moteurs en prod tournent sur la lecture réelle : Personal et gesamt (même id de verdict)", () => {
    const a = anschlussLesen(app(), OPT);
    const p = personalPruefen(a.eingabe);
    expect(p.verdikte.map((v) => v.zustand)).toEqual(["bereit", "bereit"]);
    const g = gesamtPruefen(a.welt);
    expect(g.jeEngagement.map((e) => e.engagementId).sort()).toEqual(a.eingabe.bedarfe.map((b) => b.engagementId).sort());
    expect(g.jeEngagement.map((e) => e.domaene.personal.id).sort()).toEqual(p.verdikte.map((v) => v.id).sort());
  });
  it("semaine stockée compactée (plan:week) : décodée sans woche.js, même résultat", () => {
    const a = anschlussLesen(app(), OPT), b = anschlussLesen(app({ weeks: [woche({ kompakt: true })] }), OPT);
    expect(b.eingabe.bedarfe).toEqual(a.eingabe.bedarfe);
    expect(b.eingabe.zuteilungen).toEqual(a.eingabe.zuteilungen);
  });
  it("rien de chargé : tout « nicht gelesen », aucun « bereit », jamais un faux vide", () => {
    const a = anschlussLesen({}, OPT);
    expect(a.stand.every((s) => s.stand === "nicht gelesen" && s.version === null && s.grund)).toBe(true);
    expect(a.fehlend).toEqual(pflichtQuellen());
    expect(a.welt.fahrzeug.fahrzeuge).toBe(null);
    expect(a.welt.betten.unterkuenfte).toBe(null);
    expect(a.katalog.zeilen).toBe(null);
  });
  it("une donnée lue sans son juge reste « nicht gelesen », avec la raison", () => {
    const a = anschlussLesen(app(), { ...OPT, richter: { ...richter, abwesenheitAm: undefined } });
    const s = a.stand.find((x) => x.quelle === "Abwesenheiten");
    expect(s.stand).toBe("nicht gelesen");
    expect(s.grund).toBe("Richter abwesenheitAm fehlt");
    expect(a.eingabe.quellen.Abwesenheiten).toBe("nicht gelesen");
    expect(personalPruefen(a.eingabe).verdikte.every((v) => v.zustand !== "bereit")).toBe(true);
  });
  it("Fuhrpark sans horizon : pas d'horloge du navigateur, « nicht gelesen »", () => {
    const a = anschlussLesen(app({ weeks: [] }), { ...OPT, von: "", bis: "" });
    expect(a.quellen.Fahrzeuge).toBe("nicht gelesen");
    expect(a.stand.find((x) => x.quelle === "Fahrzeuge").grund).toMatch(/kein Zeitraum/);
  });
  it("verdict « zu_bestaetigen · Daten fehlen » quand une source obligatoire manque", () => {
    const a = anschlussLesen(app({ fuhrpark: null, unterkuenfte: undefined }), OPT);
    expect(fehlendeQuellen(a, ["fahrzeug", "betten"])).toEqual(["Fahrzeuge", "Fahrzeug-Zuordnungen", "Unterkünfte"]);
    const v0 = personalPruefen(a.eingabe).verdikte[0];
    expect(v0.zustand).toBe("bereit");
    const v = mitDatenstand(v0, a, ["personal", "fahrzeug", "betten"]);
    expect(v.id).toBe(v0.id);
    expect(v.zustand).toBe("zu_bestaetigen");
    expect(zustandZeile(v)).toBe("zu bestätigen · Daten fehlen: Fahrzeuge, Fahrzeug-Zuordnungen, Unterkünfte");
    expect(v.quellen.Fahrzeuge).toBe("nicht gelesen");
    expect(pruefeVerdikt(v).ok).toBe(true);
    expect(Object.isFrozen(v)).toBe(true);
    // tout lu : inchangé (pas de motif ajouté) ; nicht_moeglich ne remonte jamais
    expect(mitDatenstand(v0, anschlussLesen(app(), OPT), ["personal"]).zustand).toBe("bereit");
    const nm = verdikt({ engagementId: "X", segment: { von: 0, bis: 60 }, domaene: "personal", zustand: "nicht_moeglich", fehlend: [{ funktion: "SI", segment: { von: 0, bis: 60 }, anzahl: 1 }] });
    expect(mitDatenstand(nm, a, ["fahrzeug"]).zustand).toBe("nicht_moeglich");
  });
  it("version : celle de la source si donnée, sinon l'empreinte (indépendante de l'ordre des clés)", () => {
    const a = anschlussLesen(app({ versionen: { Wochenplan: "2026-12-14T10:00" } }), OPT);
    expect(a.basis.versionen.Wochenplan).toBe("2026-12-14T10:00");
    expect(a.basis.versionen["Unterkünfte"]).toMatch(/^fp-[0-9a-f]{16}$/);
    expect(fingerabdruck({ a: 1, b: [2, { c: 3, d: 4 }] })).toBe(fingerabdruck({ b: [2, { d: 4, c: 3 }], a: 1 }));
    expect(stabilesJson({ b: 1, a: undefined })).toBe('{"b":1}');
    expect(fingerabdruck(null)).toBe(null);
    expect(anschlussLesen(app(), OPT).basis).toEqual(anschlussLesen(app(), OPT).basis);   // pas d'horloge
  });
  it("aucun nom ne sort (identifiants seulement)", () => {
    const a = anschlussLesen(app(), OPT);
    const s = JSON.stringify([a.eingabe.ressourcen, a.stand, a.basis]);
    expect(s).not.toMatch(/"name":"P[12]"/);
  });
});

describe("16.7 · clé concept:v2_echte_daten_1217 (AUS = la copie fictive, le lecteur réel jamais appelé)", () => {
  it("AUS : fiktiv, echt jamais appelé", () => {
    let n = 0;
    const r = datenWahl({ fiktiv: () => "kopie", echt: () => { n += 1; return "echt"; }, an: () => false });
    expect(r).toEqual({ daten: "kopie", echt: false, grund: null });
    expect(n).toBe(0);
    expect(V2_ECHTE_DATEN).toBe("concept:v2_echte_daten_1217");
  });
  it("AN : les données réelles ; lecteur en échec → JAMAIS la copie (HOTFIX7 19.12) : daten null, echt:false et la raison", () => {
    expect(datenWahl({ fiktiv: () => "kopie", echt: () => "echt", an: () => true })).toEqual({ daten: "echt", echt: true, grund: null });
    expect(datenWahl({ fiktiv: () => "kopie", echt: () => null, an: () => true }).echt).toBe(false);
    const f = datenWahl({ fiktiv: () => "kopie", echt: () => { throw new Error("weg"); }, an: () => true });
    expect(f).toEqual({ daten: null, echt: false, grund: "Echte Daten nicht gelesen: weg" });   // HOTFIX7 : hier « kopie » (incident : la copie en prod)
  });
  it("par défaut (aucune carte posée) : AUS", () => {
    expect(datenWahl({ fiktiv: () => 1, echt: () => 2 }).daten).toBe(1);
  });
});

describe("16.7 · lecture seule, sans paie", () => {
  for (const f of ["index.js", "lesen.js", "quellen.js", "datenFehlen.js", "schalter.js", "fingerabdruck.js", "neuberechnen.js"]) {
    it(`${f} : aucune chaîne vers la paie, woche.js, supabase, réseau`, () => {
      const r = reinheit(resolve(__dirname, "..", f));
      // 24.12 : lib/lohnKontoProfile.js ne porte aucune donnée de paie (quels profils compte un DROIT) ; elle vient par sperrText → planspielRecht1223.
      // Admise tant qu'elle n'importe que l'acteur de la session.
      const recht = (x) => /\/src\/lib\/lohnKontoProfile\.js$/.test(x);
      for (const x of r.dateien.filter(recht)) expect(readFileSync(x, "utf8").match(/from "[^"]+"/g)).toEqual(['from "./akteurKarte.js"']);
      expect(r.dateien.filter((x) => PAIE.test(x) && !recht(x))).toEqual([]);
      expect(r.verboten).toEqual([]);
    });
  }
});
