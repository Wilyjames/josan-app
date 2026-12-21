// ============================================================
//  Z1 · L7 (13.12.2026) — BANC CLIENT de la clé zwilling:grenzen_l7_1213 (les limites du concept levées sans la paie).
//   ① « Was wäre » : Notation, Verlauf, Papierkorb jouent le simulateur COMMUN (sortes de BAND_ARTEN) ; les 4 écrans Lohn
//      restent sans simulation, clé allumée ou non (garde de paie) ; AUS : la carte d'hier (56 vues)
//   ② la bande : AUS = hier, octet pour octet ; AN : le bouton « Was wäre wenn? » sur notation / verlauf / speicher, jamais sur Lohn ;
//      le panneau joue « Büro fehlt » / « Funktion im Ablauf fehlt » — rien n'est écrit
//   ③ FristRejeu : veraltet « mindestens … » sur 4 semaines ; Vorschuss daté (ohne_datum) ; refus en mots, jamais le code
//   ④ tri secondaire : seules les lignes sans heures, par échéance puis ancienneté ; aucune heure inventée ; « ohne Stundenwert »
//   ⑤ hygiène : aucun <select>, aucun champ date, aucun px, aucune clé interdite, aucun fichier de paie importé
//  Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});

import { MODUL_KARTE } from "../etape5/modulKarte.js";
import { MODUL_BAND_SCHALTER, WAS_WAERE_SCHALTER } from "../etape5/schalter.js";
import { WAS_WAERE_JE_ANSICHT, WAS_WAERE_L7, L7_LOHN_OHNE, wasWaereFuer, wasWaereViews, BAND_ARTEN, ART_NAME, VT, AA } from "../etape5/wasWaereJeAnsicht.js";
import { SIM_ARTEN } from "../leitstand/simulator.js";
import ZwillingModulBand from "../etape5/ZwillingModulBand.jsx";
import WasWaerePanel from "../etape5/WasWaerePanel.jsx";
import { GRENZEN_L7_SCHALTER, grenzenL7An } from "../grenzenL7/schalter.js";
import { ohneStundenwert } from "../grenzenL7/ohneStundenwert.js";
import { nachEffektSortieren, ohneStundenOrdnung } from "../conceptReste/effekt.js";
import { rejeuZeile, rejeuGrundText } from "../q2/FristRejeu.jsx";

const JETZT = "2026-12-13T08:00:00.000Z";
const L7 = GRENZEN_L7_SCHALTER;
const PREMIUM = "zwilling:premium_ueberall_1213";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const BANDE = Object.keys(MODUL_KARTE).filter((v) => !MODUL_KARTE[v].ohneBand);
const LOHN = BANDE.filter((v) => MODUL_KARTE[v].schutz === "lohn");
const NEU = ["notation", "verlauf", "speicher"];
const fall = (id, ziel, x = {}) => ({ id, regel: "einweisung_fehlt", schwere: "orange", impakt: "sicherheit", text: "Einweisung fehlt", ursache: "Für die Schicht ist keine Einweisung eingetragen.",
  ziel, anker: `${ziel}.x`, anzahl: 1, beleg: {}, nichtGemessen: false, baustelle: "Baustelle Nord · Gleis 3", ...x });
const band = (v, extra = {}) => r(h(ZwillingModulBand, { view: v, drole: "chefin", ansichten: [v], jetzt: JETZT, faelle: [fall("a", v)], ...extra }));

beforeEach(() => { KARTE.an = new Set([MODUL_BAND_SCHALTER]); });

describe("① la carte « Was wäre »", () => {
  it("AUS : la carte d'hier (56 vues, les 7 non applicables) ; la clé se lit ≠ « an » = éteinte", () => {
    expect(grenzenL7An()).toBe(false);
    expect(wasWaereViews().length).toBe(56);
    for (const v of NEU) expect(wasWaereFuer(v), v).toBe(WAS_WAERE_JE_ANSICHT[v]);
  });
  it("AN : notation, verlauf, speicher jouent les sortes du simulateur commun ; 59 vues ; Lohn ×4 toujours sans", () => {
    const an = { grenzen: true };
    expect(wasWaereViews(an).length).toBe(59);
    expect(BANDE.filter((v) => !wasWaereViews(an).includes(v)).sort()).toEqual([...L7_LOHN_OHNE].sort());
    expect([...LOHN].sort()).toEqual([...L7_LOHN_OHNE].sort());
    for (const v of NEU) {
      const e = wasWaereFuer(v, an);
      expect(e, v).toBe(WAS_WAERE_L7[v]);
      expect(e.arten.length, v).toBeGreaterThan(0);
      for (const a of e.arten) { expect(BAND_ARTEN, v).toContain(a); expect((SIM_ARTEN.find((x) => x.key === a) || {}).label, a).toBe(ART_NAME[a]); }
      expect(e.warum, v).toMatch(/bleibt|übernimmt/);
      expect(e.warum, v).not.toMatch(/\b(le|la|les|une|écran|semaine)\b/);
    }
    expect(wasWaereFuer("notation", an).arten).toEqual([VT]);
    expect(wasWaereFuer("verlauf", an).arten).toEqual([AA, VT]);
    expect(wasWaereFuer("speicher", an).arten).toEqual([VT]);
    for (const v of LOHN) { expect(wasWaereFuer(v, an).arten, v).toEqual([]); expect(wasWaereFuer(v, an).nichtAnwendbar, v).toContain("Lohnschutz"); }
  });
  it("le simulateur est le seul : aucun nouveau simulateur dans grenzenL7/", () => {
    const dir = path.join(process.cwd(), "src/modules/zwillingRegler/grenzenL7");
    for (const f of fs.readdirSync(dir)) expect(lies(`src/modules/zwillingRegler/grenzenL7/${f}`), f).not.toMatch(/simulieren|vorschauZeilen/);
  });
});

