// ============================================================
//  Z1 · V394 (13.12.2026) ② — le rejeu des « 4 dernières semaines » du réseau (reglerSimulation.verlaufAbdeckung,
//  rejeuReglage.rejeuAbdeckung, VerlaufAbdeckung.jsx monté dans « Einstellung testen » et « Steuerung des Netzes »)
//  sous la clé zwilling:verlauf_ehrlich_1213. Cas : aucun Verlauf, peu (5 jours, 1 semaine), assez (2, 4) ; clé AUS = hier.
//  Données inventées, aucun nom.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { verlaufAbdeckung, rejoue, STANDARD } from "../../lib/zwilling/reglerSimulation.js";
import { rejeuAbdeckung, REJEU_TEXT } from "../../modules/tagesbericht/rejeuReglage.js";
import VerlaufAbdeckung, { nachgespieltSatz } from "../../modules/tagesbericht/components/VerlaufAbdeckung.jsx";
import { VERLAUF_EHRLICH_SCHALTER, NETZ_MINDEST_WOCHEN } from "../../lib/zwilling/verlaufEhrlich.js";

const an = () => _readFromFuerBank({ [VERLAUF_EHRLICH_SCHALTER]: "an" });
const aus = () => _readFromFuerBank({});
afterEach(() => _readFromFuerBank(null));

const V = (o = {}) => ({ format: 2, stichtag: "2026-12-13", von: "2026-11-15", tage: 28, schalter: {}, einstellungen: { version: 1, werte: { ...STANDARD } },
  stufen: [], ablaeufe: [], schutz: {}, feiertage: [], funktionen: [], gf_anzahl: 1, vorschlaege: [], aktionen: [], vorgaenge: [], dossiers: [], ...o });
const vg = (t) => ({ id: `v-${t}`, ablauf_id: "a", nr: 1, herkunft: "dossier", eroeffnet_am: t, stand: "offen" });
const KEIN = V();
const TAGE5 = V({ vorgaenge: [vg("2026-12-08T09:00:00Z")] });
const EINE = V({ uhr: { an_seit: "2026-12-04T07:00:00Z", echt_seit: null } });
const ZWEI = V({ vorschlaege: [{ id: "p1", erstellt_am: "2026-11-29T10:00:00Z", stand: "offen" }] });
const VOLL = V({ uhr: { an_seit: "2026-10-01T07:00:00Z" } });
const html = (v) => renderToStaticMarkup(createElement(VerlaufAbdeckung, { verlauf: v }));

describe("V394 ② · la couverture, calcul pur (aucune clé lue)", () => {
  it("aucune trace : kein", () => { expect(verlaufAbdeckung(KEIN)).toEqual({ fenster: 4, wochen: 0, tage: 0, beginn: null, kein: true }); });
  it("5 jours", () => { expect(verlaufAbdeckung(TAGE5)).toMatchObject({ wochen: 0, tage: 5, beginn: "2026-12-08", kein: false }); });
  it("1 semaine pleine (horloge du moteur)", () => { expect(verlaufAbdeckung(EINE)).toMatchObject({ wochen: 1, tage: 9, beginn: "2026-12-04" }); });
  it("2 semaines", () => { expect(verlaufAbdeckung(ZWEI)).toMatchObject({ wochen: 2, beginn: "2026-11-29" }); });
  it("toute la fenêtre : 4 von 4, pas de « seit »", () => { expect(verlaufAbdeckung(VOLL)).toEqual({ fenster: 4, wochen: 4, tage: 28, beginn: null, kein: false }); });
  it("verlauf illisible : null", () => { expect(verlaufAbdeckung(null)).toBe(null); expect(verlaufAbdeckung({ stichtag: "x" })).toBe(null); });
  it("rejoue() n'a pas changé : même résultat avec ou sans la clé", () => {
    aus(); const a = JSON.stringify(rejoue(EINE, { werte: STANDARD }, { stichtag: EINE.stichtag }));
    an(); expect(JSON.stringify(rejoue(EINE, { werte: STANDARD }, { stichtag: EINE.stichtag }))).toBe(a);
  });
});

