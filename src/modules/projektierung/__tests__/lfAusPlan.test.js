// ============================================================
//  Banc · la Lf-Signalisierung dans le dossier : pré-remplissage depuis le
//  Sicherungsplan (lfAusPlan.js), calcul du dossier, matériel, et rendu
//  statique de la section (LfAbschnitt.jsx). Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as pdfLib from "pdf-lib";
import { LF_AUS_PLAN_ART, lfAusPlan, lfBerechnen, lfEingabePlanen, lfGewicht, lfGleiseMitLangsamfahrt, lfLeereEingabe, lfListe, lfMaterial, lfStelleAus } from "../lfAusPlan.js";
import { LF_BREMSWEG_UEBLICH, lfPlanen } from "../lfSignalisierung.js";
import { blattLfPdf, lfSeiten } from "../blattLf.js";
import { LF_TEXT } from "../hinweisTextLf.js";
import { HINWEIS_TEXT } from "../hinweisText.js";
import * as W from "../blattLfWortlaut.js";

const SCHIRM = await import("../components/LfAbschnitt.jsx");

const modell = (mehr = {}) => ({
  kopf: { nummer: "XX9-26-00001", betra: "B-000/26", inKraft: "01.03.2026", ausserKraft: "05.03.2026" },
  abschnitte1: [{ ort: "freie_strecke", strecke: "9999", betriebsstelle: "Musterstadt – Beispielheim" }],
  gleise: [
    { art: "agl", nr: 1, name: "9999-1, von Musterstadt nach Beispielheim", kmVon: 12.4, kmBis: 13, massnahme: 1, vZulKmh: 120, vArbeitKmh: null, fahrten: false },
    { art: "ngl", nr: 1, name: "9999-2, von Beispielheim nach Musterstadt", kmVon: "12,400", kmBis: "13,000", massnahme: 5, vZulKmh: 120, vArbeitKmh: 70, fahrten: true },
  ],
  ...mehr,
});
const codes = (liste) => liste.map((h) => h.code);

describe("① le pré-remplissage depuis le Sicherungsplan", () => {
  it("la voie circulée à vitesse abaissée devient une Langsamfahrstelle ; l'en-tête vient du plan", () => {
    const { eingabe, hinweise } = lfAusPlan(modell(), null, {});
    expect(eingabe.kopf).toEqual({ strecke: "9999", betriebsstelle: "Musterstadt – Beispielheim", betraNr: "B-000/26", gueltigVom: "01.03.2026", gueltigBis: "05.03.2026" });
    expect(eingabe.stellen).toHaveLength(1);
    expect(eingabe.stellen[0]).toMatchObject({
      gleis: "9999-2, von Beispielheim nach Musterstadt", kmVon: "12,400", kmBis: "13,000", vKmh: "70", vStrecke: "120",
      ort: "strecke", streckenart: "zweigleisig", richtung: "beide", gewoehnlicheRichtung: "offen",
    });
    // Le Bremsweg n'est jamais dans le plan : vide, et le calcul le réclame.
    expect(eingabe.bremsweg).toBe("");
    expect(eingabe.absteigend).toBe(false);
    expect(codes(hinweise)).toEqual(["lf_aus_plan_richtung_pruefen"]);
    expect(eingabe.planHinweise).toEqual(["lf_aus_plan_richtung_pruefen"]);
    const r = lfEingabePlanen(eingabe);
    expect(codes(r.hinweise)).toContain("lf_bremsweg_fehlt");
    expect(r.sperrend).toBe(1);
  });

  it("km descendants et Bremsweg du dossier sont repris ; le numéro suit les saisies existantes", () => {
    const { eingabe } = lfAusPlan(modell(), null, { planKmAbsteigend: true, lfBremswegM: 1000, lf: [{ id: 4 }] });
    expect(eingabe).toMatchObject({ id: 5, absteigend: true, bremsweg: "1000" });
    const r = lfEingabePlanen(eingabe);
    expect(r.sperrend).toBe(0);
    // Deux sens : Lf 1 à 1 000 m de part et d'autre, Lf 3 à la fin, sans longueur de train.
    expect(r.plan.stellen[0].richtungen.map((x) => [x.richtung, x.lf1Km, x.lf2Km, x.lf3Km])).toEqual([["steigend", 11.4, 12.4, 13], ["fallend", 14, 13, 12.4]]);
    expect(codes(r.hinweise)).toEqual(expect.arrayContaining(["lf_aus_plan_richtung_pruefen", "lf_seite_pruefen"]));
  });

  it("sans vitesse abaissée : les voies circulées, vitesse vide, et l'alerte", () => {
    const m = modell({ gleise: [{ art: "ngl", nr: 1, name: "9999-2", kmVon: 12.4, kmBis: 13, vZulKmh: 120, vArbeitKmh: null, fahrten: true }] });
    const { eingabe, hinweise } = lfAusPlan(m, null, {});
    expect(eingabe.stellen[0]).toMatchObject({ kmVon: "12,400", vKmh: "", vStrecke: "120", streckenart: "offen" });
    expect(codes(hinweise)).toEqual(["lf_aus_plan_ohne_geschwindigkeit", "lf_aus_plan_richtung_pruefen"]);
    expect(lfGleiseMitLangsamfahrt(m)).toEqual([]);
  });

  it("plan vide, voie sans km, gare : rien n'est inventé", () => {
    expect(codes(lfAusPlan(null, null).hinweise)).toEqual(["lf_aus_plan_keine_gleise"]);
    expect(lfAusPlan({}, null, null).eingabe.stellen).toHaveLength(1);
    const m = modell({ abschnitte1: [{ ort: "bahnhof" }], gleise: [{ art: "ngl", nr: 2, name: null, kmVon: null, kmBis: null, vZulKmh: null, vArbeitKmh: 40, fahrten: null }] });
    expect(lfAusPlan(m, null, {}).eingabe.stellen[0]).toMatchObject({ gleis: "ngl2", kmVon: "", kmBis: "", vKmh: "40", vStrecke: "", ort: "bahnhof", streckenart: "offen" });
  });
});

