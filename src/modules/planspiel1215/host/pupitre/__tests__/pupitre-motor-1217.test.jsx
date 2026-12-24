// ============================================================
//  PUPITRE 1217 · P3 MOTEUR (clé planspiel:pupitre_motor_1217) — banc.
//   ① AUS : le Steuerpult d'avant à l'octet (rendu) ;
//   ② qui règle : la Geschäftsführung seule (et darf du serveur) ;
//   ③ Ketten : 0 … 4, jamais baisser une chaîne lue à 5, arrêt au premier refus, Rückgängig vers une valeur commune seulement ;
//   ④ Netz-Motor : brouillon borné (garde-fou de chaque signal, 0–3, 1–168 Std.), « Netz auf Maximum », le geste « netz » existant ;
//   ⑤ les portes : fonctions serveur EXISTANTES.
//  DONNÉES INVENTÉES, aucun nom.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import Pupitre from "../Pupitre.jsx";
import MotorPult from "../MotorPult.jsx";
import { KETTE_MAX, kettenZeilen, kettePlan, kettenMaximumPlan, kettenAnwenden, kettenRueckPlan, netzStand, entwurfSetzen, netzMaximumEntwurf, entwurfZeilen } from "../motor.js";
import { pultPorten } from "../../../../zwillingRegler/vernetzung/pultPorten.js";
import { pupitreLesen, DOMAENEN } from "../../../lesen/pupitre.js";
import { entwurfAuswerten } from "../../../../tagesbericht/netzSteuerung.js";
import GEN from "../../../lesen/pupitre.gen.json";
import { PUPITRE_MOTOR_SCHALTER, pupitreMotorAn } from "../../schalter.js";

vi.setConfig({ testTimeout: 120000 });
const AN = { "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:ereignis_1217": "an", "vernetzung:kette_1217": "an", ...Object.fromEntries(DOMAENEN.map((d) => [`vernetzung:wirkung_${d}_1217`, "an"])) };
const KETTEN = {
  "kette:a": [{ id: "a1", titel: "Kette A", paie: false, von: [] }, { id: "a2", titel: "A zwei", paie: false, von: ["a1"] }],
  "kette:b": [{ id: "b1", titel: "Kette B", paie: false, von: [] }, { id: "b2", titel: "B Lohn", paie: true, von: ["b1"] }],
  "kette:c": [{ id: "c1", titel: "Kette C", paie: false, von: [] }],
  "kette:l": [{ id: "l1", titel: "Nur Lohn", paie: true, von: [] }],
};
const pultMit = (stufen) => ({ darf: true, domaenen: [{ id: "plan", ablaeufe: Object.entries(stufen).map(([id, v]) => ({ id, eigen: v })) }] });
const VERLAUF = {
  einstellungen: { version: 7, werte: { testmodus: true, stufe_max: 2, einspruch_stunden: 24 } },
  stufen: [{ art: "signal", element: "krank_gemeldet", aktion: "alle", stufe: 1 }],
  schutz: { "signal:krank_gemeldet": null, "signal:rechnung_offen": "geld", "signal:lohn_lauf": "paie" },
};

describe("① AUS : rien ne change", () => {
  it("la clé : seul « an » allume", () => {
    expect(PUPITRE_MOTOR_SCHALTER).toBe("planspiel:pupitre_motor_1217");
    expect(pupitreMotorAn(() => false)).toBe(false);
    expect(pupitreMotorAn(() => { throw new Error("x"); })).toBe(false);
    expect(pupitreMotorAn((k) => k === PUPITRE_MOTOR_SCHALTER)).toBe(true);
  });
  it("Steuerpult : même HTML sans la clé et clé AUS ; rien du moteur", () => {
    const p = { ...pupitreLesen({ gen: GEN, karte: AN, ablaufStufen: { stufen: {}, darf: true }, autopilot: { plan: 2 }, auftraege: [] }), netzVerlauf: VERLAUF };
    const ohne = r(h(Pupitre, { start: p, profil: "chefin" }));
    expect(r(h(Pupitre, { start: p, profil: "chefin", motorAn: () => false }))).toBe(ohne);
    expect(ohne).not.toContain("Motor einstellen");
    const an = r(h(Pupitre, { start: p, profil: "chefin", motorAn: () => true }));
    expect(an).toContain("Motor einstellen");
    expect(an).toContain("Netz-Motor");
    expect(an).not.toMatch(/<select/i);
  });
});

