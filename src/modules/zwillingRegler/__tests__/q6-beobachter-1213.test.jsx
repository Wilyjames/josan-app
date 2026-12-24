// ============================================================
//  Z1 · Q6 ligne 168 (13.12.2026) — BANC DE L'OBSERVATEUR (q6/beobachter.js, q6/Beobachter.jsx ; clé zwilling:q6_konzept_1213).
//   ① la règle : Schätzung = gemessen + belegt + unterwegs × quote ; la quote vient des Schichten mûres ; les heures
//      überfällig comptent comme manquantes ; la fourchette encadre l'estimation ;
//   ② sans base, aucun chiffre : trop peu de Schichten mûres, temps mort non mesuré, source non lue ; sans constat lu
//      mais avec LN : borne basse seulement ; rien d'échu : rien ;
//   ③ à l'écran (Kette premium, monde de HF1) : clé éteinte → rien ; allumée → le bloc une fois, « geschätzt » sur chaque
//      chiffre estimé, et le reste de la vue identique (l'estimation n'entre ni dans la Lücke ni dans le goulot) ;
//   ④ paie : ni « Freigegeben » estimé, ni lecture d'une donnée de paie.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { beobachterSchaetzen, BEOBACHTER_MINDEST } from "../q6/beobachter.js";
import * as W from "./hotfix-kette-1213.welt.js";

vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const JETZT = "2026-12-13T12:00:00.000Z";
const vor = (stunden) => new Date(Date.parse(JETZT) - stunden * 3600000).toISOString();
let nr = 0;
const s = (alterH, { durch = false, ln = false, durchNach = null, lnNach = null, std = 8, bestaetigt = true } = {}) => {
  nr += 1;
  const ende = vor(alterH);
  return { id: `s${nr}`, ende, stunden: std, geplant: true, bestaetigt, weekTag: "2026-12-07", block: nr, tag: 0,
    durchgefuehrt: durch, durchTs: durch ? new Date(Date.parse(ende) + (durchNach ?? 2) * 3600000).toISOString() : null,
    ln: ln ? { st: "eingegangen", ts: new Date(Date.parse(ende) + (lnNach ?? 10) * 3600000).toISOString(), pruefTs: null } : null };
};

describe("① la règle de l'observateur", () => {
  it("Durchgeführt : gemessen + unterwegs × quote, überfällig manquant, fourchette", () => {
    // 10 Schichten mûres (≥ 100 h) : 9 constatées vite, 1 jamais (überfällig) ; 2 jeunes (1 h) sans constat
    const liste = [...Array.from({ length: 9 }, () => s(100, { durch: true, durchNach: 3 })), s(100), s(1), s(1)];
    const b = beobachterSchaetzen(liste, { jetzt: JETZT, gelesen: { durch: true, ln: false } });
    const z = b.zeilen[0];
    expect(z.glied).toBe(4);
    expect(z.methode).toBe("totzeit");
    expect(z.geschaetzt).toBe(true);
    expect(z.gemessenH).toBe(72);
    expect(z.totzeitH).toBe(3);
    expect(z.unterwegsH).toBe(16);
    expect(z.ueberfaelligH).toBe(8);
    expect(z.n).toBe(10);
    expect(z.quote).toBe(0.9);
    expect(z.schaetzungH).toBe(86.4);
    expect(z.spanne).toEqual([72, 88]);
    expect(z.schaetzungH).toBeGreaterThanOrEqual(z.spanne[0]);
    expect(z.schaetzungH).toBeLessThanOrEqual(z.spanne[1]);
  });

  it("un LN sans constat prouve la Schicht (belegt), compté entier, et la quote le reconnaît", () => {
    const liste = [...Array.from({ length: 8 }, () => s(200, { durch: true, ln: true })), s(200, { ln: true }), s(150, { ln: true, lnNach: 1 }), s(0.5)];
    const z = beobachterSchaetzen(liste, { jetzt: JETZT, gelesen: { durch: true, ln: true } }).zeilen[0];
    expect(z.belegtH).toBe(16);
    expect(z.quote).toBe(1);
    expect(z.schaetzungH).toBe(64 + 16 + 8);
  });

  it("LN eingegangen : même règle sur le temps mort des LN ; un LN abgelehnt ne compte pas", () => {
    const liste = [...Array.from({ length: 8 }, () => s(300, { durch: true, ln: true, lnNach: 20 })), s(300, { durch: true }), s(5, { durch: true })];
    liste[0].ln.st = "abgelehnt";
    const z = beobachterSchaetzen(liste, { jetzt: JETZT, gelesen: { durch: true, ln: true } }).zeilen[1];
    expect(z.glied).toBe(5);
    expect(z.methode).toBe("totzeit");
    expect(z.gemessenH).toBe(56);
    expect(z.unterwegsH).toBe(8);
    expect(z.quote).toBe(Math.round((7 / 9) * 1000) / 1000);
    expect(z.schaetzungH).toBe(Math.round((56 + 8 * (56 / 72)) * 10) / 10);
  });

  it("tout est mesuré : « vollständig », aucune estimation", () => {
    const liste = Array.from({ length: 3 }, () => s(50, { durch: true }));
    const z = beobachterSchaetzen(liste, { jetzt: JETZT, gelesen: { durch: true, ln: false } }).zeilen[0];
    expect(z.methode).toBe("vollstaendig");
    expect(z.schaetzungH).toBeNull();
    expect(z.geschaetzt).toBe(false);
  });
});

