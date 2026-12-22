// ============================================================
//  PUPITRE 1217 (clé planspiel:pupitre_1217) — le lecteur pur du Steuerpult (lesen/pupitre.js) et son relevé généré.
//   ① le relevé : 700 Abläufe, 10 domaines + Lohn, plafonds 1–4, à jour (scripts/pupitre-1217/bauen.mjs --check en CI) ;
//   ② clés : carte absente → null ; maîtresse AUS → tout AUS ; chaque domaine sa clé ;
//   ③ niveau : celui du lecteur unique (stufeFuer) — ligne propre, puis domaine, puis défaut ; non lu → « nicht gemessen » ;
//   ④ ordres du Zwilling par Ablauf (wartet auf Ja, Einspruchsfrist, Rückgängig) ; non lus → null, jamais 0 ;
//   ⑤ paie : « Lohn: manuell », jamais dans un plan « au maximum » ; plan borné au plafond (≤ 4).
//  DONNÉES INVENTÉES, aucun nom.
// ============================================================
import { describe, it, expect } from "vitest";
import { pupitreGen as d1Pupitre } from "../katalogD1Schalter1222.js";
const GEN = d1Pupitre();   // fix:planspiel_katalog_d1_1222 (C2-ROUGES p14) : le Steuerpult que la ville lit — clé absente = celui de la prod, à l'octet
import { lesenPupitre, pupitreLesen, schluesselAus, auftraegeJeAblauf, maximumPlan, reglerDeckel, DOMAENEN, laeuftText, schrittAus } from "../pupitre.js";

const AN = (extra = {}) => ({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:ereignis_1217": "an", "vernetzung:kette_1217": "an",
  ...Object.fromEntries(DOMAENEN.map((d) => [`vernetzung:wirkung_${d}_1217`, "an"])), ...extra });
const finde = (p, id) => p.domaenen.flatMap((d) => d.ablaeufe).find((a) => a.id === id) || p.lohn.ablaeufe.find((a) => a.id === id);
// un Ablauf hors paie dont un pas monte à 4, et un Ablauf hors paie plafonné à 1
const ids = Object.keys(GEN.ablaeufe);
const HOCH = ids.find((id) => !GEN.ablaeufe[id].p && GEN.ablaeufe[id].d !== "lohn" && GEN.ablaeufe[id].s.some((s) => s[2] === 4 && s.length === 7));
const NIEDRIG = ids.find((id) => !GEN.ablaeufe[id].p && GEN.ablaeufe[id].d !== "lohn" && GEN.ablaeufe[id].s.length && GEN.ablaeufe[id].s.every((s) => s[2] === 1 && s.length === 7));
const LOHN = ids.find((id) => GEN.ablaeufe[id].d === "lohn");

describe("① le relevé généré", () => {
  it("700 Abläufe, chacun avec un domaine connu et des plafonds 1–4", () => {
    expect(GEN.zahl).toBe(700);
    expect(ids.length).toBe(700);
    for (const id of ids) {
      const a = GEN.ablaeufe[id];
      expect([...DOMAENEN, "lohn"]).toContain(a.d);
      for (const s of a.s) { expect(s[2]).toBeGreaterThanOrEqual(0); expect(s[2]).toBeLessThanOrEqual(4); }
    }
    expect(HOCH && NIEDRIG && LOHN).toBeTruthy();
  });
  it("aucun texte brut du relevé (chemins de fichiers) dans le signal", () => {
    expect(JSON.stringify(Object.values(GEN.ablaeufe).map((a) => a.sig))).not.toMatch(/src\/|\.jsx?\b/);
  });
});

describe("② clés du moteur", () => {
  it("carte absente → null ; maîtresse AUS → tout AUS", () => {
    expect(schluesselAus(null)).toBe(null);
    const s = schluesselAus({ "vernetzung:ausfuehrer_1217": "an", "vernetzung:wirkung_plan_1217": "an" });
    expect(s.master).toBe(false); expect(s.ausfuehrer).toBe(false); expect(s.wirkung.plan).toBe(false);
  });
  it("AN : chaque domaine sa clé", () => {
    const s = schluesselAus({ ...AN(), "vernetzung:wirkung_geld_1217": "aus" });
    expect(s.wirkung.plan).toBe(true); expect(s.wirkung.geld).toBe(false); expect(s.ereignis).toBe(true);
  });
});

