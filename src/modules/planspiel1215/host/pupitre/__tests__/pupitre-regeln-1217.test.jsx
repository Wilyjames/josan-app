// ============================================================
//  PUPITRE 1217 · P2 RÉGLER (clé planspiel:pupitre_regeln_1217) — banc.
//   ① AUS : le Steuerpult de P1 à l'octet (rendu) ; aucune feuille posée ;
//   ② qui règle : la Geschäftsführung seule, et le serveur d'accord (darf) ; jamais la paie ;
//   ③ le plan : 0 … plafond du code, jamais au-dessus de 4, jamais baisser un Bereich, Geld sans Bereich, Lohn jamais ;
//   ④ l'exécution : Grund obligatoire, un réglage à la fois, arrêt au premier refus, Rückgängig remet les valeurs d'avant ;
//   ⑤ les portes : les fonctions serveur EXISTANTES (migrations), les mêmes que KettenRegler et le geste « selbst ».
//  DONNÉES INVENTÉES, aucun nom.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import Pupitre from "../Pupitre.jsx";
import { REGELN_CSS } from "../PultRegler.jsx";
import { BEREICH_VON, BEREICH_MAX, PULT_FEHLER, grundOk, darfRegeln, stufenWahl, einzelPlan, bereichPlan, maximumPlanFuer, planGroesse, planAnwenden, rueckPlan, rueckGrund } from "../regeln.js";
import { pultPorten } from "../../../../zwillingRegler/vernetzung/pultPorten.js";
import { pupitreLesen, DOMAENEN, reglerDeckel } from "../../../lesen/pupitre.js";
import GEN from "../../../lesen/pupitre.gen.json";
import { PUPITRE_REGELN_SCHALTER, pupitreRegelnAn } from "../../schalter.js";
import { AUTOPILOT_BEREICH } from "../../gestenBruecke.js";

vi.setConfig({ testTimeout: 120000 });
const WURZEL = path.resolve(__dirname, "../../../../../..");
const AN = { "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:ereignis_1217": "an", "vernetzung:kette_1217": "an", ...Object.fromEntries(DOMAENEN.map((d) => [`vernetzung:wirkung_${d}_1217`, "an"])) };
const lesen = (darf = true, autopilot = { plan: 2, verw: 4, res: 5 }, stufen = {}) => pupitreLesen({ gen: GEN, karte: AN, ablaufStufen: { stufen, darf }, autopilot, auftraege: [] });
const alle = (p) => p.domaenen.flatMap((d) => d.ablaeufe);

describe("① AUS : rien ne change", () => {
  it("la clé : seul « an » allume", () => {
    expect(PUPITRE_REGELN_SCHALTER).toBe("planspiel:pupitre_regeln_1217");
    expect(pupitreRegelnAn(() => false)).toBe(false);
    expect(pupitreRegelnAn(() => { throw new Error("x"); })).toBe(false);
    expect(pupitreRegelnAn((k) => k === PUPITRE_REGELN_SCHALTER)).toBe(true);
  });
  it("Steuerpult : même HTML sans la clé (porte par défaut) et clé AUS ; rien de P2", () => {
    const p = lesen();
    const ohne = r(h(Pupitre, { start: p, profil: "chefin" }));
    const aus = r(h(Pupitre, { start: p, profil: "chefin", regelnAn: () => false }));
    expect(aus).toBe(ohne);
    for (const t of ["pp-regeln", "Stufe einstellen", "Alles auf Maximum", "pp-stufen"]) expect(aus).not.toContain(t);
  });
});

