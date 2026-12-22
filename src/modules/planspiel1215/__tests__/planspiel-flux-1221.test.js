// PLANSPIEL FLUX 21.12 — les flux réels de la ville (host/fluss1221.js, p3-karte.js flussTakt) : rien d'inventé, Lohn jamais,
// accesseur non énumérable sur PL_APP, rien sans lecture, rien en mouvement réduit.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { flussAus, flussAnlegen, netzFluesse, drahtFluesse, katalogFluesse, schrittProfil } from "../host/fluss1221.js";
import V2 from "../lesen/ablaeufeV2_1216.gen.json";
import D1 from "../../../lib/zwilling/draht-entscheidungen-20261128.json";

const JETZT = Date.parse("2026-12-21T12:00:00Z");
const iso = (h) => new Date(JETZT - h * 3600000).toISOString();
const A = V2.ablaeufe.find((a) => !/lohn/.test(a.id) && a.schritte.length > 2 && a.schritte.every((s) => s.profil === "einsatzleiter"));

describe("FLUX 21.12 · host/fluss1221.js", () => {
  it("① le catalogue 1217 : 700 Abläufe, des suites d'un domaine à l'autre, jamais Lohn", () => {
    const k = katalogFluesse();
    expect(k.ablaeufe).toBe(700);
    expect(k.folgen.length).toBeGreaterThan(5);
    for (const w of [...k.folgen, ...k.signale]) { expect(w.von).not.toBe("d:lohn"); expect(w.nach).not.toBe("d:lohn"); expect(w.nach).not.toBe("lohn"); expect(w.von).not.toBe(w.nach); expect(w.n).toBeGreaterThan(0); }
  });
  it("② le Verlauf du Netz : pas lu → null ; lu → trajets datés, triés, dans la fenêtre, d'un profil à l'autre", () => {
    expect(netzFluesse(null, { jetzt: JETZT })).toBe(null);
    expect(netzFluesse({ fehler: "x" }, { jetzt: JETZT })).toBe(null);
    expect(netzFluesse({ vorgaenge: [] }, { jetzt: JETZT }).ereignisse).toEqual([]);
    const N = netzFluesse({ vorgaenge: [
      { ablauf_id: A.id, nr: 1, signal: "s", eroeffnet_am: iso(5), stand: "geschlossen", geschlossen_am: iso(2) },
      { ablauf_id: A.id, nr: 1, signal: "s", eroeffnet_am: iso(24 * 9), stand: "offen" },          // hors des 7 jours
      { ablauf_id: A.id, nr: 1, signal: "lohn_x", eroeffnet_am: iso(3), stand: "offen" } ],         // signal protégé
    aktionen: [{ ablauf_id: A.id, nr: 2, erledigt_am: iso(1), simuliert: false }, { ablauf_id: A.id, nr: 2, erledigt_am: iso(1), simuliert: true }],
    vorschlaege: [{ ablauf_id: A.id, nr: 1, quelle: "q", erstellt_am: iso(6) }] }, { jetzt: JETZT });
    expect(N.ereignisse.map((e) => e.art)).toEqual(["vorschlag", "vorgang", "erledigt", "aktion"]);
    expect(N.ereignisse.every((e, i, l) => !i || l[i - 1].t <= e.t)).toBe(true);
    const [, auf, zu] = N.ereignisse;
    expect(auf.von).toBe("@netz"); expect(auf.nach).toBe(schrittProfil(A.id, 1));
    expect(zu.von).toBe(schrittProfil(A.id, 1)); expect(zu.nach).toBe("@gedaechtnis"); expect(zu.name).toBe(A.name);
    // ancien catalogue (correspondance 1216) : le pas fermé passe au profil du pas suivant
    const W = netzFluesse({ vorgaenge: [{ ablauf_id: "schicht_tausch", nr: 1, signal: "s", eroeffnet_am: iso(4), stand: "geschlossen", geschlossen_am: iso(3) }] }, { jetzt: JETZT });
    expect(W.ereignisse.map((e) => [e.von, e.nach])).toEqual([["@netz", "einsatzleiter"], ["einsatzleiter", "fuhrpark"]]);
  });
  it("③ Lohn : un pas tenu par la paie ne circule jamais", () => {
    const L = V2.ablaeufe.find((a) => /lohn/.test(a.id));
    const N = netzFluesse({ vorgaenge: [{ ablauf_id: "abwesenheit_ersatz", nr: 4, signal: "s", eroeffnet_am: iso(1), stand: "offen" }, { ablauf_id: L.id, nr: 1, signal: "s", eroeffnet_am: iso(1), stand: "offen" }],
      aktionen: [{ ablauf_id: "abwesenheit_ersatz", nr: 1, erledigt_am: iso(1) }] }, { jetzt: JETZT });
    expect(N.ereignisse).toEqual([]);
    expect(schrittProfil("abwesenheit_ersatz", 4)).toBe("lohn");
  });
  it("④ Drähte : décisions pas lues → null ; lues → vivants (ja et Stufe ≥ 1) en fils agrégés", () => {
    expect(drahtFluesse({})).toBe(null);
    const zeilen = Object.entries(D1.entscheidungen).map(([draht_id, v]) => ({ draht_id, entscheidung: v.entscheidung, stufe: v.stufe }));
    const d = drahtFluesse({ draehte: zeilen, karte: {} });
    const attendu = zeilen.filter((z) => z.entscheidung === "ja" && Number(z.stufe) >= 1).length;
    expect(d.lebend).toBeLessThanOrEqual(attendu); expect(d.lebend).toBeGreaterThan(100);
    expect(d.wege.length).toBeGreaterThan(5);
    for (const w of d.wege) { expect(w.von).not.toBe("lohn"); expect(w.nach).not.toBe("lohn"); expect(w.von).not.toBe(w.nach); }
  });
  it("⑤ flussAnlegen : accesseur NON énumérable, Object.keys(PL_APP) inchangé, recalculé seulement à une nouvelle lecture", () => {
    const app = { profil: "chefin", leitung: true }, avant = Object.keys(app);
    flussAnlegen(app, () => JETZT);
    expect(Object.keys(app)).toEqual(avant);
    expect(app.fluss.netz).toBe(null); expect(app.fluss.draehte).toBe(null); expect(app.fluss.katalog.ablaeufe).toBe(700);
    const f1 = app.fluss; expect(app.fluss).toBe(f1);
    Object.defineProperty(app, "_q", { value: { netzVerlauf: { vorgaenge: [] } }, enumerable: false, writable: true });
    expect(app.fluss).not.toBe(f1); expect(app.fluss.netz.ereignisse).toEqual([]);
    expect(flussAus(null, { jetzt: JETZT }).netz).toBe(null);
  });
  it("⑥ la ville : les flux tournent seulement quand elle vit (décor), jamais en mouvement réduit ; rien hors app", () => {
    const p3 = fs.readFileSync("docs/planspiel-1215/plan/p3-karte.js", "utf8"), p1b = fs.readFileSync("docs/planspiel-1215/plan/p1b-app.js", "utf8");
    expect(p3).toMatch(/\n    if \(dekor\) flussTakt\(dt\);/);
    expect((p3.match(/flussTakt\(/g) || []).length).toBe(2);   // définie une fois, appelée une fois (dans la branche décor)
    expect(p1b).toMatch(/PL\.appFluss = \(\) => \{ const A = APP\(\); if \(!A\) return null;/);
    expect(p1b).toMatch(/if \(s === "lohn" \|\| s === "d:lohn"\) return null;/);
    const gen = fs.readFileSync("src/modules/planspiel1215/host/planspiel.gen.js", "utf8");
    expect(gen).toContain("function flussTakt(dt)");
  });
  it("⑦ par dimension (Chef 21.12) : 7 dimensions, « Alle », une seule, plusieurs ; des boutons (jamais <select>) ; posé par spaet.js", () => {
    const p3 = fs.readFileSync("docs/planspiel-1215/plan/p3-karte.js", "utf8"), sp = fs.readFileSync("src/modules/planspiel1215/host/spaet.js", "utf8");
    const dims = [...p3.matchAll(/\{ k: "([a-z]+)", gruppe: "(linie|punkt)"/g)].map((m) => m[1]);
    expect(dims).toEqual(["draht", "folge", "signal", "vorschlag", "vorgang", "erledigt", "aktion"]);
    expect(p3).toContain('if (k === "alle") FL_DIM.forEach((d) => FL_AN.add(d.k));');
    expect(p3).toContain("else if (FL_AN.size === FL_DIM.length) { FL_AN.clear(); FL_AN.add(k); }");
    expect(p3).toContain('if (!FL_AN.has(e.art)) g.classList.add("fluss-leise");');   // en sourdine, pas cachée
    expect(p3).toContain('localStorage.setItem(FL_SPEICHER, JSON.stringify([...FL_AN]))');
    expect(p3).not.toMatch(/<select/);
    expect(sp).toContain("export const appDatenLaden = (app, ...r) => passationNach(app, datenLaden0(engagementAnlegen(flussAnlegen(app)), ...r));");   // la ligne entière : engagementAnlegen (planspiel:konzept_engagement_1221) autour du flux, passationNach (planspiel:ville_passation_1222 ; AUS : la promesse telle quelle) autour de la lecture
  });
});
