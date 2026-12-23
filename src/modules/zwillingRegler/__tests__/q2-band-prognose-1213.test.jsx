// ============================================================
//  Z1 · Q2 ligne 83 (13.12.2026) — 5.G1 « bande Zwilling en tête : état, PRÉVISION, meilleure action »
//  (clé zwilling:q2_konzept_1213). La prévision vient du Vorausblick (étape 6) — déposée, jamais recalculée.
//   ① le calcul pur : chaque part (Abdeckung, Abwesenheit, Nachweise, LV) ; non calculé / non mesuré → la bande le dit ;
//      paie, écran sans prévision, profil sans Lage → rien ;
//   ② la bande, rendu réel : AUS (q2 absente ou mal écrite) = la bande d'hier à l'octet, même avec un dépôt ; AN = la
//      phrase de prévision sous l'état, classique et premium ; état et meilleure action inchangés ;
//   ③ le Vorausblick dépose son résultat (clé AN seulement) — ce que la bande lit est exactement ce qu'il a calculé.
//  Données inventées, aucune personne.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});

import ZwillingModulBand from "../etape5/ZwillingModulBand.jsx";
import { MODUL_BAND_SCHALTER } from "../etape5/schalter.js";
import { PREMIUM_SCHALTER } from "../premium/schalter.js";
import { Q2_SCHALTER } from "../q2/schalter.js";
import { bandPrognose, vorausblickMelden, vorausblickLetzter, _vorausblickZuruecksetzen, prognoseArt } from "../q2/bandPrognose.js";
import { vorausblickRechnen } from "../etape6/components/Vorausblick.jsx";

const JETZT = "2026-12-13T08:00:00.000Z";
const fall = (id, x = {}) => ({ id, regel: "einweisung_fehlt", schwere: "orange", impakt: "sicherheit", text: "Einweisung fehlt",
  ursache: "Für die Schicht ist keine Einweisung eingetragen.", ziel: "plan", anker: "plan.x", anzahl: 1, beleg: {}, nichtGemessen: false, ...x });
const R = {
  abdeckung: { stand: "gemessen", fehlend: [], wochen: [
    { kw: 51, isoJahr: 2026, bedarf: 40, kapazitaet: 40, defizit: 0, funktionen: [], unsicher: 0, ton: "ok" },
    { kw: 52, isoJahr: 2026, bedarf: 42, kapazitaet: 39, defizit: 3, funktionen: [{ funktion: "Sicherungsposten", defizit: 2 }, { funktion: "Bahnerder", defizit: 1 }], unsicher: 0, ton: "gefahr" },
    { kw: 1, isoJahr: 2027, bedarf: 30, kapazitaet: 29, defizit: 1, funktionen: [{ funktion: "Sicherungsposten", defizit: 1 }], unsicher: 0, ton: "gefahr" }] },
  ablauf: { stand: "gemessen", treffer: [{ id: "d1", stueck: "G25", gueltigBis: "2026-12-20", schichten: 2, ersteTag: "2026-12-21", funktionen: [] },
    { id: "d2", stueck: "Einweisung", gueltigBis: "2026-12-28", schichten: 1, ersteTag: "2026-12-29", funktionen: [] }] },
  abwesenheit: { stand: "gemessen", planGelesen: true, wochen: [{ kw: 51, sicher: { personen: 2, tage: 6 }, moeglich: { personen: 1 }, schichten: 3 }] },
};
const L = { r: R, am: 1 };
const A = ["plan", "lage", "lohn", "dokumente", "abwesenheiten", "projekte"];
const an = (...k) => { KARTE.an = new Set(k); };
const band = (p = {}) => r(h(ZwillingModulBand, { view: "plan", drole: "chefin", faelle: [fall("a")], ansichten: A, jetzt: JETZT, go: () => {}, ...p }));

beforeEach(() => { KARTE.an = new Set(); _vorausblickZuruecksetzen(); });