describe("② qui règle", () => {
  it("Geschäftsführung + darf : la barre, « Alles auf Maximum (außer Lohn) », les boutons de Stufe", () => {
    const html = r(h(Pupitre, { start: lesen(true), profil: "chefin", regelnAn: () => true }));
    expect(html).toContain("Alles auf Maximum (außer Lohn)");
    expect(html).toContain("Stufe einstellen");
    expect(html).toContain("Grund (Pflicht, 3 bis 300 Zeichen)");
    expect(html).not.toMatch(/<select/i);
  });
  it("Administrator, autre profil, ou serveur « darf: false » : aucun bouton, la phrase « nur die Geschäftsführung »", () => {
    for (const [profil, darf] of [["master", true], ["teamleiter", true], ["chefin", false]]) {
      const html = r(h(Pupitre, { start: lesen(darf), profil, regelnAn: () => true }));
      expect(html).toContain(profil === "chefin" ? "der Server hat das Recht nicht bestätigt" : "Einstellen: nur die Geschäftsführung.");
      expect(html).not.toContain("Stufe einstellen");
      expect(html).not.toContain("pupitre-alles-maximum");
    }
    expect(darfRegeln(lesen(true), "chefin")).toBe(true);
    expect(darfRegeln(pupitreLesen({ gen: GEN, karte: AN, ablaufStufen: null }), "chefin")).toBe(false);
  });
  it("Lohn : onglet sans aucun bouton de Stufe ; la paie n'a aucune Stufe offerte", () => {
    const html = r(h(Pupitre, { start: lesen(true), profil: "chefin", regelnAn: () => true, bereich: "lohn" }));
    expect(html).not.toContain("Stufe einstellen");
    const p = lesen();
    for (const a of p.lohn.ablaeufe) { expect(stufenWahl(a)).toEqual([]); expect(einzelPlan(a, 0)).toBe(null); }
  });
});

describe("③ le plan", () => {
  const p = lesen(true, { plan: 2, verw: 4, res: 5, terrain: 1 });
  it("un Ablauf : 0 … son plafond (≤ 4), hors bornes refusé", () => {
    const a = alle(p).find((x) => reglerDeckel(x) === 4) || alle(p)[0];
    const d = reglerDeckel(a);
    expect(stufenWahl(a)).toEqual(Array.from({ length: d + 1 }, (_, i) => i));
    expect(einzelPlan(a, d + 1)).toBe(null);
    expect(einzelPlan(a, -1)).toBe(null);
    expect(einzelPlan(a, 5)).toBe(null);
    expect(einzelPlan(a, d).ablaeufe).toEqual([{ id: a.id, titel: a.titel, domaene: a.domaene, von: a.stufe, nach: d }]);
  });
  it("Bereich : 1 … 4, valeur d'avant lue ; Geld, Bewertung et Projekte sans Bereich ici", () => {
    const g = p.domaenen.find((x) => x.id === "plan");
    expect(bereichPlan(g, 4).bereiche).toEqual([{ domaene: "plan", bereich: "planung", von: 2, nach: 4 }]);
    expect(bereichPlan(g, 5)).toBe(null);
    expect(bereichPlan(g, 2)).toBe(null);
    for (const id of ["geld", "notation", "projekte"]) expect(bereichPlan(p.domaenen.find((x) => x.id === id), 3)).toBe(null);
    expect(bereichPlan({ ...p.domaenen.find((x) => x.id === "netz"), autopilot: null }, 3)).toBe(null);
  });
  it("le même Bereich que la ville (gestenBruecke AUTOPILOT_BEREICH), sans Geld", () => {
    expect(BEREICH_VON).toEqual(AUTOPILOT_BEREICH);
    expect(BEREICH_VON.geld).toBeUndefined();
    expect(BEREICH_MAX).toBe(4);
  });
  it("« Alles auf Maximum » : jamais la paie, jamais au-dessus du plafond, jamais baisser un Bereich (res lu à 5 reste)", () => {
    const m = maximumPlanFuer(p, null);
    const ids = new Set(alle(p).filter((a) => a.paie).map((a) => a.id));
    for (const a of p.lohn.ablaeufe) ids.add(a.id);
    expect(m.ablaeufe.some((x) => ids.has(x.id))).toBe(false);
    const byId = Object.fromEntries(alle(p).map((a) => [a.id, a]));
    for (const x of m.ablaeufe) { expect(x.nach).toBe(reglerDeckel(byId[x.id])); expect(x.nach).toBeLessThanOrEqual(4); }
    expect(m.bereiche.map((b) => b.domaene).sort()).toEqual(["plan", "terrain"]);
    expect(m.bereiche.every((b) => b.nach === 4)).toBe(true);
    expect(planGroesse(m)).toBe(m.bereiche.length + m.ablaeufe.length);
    expect(m.ablaeufe.length).toBeGreaterThan(0);
  });
  it("un Bereich seul ; un Ablauf qui tient sa Stufe du Bereich monté à son plafond n'a pas de ligne propre", () => {
    const m = maximumPlanFuer(p, "plan");
    expect(m.bereiche).toEqual([{ domaene: "plan", bereich: "planung", von: 2, nach: 4 }]);
    const g = p.domaenen.find((x) => x.id === "plan");
    const parBereich = g.ablaeufe.filter((a) => (a.quelle === "domaene" || a.quelle === "standard") && reglerDeckel(a) <= 4);
    for (const a of parBereich) expect(m.ablaeufe.some((x) => x.id === a.id)).toBe(false);
    expect(m.ablaeufe.every((x) => x.domaene === "plan")).toBe(true);
  });
  it("tout au maximum : plan vide", () => {
    const hoch = lesen(true, Object.fromEntries(Object.keys(BEREICH_VON).map((d) => [d, 4])),
      Object.fromEntries(Object.keys(GEN.ablaeufe).map((id) => [id, { stufe: 4, quelle: "eigen" }])));
    const m = maximumPlanFuer(hoch, null);
    expect(m.bereiche).toEqual([]);
    expect(m.ablaeufe.filter((x) => x.nach !== reglerDeckel(alle(hoch).find((a) => a.id === x.id)))).toEqual([]);
    expect(m.ablaeufe.length).toBe(alle(hoch).filter((a) => !a.paie && reglerDeckel(a) < 4 && a.amMaximum === false).length);
  });
});

