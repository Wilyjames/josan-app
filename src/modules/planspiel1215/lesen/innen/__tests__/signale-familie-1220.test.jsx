// ============================================================
//  PLANSPIEL · 20.12 — HOTFIX (ordres n°68/71, K-REVUE-7) : l'intérieur Signale (planspiel:innen_signale_1218) montrait la « familie » d'un
//  type de signal en CODE brut (kraftstoff_beleg, ln_woche, lv…, 15 types). Clé fix:planspiel_signale_familie_1220 :
//  AUS = l'octet d'avant (modèle et HTML identiques) ; AN = le libellé allemand de FAMILIEN (signale1216/signalPlan.js), sinon « keine ».
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import InnenAnsicht from "../ansicht/InnenAnsicht.jsx";
import { SIGNALE as PLAN, FAMILIEN } from "../../../../signale1216/signalPlan.js";
import { lesenInnenSignale, SIGNALE_FAMILIE_SCHALTER, signaleFamilieAn, familieText, PLAN_OHNE_PAIE } from "../signale.js";

const HEUTE = "2026-12-18";
const RECHTE = ["lage", "msgs"];
const PROFILE = ["chefin", "master", "teamleiter", "einsatzleiter", "verwaltung"];
const KARTE0 = { "concept:signale_v2_1216": "an" };
const meldungen = () => [{ id: "n1", typ: "kraftstoff_anfrage", an: "dispo:kraftstoff", created_at: "2026-12-18T07:00:00Z" }];
const lesen = (karte, p) => lesenInnenSignale({ karte, meldungen: meldungen(), mitarbeiter: [] }, { profil: p, heute: HEUTE, rechte: RECHTE });
const html = (innen) => renderToStaticMarkup(h(InnenAnsicht, { innen }));
const typen = (r) => r.objekte.filter((o) => o.art === "signaltyp");
const CODE = /^[a-z]+(_[a-z]+)+$/;   // minuscules avec tiret bas

describe("fix:planspiel_signale_familie_1220", () => {
  it("la clé : seulement « an » ; absente, « aus », illisible → AUS", () => {
    expect(SIGNALE_FAMILIE_SCHALTER).toBe("fix:planspiel_signale_familie_1220");
    expect(signaleFamilieAn({ [SIGNALE_FAMILIE_SCHALTER]: "an" })).toBe(true);
    for (const k of [null, undefined, {}, { [SIGNALE_FAMILIE_SCHALTER]: "aus" }, { [SIGNALE_FAMILIE_SCHALTER]: true }]) expect(signaleFamilieAn(k)).toBe(false);
  });

  it("les familles du catalogue : 15 types portent un code, tous connus de FAMILIEN", () => {
    const mitFamilie = PLAN.filter((s) => s.familie);
    expect(mitFamilie.length).toBe(15);
    for (const s of mitFamilie) expect(Object.keys(FAMILIEN), s.typ).toContain(s.familie);
  });

  it("AUS = hier, à l'octet : même modèle et même HTML qu'avec une carte sans la clé (5 profils) ; le code brut y est (contre-épreuve)", () => {
    let codes = 0;
    for (const p of PROFILE) {
      const a = lesen(KARTE0, p), b = lesen({ ...KARTE0, [SIGNALE_FAMILIE_SCHALTER]: "aus" }, p);
      expect(b).toEqual(a);
      expect(html(b)).toBe(html(a));
      for (const o of typen(a)) { const s = PLAN_OHNE_PAIE.find((x) => `signaltyp:${x.typ}` === o.id); expect(o.werte.familie, o.id).toBe(s.familie || "keine"); if (s.familie) codes += 1; }
    }
    expect(codes).toBeGreaterThan(0);
  });

  it("AN : jede « familie » est le libellé allemand de FAMILIEN, sinon « keine » — aucune valeur en forme de code ; le reste est inchangé", () => {
    const erlaubt = new Set([...Object.values(FAMILIEN), "keine"]);
    let n = 0, mitLabel = 0;
    for (const p of PROFILE) {
      const a = lesen(KARTE0, p), b = lesen({ ...KARTE0, [SIGNALE_FAMILIE_SCHALTER]: "an" }, p);
      expect(typen(b).length).toBe(typen(a).length);
      for (const o of typen(b)) {
        const s = PLAN_OHNE_PAIE.find((x) => `signaltyp:${x.typ}` === o.id);
        const f = o.werte.familie;
        expect(erlaubt.has(f), `${o.id} ${f}`).toBe(true);
        expect(CODE.test(f), `${o.id} ${f}`).toBe(false);
        expect(f, o.id).not.toBe("lv");
        expect(f, o.id).toBe(s.familie ? FAMILIEN[s.familie] : "keine");
        if (s.familie) mitLabel += 1;
        n += 1;
      }
      // seule la valeur « familie » change
      const ohneF = (r) => ({ ...r, objekte: r.objekte.map((o) => (o.art === "signaltyp" ? { ...o, werte: { ...o.werte, familie: "" } } : o)) });
      expect(ohneF(b)).toEqual(ohneF(a));
      const t = html(b).replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]*>/g, " ");
      for (const code of Object.keys(FAMILIEN)) if (CODE.test(code)) expect(t, `${p} ${code}`).not.toContain(code);
    }
    expect(n).toBeGreaterThan(50);
    expect(mitLabel).toBeGreaterThan(0);
    expect(familieText("kraftstoff_beleg", true)).toBe("Kraftstoff und Beleg");
    expect(familieText("lv", true)).toBe("Leistungsverzeichnis");
    expect(familieText("", true)).toBe("keine");
    expect(familieText("unbekannt_xyz", true)).toBe("keine");
    expect(familieText("kraftstoff_beleg", false)).toBe("kraftstoff_beleg");
  });
});