describe("① le calcul pur", () => {
  it("Planung : la première KW avec Lücke, ses fonctions, le nombre de semaines ; gedeckt ; teilweise", () => {
    expect(bandPrognose("plan", L)).toEqual({ art: "abdeckung", ton: "gefahr", text: "Prognose: KW 52 fehlen 3 (Sicherungsposten, Bahnerder) · 2 Wochen mit Lücke" });
    const ok = { r: { abdeckung: { stand: "gemessen", wochen: [R.abdeckung.wochen[0]] } } };
    expect(bandPrognose("unbest", ok)).toMatchObject({ ton: "ok", text: "Prognose: die nächsten 4 Wochen sind gedeckt" });
    const teil = { r: { abdeckung: { stand: "teilweise", fehlend: ["qualis"], wochen: [R.abdeckung.wochen[0]] } } };
    expect(bandPrognose("plan", teil)).toMatchObject({ ton: "warn", text: "Prognose: die nächsten 4 Wochen sind gedeckt (teilweise gemessen)" });
    expect(bandPrognose("plan", { r: { abdeckung: { stand: "nicht_gemessen", wochen: [] } } })).toMatchObject({ ton: "offen", text: "Prognose nicht gemessen — der Wochenplan ist nicht geladen." });
  });
  it("Nachweise, Abwesenheit, LV : des nombres et des KW, jamais un nom", () => {
    expect(bandPrognose("dokumente", L).text).toBe("Prognose: 2 Nachweise laufen vor 3 geplanten Schichten ab · ab 21.12.");
    expect(bandPrognose("abwesenheiten", L).text).toBe("Prognose: KW 51 — 2 abwesend, 3 Schichten betroffen");
    expect(bandPrognose("projekte", L)).toBe(null);   // le Vorausblick n'a pas lu les LV : rien n'est affirmé
    expect(bandPrognose("projekte", { r: { lv: { stand: "gemessen", alarme: [{ id: "p1" }] } } }).text).toBe("Prognose: 1 LV-Budget läuft vor Projektende aus");
    expect(JSON.stringify(bandPrognose("dokumente", L))).not.toContain("G25");
  });
  it("non calculé : la bande le dit ; paie, écran sans prévision, profil sans Lage : rien", () => {
    expect(bandPrognose("plan", null)).toEqual({ art: "abdeckung", ton: "offen", text: "Prognose noch nicht berechnet — sie entsteht im Vorausblick der Lage." });
    expect(bandPrognose("lohn", L)).toBe(null);
    expect(bandPrognose("plan", L, { schutz: "lohn" })).toBe(null);
    expect(bandPrognose("msgs", L)).toBe(null);
    expect(bandPrognose("plan", L, { ansichten: ["plan"] })).toBe(null);
    expect(prognoseArt("lohnmonat")).toBe(null);
  });
});

describe("② la bande, rendu réel", () => {
  it("AUS (q2 absente, mal écrite) : la bande d'hier à l'octet, même avec un dépôt ; premium aussi", () => {
    for (const premium of [[], [PREMIUM_SCHALTER]]) {
      an(MODUL_BAND_SCHALTER, ...premium);
      const hier = band();
      vorausblickMelden(R);
      an(MODUL_BAND_SCHALTER, ...premium, "zwilling:q2_konzept_1213x");
      expect(band()).toBe(hier);
      _vorausblickZuruecksetzen();
    }
    an(Q2_SCHALTER); vorausblickMelden(R);
    expect(band()).toBe("");   // bande éteinte : rien, même la prévision
  });
  it("AN : la phrase de prévision sous l'état ; état et meilleure action inchangés ; classique et premium", () => {
    for (const premium of [[], [PREMIUM_SCHALTER]]) {
      an(MODUL_BAND_SCHALTER, ...premium);
      const hier = band();
      an(MODUL_BAND_SCHALTER, ...premium, Q2_SCHALTER);
      const leer = band();
      expect(leer).toContain("Prognose noch nicht berechnet");
      vorausblickMelden(R);
      const h2 = band();
      expect(h2).toContain("Prognose: KW 52 fehlen 3 (Sicherungsposten, Bahnerder)");
      expect(h2).toContain('data-ton="gefahr"');
      const ohne = h2.replace(/<(span|p) class="(zmb-prognose|zp-satz)" data-prognose[^>]*>[^<]*<\/(span|p)>/, "");
      expect(ohne).toBe(hier);
      expect(band({ view: "lohn" })).toBe(r(h(ZwillingModulBand, { view: "lohn", drole: "chefin", faelle: [fall("a")], ansichten: A, jetzt: JETZT, go: () => {} })));
      expect(band({ view: "lohn" })).not.toContain("Prognose");
      expect(band({ ansichten: ["plan"] })).not.toContain("Prognose");
      _vorausblickZuruecksetzen();
    }
  });
});

describe("③ le Vorausblick dépose ce qu'il a calculé", () => {
  it("le résultat de vorausblickRechnen, tel quel ; un échec n'est pas déposé", () => {
    an(Q2_SCHALTER);
    const q = () => ({ weeks: [], sd: null, verf: null, antraege: [], qualis: [], vw: {} });
    const res = vorausblickRechnen(q(), { prognose: () => ({ zeilen: [], stand: { fehlendeQuellen: [] } }), vorschau: () => ({ dossiers: [] }), jetzt: new Date(JETZT) });
    vorausblickMelden(res, 5);
    expect(vorausblickLetzter()).toEqual({ r: res, am: 5 });
    expect(bandPrognose("plan", vorausblickLetzter()).text).toBe("Prognose: kein Bedarf in den nächsten 4 Wochen geplant");
    vorausblickMelden({ fehler: true });
    expect(vorausblickLetzter()).toBe(null);
  });
  it("le dépôt est écrit dans l'effet du Vorausblick, sous la clé Q2 seulement (source)", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync("src/modules/zwillingRegler/etape6/components/Vorausblick.jsx", "utf8");
    expect(src).toContain("const r = await medizinVorab(() => vorausblickRechnen(q(), f)); { if (lebt) setD(r); if (q2An()) vorausblickMelden(r); if (nochOffen(r)) nochmal(");   // 23.12 : le dossier en route → refait dès qu'il est là
  });
});
