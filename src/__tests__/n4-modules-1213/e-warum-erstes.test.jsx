// N4 · 13.12.2026 — ligne 208, parts JosanBand et Herkunft (clé zwilling:warum_erstes_1213).
// AUS : la bande et le volet d'hier. AN : la chaîne remonte au premier événement daté ; rien de daté → on le dit.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
vi.mock("react", async (orig) => { const r = await orig();
  return { ...r, useState: (i) => [i === false ? !!globalThis.__offen : typeof i === "function" ? i() : i, () => {}],
    useEffect: () => {}, useLayoutEffect: () => {} }; });
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { WARUM_ERSTES_SCHALTER, satzWarum, herkunftZeitleiste, erstesDerDimension, satzAlsEintrag } = await import("../../modules/smart/warumErstes.js");
const { zustandSetzen } = await import("../../modules/zwillingZustand/zustand.js");
const { JosanSatz } = await import("../../modules/smart/components/JosanBand.jsx");
const { default: Herkunft } = await import("../../modules/smart/components/Herkunft.jsx");
const { herkunftVon, HERKUNFT_ART } = await import("../../lib/smart/herkunft.js");

const an = (x) => _readFromFuerBank(x ? { [WARUM_ERSTES_SCHALTER]: "an" } : {});
const JETZT = new Date("2026-12-13T12:00:00Z");
const S = { id: "f1", regel: "nachweis_laeuft_ab", dimension: "vorschau", text: "Nachweis läuft ab", ursache: "Die Pflicht ist vor dem Einsatz nicht gedeckt.", namen: [], frist: null, aktion: { view: null } };
const FAKTEN = [
  { id: "f1", regel: "nachweis_laeuft_ab", titel: "Nachweis läuft ab", erste_am: "2026-12-10T08:00:00Z", objekt_ref: "bs-1", daten: { baustelle: "bs-1" } },
  { id: "f2", regel: "ln_abgelehnt", titel: "LN abgelehnt", erste_am: "2026-12-08T09:30:00Z", objekt_ref: "bs-1" },
  { id: "f3", regel: "krankmeldung", titel: "Krankmeldung", erste_am: "2026-12-01T07:00:00Z", objekt_ref: "bs-1" },
];
const ohneTags = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("208 · la chaîne d'une phrase de la bande (pur)", () => {
  it("rattachée au fait du même id : premier passage + événement du même objet ; le plus ancien est « erstes »", () => {
    const k = satzWarum(S, { fakten: FAKTEN, jetzt: JETZT });
    const datiert = k.filter((x) => x.zeit);
    expect(datiert.map((x) => x.text)).toEqual(["Nachweis läuft ab", "Zum ersten Mal festgestellt", "LN abgelehnt"]);
    expect(k.find((x) => x.erstes).text).toBe("LN abgelehnt");
    expect(k.filter((x) => x.erstes)).toHaveLength(1);
  });
  it("un fait protégé (santé, paie) n'entre jamais dans la chaîne", () => {
    const k = satzWarum(S, { fakten: FAKTEN, jetzt: JETZT });
    expect(JSON.stringify(k)).not.toContain("Krankmeldung");
    expect(satzAlsEintrag({ ...S, id: "f3" }, FAKTEN).baustelle).toBeUndefined();
  });
  it("sans fait daté : la chaîne le dit, rien n'est inventé", () => {
    const k = satzWarum(S, { fakten: [], jetzt: JETZT });
    expect(k.some((x) => x.erstes)).toBe(false);
    expect(k.at(-1)).toMatchObject({ art: "unbekannt" });
  });
});

describe("208 · la ligne du temps d'une provenance (pur)", () => {
  it("heure de la source + plus ancienne tâche de la file ; la plus ancienne est « erstes »", () => {
    const h = herkunftVon(HERKUNFT_ART.UNTERKUNFT_PRUEFUNG, { lauf: { gelesen: true, faelle: 2, am: "2026-12-13T06:00:00Z", bericht: [] } });
    const l = herkunftZeitleiste(h, { erstes: { text: "Älteste Aufgabe", zeit: "2026-12-11T06:00:00Z" }, jetzt: JETZT });
    expect(l.map((x) => x.text)).toEqual(["Automatische Prüfung der Unterkunft gelesen", "Älteste Aufgabe"]);
    expect(l[1].erstes).toBe(true);
    expect(l[0].alter).toBe("vor 6 Std.");
  });
  it("rien de daté → liste vide (l'écran le dit)", () => {
    const h = herkunftVon(HERKUNFT_ART.PLAN_IST, { abweichung: { plan: 10, ist: 8, differenz: 2, vergleichbar: true } });
    expect(herkunftZeitleiste(h, { jetzt: JETZT })).toEqual([]);
  });
  it("la plus ancienne tâche d'une dimension : même dimension seulement, jamais un fait protégé", () => {
    expect(erstesDerDimension("vorschau", FAKTEN)).toMatchObject({ text: "Nachweis läuft ab", zeit: "2026-12-10T08:00:00Z" });
    expect(erstesDerDimension("kompass", [FAKTEN[2]])).toBeNull();
  });
});

describe("208 · écrans", () => {
  beforeEach(() => { an(false); globalThis.__offen = true; zustandSetzen({ fakten: FAKTEN }); });
  it("AUS : « Warum? » de la bande = la cause écrite d'hier, aucune chaîne", () => {
    const h = renderToStaticMarkup(createElement(JosanSatz, { s: S }));
    expect(h).toContain("Die Pflicht ist vor dem Einsatz nicht gedeckt.");
    expect(h).not.toContain("josan-warum-kette");
  });
  it("AN : la chaîne remonte au premier événement, marqué", () => {
    an(true);
    const h = renderToStaticMarkup(createElement(JosanSatz, { s: S }));
    expect(h).toContain('data-anker="josan-warum-kette"');
    expect(h).toContain("erstes Ereignis");
    expect(ohneTags(h)).toContain("LN abgelehnt");
    expect(h).not.toContain("Krankmeldung");
    expect(h).not.toMatch(/\.js\b|zwilling_|undefined|NaN/);
    const fristS = { ...S, frist: "2026-12-18" };
    const hf = ohneTags(renderToStaticMarkup(createElement(JosanSatz, { s: fristS })));
    expect(hf.match(/18\.12\.2026/g)).toHaveLength(1);
    an(false);
    expect(ohneTags(renderToStaticMarkup(createElement(JosanSatz, { s: fristS })))).toContain("Frist: 18.12.2026");
  });
  it("Herkunft AUS : aucune ligne du temps ; AN : « Seit wann », ou la phrase de l'absence", () => {
    const h0 = herkunftVon(HERKUNFT_ART.UNTERKUNFT_PRUEFUNG, { lauf: { gelesen: true, faelle: 1, am: "2026-12-12T06:00:00Z", bericht: [] } });
    expect(renderToStaticMarkup(createElement(Herkunft, { herkunft: h0 }))).not.toContain("herkunft.zeitleiste");
    an(true);
    const h = renderToStaticMarkup(createElement(Herkunft, { herkunft: h0 }));
    expect(h).toContain("Seit wann");
    expect(h).toContain("erstes Ereignis");
    const leer = renderToStaticMarkup(createElement(Herkunft, { herkunft: herkunftVon(HERKUNFT_ART.PLAN_IST, { abweichung: { plan: 1, ist: 1, differenz: 0, vergleichbar: true } }) }));
    expect(leer).toContain("herkunft.zeitleiste-leer");
    expect(leer).toContain("Kein datiertes Ereignis");
  });
});