describe("② le calcul du dossier et le matériel", () => {
  const eingabe = (id, mehr) => lfLeereEingabe({ id, bremsweg: 1000, stellen: [{ gleis: "N", kmVon: "20,000", kmBis: "20,600", vKmh: "70", richtung: "steigend", ...mehr }] });

  it("plusieurs Lf-Signalisierungen : chacune son plan, les alertes portent leur rang, le matériel s'additionne", () => {
    const r = lfBerechnen(modell(), null, [eingabe(1), eingabe(2, { vKmh: "25" })], { haus: {} });
    expect(r.signalisierungen).toHaveLength(2);
    expect(r.signalisierungen[0].plan.signale.map((s) => [s.signal, s.km])).toEqual([["lf1", 19], ["lf2", 20], ["lf3", 20.6]]);
    expect(r.hinweise).toEqual([{ code: "lf_geschwindigkeit_kein_zehner", stelle: 0, gleis: "N", signalisierung: 1 }]);
    expect(r.sperrend).toBe(1);
    expect(r.material).toEqual(lfMaterial(r.signalisierungen[0].plan));
    expect(r.material).toContainEqual({ artikel: W.lfMaterialSignal("lf1", "7"), menge: 1, einheit: "Stück" });
    expect(r.material).toContainEqual({ artikel: W.LF_SIGNAL.lf3, menge: 1, einheit: "Stück" });
    const doppelt = lfMaterial(lfBerechnen(null, null, [eingabe(1), eingabe(2)]));
    expect(doppelt.find((x) => x.artikel === W.LF_SIGNAL.lf2).menge).toBe(2);
    expect(lfMaterial(null)).toEqual([]);
    expect(lfMaterial(lfEingabePlanen(eingabe(1)))).toEqual(r.material);
  });

  it("le plan abaisse une vitesse et le dossier n'a pas de Lf-Signalisierung : dit, pas décidé", () => {
    expect(lfBerechnen(modell(), null, undefined)).toMatchObject({ signalisierungen: [], sperrend: 0, material: [], hinweise: [{ code: "lf_plan_ohne_signalisierung", gleis: "ngl1" }] });
    expect(lfBerechnen(null, null, "kaputt").hinweise).toEqual([]);
    expect(lfListe([null, 3, { id: 1 }])).toEqual([{ id: 1 }]);
  });

  it("la ligne n'est pas plus rapide que la zone : alerte, rien n'est retiré", () => {
    const p = lfPlanen([lfStelleAus({ ...eingabe(1).stellen[0], vStrecke: "70" })], { lfBremswegM: 700 });
    expect(codes(p.hinweise)).toEqual(["lf_strecke_nicht_schneller"]);
    expect(p.signale).toHaveLength(3);
    expect(lfPlanen([lfStelleAus({ ...eingabe(1).stellen[0], vStrecke: "120" })], { lfBremswegM: 700 }).hinweise).toEqual([]);
    expect(LF_BREMSWEG_UEBLICH).toEqual([1000, 700, 400]);
  });

  it("chaque alerte neuve a son poids et sa phrase", () => {
    for (const code of [...Object.keys(LF_AUS_PLAN_ART), "lf_strecke_nicht_schneller"]) {
      // Une phrase chiffrée (comparaison avec la Betra) est une fonction : elle se lit avec ses valeurs.
      expect(typeof LF_TEXT[code] === "function" ? LF_TEXT[code]({}) : LF_TEXT[code], code).toMatch(/\.$/);
      expect(HINWEIS_TEXT[code], code).toBe(LF_TEXT[code]);
      expect(["zu_quittieren", "info"]).toContain(lfGewicht(code));
    }
    expect(lfGewicht("lf_bremsweg_fehlt")).toBe("sperrend");
  });
});

