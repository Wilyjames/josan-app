// ============================================================
//  PUPITRE 1217 · LOT 4 STOPP JE BEREICH (clé planspiel:pupitre_stopp_1217) — banc.
//   ① AUS : le Steuerpult d'avant à l'octet (rendu) ;
//   ② qui stoppe : la Geschäftsführung seule (et darf du serveur) ; Lohn : « kein Stopp nötig », jamais réglé ;
//   ③ le plan : chaque Ablauf réglable à 0, la Selbstständigkeit du Bereich à 1 (Geld jamais) ; état lu « gestoppt » ;
//   ④ « Wieder starten » : exact dans la session ; sinon au plafond et Bereich à 4 (jamais baisser) ;
//   ⑤ exécution par les portes existantes, Grund « Stopp <Bereich>: … », arrêt au premier refus.
//  DONNÉES INVENTÉES, aucun nom.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import Pupitre from "../Pupitre.jsx";
import StoppLeiste, { STOPP_CSS } from "../StoppLeiste.jsx";
import { STOPP_BEREICH_STUFE, stoppZustand, stoppPlan, startPlan, stoppGrund } from "../stopp.js";
import { planAnwenden, grundOk } from "../regeln.js";
import { pupitreLesen, DOMAENEN, reglerDeckel } from "../../../lesen/pupitre.js";
import GEN from "../../../lesen/pupitre.gen.json";
import { PUPITRE_STOPP_SCHALTER, pupitreStoppAn } from "../../schalter.js";

vi.setConfig({ testTimeout: 120000 });
const WURZEL = path.resolve(__dirname, "../../../../../..");
const AN = { "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:ereignis_1217": "an", "vernetzung:kette_1217": "an", ...Object.fromEntries(DOMAENEN.map((d) => [`vernetzung:wirkung_${d}_1217`, "an"])) };
const lesen = (stufen = {}, darf = true, autopilot = { plan: 3, geld: 2, verw: 4 }) => pupitreLesen({ gen: GEN, karte: AN, ablaufStufen: { stufen, darf }, autopilot, auftraege: [] });
const gruppe = (p, id) => p.domaenen.find((g) => g.id === id);
const nullen = (ids) => Object.fromEntries(ids.map((id) => [id, { stufe: 0, quelle: "eigen" }]));

describe("① AUS : rien ne change", () => {
  it("la clé : seul « an » allume", () => {
    expect(PUPITRE_STOPP_SCHALTER).toBe("planspiel:pupitre_stopp_1217");
    expect(pupitreStoppAn(() => false)).toBe(false);
    expect(pupitreStoppAn(() => { throw new Error("x"); })).toBe(false);
    expect(pupitreStoppAn((k) => k === PUPITRE_STOPP_SCHALTER)).toBe(true);
  });
  it("Steuerpult : même HTML sans la clé et clé AUS ; clé AN : « Stopp je Bereich »", () => {
    const p = lesen();
    const ohne = r(h(Pupitre, { start: p, profil: "chefin" }));
    expect(r(h(Pupitre, { start: p, profil: "chefin", stoppAn: () => false }))).toBe(ohne);
    expect(ohne).not.toContain("Stopp je Bereich");
    const an = r(h(Pupitre, { start: p, profil: "chefin", stoppAn: () => true }));
    expect(an).toContain("Stopp je Bereich");
    expect(an).not.toMatch(/<select/i);
  });
});

describe("② qui stoppe", () => {
  it("Geschäftsführung + darf : un bouton « Stopp » par Bereich (10), Lohn « kein Stopp nötig »", () => {
    const html = r(h(StoppLeiste, { pult: lesen(), profil: "chefin", porten: {}, neuLesen: async () => {} }));
    expect((html.match(/data-geste="pupitre-stopp"/g) || []).length).toBe(DOMAENEN.length);
    expect(html).toContain("kein Stopp nötig");
    expect(html).toContain("Ein Stopp hält neue Starts an; was schon gesendet ist, bleibt nachprüfbar.");
  });
  it("Administrator, autre profil, darf false : l'état se voit, aucun bouton", () => {
    for (const [profil, darf] of [["master", true], ["teamleiter", true], ["chefin", false]]) {
      const html = r(h(StoppLeiste, { pult: lesen({}, darf), profil, porten: {}, neuLesen: async () => {} }));
      expect(html).not.toContain("<button");
      expect(html).toContain(profil === "chefin" ? "der Server hat das Recht nicht bestätigt" : "Stoppen: nur die Geschäftsführung.");
      expect(html).toContain("läuft");
    }
  });
});