describe("② la bande", () => {
  it("clé L7 éteinte : bande identique avec ou sans Was-wäre-Schalter sur notation, verlauf, speicher ; aucune différence ailleurs", () => {
    KARTE.an.add(WAS_WAERE_SCHALTER);
    for (const v of BANDE) expect(band(v, { listeOffen: true }), v).not.toContain("data-ohne-stundenwert");
    for (const v of NEU) expect(band(v), v).not.toContain("was-waere-inline");
  });
  it("AN : le bouton sur notation, verlauf, speicher ; jamais sur Lohn ; les autres vues inchangées", () => {
    KARTE.an.add(WAS_WAERE_SCHALTER);
    const aus = Object.fromEntries(BANDE.map((v) => [v, band(v, { listeOffen: true })]));
    KARTE.an.add(L7);
    for (const v of BANDE) {
      const an = band(v, { listeOffen: true });
      if (NEU.includes(v)) expect(an, v).toContain('data-geste="was-waere-inline"');
      else if (LOHN.includes(v)) { expect(an, v).not.toContain("was-waere-inline"); expect(an, v).toBe(aus[v]); }
      else expect(an, v).toBe(aus[v]);
    }
    KARTE.an.add(PREMIUM);
    for (const v of NEU) expect(band(v), v).toContain('data-geste="was-waere-inline"');
    for (const v of LOHN) expect(band(v), v).not.toContain("was-waere-inline");
  });
  it("le panneau joue « Büro fehlt » sur Notation (profil einsatzleiter pré-rempli), « Funktion im Ablauf fehlt » sur Verlauf ; Nur simuliert", () => {
    KARTE.an.add(WAS_WAERE_SCHALTER); KARTE.an.add(L7);
    const n = r(h(WasWaerePanel, { view: "notation", drole: "mitarbeiter", jetzt: JETZT, quellen: { start: { vorschau: null } } }));
    expect(n).toContain(ART_NAME[VT]);
    expect(n).toContain("Nur simuliert");
    expect(n).not.toMatch(/<select|type="date"|€|Betrag/);
    const vl = r(h(WasWaerePanel, { view: "verlauf", drole: "master", jetzt: JETZT, quellen: { start: { netz: { modelle: [], funktionen: [{ id: "f1", name: "Disposition" }], laufend: [], zuordnungen: [] } } } }));
    expect(vl).toContain(ART_NAME[AA]);
    expect(vl).toContain(ART_NAME[VT]);
    for (const v of LOHN) expect(r(h(WasWaerePanel, { view: v, drole: "lohn", jetzt: JETZT })), v).toBe("");
  });
});

describe("③ FristRejeu", () => {
  it("veraltet : AUS la phrase d'hier ; AN « mindestens … » sur 4 semaines", () => {
    const x = { anzahl: 5, spaet: 2, quote: 60 };
    expect(rejeuZeile("veraltet", x)).toBe("2 von 5 offenen Fällen veraltet");
    expect(rejeuZeile("veraltet", x, true)).toBe("mindestens 2 von 5 Fällen zeitweise veraltet");
    expect(rejeuZeile("veraltet", { anzahl: 0, spaet: 0 }, true)).toBe("Kein offener Fall in den letzten 4 Wochen");
  });
  it("Vorschuss : les décidés sans date nommés, jamais devinés ; AUS sans ce compte", () => {
    const x = { anzahl: 4, spaet: 3, quote: 25, ohne_datum: 1 };
    expect(rejeuZeile("objektiv", x)).toBe("3 von 4 zu spät · 25 % fristgerecht");
    expect(rejeuZeile("objektiv", x, true)).toBe("3 von 4 zu spät · 25 % fristgerecht · 1 entschieden ohne Datum, nicht mitgezählt");
    expect(rejeuZeile("objektiv", { ...x, ohne_datum: 0 }, true)).toBe("3 von 4 zu spät · 25 % fristgerecht");
  });
  it("refus en mots allemands, jamais le code brut", () => {
    for (const g of ["nur_traeger", "messung_aus", "keine_daten", undefined]) {
      const t = rejeuGrundText(g);
      expect(t).not.toMatch(/_|\b(42501|55000|22023)\b/);
      expect(t.length).toBeGreaterThan(20);
    }
  });
});

