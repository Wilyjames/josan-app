// ============================================================
//  WEG-TOLERANZ DU VORSCHLAG — ORDRE DE LE PROPRIÉTAIRE (24.10.2026, Wortlaut) :
//  « Pour le carburant, tu n'as pas mis la tolérance. La tolérance : quand on
//    calcule le Verbrauch par rapport au kilomètre et au prix de l'essence,
//    on peut par exemple ajouter 5% sur le trajet. Et ce n'est pas encore
//    paramétrable alors que je t'ai demandé de le faire. »
//
//  Ce banc tient les quatre promesses de la règle :
//   ① la tolérance PAR DÉFAUT (5 %) s'applique au trajet du Vorschlag ;
//   ② une tolérance MODIFIÉE s'applique (la règle est paramétrable) ;
//   ③ tolérance 0 = le calcul d'hier, au centime près ;
//   ④ la règle se LIT depuis le réglage (repository), jamais du code —
//      et aucune des deux règles du module n'efface l'autre en s'écrivant.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { betragVorschlag, rund2 } from "../logic.js";
import { WEG_TOLERANZ_STANDARD, wegToleranzWert, wegToleranzHinweis } from "../wegToleranz.js";
import KraftstoffEinstellungen from "../components/KraftstoffEinstellungen.jsx";
// ⑤ L'estimation de la semaine (suite du 24.10 : « applique la tolérance
// aussi à la Wochenschätzung ») — même fabricant, même règle lue.
import { fahrtSchaetzen, wochenVerbrauch } from "../verbrauchSchaetzung.js";
import { matrixSchreiben, MATRIX_ART, LAGE } from "../../einsatzsteuerung/logic.js";
// ⑥ Le comparatif Unterkunft (même suite) — l'appelant passe la règle lue.
import { fahrtKosten } from "../../unterkunft/entscheidung.js";
import { unterkunftEntscheidungRegelnRepository, UNTERKUNFT_ENTSCHEIDUNG_REGELN_KEY } from "../../unterkunft/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("① la tolérance par défaut s'applique au trajet", () => {
  it("rien n'est réglé : le repository rend le défaut de la maison (5 %), jamais un chiffre d'écran", async () => {
    const r = await kraftstoffRepository.verbrauchRegeln();
    expect(r.wegToleranzProzent).toBe(WEG_TOLERANZ_STANDARD);
    expect(WEG_TOLERANZ_STANDARD).toBe(5);
  });
  it("le fabricant unique l'applique : 100 km × 8 l/100 × 2 €/l passe de 16,00 à 16,80 €", async () => {
    const r = await kraftstoffRepository.verbrauchRegeln();
    expect(betragVorschlag(100, 8, 2)).toBe(16);
    expect(betragVorschlag(100, 8, 2, wegToleranzWert(r))).toBe(16.8);
  });
  it("la formule reste km × (1 + t/100) × verbrauch/100 × preis, arrondie au centime", () => {
    expect(betragVorschlag(165.8, 7.5, 2, 5)).toBe(rund2(165.8 * 1.05 * 7.5 / 100 * 2));
    expect(String(betragVorschlag(33.3, 7.7, 1.87, 5))).not.toMatch(/\.\d{3,}/);
  });
});

describe("② une tolérance modifiée s'applique (paramétrable)", () => {
  it("le Kraftstoff-Manager règle 10 % ; la lecture et le calcul suivent", async () => {
    const w = await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: "10", akteur: "Ercan", rolle: "kraftstoff" });
    expect(w.wegToleranzProzent).toBe(10);
    const r = await kraftstoffRepository.verbrauchRegeln();
    expect(r.wegToleranzProzent).toBe(10);
    expect(betragVorschlag(100, 8, 2, wegToleranzWert(r))).toBe(17.6);
  });
  it("la virgule allemande passe (7,5), l'arrondi est au dixième", async () => {
    await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: "7,5", rolle: "kraftstoff" });
    expect((await kraftstoffRepository.verbrauchRegeln()).wegToleranzProzent).toBe(7.5);
  });
  it("le second clic sur la même valeur est nommé, sans seconde écriture", async () => {
    await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 10, akteur: "Ercan", rolle: "kraftstoff" });
    const zwei = await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 10, akteur: "Ercan", rolle: "kraftstoff" });
    expect(zwei.unveraendert).toBe(true);
  });
  it("hors bornes (au-delà de 100 %, négatif, vide) : refusé, avec son motif", async () => {
    await expect(kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 101, rolle: "kraftstoff" })).rejects.toThrow(/Weg-Toleranz/);
    await expect(kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: -1, rolle: "kraftstoff" })).rejects.toThrow(/Weg-Toleranz/);
    await expect(kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: "", rolle: "kraftstoff" })).rejects.toThrow(/Weg-Toleranz/);
  });
  it("un profil sans le droit Kraftstoff est refusé", async () => {
    await expect(kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 10, rolle: "material" })).rejects.toThrow();
  });
});