describe("④ l'exécution", () => {
  const plan = { bereiche: [{ domaene: "plan", bereich: "planung", von: 2, nach: 4 }], ablaeufe: [{ id: "a1", titel: "A", von: 1, nach: 3 }, { id: "a2", titel: "B", von: 2, nach: 4 }, { id: "a3", titel: "C", von: 0, nach: 2 }] };
  it("Grund obligatoire (3–300) : rien n'est appelé sans lui", async () => {
    const porten = { ablauf: vi.fn(), bereich: vi.fn() };
    for (const g of ["", "  ", "ab", "x".repeat(301)]) {
      const res = await planAnwenden(plan, g, porten);
      expect(res.fehler.code).toBe("22023"); expect(res.gemacht).toEqual([]);
    }
    expect(porten.ablauf).not.toHaveBeenCalled(); expect(porten.bereich).not.toHaveBeenCalled();
    expect(grundOk("abc")).toBe(true); expect(grundOk("x".repeat(300))).toBe(true);
  });
  it("Bereiche d'abord, un à la fois ; arrêt au premier refus du serveur ; vorher du serveur sinon la Stufe lue", async () => {
    const ordre = [];
    const porten = {
      bereich: async (a) => { ordre.push(`b:${a.bereich}:${a.stufe}`); return { ok: true }; },
      ablauf: async (a) => { ordre.push(`a:${a.ablauf}:${a.stufe}:${a.grund}`); return a.ablauf === "a1" ? { vorher: null } : a.ablauf === "a2" ? { fehler: true, code: "0A000" } : { vorher: 1 }; },
    };
    const schritte = [];
    const res = await planAnwenden(plan, "  Chefin will Maximum ", porten, (n, t) => schritte.push(`${n}/${t}`));
    expect(ordre).toEqual(["b:planung:4", "a:a1:3:Chefin will Maximum", "a:a2:4:Chefin will Maximum"]);
    expect(res.fehler).toEqual({ code: "0A000", art: "ablauf", id: "a2" });
    expect(res.gemacht).toEqual([{ art: "bereich", domaene: "plan", bereich: "planung", vorher: 2, nach: 4 }, { art: "ablauf", id: "a1", titel: "A", vorher: 1, nach: 3 }]);
    expect(schritte).toEqual(["1/4", "2/4"]);
    expect(PULT_FEHLER["0A000"]).toBe("Lohn bleibt beim Menschen.");
  });
  it("Rückgängig : ordre inverse, valeurs d'avant ; Grund « Rückgängig: … » dans 3–300", async () => {
    const gemacht = [{ art: "bereich", domaene: "plan", bereich: "planung", vorher: 2, nach: 4 }, { art: "ablauf", id: "a1", titel: "A", vorher: 1, nach: 3 }, { art: "ablauf", id: "a9", titel: "Z", vorher: null, nach: 2 }];
    const rp = rueckPlan(gemacht);
    expect(rp).toEqual({ bereiche: [{ domaene: "plan", bereich: "planung", von: 4, nach: 2 }], ablaeufe: [{ id: "a1", titel: "A", von: 3, nach: 1 }] });
    expect(rueckGrund("Test")).toBe("Rückgängig: Test");
    expect(grundOk(rueckGrund("x".repeat(300)))).toBe(true);
    const appels = [];
    const res = await planAnwenden(rp, rueckGrund("Test"), { bereich: async (a) => { appels.push(a); return {}; }, ablauf: async (a) => { appels.push(a); return { vorher: 3 }; } });
    expect(res.fehler).toBe(null);
    expect(appels).toEqual([{ bereich: "planung", stufe: 2 }, { ablauf: "a1", stufe: 1, grund: "Rückgängig: Test" }]);
  });
});

