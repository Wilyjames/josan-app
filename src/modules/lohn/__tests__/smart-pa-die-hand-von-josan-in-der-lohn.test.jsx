// ============================================================
//  SMART v2 · LOT H du §13 (concept V2 §7.5) — LE PRÜFASSISTENT, MAIN DE
//  JOSAN DANS LA PAIE. Deux étages.
//
//  UNIT, nourri par la VRAIE `lohnAnomalien` (les douze cas du banc des
//  destinations) :
//   ① chacune des douze causes a sa phrase (sans nombre) et ses responsables
//     selon le §7.5.3 ; le taux manquant aussi ;
//   ② le regroupement par cause compte, nomme les personnes et garde le geste
//     de la règle ; par personne, il compte ses points ;
//   ③ la phrase de tête ne nomme que ce qui BLOQUE ; vide, « abschließbar » ;
//     TÉMOIN : une cause « mittel » seule ne bloque pas ;
//   ④ la mémoire : une cause qui revient chez la même personne dans deux des
//     trois mois lus ; sans mois passés, « nicht gemessen ».
//  SCHIRM : la phrase de tête porte le signe de Josan, les deux onglets, les
//  responsables, la mémoire ; la clôture n'est jamais un bouton du panneau.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { lohnAnomalien, pruefPunkte, pruefGruppen, beifahrerKopf, pruefGedaechtnis, PRUEF_URSACHE }
  from "../pruefassistent.js";
import PruefassistentPanel from "../components/PruefassistentPanel.jsx";

const schicht = (o = {}) => ({ datum: "2026-08-10", baustelle: "BAU-1", stunden: 7.5,
  weekTag: "10.08-16.08.26", block: 0, tag: 0, ...o });
const FAELLE = {
  zukunft_gezaehlt: { name: "A", schichten: [schicht({ datum: "2026-08-20" })] },
  stunden_ohne_durchfuehrung: { name: "B", schichten: [schicht({ durchgefuehrt: false })] },
  nicht_bestaetigt: { name: "C", schichten: [schicht({ bestaetigt: false })] },
  doppelte_stunden: { name: "D", schichten: [schicht(), schicht()] },
  stunden_tag_hoch: { name: "E", schichten: [schicht({ stunden: 9 }), schicht({ baustelle: "BAU-2", stunden: 8 })] },
  abwesend_mit_stunden: { name: "F", abwesend: true, schichten: [schicht()] },
  zuschlag_ungewoehnlich: { name: "G", brutto: 100, zuschlaege: 60, schichten: [] },
  azk_abweichung: { name: "H", azkSaldo: 50, azkErwartet: 10, schichten: [] },
  vorschuss_offen: { name: "I", vorschussOffen: 200, schichten: [] },
  kraftstoff_abzug_offen: { name: "J", kraftstoffAbzugOffen: 50, schichten: [] },
  vertrag_ueberschritten: { name: "K", stunden: 200, vertragStunden: 168, schichten: [] },
  zulage_falsch: { name: "L", funktion: "250 BE", zulageErwartet: 10, zulageGezahlt: 0, schichten: [] },
};
const HEUTE = "2026-08-11";
const ALLE = lohnAnomalien(Object.values(FAELLE), null, HEUTE);
const RES = { rows: [{ name: "M", ohneSatz: 2 }] };

describe("Prüfassistent · UNIT", () => {
  it("① chaque cause a sa phrase sans nombre et ses responsables (§7.5.3)", () => {
    for (const typ of Object.keys(FAELLE)) {
      const u = PRUEF_URSACHE[typ];
      expect(u, typ).toBeTruthy();
      expect(u.satz, typ).not.toMatch(/\d/);
      expect(u.verantwortlich.length, typ).toBeGreaterThan(0);
    }
    expect(PRUEF_URSACHE.nicht_bestaetigt.verantwortlich).toEqual(["einsatzleiter", "mitarbeiter"]);
    expect(PRUEF_URSACHE.kraftstoff_abzug_offen.verantwortlich).toEqual(["kraftstoff", "lohn"]);
    expect(PRUEF_URSACHE.ohne_stundensatz.satz).toBe("Kein Stundensatz hinterlegt");
  });

  it("② par cause : compté, personnes nommées, geste de la règle ; par personne : ses points", () => {
    const punkte = pruefPunkte(ALLE, RES);
    const g = pruefGruppen(punkte, "ursache");
    const nb = g.find((x) => x.key === "nicht_bestaetigt");
    expect(nb.personen).toEqual(["C"]);
    expect(nb.ziel, "le geste vient de la règle").toBeTruthy();
    const satz = g.find((x) => x.key === "ohne_stundensatz");
    expect(satz.anzahl, "les Schichten à zéro euro se comptent").toBe(2);
    const p = pruefGruppen(punkte, "person");
    expect(p.find((x) => x.key === "D").anzahl).toBeGreaterThan(0);
  });

  it("③ la phrase de tête ne nomme que ce qui bloque ; TÉMOIN : une cause « mittel » seule ne bloque pas", () => {
    const k = beifahrerKopf(pruefPunkte(ALLE, RES));
    expect(k.abschliessbar).toBe(false);
    expect(k.punkte.map((x) => x.typ)).toContain("ohne_stundensatz");
    expect(k.punkte.map((x) => x.typ)).not.toContain("nicht_bestaetigt");
    const nurMittel = beifahrerKopf(pruefPunkte(lohnAnomalien([FAELLE.nicht_bestaetigt], null, HEUTE), null));
    expect(nurMittel).toEqual({ abschliessbar: true, punkte: [] });
  });

  it("④ la mémoire : deux mois sur trois chez la même personne ; sans mois passés, « nicht gemessen »", () => {
    expect(pruefGedaechtnis(null)).toEqual({ gemessen: false, wiederholt: [] });
    const nb = lohnAnomalien([FAELLE.nicht_bestaetigt], null, HEUTE);
    const g = pruefGedaechtnis([{ monat: "2026-08", anomalien: nb }, { monat: "2026-07", anomalien: [] },
      { monat: "2026-06", anomalien: nb }]);
    expect(g.wiederholt).toEqual([{ name: "C", typ: "nicht_bestaetigt", monate: ["2026-08", "2026-06"],
      satz: "Schichten nicht bestätigt", gelesen: 3 }]);
    expect(pruefGedaechtnis([{ monat: "2026-08", anomalien: nb }]).wiederholt, "un seul mois ne répète rien").toEqual([]);
  });
});