describe("V394 ② · clé AUS = hier", () => {
  it("le bandeau ne rend rien, la phrase « Simuliert » est celle d'hier", () => {
    aus();
    for (const v of [KEIN, TAGE5, EINE, ZWEI, VOLL]) { expect(html(v)).toBe(""); expect(nachgespieltSatz(v, REJEU_TEXT.simuliert)).toBe(REJEU_TEXT.simuliert); }
    _readFromFuerBank(null); expect(html(EINE)).toBe("");
  });
});

describe("V394 ② · clé AN", () => {
  // 24.12.2026, ordre du Chef : plus de minimum (hier : deux semaines). Sous une semaine, l'écran dit que l'extrait est court.
  it("une semaine couverte suffit", () => { expect(NETZ_MINDEST_WOCHEN).toBe(1); });
  it("aucun Verlauf : 0 von 4 Wochen, et le dit", () => {
    an(); const x = html(KEIN);
    expect(x).toContain("Verlauf: 0 von 4 Wochen"); expect(x).toContain("Noch kein Verlauf"); expect(x).toContain('data-verlauf-abdeckung="kein"');
    expect(nachgespieltSatz(KEIN, REJEU_TEXT.simuliert)).toContain("Noch kein Verlauf");
  });
  it("5 jours : en jours, et l'écran dit que l'extrait est court", () => {
    an(); const x = html(TAGE5);
    expect(x).toContain("Verlauf: 5 Tage von 4 Wochen (seit 08.12.)");
    expect(x).toContain("Der Verlauf umfasst erst 5 Tage. Das Ergebnis zeigt nur diesen kurzen Ausschnitt.");
    expect(nachgespieltSatz(TAGE5, REJEU_TEXT.simuliert)).toBe("Simuliert: 5 Tage von 4 Wochen nachgespielt — nichts gespeichert. Prüf den Unterschied, dann „Übernehmen“ oder „Verwerfen“.");
  });
  it("1 semaine : « Verlauf: 1 von 4 Wochen », sans avertissement", () => {
    an(); const a = rejeuAbdeckung(EINE);
    expect(a).toMatchObject({ text: "Verlauf: 1 von 4 Wochen (seit 04.12.)", zuWenig: false, warnung: "" });
    expect(html(EINE)).toContain("Verlauf: 1 von 4 Wochen"); expect(html(EINE)).not.toContain('data-verlauf-abdeckung="zu_wenig"');
  });
  it("2 semaines : la couverture, sans avertissement ; la phrase dit 2 von 4", () => {
    an(); const x = html(ZWEI);
    expect(x).toContain("Verlauf: 2 von 4 Wochen (seit 29.11.)"); expect(x).not.toContain("Noch zu wenig");
    expect(nachgespieltSatz(ZWEI, "Simuliert: vier Wochen nachgespielt. Prüfen Sie den Unterschied, dann „Übernehmen“."))
      .toBe("Simuliert: 2 von 4 Wochen nachgespielt. Prüfen Sie den Unterschied, dann „Übernehmen“.");
  });
  it("4 semaines : « Verlauf: 4 von 4 Wochen », phrase d'hier", () => {
    an(); expect(html(VOLL)).toContain("Verlauf: 4 von 4 Wochen"); expect(html(VOLL)).not.toContain("Noch");
    expect(nachgespieltSatz(VOLL, REJEU_TEXT.simuliert)).toBe(REJEU_TEXT.simuliert);
  });
  it("verlauf non lu : rien (l'écran dit déjà « nicht gelesen »)", () => { an(); expect(html(null)).toBe(""); });
  it("monté dans les deux écrans du rejeu", () => {
    for (const f of ["NetzRegelTest.jsx", "NetzSteuerung.jsx"]) {
      const s = readFileSync(new URL(`../../modules/tagesbericht/components/${f}`, import.meta.url), "utf8");
      expect(s).toMatch(/<VerlaufAbdeckung verlauf=\{verlauf\} \/>/); expect(s).toMatch(/nachgespieltSatz\(verlauf, /);
    }
  });
});
