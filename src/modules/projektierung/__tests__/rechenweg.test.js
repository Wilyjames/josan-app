// ============================================================
//  BANC · RECHENWEG
//
//  Pour chaque plan inventé et chaque réglage : le dernier résultat de
//  chaque Rechenweg est la valeur que regeln.js / festeAbsperrung.js ont
//  mise dans le plan. Et chaque ligne porte formule, valeurs et source.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Rechenweg } from "../components/Rechenweg.jsx";
import { RechenwegAbschnitt } from "../components/RechenwegAbschnitt.jsx";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { RECHENWEG_TEXT, rechenweg, zahlText } from "../rechenweg.js";
import { schulfall } from "./siplaFixture.js";

const FAELLE = [
  ["Schulfall, Handschalter 110 km/h", {}, {}],
  ["Stufenverfahren", {}, { asVerfahren: "stufe" }],
  ["Formel mit genauer Geschwindigkeit", {}, { asVerfahren: "formel" }],
  ["Verlängerung bei Handschalter", {}, { handschalterVerlaengerung: true }],
  ["maschineneigene Warnanlage", {}, { maschineneigeneWarnanlage: true }],
  ["La nur an der Arbeitsstelle", {}, { laVerfahren: "arbeitsstelle" }],
  ["La nur an der Arbeitsstelle, 160 statt 60", { tabellen: { vzul: { agl1: 120, ngl1: 160, ngl2: 80 }, v: { agl1: 0, ngl1: 60, ngl2: 0 } } }, { laVerfahren: "arbeitsstelle" }],
  ["Frist über der Tabelle", {}, { sicherheitszuschlagS: 50 }],
  ["Zuschlag des Hauses 30 s", {}, { haus: { sicherheitszuschlagS: 30 } }],
  ["Zuschlag 22 s (Zeile wird aufgerundet)", {}, { sicherheitszuschlagS: 22 }],
  ["ATWS im Nachbargleis", { ngl1: { massnahme: 4 } }, {}],
  ["Feste Absperrung ohne Elementlänge", { ngl1: { massnahme: 2 } }, {}],
  ["Feste Absperrung mit ATWS und Elementen", { ngl1: { massnahme: 3 } }, { faElementLaengeM: 2.5, faUeberstandM: 10 }],
  ["400 m, Warngeber alle 27 m", { abschnitt1: { laengeM: "400,00" } }, { abstandWarngeberM: 27 }],
  ["Plan mit absteigenden km", {}, { planKmAbsteigend: true }],
  ["Warnung im gesperrten Arbeitsgleis", { agl: { massnahme: 2, warnung: true }, tabellen: { v: { agl1: 40, ngl1: 110, ngl2: 0 } } }, { einschaltungWahl: "handschalter", handschalterVerlaengerung: true }],
];

const PUNKTUELL = "Warngeber = punktuelle Warnung, einer je Richtung";

const fall = (mehr, optionen) => {
  const modell = siplaModell(schulfall(mehr));
  const plan = planen(modell, optionen);
  return { modell, plan, r: rechenweg(modell, plan, undefined, { haus: optionen.haus, planKmAbsteigend: optionen.planKmAbsteigend }) };
};