describe("④ tri secondaire « ohne Stundenwert »", () => {
  const zeilen = () => [
    { id: "a", imSpiel: null, createdAt: "2026-12-10T08:00:00Z" },
    { id: "b", imSpiel: { h: 3 } },
    { id: "c", imSpiel: null, frist: "2026-12-20" },
    { id: "d", imSpiel: null },
    { id: "e", imSpiel: null, frist: "2026-12-15", createdAt: "2026-12-12T08:00:00Z" },
    { id: "f", imSpiel: { h: 8 } },
    { id: "g", imSpiel: null, seit: "2026-12-01T08:00:00Z" },
    { id: "i", imSpiel: null, frist: "nicht lesbar" },
    { id: "z", imSpiel: { h: 0 } },
  ];
  it("AUS : l'ordre d'hier (heures, puis ordre d'origine)", () => {
    expect(nachEffektSortieren(zeilen()).map((x) => x.id)).toEqual(["f", "b", "a", "c", "d", "e", "g", "i", "z"]);   // hier : inconnu = 0 h, à égalité avec la ligne à 0 h
  });
  it("AN : les lignes chiffrées d'abord, inchangées ; puis échéance, puis ancienneté, puis l'ordre d'avant ; aucune heure posée", () => {
    KARTE.an.add(L7);
    const s = nachEffektSortieren(zeilen());
    expect(s.map((x) => x.id)).toEqual(["f", "b", "z", "e", "c", "g", "a", "d", "i"]);   // la ligne à 0 h mesurée passe avant toute ligne sans heures
    for (const x of s) if (x.imSpiel == null) expect(x.imSpiel, x.id).toBe(null);
    expect(ohneStundenOrdnung({}, {})).toBe(0);
    expect(ohneStundenOrdnung({ frist: "2026-12-15" }, {})).toBeLessThan(0);
  });
  it("« ohne Stundenwert » : seulement AN, seulement là où les heures ont été mesurées et restent inconnues, jamais en paie", () => {
    expect(ohneStundenwert({ imSpiel: null })).toBe(false);
    KARTE.an.add(L7);
    expect(ohneStundenwert({ imSpiel: null })).toBe(true);
    expect(ohneStundenwert({ imSpiel: { h: 2 } })).toBe(false);
    expect(ohneStundenwert({})).toBe(false);
    expect(ohneStundenwert({ imSpiel: null }, true)).toBe(false);
  });
});

describe("⑤ hygiène", () => {
  const DATEIEN = ["src/modules/zwillingRegler/grenzenL7/schalter.js", "src/modules/zwillingRegler/grenzenL7/ohneStundenwert.js",
    "src/modules/zwillingRegler/etape5/wasWaereJeAnsicht.js", "src/modules/zwillingRegler/q2/FristRejeu.jsx", "src/modules/zwillingRegler/conceptReste/effekt.js"];
  const VERBOTEN = ["notifications:kv", "verlauf:kv", "tagesbericht:datenschutz", "tagesbericht:aufbewahrung_loeschen", "netz:testmodus_1201", "netz:qe_saisie_1202",
    "planung:arbzg_streng", "planung:woche_archivieren", "plan:treffpunkt_nur_uk_kraft", "josan.arbzg_tor", "ui:responsive_gesamt", "gf:profil_v2", "auth:ma_sitzung_id",
    "zeit:zf_mineurs", "rechte:gesundheit_lesen_katalog_1122", "kvs:lohnsaetze"];
  it("aucune clé interdite, aucun import de paie, aucun <select>, aucun champ date, aucun px", () => {
    for (const f of DATEIEN) {
      const t = lies(f);
      for (const k of VERBOTEN) expect(t, `${f} ${k}`).not.toContain(k);
      expect(t, f).not.toMatch(/from\s+["'][^"']*(lohn\.js|lohnsaetze|lib\/lohn|modules\/lohn\/|AbwesenheitenView)/);
      expect(t, f).not.toMatch(/<select|type="date"|\b\d+px\b|#000\b/);
    }
  });
  it("la fiche de la clé existe et nomme la garde de paie", () => {
    const f = lies("docs/schalter/zwilling-grenzen-l7-1213.md");
    expect(f).toContain("zwilling:grenzen_l7_1213");
    expect(f).toMatch(/4 écrans Lohn/);
  });
});
