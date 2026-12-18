// ============================================================
//  V2 · ÉCRAN ZEIT · banc ecran-zeit-1219 (compte 2, C2-ECRAN-ZEIT, lot 25) — concept 13.1, concept 13.2, concept 13.5.
//  ① 13.1 Bezugszeit permanente, en Europe/Berlin, à chaque horizon ; à 30 Tage plan / Entwurf / Annahme à part.
//  ② 13.2 les quatre dates d'un fait ; une date absente → « nicht gelesen ».
//  ③ 13.5 prévision juste : chaque cible à sa maturité, correction tardive à part, sinon « nicht gemessen ».
//  ④ clés AUS (absentes, « aus », « AN », « true », vide, « ein », une seule des deux) : l'hôte rend EXACTEMENT ce qu'il
//    rendait (même élément, même HTML de V2LageKopf) ; données réelles : rien d'inventé.
//  ⑤ gardes : pas de <select>, pas de px hors 1px, « Std. » jamais « h », aucun import paie ni supabase.
//  Données INVENTÉES (copie 17.2), aucune personne réelle.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { berlinMinuten } from "../../../kern/zeit.js";
import { V2_ECRAN_LAGE } from "../../schalter.js";
import { V2LageKopf } from "../../V2LageKopf.jsx";
import { V2_ECRAN_ZEIT, v2ZeitAn, v2ZeitDazu, zeitModell, ZeitAnsicht, SICHTEN } from "../V2ZeitBand.jsx";
import { ZEIT_KOPIE_JETZT } from "../kopie.js";

const HIER = path.resolve(__dirname, "..");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const GENAU = "concept:v2_zeit_genau_1219";
const ZEIT_AN = { [V2_ECRAN_ZEIT]: "an", [GENAU]: "an" };
const LAGE_P = { daten: null, faelle: [], heute: "2026-12-14" };
const J = ZEIT_KOPIE_JETZT;

