// ============================================================
//  PUPITRE 1217 · STOPP JE BEREICH (clé planspiel:pupitre_stopp_1217) — banc client (LOT 5 : Stopp dur, serveur).
//   ① AUS : le Steuerpult d'avant à l'octet (rendu) ;
//   ② qui stoppe : la Geschäftsführung seule (profil + darf du serveur) ; Lohn « kein Stopp nötig » ;
//   ③ la lecture du serveur (zwilling_bereich_stopp_lesen) ; refus → « nicht gemessen », jamais un état inventé ;
//   ④ les portes : zwilling_bereich_stopp_setzen / _aufheben / _lesen, nommées en clair, présentes dans les migrations ;
//      aucune ligne de réglage écrite par le Stopp (plus d'appel zwilling_ablauf_stufe_setzen).
//  Le serveur est prouvé par src/lib/vernetzung/__tests__/bereich-stopp-pglite.test.js. DONNÉES INVENTÉES, aucun nom.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import Pupitre from "../Pupitre.jsx";
import StoppLeiste, { STOPP_CSS } from "../StoppLeiste.jsx";
import { STOPP_BEREICHE, stoppAus, stoppGrund, seitText } from "../stopp.js";
import { pultPorten } from "../../../../zwillingRegler/vernetzung/pultPorten.js";
import { pupitreLesen, DOMAENEN } from "../../../lesen/pupitre.js";
import GEN from "../../../lesen/pupitre.gen.json";
import { PUPITRE_STOPP_SCHALTER, pupitreStoppAn } from "../../schalter.js";

vi.setConfig({ testTimeout: 120000 });
const WURZEL = path.resolve(__dirname, "../../../../../..");
const AN = { "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:kette_1217": "an", ...Object.fromEntries(DOMAENEN.map((d) => [`vernetzung:wirkung_${d}_1217`, "an"])) };
const pult = () => pupitreLesen({ gen: GEN, karte: AN, ablaufStufen: { stufen: {}, darf: true }, autopilot: { plan: 3 }, auftraege: [] });
const LESEN = { an: true, gestoppt: { plan: { seit: "2026-12-18T13:05:00Z", grund: "Banc" } }, darf: true };
const leiste = (profil, start = LESEN) => r(h(StoppLeiste, { pult: pult(), profil, start, porten: {}, neuLesen: async () => {} }));

describe("① AUS : rien ne change", () => {
  it("la clé : seul « an » allume", () => {
    expect(PUPITRE_STOPP_SCHALTER).toBe("planspiel:pupitre_stopp_1217");
    expect(pupitreStoppAn(() => false)).toBe(false);
    expect(pupitreStoppAn(() => { throw new Error("x"); })).toBe(false);
    expect(pupitreStoppAn((k) => k === PUPITRE_STOPP_SCHALTER)).toBe(true);
  });
  it("Steuerpult : même HTML sans la clé et clé AUS ; clé AN : « Stopp je Bereich »", () => {
    const p = pult();
    const ohne = r(h(Pupitre, { start: p, profil: "chefin" }));
    expect(r(h(Pupitre, { start: p, profil: "chefin", stoppAn: () => false }))).toBe(ohne);
    expect(ohne).not.toContain("Stopp je Bereich");
    expect(r(h(Pupitre, { start: p, profil: "chefin", stoppAn: () => true, stoppPorten: { stoppLesen: async () => LESEN } }))).toContain("Stopp je Bereich");
  });
});