describe("③ les pages pour le dossier PDF complet", () => {
  it("lfSeiten ajoute ses pages à un document ouvert ; la feuille seule rend les mêmes", async () => {
    const plan = lfEingabePlanen(lfLeereEingabe({ bremsweg: 1000, stellen: [{ gleis: "N", kmVon: "20,000", kmBis: "20,600", vKmh: "70" }] })).plan;
    const doc = await pdfLib.PDFDocument.create();
    doc.addPage();
    const r = await lfSeiten(pdfLib, doc, plan, { status: "entwurf", kopf: { betraNr: "B-000/26" } });
    expect(r.seiten).toBeGreaterThan(0);
    expect(doc.getPageCount()).toBe(1 + r.seiten);
    expect(r.ueberlaeufe).toEqual([]);
    const allein = await blattLfPdf(pdfLib, plan, { kopf: { betraNr: "B-000/26" } });
    expect(allein.seiten).toBe(r.seiten);
    expect(allein.bytes.length).toBeGreaterThan(1000);
  });
});

describe("④ la section du dossier se peint", () => {
  const malen = (props) => renderToStaticMarkup(createElement(SCHIRM.LfAbschnitt, props));

  it("sans props, sans saisie : la liste vide et les deux boutons", () => {
    for (const props of [{}, { optionen: null, modell: null }]) {
      const html = malen(props);
      expect(html).toContain('data-anker="projektierung-lfabschnitt"');
      expect(html).toContain('data-anker="projektierung-lfabschnitt-keine"');
      expect(html).toContain('data-anker="projektierung-lfabschnitt-leer"');
      expect(html).not.toContain('data-anker="projektierung-lfabschnitt-lf"');
    }
    expect(SCHIRM.default).toBe(SCHIRM.LfAbschnitt);
  });

  it("le plan abaisse une vitesse : la section le dit", () => {
    const html = malen({ modell: modell(), optionen: {}, setzen: () => true });
    expect(html).toContain("setzt die Geschwindigkeit an der Arbeitsstelle herab");
    expect(html).not.toMatch(/data-anker="projektierung-lfabschnitt-aus-plan"[^>]*disabled/);
  });

  it("une saisie du dossier : tuiles, tableau, schéma, matériel, feuille", () => {
    const lf = [lfAusPlan(modell(), null, { lfBremswegM: 1000 }).eingabe];
    const html = malen({ modell: modell(), optionen: { lf }, setzen: () => true });
    for (const anker of ["", "-kennzahlen", "-tabelle", "-bild", "-schema", "-material", "-pdf", "-hinweis-lf_aus_plan_richtung_pruefen", "-vorbelegung-geprueft"]) expect(html).toContain(`data-anker="projektierung-lfabschnitt-lf${anker}"`);
    for (const wort of ["11,400", "12,400", "13,000", "14,000", "B-000/26", W.LF_SIGNAL.lf1, "<svg", "<polygon", 'class="kpis"', 'class="fgrid"']) expect(html).toContain(wort);
    expect(html).toContain('data-anker="projektierung-lfabschnitt-wahl-1"');
    expect(html).not.toMatch(/style="(?!background)/);
  });

  it("dossier verrouillé : rien ne se saisit, rien ne s'ajoute", () => {
    const lf = [lfAusPlan(modell(), null, { lfBremswegM: 1000 }).eingabe];
    const html = malen({ modell: modell(), optionen: { lf }, nurLesen: true });
    for (const anker of ["projektierung-lfabschnitt-aus-plan", "projektierung-lfabschnitt-leer", "projektierung-lfabschnitt-entfernen", "projektierung-lfabschnitt-lf-neu", "projektierung-lfabschnitt-lf-vorbelegung-geprueft"]) expect(html).not.toContain(`data-anker="${anker}"`);
    expect(html).toMatch(/data-anker="projektierung-lfabschnitt-lf-bremsweg"[^>]*disabled|disabled[^>]*data-anker="projektierung-lfabschnitt-lf-bremsweg"/);
    expect(html).toContain('data-anker="projektierung-lfabschnitt-lf-tabelle"');
  });
});