describe("⑤ les portes", () => {
  it("Ablauf : zwilling_ablauf_stufe_setzen (p_ablauf, p_stufe, p_grund) ; Bereich : le geste « selbst » ; fertig relit une fois", async () => {
    const rpc = vi.fn(async () => ({ ablauf: "x", stufe: 3, vorher: null }));
    const selbst = { setzen: vi.fn(async () => ({ ok: true })) };
    const nachher = vi.fn(async () => {});
    const P = pultPorten({ rpc, selbst, nachher });
    expect(await P.ablauf({ ablauf: "x", stufe: 3, grund: "abc" })).toEqual({ ablauf: "x", stufe: 3, vorher: null });
    expect(rpc).toHaveBeenCalledWith({ p_ablauf: "x", p_stufe: 3, p_grund: "abc" });
    await P.bereich({ bereich: "planung", stufe: 4 });
    expect(selbst.setzen).toHaveBeenCalledWith({ stufe: 4, bereich: "planung" });
    expect(nachher).not.toHaveBeenCalled();
    await P.fertig();
    expect(nachher).toHaveBeenCalledTimes(1);
  });
  it("les fonctions serveur nommées existent dans supabase/migrations (aucune neuve) ; aucune écriture directe", () => {
    const src = fs.readFileSync(path.join(WURZEL, "src/modules/zwillingRegler/vernetzung/pultPorten.js"), "utf8");
    const mig = fs.readdirSync(path.join(WURZEL, "supabase/migrations")).map((f) => fs.readFileSync(path.join(WURZEL, "supabase/migrations", f), "utf8")).join("\n");
    const namen = [...src.matchAll(/\.rpc\("([a-z_]+)"/g)].map((m) => m[1]);
    expect(namen.sort()).toEqual(["zwilling_ablauf_stufe_setzen", "zwilling_bereich_stopp_aufheben", "zwilling_bereich_stopp_lesen", "zwilling_bereich_stopp_setzen", "zwilling_kette_stufe_setzen"]);   // + LOT 5 : les trois gestes du Stopp (20261218450000)
    for (const n of [...namen, "zwilling_selbststaendigkeit_setzen"]) expect(mig).toMatch(new RegExp(`function public\\.${n}\\(`));
    expect(src).not.toMatch(/\.from\(/);
    expect(src).not.toMatch(/from\s+["'][^"']*lohn/i);
  });
  it("écran : aucun <select>, aucun px sauf 1px", () => {
    expect([...REGELN_CSS.matchAll(/(\d*\.?\d+)px/g)].filter((m) => Number(m[1]) !== 1)).toEqual([]);
    const jsx = fs.readFileSync(path.join(WURZEL, "src/modules/planspiel1215/host/pupitre/PultRegler.jsx"), "utf8");
    expect(jsx).not.toMatch(/<select/i);
  });
});