describe("③ tolérance 0 = le calcul d'hier", () => {
  it("0 est une VALEUR réglée (pas un retour au défaut), et rend la formule d'hier au centime près", async () => {
    await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 0, rolle: "kraftstoff" });
    const r = await kraftstoffRepository.verbrauchRegeln();
    expect(r.wegToleranzProzent).toBe(0);
    expect(wegToleranzWert(r)).toBe(0);
    expect(betragVorschlag(165.8, 7.5, 2, 0)).toBe(betragVorschlag(165.8, 7.5, 2));
    expect(betragVorschlag(165.8, 7.5, 2, 0)).toBe(24.87); // le chiffre historique de logic.test.js
  });
  it("sans 4ᵉ argument, les lecteurs d'hier (Unterkunft, tests) ne bougent pas", () => {
    expect(betragVorschlag(100.1, 8, 1.999)).toBe(rund2(100.1 * 8 / 100 * 1.999));
    expect(betragVorschlag(null, 8, 2, 5)).toBe(null);
    expect(betragVorschlag(100, 0, 2, 5)).toBe(null);
    expect(betragVorschlag(100, 8, 0, 5)).toBe(null);
  });
  it("à 0, l'écran ne dit aucune tolérance (le mot suit le chiffre)", () => {
    expect(wegToleranzHinweis(0)).toBe("");
    expect(wegToleranzHinweis(5)).toBe("inkl. Weg-Toleranz +5 %");
    expect(wegToleranzHinweis(7.5)).toBe("inkl. Weg-Toleranz +7,5 %");
  });
});

describe("④ la règle se lit depuis le RÉGLAGE, pas du code", () => {
  it("la valeur écrite vit dans le magasin (verbrauchRegeln), là où l'écran la lit", async () => {
    await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 12, akteur: "Ercan", rolle: "kraftstoff" });
    expect(MEM[FUELREQ_KEY].verbrauchRegeln.wegToleranzProzent).toBe(12);
    expect(MEM[FUELREQ_KEY].verbrauchRegeln.wegToleranzVon).toBe("Ercan");
  });
  it("écrire le seuil d'alerte n'efface pas la Weg-Toleranz — et inversement (deux règles, UN objet)", async () => {
    await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 12, rolle: "kraftstoff" });
    await kraftstoffRepository.verbrauchRegelnSpeichern({ schwelleProzent: 25, rolle: "kraftstoff" });
    let r = await kraftstoffRepository.verbrauchRegeln();
    expect(r.wegToleranzProzent).toBe(12);
    expect(r.schwelleProzent).toBe(25);
    await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 3, rolle: "kraftstoff" });
    r = await kraftstoffRepository.verbrauchRegeln();
    expect(r.schwelleProzent).toBe(25);
    expect(r.wegToleranzProzent).toBe(3);
  });
  it("l'écran des Einstellungen porte l'endroit nommé de la règle (anker dédié, valeur lue des props)", () => {
    const html = renderToStaticMarkup(createElement(KraftstoffEinstellungen, {
      drole: "kraftstoff", schreibRechte: null, wer: "Kraftstoff-Manager", toast: () => {},
      regeln: { schwelleProzent: 20, wegToleranzProzent: 12, wegToleranzVon: "T. Testperson", gesetztVon: null, gesetztAm: null },
    }));
    expect(html).toMatch(/kraftstoff\.einstellungen-weg-toleranz/);
    expect(html).toMatch(/12/);
    expect(html).toMatch(/T\. Testperson/);
  });
  it("regeln absent (lecture pas encore arrivée) : aucune valeur inventée à l'écran", () => {
    const html = renderToStaticMarkup(createElement(KraftstoffEinstellungen, {
      drole: "kraftstoff", schreibRechte: null, wer: "x", toast: () => {}, regeln: null,
    }));
    expect(html).not.toMatch(/undefined|NaN|null/);
  });
});

// ============================================================
//  SUITE DU 24.10 (mot de le propriétaire, relayé) : « applique la tolérance aussi à
//  la Wochenschätzung et au comparatif Unterkunft, et prépare la migration de
//  la RPC hors-ligne. » Les trois blocs ⑤ à ⑦ tiennent ces trois promesses.
// ============================================================
const VON = "Hauptstr. 1, 67346 Speyer";
const NACH = "Bahnhofstr. 5, 76131 Karlsruhe";
const matrixMit = (km) => matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von: VON, nach: NACH },
  { km, lage: LAGE.BERECHNET || "berechnet", quelle: "test", am: "2026-10-01" });