describe("rechenweg : le dernier résultat est la valeur du plan", () => {
  for (const [name, mehr, optionen] of FAELLE) {
    it(name, () => {
      const { plan, r } = fall(mehr, optionen);
      expect(r.hinweise.filter((h) => h.code === "rechenweg_weicht_ab")).toEqual([]);
      for (const w of r.wege) {
        expect(w.stimmt, w.titel).toBe(true);
        // La dernière ligne du calcul (hors comptes annexes) porte la valeur du plan.
        // Voir DÉFAUT 7 : la ligne « Zum Vergleich » de la punktuelle Warnung n'est pas marquée gegenprobe.
        const haupt = w.schritte.filter((s) => !s.gegenprobe && !(w.formelTitel === PUNKTUELL && s.titel.startsWith("Zum Vergleich")));
        expect(haupt.at(-1).ergebnis, w.titel).toBe(w.planWert);
        expect(w.formelTitel, w.titel).toBeTruthy();
      }
      // Chaque voie avertie : la case du tableau 3.1.
      const mitAs = plan.rechnungen.filter((x) => x.as);
      expect(r.wege.filter((w) => w.art === "annaeherung")).toHaveLength(mitAs.length);
      for (const x of mitAs) {
        const w = r.wege.find((y) => y.id === `as:${x.gleis}`);
        expect(w.ergebnis).toBe(x.as.meter);
        expect(w.ergebnis).toBe(plan.tabelle31.find((s) => s.gleis === x.gleis).annaeherungsstrecke);
      }
      // Chaque feuille, chaque côté : la distance et le Beginn.
      plan.blaetter.forEach((b, i) => {
        for (const seite of ["links", "rechts"]) {
          const w = r.wege.find((y) => y.id === `blatt:${i}:${seite}`);
          expect(w, `${name} Blatt ${i} ${seite}`).toBeTruthy();
          expect(w.annaeherungsstreckeM).toBe(b[seite].annaeherungsstreckeM);
          expect(w.ergebnis).toBe(b[seite].beginnKm);
        }
        if (b.warngeber) expect(r.wege.find((y) => y.id === `blatt:${i}:warngeber`).ergebnis).toBe(b.warngeber.gesamt);
      });
      for (const f of plan.festeAbsperrungen) expect(r.wege.find((y) => y.id === `fa:${f.gleis}`).ergebnis).toBe(f.gesamtM);
    });
  }

  it("les cas couvrent des feuilles, des majorations et des Feste Absperrungen", () => {
    const alle = FAELLE.map(([, mehr, optionen]) => fall(mehr, optionen));
    expect(alle.every((x) => x.r.wege.length > 0)).toBe(true);
    expect(alle.some((x) => x.plan.blaetter.length > 0)).toBe(true);
    expect(alle.some((x) => x.plan.festeAbsperrungen.length > 0)).toBe(true);
    expect(alle.some((x) => x.plan.rechnungen.some((y) => y.as && y.as.zuschlagM === 150))).toBe(true);
    expect(alle.some((x) => x.plan.rechnungen.some((y) => y.as && y.as.vLaKmh != null))).toBe(true);
    expect(alle.some((x) => x.plan.rechnungen.some((y) => y.as && y.as.ausserhalbTabelle))).toBe(true);
  });
});

