// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DU LESEBERICHT
//  ① chaque rubrique : valeur, page, état ; les rubriques pilotes en tête ;
//  ② corrigé à la main, saisi à la main, KI acceptée ;
//  ③ plan lu avant ce jour (sans `lesung`) : on ne prétend pas « sicher » ;
//  ④ toutes les phrases tiennent sur un Hinweis vide.
// ============================================================
import { describe, it, expect } from "vitest";
import { siplaModell } from "../siplaModell.js";
import { lesebericht, offeneRubriken, wertText, ZUSTAND } from "../lesebericht.js";
import { LESUNG_TEXT } from "../hinweisTextLesung.js";
import { dossierAnlegen, korrigieren, planVon } from "../dossier.js";
import { schulfall } from "./siplaFixture.js";

const akteur = { id: "u1", name: "Planer Banc" };
const gelesen = (mehr) => siplaModell(schulfall(mehr), { mitLesung: true });
const zeile = (b, pfad) => b.abschnitte.flatMap((a) => a.zeilen).find((z) => z.pfad === pfad);

describe("① rubrique par rubrique", () => {
  it("valeur, page et état ; compteurs par section et en tout", () => {
    const b = lesebericht(gelesen());
    expect(b.ohneFundstellen).toBe(false);
    expect(zeile(b, "gleise.ngl1.vArbeitKmh")).toMatchObject({ wert: "110 km/h", seite: 3, zustand: ZUSTAND.SICHER, steuert: true });
    expect(zeile(b, "gleise.ngl1.richtung")).toMatchObject({ wert: "aus beiden Richtungen", zustand: ZUSTAND.SICHER });
    // « zu Betra Nr. » imprimé et laissé vide : pas une lecture manquée (16.11.2026, essai plan par plan).
    expect(zeile(b, "kopf.betra")).toMatchObject({ wert: null, zustand: ZUSTAND.ENTFAELLT, grund: "im_vordruck_leer", steuert: false });
    // Le Vordruck ne porte la « Dauer der Arbeiten » que dans le bloc de l'Arbeitsgleis.
    expect(zeile(b, "gleise.ngl1.dauer")).toMatchObject({ zustand: ZUSTAND.ENTFAELLT, grund: "nur_arbeitsgleis" });
    expect(b.zaehler.entfaellt).toBeGreaterThan(0);
    expect(zeile(b, "kopf.inKraft").wert).toBe("09.03.2026 08:00 Uhr");
    const summe = b.abschnitte.reduce((s, a) => s + Object.values(a.zaehler).reduce((x, y) => x + y, 0), 0);
    expect(summe).toBe(Object.values(b.zaehler).reduce((x, y) => x + y, 0));
    expect(b.abschnitte.map((a) => a.titel)).toEqual(["Kopf des Sicherungsplans", "Abschnitt 1", "Arbeitsgleis 1", "Nachbargleis 1", "Nachbargleis 2"]);
  });

  it("les rubriques pilotes viennent en tête, et seulement elles", () => {
    const b = lesebericht(gelesen());
    expect(b.steuernd.length).toBeGreaterThan(10);
    expect(b.steuernd.every((z) => z.steuert)).toBe(true);
    expect(b.steuernd.map((z) => z.feld)).toEqual(expect.arrayContaining(["massnahme", "vZulKmh", "vArbeitKmh", "kmVon", "einschaltung", "raeumzeitS", "inKraft", "ausserKraft"]));
  });

  it("l'Art der Einschaltung se déduit de la mesure : lue avec le plan, état de la mesure", () => {
    const m = gelesen();
    const r = dossierAnlegen({ id: "d1", modell: m, akteur, zeit: "2026-11-16T10:00:00Z" });
    const plan = planVon(r.dossier, { haus: {} });
    const b = lesebericht(m, plan, r.dossier);
    const e = zeile(b, "gleise.ngl1.einschaltung");
    expect(e.wert).toBeTruthy();
    expect(e.zustand).toBe(ZUSTAND.SICHER);
    expect(zeile(lesebericht(m), "gleise.ngl1.einschaltung").zustand).toBe(ZUSTAND.FEHLT);
    // Une voie fermée, sans circulation : ni Einschaltung ni sens de circulation, et c'est dit avec sa raison.
    expect(zeile(b, "gleise.agl1.einschaltung")).toMatchObject({ zustand: ZUSTAND.ENTFAELLT, grund: "keine_warnung" });
    expect(zeile(b, "gleise.agl1.richtung")).toMatchObject({ zustand: ZUSTAND.ENTFAELLT, grund: "keine_fahrten" });
  });
});