describe("concept 13.1 — Bezugszeit permanente (Europe/Berlin)", () => {
  it("l'instant de la copie est lu en heure de Berlin (lundi 14.12.2026, 18:00)", () => {
    expect(J).toBe(berlinMinuten("2026-12-14", "18:00"));
    expect(zeitModell({ jetzt: J }).leiste.text).toBe("Aktueller Stand · Bezugszeit Mo 14.12.2026 18:00 (Europe/Berlin)");
  });
  it("chaque vue : son art, son horizon, sa date Berlin, et hors présent le rappel « neu gelesen »", () => {
    const z = Object.fromEntries(SICHTEN.map((s) => [s.key, zeitModell({ jetzt: J, sicht: s.key }).leiste]));
    expect(Object.fromEntries(Object.entries(z).map(([k, l]) => [k, [l.art, l.horizont]]))).toEqual({
      rueck7: ["rueckblick", "vergangen"], jetzt: ["jetzt", "jetzt"], "24h": ["vorausschau", "24h"],
      "7t": ["vorausschau", "7t"], "30t": ["vorausschau", "30t"], "90t": ["vorausschau", "90t"] });
    expect(z.rueck7.text).toBe("Rückblick · Bezugszeit Mo 07.12.2026 18:00 (Europe/Berlin)");
    expect(z["90t"].text).toBe("Vorausschau · Bezugszeit So 14.03.2027 18:00 (Europe/Berlin)");
    expect(z.jetzt.ausfuehrung.hinweis).toBe(null);
    expect(z["7t"].ausfuehrung.hinweis).toBe("Vor jeder Ausführung wird der heutige Stand neu gelesen.");
  });
  it("à 30 Tage : veröffentlichter Plan, Planentwurf, Annahme à part, « nicht gemessen » sans lecture ; ailleurs absent", () => {
    expect(zeitModell({ jetzt: J, sicht: "30t" }).plan.zeilen.map((z) => z.text)).toEqual(["veröffentlichter Plan: nicht gemessen", "Planentwurf: nicht gemessen", "Annahme: nicht gemessen"]);
    expect(zeitModell({ jetzt: J, sicht: "7t" }).plan).toBe(null);
    const html = r(h(ZeitAnsicht, { jetzt: J, startSicht: "30t" }));
    expect(html).toContain('data-v2z-plan=""');
    expect(html).toContain("Planentwurf: nicht gemessen");
  });
  it("la bande est collée en haut (sticky), annoncée (role status), avec les 6 boutons aria-pressed", () => {
    const html = r(h(ZeitAnsicht, { jetzt: J }));
    expect(html).toMatch(/\.v2z-band\{position:sticky;top:0/);
    expect(html).toContain('role="status"');
    expect((html.match(/data-geste="v2z-sicht"/g) || []).length).toBe(6);
    expect((html.match(/<button[^>]*aria-pressed="true"/g) || []).length).toBe(1);
    expect(html).toMatch(/aria-pressed="true"[^>]*data-sicht="jetzt"/);
  });
});

describe("concept 13.2 — les quatre dates d'un fait", () => {
  it("fait complet : quatre dates en Berlin ; fait incomplet : Meldung et Letzte Prüfung « nicht gelesen »", () => {
    const f = zeitModell({ jetzt: J }).fakten;
    expect(f[0].daten.map((d) => d.text)).toEqual(["Wirkung: Mo 14.12.2026 22:30", "Meldung: Mo 14.12.2026 15:10", "Eingang bei Josan: Mo 14.12.2026 15:40", "Letzte Prüfung: Mo 14.12.2026 17:05"]);
    expect(f[1].daten.map((d) => d.text)).toEqual(["Wirkung: Fr 11.12.2026 06:00", "Meldung: nicht gelesen", "Eingang bei Josan: Mo 14.12.2026 09:20", "Letzte Prüfung: nicht gelesen"]);
    const html = r(h(ZeitAnsicht, { jetzt: J }));
    expect((html.match(/<p[^>]*data-gelesen="nein"/g) || []).length).toBe(2);
  });
});

describe("concept 13.5 — prévision juste", () => {
  it("Plan et Durchführung à leur Stichtag, correction tardive à part, LN pas encore mûr ; écarts jamais additionnés", () => {
    const p = zeitModell({ jetzt: J }).prog;
    expect(p.ziele.map((z) => [z.ziel, z.stand, z.text])).toEqual([
      ["plan", "gemessen", "Plan, später neu gelesen: −4 Std. · Stichtag 14.12.2026"],
      ["durchfuehrung", "gemessen", "Durchführung festgestellt: −10 Std. · Stichtag 14.12.2026"],
      ["nachweis", "nicht_reif", "LN akzeptiert: erster Vergleich möglich am 21.12.2026"],
    ]);
    expect(p.ziele[1].spaeter.map((s) => s.text)).toEqual(["Korrektur 91,5 Std. · eingegangen Mo 14.12.2026 16:30"]);
    expect(p.dokumentLuecke.text).toBe("Dokumentationslücke nicht gemessen");
    const html = r(h(ZeitAnsicht, { jetzt: J }));
    expect(html).toContain("Korrektur 91,5 Std.");
    expect(html).not.toMatch(/Summe|insgesamt|gesamt/i);
  });
  it("une semaine plus tard, LN mûr mais sans valeur : « nicht gemessen », jamais 0", () => {
    const p = zeitModell({ jetzt: berlinMinuten("2026-12-21", "08:00") }).prog;
    expect(p.ziele[2].text).toBe("LN akzeptiert: nicht gemessen");
    expect(p.ziele[1].text).toBe("Durchführung festgestellt: −10 Std. · Stichtag 14.12.2026");
  });
  it("données réelles : ni fait ni prévision inventés", () => {
    const m = zeitModell({ jetzt: J, kopie: false });
    expect([m.fakten, m.prog]).toEqual([[], null]);
    const html = r(h(ZeitAnsicht, { jetzt: J, kopie: false }));
    expect(html).toContain("Fakten: nicht gelesen");
    expect(html).toContain("Prognose: nicht gemessen");
  });
});

describe("clés : AUS = hôte identique", () => {
  const AUS = [undefined, "aus", "AN", "true", "", "ein"];
  it("une seule des deux clés, ou aucune, ou toute valeur ≠ « an » : AUS, l'élément rendu tel quel", () => {
    const el = h("div", { id: "hote" });
    for (const v of AUS) {
      for (const k of [{ [V2_ECRAN_ZEIT]: v, [GENAU]: "an" }, { [V2_ECRAN_ZEIT]: "an", [GENAU]: v }]) {
        karte(k); expect(v2ZeitAn()).toBe(false); expect(v2ZeitDazu(el)).toBe(el);
      }
    }
    schalterLeserSetzen(() => { throw new Error("Karte kaputt"); });
    expect(v2ZeitDazu(el)).toBe(el);
  });
  it("V2LageKopf clé zeit AUS : même HTML qu'avec la seule clé de la Lage (aucun nœud zeit)", () => {
    karte({ [V2_ECRAN_LAGE]: "an" });
    const vorher = r(h(V2LageKopf, LAGE_P));
    for (const v of ["aus", "AN", ""]) {
      karte({ [V2_ECRAN_LAGE]: "an", [V2_ECRAN_ZEIT]: v, [GENAU]: "an" });
      expect(r(h(V2LageKopf, LAGE_P))).toBe(vorher);
    }
    expect(vorher).not.toContain("v2.zeit");
    karte({}); expect(r(h(V2LageKopf, LAGE_P))).toBe("");
  });
  it("clés AN : la bande au-dessus de la Lage, puis la Lage elle-même inchangée", () => {
    karte({ [V2_ECRAN_LAGE]: "an" });
    const lage = r(h(V2LageKopf, LAGE_P));
    karte({ [V2_ECRAN_LAGE]: "an", ...ZEIT_AN });
    const html = r(h(V2LageKopf, LAGE_P));
    expect(html.slice(0, html.indexOf(">"))).toContain('data-anker="v2.zeit"');
    expect(html.endsWith(lage)).toBe(true);
    expect(html).toContain("Bezugszeit Mo 14.12.2026 18:00 (Europe/Berlin)");
    karte({ ...ZEIT_AN }); expect(r(h(V2LageKopf, LAGE_P))).toBe("");
  });
});

describe("gardes d'interface et de paie", () => {
  const dateien = ["V2ZeitBand.jsx", "kopie.js"].map((f) => fs.readFileSync(path.join(HIER, f), "utf8"));
  it("pas de <select>, pas de px hors 1px, « Std. » jamais « h », aucun import paie ni supabase", () => {
    const html = r(h(ZeitAnsicht, { jetzt: J, startSicht: "30t" })) + r(h(ZeitAnsicht, { jetzt: J, kopie: false }));
    for (const t of [...dateien, html]) {
      expect(t).not.toMatch(/<select/i);
      expect(t.replace(/(^|[^\d.])1px/g, "")).not.toMatch(/\d(\.\d+)?px/);
      expect(t).not.toMatch(/lohn|woche\.js|supabase|Abwesenheit/i);
    }
    const text = html.replace(/<style>[^<]*<\/style>/g, "").replace(/<[^>]*>/g, " ");   // le texte visible seulement
    expect(text).not.toMatch(/\d\s?h\b/);
    expect(text).toContain("24 Std.");
  });
});