describe("① bis — rien en route, mais des heures déduites d'un LN", () => {
  it("la valeur est dite estimée (≈, geschätzt), jamais comme la mesure du maillon", () => {
    const liste = [s(50, { durch: true }), s(50, { ln: true })];
    const z = beobachterSchaetzen(liste, { jetzt: JETZT, gelesen: { durch: true, ln: true } }).zeilen[0];
    expect(z.methode).toBe("vollstaendig");
    expect(z.geschaetzt).toBe(true);
    expect(z.gemessenH).toBe(8);
    expect(z.schaetzungH).toBe(16);
  });
});

describe("② sans base, aucun chiffre", () => {
  it("aucune Schicht mûre : zu_wenig_verlauf ; une seule suffit (ordre du 24.12, hier 8), et n le dit", () => {
    const eine = beobachterSchaetzen([s(100, { durch: true, durchNach: 3 }), s(1)], { jetzt: JETZT, gelesen: { durch: true, ln: false } }).zeilen[0];
    expect(eine.n).toBe(1); expect(eine.grund).not.toBe("zu_wenig_verlauf");
    const liste = [s(1)];
    const z = beobachterSchaetzen(liste, { jetzt: JETZT, gelesen: { durch: true, ln: false }, totzeit: [{ key: "durchfuehrung", gemessen: true, p90H: 24 }] }).zeilen[0];
    expect(z.methode).toBe("keine");
    expect(z.grund).toBe("zu_wenig_verlauf");
    expect(z.n).toBe(BEOBACHTER_MINDEST - 1);
    expect(z.schaetzungH).toBeNull();
  });
  it("temps mort non mesuré : keine_totzeit", () => {
    const z = beobachterSchaetzen([s(10), s(20)], { jetzt: JETZT, gelesen: { durch: true, ln: false } }).zeilen[0];
    expect(z.grund).toBe("keine_totzeit");
    expect(z.schaetzungH).toBeNull();
  });
  it("source non lue : quelle_fehlt, jamais 0", () => {
    const b = beobachterSchaetzen([s(10, { durch: true, ln: true })], { jetzt: JETZT, gelesen: { durch: false, ln: false } });
    expect(b.zeilen.map((z) => z.methode)).toEqual(["quelle_fehlt", "quelle_fehlt"]);
    expect(b.zeilen.every((z) => z.gemessenH === null && z.schaetzungH === null)).toBe(true);
  });
  it("constat non lu, LN lus : borne basse seulement (mindestens / höchstens)", () => {
    const z = beobachterSchaetzen([s(10, { ln: true }), s(10), s(10, { bestaetigt: false })], { jetzt: JETZT, gelesen: { durch: false, ln: true } }).zeilen[0];
    expect(z.methode).toBe("untergrenze");
    expect(z.mindestensH).toBe(8);
    expect(z.hoechstensH).toBe(16);
    expect(z.schaetzungH).toBeNull();
  });
  it("Schichten à venir ou non confirmées : rien n'est dû, rien n'est estimé", () => {
    const zukunft = { ...s(1), ende: new Date(Date.parse(JETZT) + 3600000).toISOString() };
    const b = beobachterSchaetzen([zukunft, s(5, { bestaetigt: false })], { jetzt: JETZT, gelesen: { durch: true, ln: true } });
    expect(b.zeilen.map((z) => z.methode)).toEqual(["leer", "leer"]);
  });
});

// ③ à l'écran
const PREM = { "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an", "zwilling:kette_premium_1213": "an", "zwilling:concept_reste_1213": "an" };
async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const woche = await import("../../../lib/woche.js");
  woche.setBestaetigungsTor(W.bestaetigungsTor()); woche.setDurchfuehrung({});
  return { ...(await import("../components/StundenKette.jsx")), R: await import("../conceptReste/PremiumReste.jsx"), K: (await import("../conceptReste/KetteReste.jsx")).default };
}
const daten = () => ({ weeks: W.wochen(), lnState: W.lnState(), soll: { soll: [] }, stand: W.JETZT, ...W.erfasst(), zukunft: W.zukunft() });
const ohneBlock = (html) => html.replace(/<div class="zbo"[\s\S]*?<\/p><\/div>/, "");