describe("③ niveau par le lecteur unique", () => {
  it("ligne propre lue : Stufe et source « aus dem Ablauf », plafond du code", () => {
    const p = pupitreLesen({ gen: GEN, karte: AN(), ablaufStufen: { stufen: { [HOCH]: { stufe: 3, quelle: "eigen" } }, darf: true }, autopilot: {}, auftraege: [] });
    const a = finde(p, HOCH);
    expect(a.stufe).toBe(3); expect(a.quelle).toBe("ablauf"); expect(a.deckel).toBe(4); expect(a.amMaximum).toBe(false);
    expect(a.laeuft).toBe("Bereitet vor und wartet auf Ja");
    expect(p.darf).toBe(true);
  });
  it("sans ligne propre : la Selbstständigkeit du domaine, sinon le défaut", () => {
    const d = GEN.ablaeufe[NIEDRIG].d;
    const p = pupitreLesen({ gen: GEN, karte: AN(), ablaufStufen: { stufen: {}, darf: false }, autopilot: { [d]: 2 }, auftraege: [] });
    const a = finde(p, NIEDRIG);
    if (["netz", "plan", "terrain", "ln", "geld", "res", "verw", "komm"].includes(d)) { expect(a.quelle).toBe("domaene"); expect(a.stufe).toBe(2); }
    expect(a.deckel).toBe(1); expect(a.amMaximum).toBe(true);
  });
  it("chaînes AN mais niveaux non lus → « nicht gemessen » (null), jamais un chiffre", () => {
    const p = pupitreLesen({ gen: GEN, karte: AN(), ablaufStufen: null, autopilot: null, auftraege: null });
    const a = finde(p, HOCH);
    expect(a.stufe).toBe(null); expect(a.wirksam).toBe(null); expect(a.amMaximum).toBe(null); expect(a.laeuft).toBe("nicht gemessen");
    expect(p.summe.wartetJa).toBe(null); expect(p.darf).toBe(null);
  });
  it("Vernetzung AUS : « läuft wie heute, von Hand »", () => {
    const p = pupitreLesen({ gen: GEN, karte: {}, ablaufStufen: null, autopilot: {}, auftraege: null });
    expect(finde(p, HOCH).laeuft).toBe("Vernetzung aus: läuft wie heute, von Hand");
  });
  it("Türen AN : le plafond du pas suit la clé", () => {
    const x = Object.values(GEN.ablaeufe).flatMap((a) => a.s).find((s) => s.length > 7);
    expect(schrittAus(x, GEN.gruende, false).deckel).toBe(x[2]);
    expect(schrittAus(x, GEN.gruende, true).deckel).toBe(x[7]);
  });
});

describe("④ ordres du Zwilling", () => {
  it("par Ablauf et par état ; Rückgängig seulement si un pas sait défaire", () => {
    const auftraege = [{ ablauf: HOCH, status: "wartet_ja" }, { ablauf: HOCH, status: "ausgefuehrt" }, { ablauf: HOCH, status: "einspruch_frist" }, { ablauf: "x", status: "unbekannt" }];
    expect(auftraegeJeAblauf(auftraege)[HOCH].wartet_ja).toBe(1);
    expect(auftraegeJeAblauf(null)).toBe(null);
    const p = pupitreLesen({ gen: GEN, karte: AN(), ablaufStufen: { stufen: {}, darf: true }, autopilot: {}, auftraege });
    const a = finde(p, HOCH);
    expect(a.wartetJa).toBe(1);
    expect(a.rueckgaengig).toBe(a.schritte.some((s) => s.rueckweg) ? 1 : 0);
    expect(p.summe.wartetJa).toBe(1); expect(p.summe.einspruch).toBe(1);
  });
});

describe("contrat des lecteurs", () => {
  it("lesenPupitre(quellen) = pupitreLesen sur les mêmes lectures ; rien lu → tout « nicht gemessen »", () => {
    const q = { pupitreGen: GEN, karte: AN(), ablaufStufen: { stufen: {}, darf: true }, autopilotStufen: {}, auftraege: [] };
    expect(lesenPupitre(q, { profil: "chefin", heute: "2026-12-17" })).toEqual(pupitreLesen({ gen: GEN, karte: AN(), ablaufStufen: q.ablaufStufen, autopilot: {}, auftraege: [] }));
    const leer = lesenPupitre({}, {});
    expect(leer.schluessel).toBe(null); expect(leer.summe.ablaeufe).toBe(0);
  });
});

describe("⑤ paie et maximum", () => {
  it("Lohn : « Lohn: manuell », aucun niveau, hors du plan", () => {
    const p = pupitreLesen({ gen: GEN, karte: AN(), ablaufStufen: { stufen: {}, darf: true }, autopilot: {}, auftraege: [] });
    const l = finde(p, LOHN);
    expect(l.paie).toBe(true); expect(l.laeuft).toBe("Lohn: manuell"); expect(l.stufe).toBe(null); expect(reglerDeckel(l)).toBe(null);
    expect(laeuftText(l, null)).toBe("Lohn: manuell");
    expect(p.lohn.ablaeufe.length).toBe(ids.filter((id) => GEN.ablaeufe[id].d === "lohn").length);
    const alle = [...p.domaenen.flatMap((d) => d.ablaeufe), ...p.lohn.ablaeufe];
    const plan = maximumPlan(alle);
    expect(plan.some((x) => finde(p, x.id).paie)).toBe(false);
    for (const x of plan) { expect(x.stufe).toBeLessThanOrEqual(4); expect(x.stufe).toBe(Math.min(finde(p, x.id).deckel, 4)); }
    expect(plan.find((x) => x.id === HOCH)).toEqual({ id: HOCH, stufe: 4 });
  });
});