describe("Prüfassistent · SCHIRM", () => {
  const rendre = (props) => renderToStaticMarkup(createElement(PruefassistentPanel,
    { res: { rows: [], summe: { brutto: 0 } }, monat: "2026-08", sd: { mitarbeiter: [] }, ...props }));
  it("la phrase de tête porte le signe de Josan, et la clôture n'est pas un bouton du panneau", () => {
    const h = rendre({});
    expect(h).toContain('data-anker="lohn-pruef-beifahrer"');
    expect(h).toContain("jd-marke");
    expect(h).toContain('data-anker="lohn-pruef-beifahrer-frei"');
    const src = readFileSync(new URL("../components/PruefassistentPanel.jsx", import.meta.url), "utf8");
    expect(src, "aucun geste de clôture dans le panneau").not.toMatch(/monatSchliessen|abschliessen\(|Monat schließen/);
  });
  it("sans mois passés, la mémoire dit « nicht gemessen » ; avec, elle se mesure", () => {
    expect(rendre({})).toContain('data-anker="lohn-pruef-gedaechtnis-stumm"');
    expect(rendre({ vormonate: [] })).not.toContain('data-anker="lohn-pruef-gedaechtnis-stumm"');
  });
  it("le fichier de classes porte une règle pour chaque classe pa-* du panneau", () => {
    const css = readFileSync(new URL("../pruefassistent.css.txt", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|!important|gradient/);
    const src = readFileSync(new URL("../components/PruefassistentPanel.jsx", import.meta.url), "utf8");
    const klassen = [...new Set([...src.matchAll(/["' ](pa-[a-z-]+)/g)].map((m) => m[1]))];
    expect(klassen.length).toBeGreaterThan(6);
    for (const k of klassen) expect(css, "règle manquante : ." + k).toMatch(new RegExp("\\." + k + "[{ :,.>]"));
  });
});

// ============================================================
//  07.10.2026 · LOT J — LA VORSCHAU DU MOIS REMONTE VERS LA FILE, sans que la
//  coque recalcule la Prüfung. Un banc de rendu statique ne joue pas
//  `useEffect` : la remontée se prouve dans la source, et la forme par la
//  VRAIE `monatAbschlussQuelle`.
// ============================================================
describe("Prüfassistent · VORSCHAU vers la file", () => {
  const SRC = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
  it("la Prüfung du mois part par `onVorschau`, seulement pour le mois où l'on vit, clôture et Klärung lues", () => {
    expect(SRC).toMatch(/useLohnVorschauQuellen\(mk, pruefung,/);
    expect(SRC).toContain("const vorschauGelesen = mk === monatJetzt && abschlussQ.isSuccess && klaerQ.isSuccess;");
    expect(SRC).toMatch(/if \(vorschauGelesen && typeof onVorschau === "function"\) onVorschau\(vorschauQuellen\);/);
    expect(SRC, "la prop descend de LohnBereich à MonatTab").toMatch(/const gemein = \{[\s\S]{0,200}onVorschau, wer \}/);   // P053-5 (lot K) : `wer` suit `onVorschau` dans la même prop commune — pin aussi strict
  });
  it("la forme remontée est celle du producteur ; TÉMOIN : un point ouvert le 26 devient une tâche", async () => {
    const { monatAbschlussQuelle } = await import("../../../lib/vorschau/lohn.js");
    const jetzt = new Date(2026, 9, 26, 10);
    const pruefung = { punkte: [{ id: "ln", label: "Rückläufe", offen: 2 }, { id: "ist", label: "Ist-Zeiten", offen: 0 }] };
    expect(monatAbschlussQuelle({ monat: "2026-10", pruefung, jetzt })).toEqual([{ id: "monat|2026-10", name: "2026-10",
      stand: "offen", betroffen: [{ id: "ln", label: "Rückläufe", anzahl: 2 }] }]);
    expect(monatAbschlussQuelle({ monat: "2026-10", pruefung, geschlossen: true, jetzt })).toEqual([]);
    expect(monatAbschlussQuelle({ monat: "2026-10", pruefung: null, jetzt }), "Prüfung absente : non lu").toBeNull();
  });
});