describe("③ à l'écran", () => {
  it("clé éteinte : aucun bloc (colonne premium et bande d'hier)", async () => {
    const M = await lade(PREM);
    const a = r(h(M.R.PremiumSeite, { daten: daten(), heute: W.HEUTE, jetzt: new Date(W.JETZT), durchState: {} }));
    const b = r(h(M.K, { daten: daten(), heute: W.HEUTE, jetzt: new Date(W.JETZT), durchState: {} }));
    for (const x of [a, b]) { expect(x).not.toContain("zwilling.kette.beobachter"); expect(x).not.toContain("zbo"); }
  });
  it("clé allumée : le bloc une fois, chaque estimation dite « geschätzt », le reste identique", async () => {
    const aus = await lade(PREM);
    const vorher = r(h(aus.R.PremiumSeite, { daten: daten(), heute: W.HEUTE, jetzt: new Date(W.JETZT), durchState: {} }));
    const vorherK = r(h(aus.K, { daten: daten(), heute: W.HEUTE, jetzt: new Date(W.JETZT), durchState: {} }));
    const M = await lade({ ...PREM, "zwilling:q6_konzept_1213": "an" });
    const html = r(h(M.R.PremiumSeite, { daten: daten(), heute: W.HEUTE, jetzt: new Date(W.JETZT), durchState: {} }));
    const k = r(h(M.K, { daten: daten(), heute: W.HEUTE, jetzt: new Date(W.JETZT), durchState: {} }));
    for (const [x, v] of [[html, vorher], [k, vorherK]]) {
      expect(x.match(/data-anker="zwilling\.kette\.beobachter"/g)).toHaveLength(1);
      expect(x).toContain("Beobachter — geschätzter Ist-Stand");
      expect(x).toContain("Eine Schätzung ist keine Messung");
      const geschaetzt = (x.match(/data-geschaetzt=""/g) || []).length;
      const marken = (x.match(/class="zbo-marke">geschätzt</g) || []).length;
      expect(marken).toBe(geschaetzt);
      expect(ohneBlock(x)).toBe(v);
    }
  });
});

describe("③ bis — une estimation à l'écran", () => {
  it("≈ chiffre, marque « geschätzt », fourchette et quote dites ; borne basse « ≥ »", async () => {
    const M = await lade({ ...PREM, "zwilling:q6_konzept_1213": "an" });
    const { BeobachterBlock } = await import("../q6/Beobachter.jsx");
    const liste = [...Array.from({ length: 9 }, () => s(100, { durch: true, durchNach: 3 })), s(100), s(1), s(1)];
    const html = r(h(BeobachterBlock, { schichten: liste, totzeit: null, jetzt: new Date(JETZT), gelesen: { durch: true, ln: false } }));
    const t = html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    expect(t).toContain("≈ 86,4 Std. geschätzt");
    expect(t).toContain("gemessen 72 Std.");
    expect(t).toContain("16 Std. noch in der Totzeit (bis 3 Std.)");
    expect(t).toContain("davon erwartet 90 % aus 10 älteren Schichten");
    expect(t).toContain("Spanne 72–88 Std.");
    expect(t).toContain("8 Std. überfällig: zählen als fehlend");
    expect(t).toContain("5. Leistungsnachweis eingegangen nicht gemessen");
    const v = r(h(BeobachterBlock, { schichten: [s(50, { durch: true }), s(50, { ln: true })], jetzt: new Date(JETZT), gelesen: { durch: true, ln: true } }));
    expect(v).toContain("≈ 16 Std.");
    expect(v).toContain("abgeleitet, nicht festgestellt");
    const k = r(h(BeobachterBlock, { schichten: [s(10), s(20)], jetzt: new Date(JETZT), gelesen: { durch: true, ln: false } }));
    expect(k).not.toContain("gemessen 0 Std.");
    expect(k).toContain("die Totzeit ist noch nicht gemessen");
    const u = r(h(BeobachterBlock, { schichten: [s(10, { ln: true }), s(10)], jetzt: new Date(JETZT), gelesen: { durch: false, ln: true } }));
    expect(u).toContain("≥ 8 Std.");
    expect(u).toContain("höchstens");
    expect(M).toBeTruthy();
  });
  it("un LN « akzeptiert » sans heure compte comme reçu (comme dans la chaîne)", () => {
    const x = s(10); x.ln = { st: "akzeptiert", ts: null, pruefTs: null };
    const z = beobachterSchaetzen([x], { jetzt: JETZT, gelesen: { durch: false, ln: true } }).zeilen[1];
    expect(z.gemessenH).toBe(8);
    expect(z.methode).toBe("vollstaendig");
  });
});

describe("④ paie", () => {
  it("ni Freigegeben estimé, ni lecture de la paie", () => {
    const src = fs.readFileSync(path.join(__dirname, "../q6/beobachter.js"), "utf8") + fs.readFileSync(path.join(__dirname, "../q6/Beobachter.jsx"), "utf8");
    const code = src.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
    expect(code).not.toMatch(/from\s+"[^"]*(lohn|zeitbefund|abwesenheit)[^"]*"/i);
    expect(code).not.toMatch(/state:(lohn|zeitbefund)|lohnsaetze|kvs:/i);
    expect(beobachterSchaetzen([], { jetzt: JETZT }).zeilen.map((z) => z.glied)).toEqual([4, 5]);
  });
});