describe("rechenweg : ce qu'une ligne porte", () => {
  it("chaque étape a titre, formule, valeurs, unité et source", () => {
    for (const [, mehr, optionen] of FAELLE) {
      for (const w of fall(mehr, optionen).r.wege) {
        expect(w.eingaben.length).toBeGreaterThan(0);
        for (const e of w.eingaben) { expect(e.name).toBeTruthy(); expect(e.herkunft).toBeTruthy(); expect(e.quelle).toBeTruthy(); }
        for (const s of w.schritte) {
          for (const k of ["titel", "formel", "eingesetzt", "einheit", "quelle"]) expect(s[k], `${w.titel} · ${s.titel} · ${k}`).toBeTruthy();
        }
      }
    }
  });

  it("Schulfall : la forme du propriétaire — formule, Frist décomposée, valeur exacte, arrondi dit", () => {
    const { r } = fall({}, {});
    const w = r.wege.find((x) => x.art === "annaeherung");
    expect(w.formelTitel).toBe("Annäherungsstrecke = Geschwindigkeit ÷ 3,6 × Sicherheitsfrist");
    expect(w.eingaben.map((e) => e.name)).toEqual(expect.arrayContaining(["Geschwindigkeit während der Arbeiten", "Räumzeit", "Sicherheitszuschlag"]));
    const [frist, v, zeile, umrechnen, strecke, rundung, tabelle, ende] = w.schritte;
    expect(frist).toMatchObject({ eingesetzt: "0 + 25", ergebnis: 25, einheit: "s", quelle: "DGUV Regel 101-024, 4.5.7" });
    expect(v).toMatchObject({ eingesetzt: "110 km/h", ergebnis: 120, rundung: "auf" });
    expect(zeile).toMatchObject({ ergebnis: 25, rundung: "auf" });
    expect(umrechnen).toMatchObject({ titel: "Geschwindigkeit umrechnen", eingesetzt: "120 ÷ 3,6", einheit: "m/s" });
    expect(zahlText(umrechnen.ergebnis)).toBe("33,33");
    // 33,33 s'affiche, mais le calcul part de la valeur exacte : 120 / 3,6 × 25, pas 33,33 × 25 = 833,25.
    expect(strecke).toMatchObject({ titel: "Annäherungsstrecke berechnen", eingesetzt: "33,33 × 25", einheit: "m" });
    expect(strecke.ergebnis).toBeCloseTo((120 / 3.6) * 25, 9);
    expect(zahlText(w.roh.wert)).toBe("833,33");
    expect(rundung).toMatchObject({ eingesetzt: "833,33", zeichen: "→", ergebnis: 840, rundung: "auf", block: "rundung" });
    expect(tabelle).toMatchObject({ eingesetzt: "Spalte 120 km/h, Zeile 25 s", ergebnis: 840, quelle: "DGUV Regel 101-024, Anhang 4.1", block: "rundung" });
    expect(ende).toMatchObject({ eingesetzt: "840 + 0", ergebnis: 840, block: "rundung" });
    expect(ende.bedingung).toMatch(/kein Zuschlag/);
    expect(w.anmerkung).toMatch(/Tabelle/);
  });

  it("l'exemple du propriétaire : 60 km/h, 25 s → 16,67 m/s → 416,67 m → 420 m", () => {
    const { plan, r } = fall({ tabellen: { v: { agl1: 0, ngl1: 60, ngl2: 0 } } }, {});
    const w = r.wege.find((x) => x.art === "annaeherung");
    const s = (titel) => w.schritte.find((x) => x.titel === titel);
    expect(s("Geschwindigkeit umrechnen").eingesetzt).toBe("60 ÷ 3,6");
    expect(zahlText(s("Geschwindigkeit umrechnen").ergebnis)).toBe("16,67");
    expect(s("Annäherungsstrecke berechnen").eingesetzt).toBe("16,67 × 25");
    expect(zahlText(s("Annäherungsstrecke berechnen").ergebnis)).toBe("416,67");
    expect(s("Rundung auf volle 10 m").ergebnis).toBe(420);
    expect(w.ergebnis).toBe(420);
    expect(plan.rechnungen.find((x) => x.as).as.meter).toBe(420);
  });

  it("la majoration de 150 m dit sa condition", () => {
    const hand = fall({}, { handschalterVerlaengerung: true }).r.wege.find((x) => x.art === "annaeherung");
    const ende = hand.schritte[hand.schritte.length - 1];
    expect(ende).toMatchObject({ eingesetzt: "840 + 150", ergebnis: 990, quelle: "Vordruck 132.0118V10, Tabelle 3.1, Fußnote 2" });
    expect(ende.bedingung).toMatch(/Handschalter/);
    const maschine = fall({}, { maschineneigeneWarnanlage: true }).r.wege.find((x) => x.art === "annaeherung");
    expect(maschine.schritte[maschine.schritte.length - 1].bedingung).toMatch(/maschineneigene Warnanlage: eingeschaltet/);
  });

  it("un réglage dit son étage : standard, maison, plan ou dossier", () => {
    const zuschlag = (optionen) => fall({}, optionen).r.wege[0].eingaben.find((e) => e.parameter === "sicherheitszuschlagS");
    expect(zuschlag({})).toMatchObject({ wert: 25, herkunft: "Standard", eigen: false });
    expect(zuschlag({ haus: { sicherheitszuschlagS: 30 } })).toMatchObject({ wert: 30, herkunft: "Einstellung des Hauses", eigen: true });
    expect(zuschlag({ sicherheitszuschlagS: 22 })).toMatchObject({ wert: 22, herkunft: "im Dossier eingestellt", eigen: true });
  });

  it("le Beginn s'éloigne de la zone : moins au petit km, plus au grand", () => {
    const { plan, r } = fall({}, {});
    const b = plan.blaetter[0];
    const links = r.wege.find((x) => x.id === "blatt:0:links").schritte.at(-1);
    const rechts = r.wege.find((x) => x.id === "blatt:0:rechts").schritte.at(-1);
    expect(links.eingesetzt).toBe(`${b.links.km.toFixed(3).replace(".", ",")} − 840 ÷ 1000`);
    expect(rechts.eingesetzt).toBe(`${b.rechts.km.toFixed(3).replace(".", ",")} + 840 ÷ 1000`);
    const ab = fall({}, { planKmAbsteigend: true });
    expect(ab.r.wege.find((x) => x.id === "blatt:0:links").schritte.at(-1).eingesetzt).toContain("+");
  });

  it("Warngeber (ancienne règle « haus », réglée) : 400 m à 27 m → 14,81 arrondi vers le bas, 7 par direction", () => {
    const { r } = fall({ abschnitt1: { laengeM: "400,00" } }, { abstandWarngeberM: 27, warngeberZaehlung: "haus" });
    const w = r.wege.find((x) => x.art === "warngeber");
    expect(w.schritte[0].eingesetzt).toBe("400 ÷ 27");
    expect(zahlText(w.roh.wert)).toBe("14,81");
    expect(w.schritte[1]).toMatchObject({ eingesetzt: "14,81", ergebnis: 14, rundung: "ab" });
    expect(w.schritte[2]).toMatchObject({ ergebnis: 7, rundung: "auf" });
    expect(w.ergebnis).toBe(14);
  });

  it("Warngeber, comptage « annaeherung » : le calcul réel, Annäherungsstrecke ÷ Abstand, arrondi supérieur dit", () => {
    // Schulfall : 110 km/h → 840 m de chaque côté. 840 ÷ 30 = 28 (tombe juste) ; 840 ÷ 27 = 31,11 (27 × 31 = 837 < 840) → 32.
    const w30 = fall({}, { warngeberZaehlung: "annaeherung" }).r.wege.find((x) => x.art === "warngeber");
    expect(w30.formelTitel).toBe("Warngeber = Annäherungsstrecke ÷ Abstand der Warngeber");
    expect(w30.schritte[0]).toMatchObject({ formel: "Annäherungsstrecke ÷ Abstand", eingesetzt: "840 ÷ 30", ergebnis: 28 });
    expect(w30.schritte[1]).toMatchObject({ eingesetzt: "28", ergebnis: 28, rundung: "auf", bedingung: "geht auf, keine Rundung" });
    // Répartition par sens : 28 = 14 + 14.
    expect(w30.schritte.at(-1)).toMatchObject({ eingesetzt: "14 + 14", ergebnis: 28 });
    expect(w30.ergebnis).toBe(28);
    const { r } = fall({}, { warngeberZaehlung: "annaeherung", abstandWarngeberM: 27 });
    const w27 = r.wege.find((x) => x.art === "warngeber");
    expect(w27.schritte[0].eingesetzt).toBe("840 ÷ 27");
    expect(zahlText(w27.roh.wert)).toBe("31,11");
    expect(w27.schritte[1]).toMatchObject({ eingesetzt: "31,11", ergebnis: 32, rundung: "auf", bedingung: "aufgerundet: 31,11 → 32" });
    expect(w27.schritte.at(-1)).toMatchObject({ eingesetzt: "16 + 16", ergebnis: 32 });
    expect(r.hinweise.filter((h) => h.code === "rechenweg_weicht_ab")).toEqual([]);
  });

  it("Warngeber, défaut « punktuell » : Schulfall wandernd 60 m → punktuelle Warnung 1 + 1 ; ⌈840 ÷ 30⌉ = 28 à côté, pour comparer", () => {
    const { plan, r } = fall({}, {});
    const w = r.wege.find((x) => x.art === "warngeber");
    // wandernd, 60 m, pas de Warngeber sur machine → 1 par sens, 1 × 2 = 2
    expect(w.formelTitel).toBe(PUNKTUELL);
    expect(w.ergebnis).toBe(2);
    expect(plan.blaetter[0].warngeber).toMatchObject({ gesamt: 2, jeRichtung: 1, grund: "punktuelle_warnung" });
    expect(w.schritte.find((s) => s.titel === "Warngeber insgesamt")).toMatchObject({ eingesetzt: "1 × 2", ergebnis: 2 });
    // 110 km/h → AS 840 m ; 840 ÷ 30 = 28 : montré, pas appliqué.
    expect(w.schritte.find((s) => s.titel.startsWith("Zum Vergleich"))).toMatchObject({ eingesetzt: "840 ÷ 30", ergebnis: 28 });
  });

  // DÉFAUT 7 — rechenweg.js warngeberWeg, branche « punktuelle_warnung » : la ligne « Zum Vergleich:
  // Annäherungsstrecke ÷ Abstand » (28) n'a pas `gegenprobe: true` ; elle devient la dernière ligne du
  // calcul, au lieu du nombre de la feuille (2), et l'écran ne la marque pas « Nebenrechnung ».
  it("corrigé (DÉFAUT 7) · punktuelle Warnung : la ligne de comparaison est une Nebenrechnung, la dernière ligne porte la valeur du plan", () => {
    const w = fall({}, {}).r.wege.find((x) => x.art === "warngeber");
    expect(w.schritte.filter((s) => !s.gegenprobe).at(-1).ergebnis).toBe(w.planWert);
  });

  it("Feste Absperrung : longueur, dépassement, éléments arrondis vers le haut", () => {
    const { plan, r } = fall({ ngl1: { massnahme: 3 } }, { faElementLaengeM: 2.5, faUeberstandM: 10 });
    const f = plan.festeAbsperrungen[0];
    const w = r.wege.find((x) => x.art === "feste_absperrung");
    expect(w.schritte[1]).toMatchObject({ eingesetzt: `${f.laengeM} + 2 × 10`, ergebnis: f.gesamtM });
    expect(w.schritte.find((s) => s.titel === "Elemente")).toMatchObject({ ergebnis: f.elemente, rundung: "auf" });
    expect(w.schritte.find((s) => s.titel === "Pfosten").ergebnis).toBe(f.pfosten);
    const ohne = fall({ ngl1: { massnahme: 2 } }, {}).r.wege.find((x) => x.art === "feste_absperrung");
    expect(ohne.schritte.find((s) => s.titel === "Elemente").ergebnis).toBeNull();
  });

  it("une valeur du plan faussée ressort en Hinweis, jamais en silence", () => {
    const { modell, plan } = fall({}, {});
    const faux = { ...plan, rechnungen: plan.rechnungen.map((x) => (x.as ? { ...x, as: { ...x.as, meter: x.as.meter + 10 } } : x)) };
    const r = rechenweg(modell, faux);
    expect(r.wege.find((w) => w.art === "annaeherung").stimmt).toBe(false);
    const h = r.hinweise.find((x) => x.code === "rechenweg_weicht_ab");
    expect(RECHENWEG_TEXT[h.code](h)).toMatch(/840.*850/);
  });

  it("sans plan : un Hinweis, pas d'exception ; chaque code a son texte", () => {
    expect(rechenweg(null, null)).toEqual({ wege: [], hinweise: [{ code: "rechenweg_ohne_plan" }] });
    for (const t of Object.values(RECHENWEG_TEXT)) expect(typeof t === "string" || typeof t === "function").toBe(true);
  });
});