describe("⑤ la Wochenschätzung porte la même tolérance", () => {
  it("un trajet estimé : 50 km simple, 6 l/100, 1,80 €/l — 10,80 € hier, 11,34 € à 5 %", () => {
    const basis = { matrix: matrixMit(50), verbrauch: { l100: 6 }, preisEurL: 1.8 };
    const hier = fahrtSchaetzen({ von: VON, nach: NACH }, basis);
    expect(hier).toMatchObject({ km: 100, liter: 6, eur: 10.8, grund: "" });
    const mitTol = fahrtSchaetzen({ von: VON, nach: NACH }, { ...basis, wegToleranzProzent: 5 });
    expect(mitTol.eur).toBe(betragVorschlag(100, 6, 1.8, 5));
    expect(mitTol.eur).toBe(11.34);
    // Les LITRES restent physiques : la tolérance majore l'argent, pas le moteur.
    expect(mitTol.liter).toBe(6);
    expect(mitTol.km).toBe(100);
  });
  it("tolérance 0 = l'estimation d'hier, par le même fabricant", () => {
    const r = fahrtSchaetzen({ von: VON, nach: NACH },
      { matrix: matrixMit(50), verbrauch: { l100: 6 }, preisEurL: 1.8, wegToleranzProzent: 0 });
    expect(r.eur).toBe(betragVorschlag(100, 6, 1.8));
    expect(r.eur).toBe(10.8);
  });
  it("wochenVerbrauch transporte la règle jusqu'au trajet, et la dit dans son résultat", () => {
    const week = {
      tag: "KW41-2026", monday: "2026-10-05",
      blocks: [{ titles: ["Karlsruhe Hbf", "", "", "", "", "", ""], addr: NACH,
        days: [{ uhrzeit: "06:00-14:00", status: "Erfolgreich" }, {}, {}, {}, {}, {}, {}],
        pers: [{ perDay: [{ gemeldet: "Anna Fahrer", maId: "ma-1", auto: "X", funktion: "SAKRA" }, {}, {}, {}, {}, {}, {}] }] }],
    };
    const basis = { week, mitarbeiter: [{ id: "ma-1", name: "Anna Fahrer", start: VON }],
      matrix: matrixMit(50), fahrzeuge: [{ id: "fz-1", mitarbeiterId: "ma-1", verbrauch: 6 }], preisEurL: 1.8 };
    const sans = wochenVerbrauch(basis);
    const avec = wochenVerbrauch({ ...basis, wegToleranzProzent: 5 });
    expect(sans.zeilen[0].schaetzung.eur).toBe(10.8);        // hier
    expect(avec.zeilen[0].schaetzung.eur).toBe(11.34);       // + 5 % sur le trajet
    expect(sans.wegToleranzProzent).toBe(0);
    expect(avec.wegToleranzProzent).toBe(5);
  });
});

describe("⑥ le comparatif Unterkunft passe la tolérance lue, même source", () => {
  const REGELN = { fahrtRegel: "tankgeld", verbrauchL100: 8, preisEurL: 2 };
  it("sans tolérance dans les Regeln : la formule d'hier (ancien appel, test d'hier)", () => {
    const f = fahrtKosten({ distanzKm: 50, fahrten: 2, regeln: REGELN });
    expect(f.betrag).toBe(32); // 200 km × 8/100 × 2 €
    expect(f.formel).not.toMatch(/Weg-Toleranz/);
  });
  it("avec la tolérance injectée : le même fabricant l'applique, et la formule la DIT", () => {
    const f = fahrtKosten({ distanzKm: 50, fahrten: 2, regeln: { ...REGELN, wegToleranzProzent: 5 } });
    expect(f.betrag).toBe(betragVorschlag(200, 8, 2, 5));
    expect(f.betrag).toBe(33.6);
    expect(f.formel).toMatch(/Weg-Toleranz \+5 %/);
  });
  it("la branche km_satz ne porte pas de Verbrauch : aucune tolérance", () => {
    const f = fahrtKosten({ distanzKm: 50, fahrten: 2,
      regeln: { fahrtRegel: "km_satz", kmSatzEuro: 0.3, wegToleranzProzent: 5 } });
    expect(f.betrag).toBe(60); // 200 km × 0,30 €
    expect(f.formel).not.toMatch(/Weg-Toleranz/);
  });
  it("la lecture des Regeln Unterkunft INJECTE la règle Kraftstoff (une seule valeur)", async () => {
    expect((await unterkunftEntscheidungRegelnRepository.lesen()).wegToleranzProzent).toBe(WEG_TOLERANZ_STANDARD);
    await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 12, rolle: "kraftstoff" });
    expect((await unterkunftEntscheidungRegelnRepository.lesen()).wegToleranzProzent).toBe(12);
  });
  it("la tolérance ne S'ÉCRIT JAMAIS dans le magasin Unterkunft (pas de jumeau)", async () => {
    await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 12, rolle: "kraftstoff" });
    await unterkunftEntscheidungRegelnRepository.parameterSetzen({ kandidatAbKm: 80 }, "Testperson");
    const roh = MEM[UNTERKUNFT_ENTSCHEIDUNG_REGELN_KEY];
    expect(roh.kandidatAbKm).toBe(80);
    expect("wegToleranzProzent" in roh).toBe(false);
    // …et la refuser en écriture se NOMME, elle ne se tait pas.
    await expect(unterkunftEntscheidungRegelnRepository
      .parameterSetzen({ wegToleranzProzent: 9 }, "Testperson")).rejects.toThrow(/Kraftstoff-Einstellungen/);
  });
});