describe("② qui stoppe", () => {
  it("Geschäftsführung + darf : 9 « Stopp », 1 « Wieder starten » (Planung, avec l'heure de Berlin), Lohn « kein Stopp nötig »", () => {
    const html = leiste("chefin");
    expect((html.match(/data-geste="pupitre-stopp"/g) || []).length).toBe(STOPP_BEREICHE.length - 1);
    expect((html.match(/data-geste="pupitre-start"/g) || []).length).toBe(1);
    expect(html).toContain('data-bereich="plan" data-zustand="gestoppt"');
    expect(html).toContain("seit 18.12., 14:05");
    expect(html).toContain("kein Stopp nötig");
    expect(html).not.toMatch(/<select/i);
  });
  it("Administrator, autre profil, darf false : l'état se voit, aucun bouton", () => {
    for (const [profil, start] of [["master", LESEN], ["teamleiter", LESEN], ["chefin", { ...LESEN, darf: false }]]) {
      const html = leiste(profil, start);
      expect(html).not.toContain("<button");
      expect(html).toContain("gestoppt");
      expect(html).toContain(profil === "chefin" ? "der Server hat das Recht nicht bestätigt" : "Stoppen: nur die Geschäftsführung.");
    }
  });
});

describe("③ la lecture", () => {
  it("refus du serveur ou réponse vide → « nicht gemessen », aucun bouton", () => {
    for (const x of [null, { fehler: true, code: "55000" }, {}]) {
      expect(stoppAus(x).gelesen).toBe(false);
      const html = leiste("chefin", x || { fehler: true });
      expect(html).toContain("Stopp je Bereich: nicht gemessen");
      expect(html).not.toContain("<button");
    }
    expect([...stoppAus({ gestoppt: { plan: {}, lohn: {}, x: {} }, darf: true }).gestoppt]).toEqual(["plan"]);
  });
  it("Grund facultatif, toujours ≤ 300 ; heure de Berlin", () => {
    expect(stoppGrund("stopp", "Planung", "")).toBe("Stopp Planung:");
    expect(stoppGrund("start", "Planung", "x")).toBe("Wieder gestartet Planung: x");
    expect(stoppGrund("stopp", "P", "x".repeat(400)).length).toBe(300);
    expect(seitText("2026-07-01T10:00:00Z")).toBe("seit 01.07., 12:00");
    expect(seitText(null)).toBe("");
  });
});

describe("④ les portes", () => {
  it("lesen / setzen / aufheben : les trois fonctions du LOT 5, arguments p_domaene / p_grund", async () => {
    const stopp = vi.fn(async (n, a) => ({ n, a }));
    const P = pultPorten({ stopp, selbst: { setzen: async () => ({}) }, nachher: async () => {} });
    await P.stoppLesen(); await P.stoppSetzen({ bereich: "plan", grund: "Stopp Planung:" }); await P.stoppAufheben({ bereich: "plan", grund: "" });
    expect(stopp.mock.calls).toEqual([["lesen", {}], ["setzen", { p_domaene: "plan", p_grund: "Stopp Planung:" }], ["aufheben", { p_domaene: "plan", p_grund: null }]]);
    const src = fs.readFileSync(path.join(WURZEL, "src/modules/zwillingRegler/vernetzung/pultPorten.js"), "utf8");
    const mig = fs.readFileSync(path.join(WURZEL, "supabase/migrations/20261218450000_bereich_stopp.sql"), "utf8");
    for (const n of ["zwilling_bereich_stopp_lesen", "zwilling_bereich_stopp_setzen", "zwilling_bereich_stopp_aufheben"]) {
      expect(src).toContain(`.rpc("${n}"`);
      expect(mig).toMatch(new RegExp(`function public\\.${n}\\(`));
    }
  });
  it("le Stopp n'écrit aucune ligne de réglage ; écran : rem seulement, aucune liste déroulante", () => {
    for (const f of ["src/modules/planspiel1215/host/pupitre/stopp.js", "src/modules/planspiel1215/host/pupitre/StoppLeiste.jsx"]) {
      const t = fs.readFileSync(path.join(WURZEL, f), "utf8");
      expect(t).not.toMatch(/\.rpc\(|\.from\(|<select|planAnwenden|ablauf_stufe_setzen/);
    }
    expect([...STOPP_CSS.matchAll(/(\d*\.?\d+)px/g)].filter((m) => Number(m[1]) !== 1)).toEqual([]);
  });
});