describe("② qui règle", () => {
  it("Geschäftsführung + darf : Testmodus, höchste Stufe, Einspruchsfrist en Std., signaux, Ketten", () => {
    const html = r(h(MotorPult, { pult: { ...pultMit({}), netzVerlauf: VERLAUF }, profil: "chefin", porten: {}, neuLesen: async () => {} }));
    for (const t of ["Testmodus", "Höchste erlaubte Stufe", "Std.", "krank_gemeldet", "Alle Ketten auf Maximum", "Netz auf Maximum (Entwurf)"]) expect(html).toContain(t);
    expect(html).not.toMatch(/\d\s?h\b/);
  });
  it("autre profil ou darf false : « nur die Geschäftsführung », aucun bouton", () => {
    for (const [profil, darf] of [["master", true], ["einsatzleiter", true], ["chefin", false]]) {
      const html = r(h(MotorPult, { pult: { ...pultMit({}), darf, netzVerlauf: VERLAUF }, profil, porten: {}, neuLesen: async () => {} }));
      expect(html).toContain(profil === "chefin" ? "der Server hat das Recht nicht bestätigt" : "Einstellen: nur die Geschäftsführung.");
      expect(html).not.toContain("<button");
    }
  });
  it("Netz-Steuerung non lue : « nicht gemessen »", () => {
    const html = r(h(MotorPult, { pult: { ...pultMit({}), netzVerlauf: null }, profil: "chefin", porten: {}, neuLesen: async () => {} }));
    expect(html).toContain("Netz-Motor: nicht gemessen");
  });
});

describe("③ Ketten", () => {
  const p = pultMit({ a1: { stufe: 2, quelle: "kette" }, a2: { stufe: 2, quelle: "kette" }, b1: { stufe: 5, quelle: "kette" }, c1: { stufe: 3, quelle: "eigen" } });
  const z = kettenZeilen(p, KETTEN);
  it("lignes : sans chaîne de paie seule ; Lohn compté à part ; Stufe commune sinon null", () => {
    expect(z.map((x) => [x.id, x.glieder, x.lohn, x.stufe])).toEqual([["kette:a", 2, 0, 2], ["kette:b", 1, 1, 5], ["kette:c", 1, 0, null]]);
  });
  it("plan : 0 … 4 ; déjà posée ou hors bornes refusé ; maximum sans baisser une chaîne à 5", () => {
    expect(kettePlan(z[0], 4)).toEqual({ ketten: [{ id: "kette:a", titel: "Kette A", von: 2, nach: 4 }] });
    for (const n of [2, 5, -1, 1.5]) expect(kettePlan(z[0], n)).toBe(null);
    expect(kettenMaximumPlan(z).ketten.map((k) => k.id)).toEqual(["kette:a", "kette:c"]);
    expect(KETTE_MAX).toBe(4);
  });
  it("exécution : Grund trop long refusé, arrêt au premier refus ; Rückgängig vers la valeur commune seulement", async () => {
    const porten = { kette: vi.fn(async (a) => (a.kette === "kette:c" ? { fehler: true, code: "42501" } : { gesetzt: 2 })) };
    expect((await kettenAnwenden(kettenMaximumPlan(z), "x".repeat(301), porten)).fehler.code).toBe("22023");
    expect(porten.kette).not.toHaveBeenCalled();
    const res = await kettenAnwenden(kettenMaximumPlan(z), "Chefin: Maximum", porten);
    expect(porten.kette.mock.calls.map((c) => c[0])).toEqual([{ kette: "kette:a", stufe: 4, grund: "Chefin: Maximum" }, { kette: "kette:c", stufe: 4, grund: "Chefin: Maximum" }]);
    expect(res).toEqual({ gemacht: [{ id: "kette:a", titel: "Kette A", vorher: 2, nach: 4 }], fehler: { code: "42501", id: "kette:c" } });
    expect(kettenRueckPlan([...res.gemacht, { id: "kette:c", titel: "Kette C", vorher: null, nach: 4 }])).toEqual({ ketten: [{ id: "kette:a", titel: "Kette A", von: 4, nach: 2 }], offen: 1 });
  });
});

