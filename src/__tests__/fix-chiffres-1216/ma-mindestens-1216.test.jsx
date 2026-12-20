// FIX-CHIFFRES 16.12.2026 — G15 / G16 (clé hotfix:ma_mindestens_1216). Données fictives.
//  G15 : une source TOMBÉE dans la vue du Mitarbeiter → « mind. N bei dir », jamais « 0 bei dir » ; un refus voulu (42501)
//        n'est pas une erreur. G16 : mindWert, la même règle que « Offen ». Clé AUS : le rendu d'hier, à l'octet.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { ketteBauen } from "../../modules/zwillingMa/kette.js";
import { ZwillingMaDarstellung } from "../../modules/zwillingMa/ZwillingMaAnsicht.jsx";
import { maGefallen, mindWert } from "../../lib/hotfixMaMindestens1216.js";

afterEach(() => { schalterLeserSetzen(null); });
const karte = (k) => schalterLeserSetzen(() => k);
const HEUTE = "2026-12-14";
// toutes les autres sources : refusées par conception (42501) — ni en lecture, ni tombées
const quellen = (ln) => new Proxy({
  schichten: { ok: true, daten: { faellige: [], bestaetigt: 2 } },
  ln,
}, { get: (t, k) => (k in t ? t[k] : { ok: false, grund: "42501" }) });
const kette = (ln) => ketteBauen({ quellen: quellen(ln), heute: HEUTE, sicht: "ma", ma: { id: "ma-1" } });
const html = (ln) => renderToStaticMarkup(<ZwillingMaDarstellung kette={kette(ln)} sicht="ma" titel="T" />);
const FEHLER = { ok: false, grund: "Leistungsnachweise konnten nicht geladen werden" };
const SICHT = { "ma:mein_zwilling_sichtbar_1214": "an" };

describe("G15 · une source tombée n'est pas « 0 bei dir »", () => {
  it("maGefallen : l'erreur compte, le refus voulu (42501) et « nicht gelesen » non", () => {
    expect(maGefallen(kette(FEHLER))).toBe(1);
    expect(maGefallen(kette({ ok: false, grund: "42501" }))).toBe(0);
    expect(maGefallen(null)).toBe(0);
  });
  it("clé AUS : le rendu d'hier, à l'octet", () => {
    karte({ ...SICHT });
    const aus = html(FEHLER);
    expect(aus.replace(/<!-- -->/g, "")).toMatch(/>0 bei dir</);
    expect(aus).not.toMatch(/mind\./);
  });
  it("clé AN, source tombée : « mind. 0 bei dir » et « mind. … beim Büro »", () => {
    karte({ ...SICHT, "hotfix:ma_mindestens_1216": "an" });
    const h = html(FEHLER);
    expect(h.replace(/<!-- -->/g, "")).toMatch(/mind\. 0 bei dir/);
    expect(h.replace(/<!-- -->/g, "")).toMatch(/mind\. \d+ beim Büro/);
  });
  it("clé AN, refus voulu seulement : le chiffre tel quel", () => {
    karte({ ...SICHT, "hotfix:ma_mindestens_1216": "an" });
    const h = html({ ok: false, grund: "42501" });
    expect(h).not.toMatch(/mind\./);
  });
});

describe("G16 · mindWert", () => {
  it("lecture complète : le chiffre ; incomplète : « mind. N »", () => {
    expect(mindWert(3, false)).toBe(3);
    expect(mindWert(0, true)).toBe("mind. 0");
  });
});

describe("G16 · Fokus : les quatre tuiles suivent la même règle", async () => {
  const MeinZwillingFokus = (await import("../../modules/tagesbericht/components/MeinZwillingFokus.jsx")).default;
  const H = "2026-12-08";
  const BASIS = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "zwilling:mein_profil_schritte_1208": "an", "hotfix:chiffres_zwilling_1215": "an" };
  const DATEN = { heute: H, funktionen: [{ funktion_id: "buchhaltung", name: "Buchhaltung", als: "haupt" }], schritte: [], schritte_gelesen: false,
    auftraege: [{ id: "a1", titel: "Belege nachfordern", funktion: "Buchhaltung", als: "haupt", frist: "2026-12-08", empfang: null }],
    signale: [], vertretung: { ich_vertrete: [], mich_vertreten: [] } };
  const fokus = () => renderToStaticMarkup(<MeinZwillingFokus daten={DATEN} heute={H} titel="T" satz="S" leerText="L" netzStart={[]} />).replace(/<!-- -->/g, "");
  const tuile = (h, k) => (new RegExp(`data-zahl="${k}"[^>]*><strong>([^<]*)<`).exec(h) || [])[1];
  it("clé AUS : « Offen » dit « mind. », les trois autres des chiffres nets (hier)", () => {
    karte(BASIS);
    const h = fokus();
    expect(tuile(h, "offen")).toMatch(/^mind\.\s/);
    expect(tuile(h, "heute")).toMatch(/^\d+$/);
  });
  it("clé AN, Schritte non lus : « mind. N » sur les quatre", () => {
    karte({ ...BASIS, "hotfix:ma_mindestens_1216": "an" });
    const h = fokus();
    for (const k of ["offen", "ueberfaellig", "heute", "woche"]) expect(tuile(h, k)).toMatch(/^mind\.\s\d+$/);
  });
  it("clé AN sans hotfix:chiffres_zwilling_1215 : « Offen » suit la même règle que ses voisines", () => {
    karte({ ...BASIS, "hotfix:chiffres_zwilling_1215": "aus", "hotfix:ma_mindestens_1216": "an" });
    const h = fokus();
    for (const k of ["offen", "ueberfaellig", "heute", "woche"]) expect(tuile(h, k)).toMatch(/^mind\.\s\d+$/);
  });
});