describe("② la main et la KI", () => {
  it("corrigé à la main : la valeur saisie, la valeur lue gardée ; trace KI reconnue", () => {
    const m = gelesen();
    let d = dossierAnlegen({ id: "d1", modell: m, akteur, zeit: "2026-11-16T10:00:00Z" }).dossier;
    d = korrigieren(d, { gleis: "ngl1", feld: "vArbeitKmh", wert: 100, akteur, zeit: "2026-11-16T10:01:00Z" }).dossier;
    let z = zeile(lesebericht(m, null, d), "gleise.ngl1.vArbeitKmh");
    expect(z).toMatchObject({ wert: "100 km/h", gelesen: "110 km/h", zustand: ZUSTAND.KORRIGIERT, vonKi: false });
    d = { ...d, spur: d.spur.map((s, i) => (i === d.spur.length - 1 ? { ...s, quelle: "ki" } : s)) };
    z = zeile(lesebericht(m, null, d), "gleise.ngl1.vArbeitKmh");
    expect(z.vonKi).toBe(true);
  });

  it("saisi à la main : « von Hand erfasst », jamais « sicher gelesen »", () => {
    const { lesung, ...ohne } = gelesen();
    expect(lesung).toBeTruthy();
    const b = lesebericht({ ...ohne, herkunft: "manuell" });
    expect(b.zaehler.sicher).toBe(0);
    expect(zeile(b, "gleise.agl1.massnahme").zustand).toBe(ZUSTAND.ERFASST);
    expect(b.hinweise.map((h) => h.code)).not.toContain("lesung_ohne_fundstellen");
  });

  it("les rubriques ouvertes (pour la KI) : douteuses ou manquantes ET corrigibles", () => {
    const b = lesebericht(gelesen({ ngl1: { massnahme: [4, 5] } }));
    const offen = offeneRubriken(b).map((z) => z.pfad);
    expect(offen).toContain("gleise.ngl1.massnahme");
    expect(offen).not.toContain("kopf.betra");
    expect(offeneRubriken(null)).toEqual([]);
  });
});

describe("③ plan lu avant ce jour, et cas vides", () => {
  it("sans `lesung` : « gelesen (ohne Fundstelle) » et un Hinweis", () => {
    const b = lesebericht(siplaModell(schulfall()));
    expect(b.ohneFundstellen).toBe(true);
    expect(b.zaehler.sicher).toBe(0);
    expect(zeile(b, "gleise.agl1.massnahme").zustand).toBe(ZUSTAND.OHNE_FUNDSTELLE);
    expect(b.hinweise[0].code).toBe("lesung_ohne_fundstellen");
  });
  it("pas de modèle : un rapport vide, pas d'erreur", () => {
    expect(lesebericht(null).abschnitte).toEqual([]);
    expect(wertText("kmVon", 12.4)).toBe("12,400");
    expect(wertText("fahrten", false)).toBe("Nein");
  });
});

describe("④ les phrases", () => {
  it("chaque code a une phrase, qui tient sur un Hinweis vide", () => {
    for (const [code, t] of Object.entries(LESUNG_TEXT)) {
      const satz = typeof t === "function" ? t({}) : t;
      expect(typeof satz, code).toBe("string");
      expect(satz, code).not.toMatch(/undefined|NaN/);
    }
    const m = gelesen();
    const codes = [...lesebericht(m).hinweise, ...m.lesung.hinweise].map((h) => h.code);
    for (const c of codes) expect(LESUNG_TEXT[c], c).toBeTruthy();
  });
});

describe("⑤ les deux composants se peignent", () => {
  it("Lesebericht : compteurs, rubriques pilotes, pas de KI tant que la maison ne l'a pas allumée ; interrupteur : éteint, phrase de protection des données", async () => {
    const { createElement } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { LeseberichtAbschnitt } = await import("../components/LeseberichtAbschnitt.jsx");
    const { KiHilfeEinstellung } = await import("../components/KiHilfeEinstellung.jsx");
    const m = gelesen({ ngl1: { massnahme: [4, 5] } });
    const d = dossierAnlegen({ id: "d1", modell: m, akteur, zeit: "2026-11-16T10:00:00Z" }).dossier;
    const html = renderToStaticMarkup(createElement(LeseberichtAbschnitt, { dossier: d, plan: null, haus: {}, kiAnbieter: { aktiv: true, vorschlagen: async () => [] } }));
    expect(html).toContain('data-anker="projektierung-lesebericht"');
    expect(html).toContain('data-anker="lesebericht-steuernd"');
    expect(html).toContain("unsicher");
    expect(html).not.toContain('data-anker="lesebericht-ki"');
    expect(renderToStaticMarkup(createElement(LeseberichtAbschnitt, { dossier: d, haus: { ki: { an: true } }, kiAnbieter: { aktiv: true, vorschlagen: async () => [] } }))).toContain('data-anker="lesebericht-ki"');
    expect(renderToStaticMarkup(createElement(LeseberichtAbschnitt, {}))).toBe("");
    const schalter = renderToStaticMarkup(createElement(KiHilfeEinstellung, { haus: {}, darfAendern: true, onSpeichern: async () => true }));
    expect(schalter).toContain("Mit der KI-Hilfe verlassen Texte des Sicherungsplans dieses Gerät");
    expect(schalter).toContain("KI-Hilfe einschalten");
  });
});

// 16.11.2026 (suite) : la longueur que le Vordruck laisse libre, ou vide.
describe("la longueur de l'Arbeitsstelle sans nombre n'est pas une lecture manquée", () => {
  it("feste Arbeitsstelle, « Länge der Arbeitsstelle (optional) » vide : freigestellt", () => {
    const m = gelesen({ abschnitt1: { art: "fest", laengeM: "" } });
    expect(m.abschnitte1[0]).toMatchObject({ art: "fest", laengeM: null });
    expect(zeile(lesebericht(m), "abschnitte1.0.laengeM")).toMatchObject({ zustand: ZUSTAND.ENTFAELLT, grund: "optional_leer" });
  });
  it("wandernde Arbeitsstelle, libellé présent sans nombre : im Vordruck nicht ausgefüllt", () => {
    const m = gelesen({ abschnitt1: { art: "wandernd", laengeM: "" } });
    expect(m.abschnitte1[0]).toMatchObject({ art: "wandernd", laengeM: null });
    expect(zeile(lesebericht(m), "abschnitte1.0.laengeM")).toMatchObject({ zustand: ZUSTAND.ENTFAELLT, grund: "im_vordruck_leer" });
  });
});