describe("⑦ le miroir SQL (migration écrite, jamais appliquée ici)", () => {
  const sql = readFileSync(new URL("../../../../supabase/migrations/20261024150000_kraftstoff_weg_toleranz_rpc.sql", import.meta.url), "utf8");
  it("redéfinit la RPC hors-ligne (create or replace, rejouable)", () => {
    expect(sql).toMatch(/create or replace function public\.kraftstoff_anfrage_einreichen/);
  });
  it("lit la MÊME règle dans le MÊME magasin que le client (state:fuelreq → verbrauchRegeln)", () => {
    expect(sql).toMatch(/app_state where key = 'state:fuelreq'/);
    expect(sql).toMatch(/\{verbrauchRegeln,wegToleranzProzent\}/);
  });
  it("même défaut que wegToleranzWert : absente/négative → 5 ; 0 réglé = 0 voulu", () => {
    expect(sql).toMatch(/v_weg_toleranz is null or v_weg_toleranz < 0/);
    expect(sql).toMatch(/v_weg_toleranz := 5/);
  });
  it("la formule du serveur devient celle du client : km × (1 + t/100) × Verbrauch/100 × Preis", () => {
    expect(sql).toMatch(/round\(v_km \* \(1 \+ v_weg_toleranz \/ 100\) \* v_verbrauch \/ 100 \* v_preis, 2\)/);
  });
});

// ============================================================
//  ⑧ REVUE DE LA LIGNÉE (24.10, relève KW44) — TROIS DÉFAUTS MESURÉS SUR
//  CETTE BASE, chacun rouge avant sa correction :
//
//   (a) L'ÉCRAN DU MITARBEITER FABRIQUAIT DE L'ARGENT AVANT DE LIRE LA RÈGLE.
//       `KraftstoffAnfrage.jsx` lisait la règle par useQuery et, tant que la
//       lecture n'était pas arrivée, passait 0 au fabricant : le Vorschlag
//       affiché — et SURTOUT celui que `einreichen` dépose (l. 534) — ne
//       portait pas la tolérance, et la ligne « inkl. Weg-Toleranz » se tait
//       à 0 : rien, à l'écran, ne nommait le manque. Ce chiffre voyage
//       ensuite dans l'Abweichung du Leitstand et dans la Freigabe auto
//       (`korrekturBrauchtHand`) : un paiement juste y paraissait un écart.
//       La Wochenschätzung avait DÉJÀ la bonne discipline (`bereit` exige la
//       lecture, hooks.js:140) ; l'écran de la demande, non.
//
//   (b) DEUX AUTORITÉS POUR LE MÊME DÉFAUT. `repository.js#verbrauchRegeln`
//       jugeait `== null` seul, `wegToleranzWert` juge aussi le non-nombre et
//       le négatif. Une valeur illisible dans le magasin sortait donc du
//       repository en 0 (`+""`) ou en NaN (`+"abc"`) — et le placeholder de
//       l'écran des réglages (WegToleranzEinstellung.jsx:54, qui lit le champ
//       NU) affichait ce NaN au Kraftstoff-Manager.
//
//   (c) L'ÉCRAN NE SAVAIT PAS DIRE LE DIXIÈME QUE LA RÈGLE STOCKE. La porte
//       arrondit au dixième (`Math.round(wert * 10) / 10`) et son refus
//       annonce « 0 et 100 », mais le champ portait `step="1"` : 2,5 % était
//       hors d'atteinte depuis l'écran.
// ============================================================
import { vorschlagMitRegel } from "../vorschlagRegel.js";