describe("rechenweg : l'écran", () => {
  it("la section montre formule, Gegeben, Berechnung, Ergebnis, arrondi et bouton d'impression", () => {
    const { modell, plan } = fall({ tabellen: { v: { agl1: 0, ngl1: 60, ngl2: 0 } } }, {});
    const html = renderToStaticMarkup(createElement(RechenwegAbschnitt, { modell, plan, optionen: {} }));
    for (const t of ['data-anker="projektierung-rechenweg"', "Rechenweg drucken", "Gegeben:", "Berechnung:", "Ergebnis der Formel", "Rundung und Zuschläge:",
      "Geschwindigkeit umrechnen", "60 ÷ 3,6 = 16,67 m/s", "16,67 × 25 = 416,67 m", "416,67 → 420 m", "DGUV Regel 101-024, 4.5.7", "Rechenweg und Plan stimmen überein"]) expect(html, t).toContain(t);
  });

  it("sans props : rien ne casse ; <Rechenweg schritte> seul suffit", () => {
    expect(renderToStaticMarkup(createElement(RechenwegAbschnitt, {}))).toBe("");
    expect(renderToStaticMarkup(createElement(Rechenweg, { schritte: [] }))).toContain("Kein Rechenweg");
    const html = renderToStaticMarkup(createElement(Rechenweg, { schritte: [{ titel: "Sicherheitsfrist berechnen", formel: "a + b", eingesetzt: "0 + 25", ergebnis: 25, einheit: "s", quelle: "Q" }] }));
    expect(html).toContain("0 + 25 = 25 s");
  });
});