describe("③ le plan du Stopp", () => {
  it("chaque Ablauf réglable du Bereich à 0, la Selbstständigkeit à 1 ; jamais la paie", () => {
    const p = lesen();
    const g = gruppe(p, "plan");
    const plan = stoppPlan(g);
    const regelbar = g.ablaeufe.filter((a) => !a.paie && reglerDeckel(a) != null);
    expect(plan.ablaeufe.map((x) => x.id).sort()).toEqual(regelbar.map((a) => a.id).sort());
    expect(plan.ablaeufe.every((x) => x.nach === 0)).toBe(true);
    expect(plan.bereiche).toEqual([{ domaene: "plan", bereich: "planung", von: 3, nach: STOPP_BEREICH_STUFE }]);
    expect(stoppPlan({ id: "lohn", ablaeufe: p.lohn.ablaeufe })).toEqual({ bereiche: [], ablaeufe: [] });
    for (const a of p.lohn.ablaeufe) expect(stoppPlan(g).ablaeufe.some((x) => x.id === a.id)).toBe(false);
  });
  it("Geld : jamais la Selbstständigkeit (décision Lexoffice), ses Abläufe oui", () => {
    const g = gruppe(lesen(), "geld");
    const plan = stoppPlan(g);
    expect(plan.bereiche).toEqual([]);
    expect(plan.ablaeufe.length).toBe(g.ablaeufe.filter((a) => !a.paie).length);
  });
  it("état lu : läuft → teilweise → gestoppt ; un Bereich arrêté n'a plus rien à arrêter", () => {
    const ids = gruppe(lesen(), "plan").ablaeufe.filter((a) => !a.paie).map((a) => a.id);
    expect(stoppZustand(gruppe(lesen(), "plan")).zustand).toBe("laeuft");
    const teil = stoppZustand(gruppe(lesen(nullen(ids.slice(0, 2))), "plan"));
    expect([teil.zustand, teil.aus, teil.gesamt]).toEqual(["teilweise", 2, ids.length]);
    const ganz = gruppe(lesen(nullen(ids), true, { plan: 1 }), "plan");
    expect(stoppZustand(ganz).zustand).toBe("gestoppt");
    expect(stoppPlan(ganz)).toEqual({ bereiche: [], ablaeufe: [] });
    const html = r(h(StoppLeiste, { pult: lesen(nullen(ids), true, { plan: 1 }), profil: "chefin", porten: {}, neuLesen: async () => {} }));
    expect(html).toContain("Wieder starten");
  });
});

describe("④ Wieder starten", () => {
  it("dans la session : exactement les valeurs d'avant, ordre inverse", () => {
    const gemacht = [{ art: "bereich", domaene: "plan", bereich: "planung", vorher: 3, nach: 1 }, { art: "ablauf", id: "a1", titel: "A", vorher: 2, nach: 0 }, { art: "ablauf", id: "a2", titel: "B", vorher: null, nach: 0 }];
    const s = startPlan(null, gemacht);
    expect(s.genau).toBe(true);
    expect(s.plan).toEqual({ bereiche: [{ domaene: "plan", bereich: "planung", von: 1, nach: 3 }], ablaeufe: [{ id: "a1", titel: "A", von: 0, nach: 2 }] });
  });
  it("après rechargement : chaque Ablauf arrêté à son plafond, Bereich à 4 ; dit « nicht mehr bekannt »", () => {
    const ids = gruppe(lesen(), "plan").ablaeufe.filter((a) => !a.paie).map((a) => a.id);
    const g = gruppe(lesen(nullen(ids), true, { plan: 1 }), "plan");
    const s = startPlan(g, null);
    expect(s.genau).toBe(false);
    expect(s.plan.bereiche).toEqual([{ domaene: "plan", bereich: "planung", von: 1, nach: 4 }]);
    for (const x of s.plan.ablaeufe) expect(x.nach).toBe(reglerDeckel(g.ablaeufe.find((a) => a.id === x.id)));
    expect(startPlan(gruppe(lesen({}, true, { verw: 4 }), "verw"), null).plan.bereiche).toEqual([]);
  });
});

describe("⑤ exécution", () => {
  it("Grund « Stopp <Bereich>: … » toujours valide (3–300), même sans Grund saisi ; arrêt au premier refus", async () => {
    expect(stoppGrund("stopp", "Planung", "")).toBe("Stopp Planung:");
    expect(grundOk(stoppGrund("stopp", "Planung", ""))).toBe(true);
    expect(stoppGrund("start", "Planung", "x")).toBe("Wieder gestartet Planung: x");
    expect(stoppGrund("stopp", "P", "x".repeat(400)).length).toBe(300);
    const plan = { bereiche: [{ domaene: "plan", bereich: "planung", von: 3, nach: 1 }], ablaeufe: [{ id: "a1", von: 2, nach: 0 }, { id: "a2", von: 2, nach: 0 }] };
    const ruf = [];
    const porten = { bereich: async (a) => { ruf.push(["b", a]); return {}; }, ablauf: async (a) => { ruf.push(["a", a]); return a.ablauf === "a2" ? { fehler: true, code: "42501" } : { vorher: null }; } };
    const res = await planAnwenden(plan, stoppGrund("stopp", "Planung", ""), porten);
    expect(ruf).toEqual([["b", { bereich: "planung", stufe: 1 }], ["a", { ablauf: "a1", stufe: 0, grund: "Stopp Planung:" }], ["a", { ablauf: "a2", stufe: 0, grund: "Stopp Planung:" }]]);
    expect(res.fehler).toEqual({ code: "42501", art: "ablauf", id: "a2" });
    expect(res.gemacht.length).toBe(2);
  });
  it("aucune fonction serveur neuve, aucune migration ; écran : rem seulement", () => {
    for (const f of ["src/modules/planspiel1215/host/pupitre/stopp.js", "src/modules/planspiel1215/host/pupitre/StoppLeiste.jsx"]) {
      const t = fs.readFileSync(path.join(WURZEL, f), "utf8");
      expect(t).not.toMatch(/\.rpc\(|\.from\(|<select/);
    }
    expect([...STOPP_CSS.matchAll(/(\d*\.?\d+)px/g)].filter((m) => Number(m[1]) !== 1)).toEqual([]);
  });
});