describe("⑧ le Vorschlag ne se fabrique pas avant que sa règle soit lue", () => {
  it("(a) règle PAS ENCORE LUE : aucun chiffre — un Vorschlag sans sa tolérance serait un faux que rien ne nomme", () => {
    expect(vorschlagMitRegel({ kmGesamt: 100, verbrauchL100: 8, preisEurL: 2, regeln: null })).toBe(null);
    expect(vorschlagMitRegel({ kmGesamt: 100, verbrauchL100: 8, preisEurL: 2, regeln: undefined })).toBe(null);
  });
  it("(a) règle LUE : le fabricant unique, avec la tolérance de la règle", () => {
    expect(vorschlagMitRegel({ kmGesamt: 100, verbrauchL100: 8, preisEurL: 2, regeln: { wegToleranzProzent: 5 } })).toBe(16.8);
    expect(vorschlagMitRegel({ kmGesamt: 100, verbrauchL100: 8, preisEurL: 2, regeln: {} })).toBe(16.8);
    expect(vorschlagMitRegel({ kmGesamt: 100, verbrauchL100: 8, preisEurL: 2, regeln: { wegToleranzProzent: 10 } })).toBe(17.6);
    expect(vorschlagMitRegel({ kmGesamt: 100, verbrauchL100: 8, preisEurL: 2, regeln: { wegToleranzProzent: 0 } })).toBe(16);
  });
  it("(a) sans km (la route n'est pas calculée) : aucun chiffre, même règle lue", () => {
    expect(vorschlagMitRegel({ kmGesamt: null, verbrauchL100: 8, preisEurL: 2, regeln: { wegToleranzProzent: 5 } })).toBe(null);
  });
  it("(a) l'écran du Mitarbeiter passe par cette porte, jamais par le fabricant nu", () => {
    const src = readFileSync(new URL("../components/KraftstoffAnfrage.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/vorschlagMitRegel\(/);
    expect(src).not.toMatch(/betragVorschlag\(route\.kmGesamt/);
  });
  it("(b) le repository rend la tolérance par l'AUTORITÉ UNIQUE : une valeur illisible redevient le défaut, jamais 0 ni NaN", async () => {
    await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 7, rolle: "kraftstoff" });
    MEM[FUELREQ_KEY].verbrauchRegeln.wegToleranzProzent = "";
    expect((await kraftstoffRepository.verbrauchRegeln()).wegToleranzProzent).toBe(WEG_TOLERANZ_STANDARD);
    MEM[FUELREQ_KEY].verbrauchRegeln.wegToleranzProzent = "zehn";
    expect((await kraftstoffRepository.verbrauchRegeln()).wegToleranzProzent).toBe(WEG_TOLERANZ_STANDARD);
    MEM[FUELREQ_KEY].verbrauchRegeln.wegToleranzProzent = -3;
    expect((await kraftstoffRepository.verbrauchRegeln()).wegToleranzProzent).toBe(WEG_TOLERANZ_STANDARD);
    MEM[FUELREQ_KEY].verbrauchRegeln.wegToleranzProzent = 0;
    expect((await kraftstoffRepository.verbrauchRegeln()).wegToleranzProzent).toBe(0);
  });
  it("(c) l'écran des réglages offre le DIXIÈME que la porte stocke (step 0,1)", () => {
    const html = renderToStaticMarkup(createElement(KraftstoffEinstellungen, {
      drole: "kraftstoff", schreibRechte: null, wer: "Kraftstoff-Manager", toast: () => {},
      regeln: { schwelleProzent: 20, wegToleranzProzent: 5, wegToleranzVon: null, gesetztVon: null, gesetztAm: null },
    }));
    expect(html).toMatch(/id="kf-einst-weg-toleranz-feld"/);
    // AUD-D10-301 (04.11.2026) : le champ est un ZahlFeld (texte, clavier décimal) — le dixième est
    // offert par `nachkomma={1}` (« 2,5 » se lit 2.5 ; le champ numérique d'hier en faisait 25).
    expect(html).toMatch(/id="kf-einst-weg-toleranz-feld"[^>]*inputMode="decimal"/);
    expect(readFileSync(new URL("../components/WegToleranzEinstellung.jsx", import.meta.url), "utf8")).toMatch(/nachkomma=\{1\}/);
  });
  it("(c) la porte accepte bien ce dixième et le garde", async () => {
    await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: "2,5", rolle: "kraftstoff" });
    expect((await kraftstoffRepository.verbrauchRegeln()).wegToleranzProzent).toBe(2.5);
  });
});