describe("④ Netz-Motor", () => {
  const st = netzStand(VERLAUF);
  it("lecture : version, Testmodus, höchste Stufe, Einspruchsfrist, signaux avec leur garde-fou (Lohn 0)", () => {
    expect([st.gelesen, st.version, st.testmodus, st.stufeMax, st.einspruch]).toEqual([true, 7, true, 2, 24]);
    const m = Object.fromEntries(st.signale.map((s) => [s.element, [s.max, s.stufe]]));
    expect(m.krank_gemeldet).toEqual([3, 1]);
    expect(m.lohn_lauf[0]).toBe(0);
    expect(m.rechnung_offen[0]).toBeLessThanOrEqual(1);
    expect(netzStand(null).gelesen).toBe(false);
    expect(netzStand({ fehler: true }).gelesen).toBe(false);
  });
  it("brouillon borné : au-dessus du garde-fou, hors 0–3 ou 1–168 → inchangé", () => {
    const e0 = { werte: {}, stufen: {} };
    expect(entwurfSetzen(e0, st, "signal|lohn_lauf|alle", 1)).toBe(e0);
    expect(entwurfSetzen(e0, st, "signal|inconnu|alle", 1)).toBe(e0);
    expect(entwurfSetzen(e0, st, "stufe_max", 4)).toBe(e0);
    expect(entwurfSetzen(e0, st, "einspruch_stunden", 0)).toBe(e0);
    expect(entwurfSetzen(e0, st, "einspruch_stunden", 169)).toBe(e0);
    expect(entwurfSetzen(e0, st, "einspruch_stunden", 48).werte).toEqual({ einspruch_stunden: 48 });
    expect(entwurfSetzen(e0, st, "signal|krank_gemeldet|alle", 3).stufen).toEqual({ "signal|krank_gemeldet|alle": 3 });
  });
  it("« Netz auf Maximum » : Testmodus aus, höchste Stufe 3, chaque signal à son garde-fou ; Lohn reste 0", () => {
    const e = netzMaximumEntwurf(st);
    expect(e.werte).toEqual({ testmodus: false, stufe_max: 3 });
    const m = Object.fromEntries(st.signale.map((s) => [s.key, s.max]));
    for (const [k, v] of Object.entries(e.stufen)) expect(v).toBe(m[k]);
    expect("signal|lohn_lauf|alle" in e.stufen).toBe(false);
    expect(entwurfSetzen({ werte: {}, stufen: {} }, st, "signal|lohn_lauf|alle", 0).stufen).toEqual({});
    const a = entwurfAuswerten(VERLAUF, e);
    expect(a.p_stufen.every((p) => p.stufe <= 3)).toBe(true);
    const z = entwurfZeilen(VERLAUF, e, st);
    expect(z).toContain("Testmodus aus: der Motor handelt wirklich");
    expect(z).toContain("Höchste erlaubte Stufe: 3");
    expect(entwurfZeilen(VERLAUF, { werte: {}, stufen: {} }, st)).toEqual([]);
  });
});

describe("④bis Probe : la simulation du geste « netz » sur une lecture complète", () => {
  it("avec stichtag : Probe ok, rien d'écrit ; sans stichtag la Probe lève (l'écran l'attrape)", async () => {
    const netzGeste = await import("../../../gesten/netzSteuerung.js");
    const st = netzStand(VERLAUF);
    const e = netzMaximumEntwurf(st);
    const p = netzGeste.probe({ entwurf: e, grund: "Chefin" }, { verlauf: { ...VERLAUF, stichtag: "2026-12-18" } });
    expect(p.ok).toBe(true); expect(p.geschrieben).toBe(false);
    expect(() => netzGeste.probe({ entwurf: e, grund: "Chefin" }, { verlauf: VERLAUF })).toThrow();
  });
});

describe("⑤ les portes", () => {
  it("kette : zwilling_kette_stufe_setzen (p_kette, p_stufe, p_grund)", async () => {
    const kettenRpc = vi.fn(async () => ({ kette: "k", stufe: 4, gesetzt: 3 }));
    const P = pultPorten({ kettenRpc, selbst: { setzen: async () => ({}) }, nachher: async () => {} });
    await P.kette({ kette: "k", stufe: 4, grund: "abc" });
    expect(kettenRpc).toHaveBeenCalledWith({ p_kette: "k", p_stufe: 4, p_grund: "abc" });
  });
});
