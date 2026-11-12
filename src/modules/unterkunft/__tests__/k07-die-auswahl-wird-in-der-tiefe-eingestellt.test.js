// ============================================================
//  07.10.2026 — LA SÉLECTION DES CANDIDATS SE RÈGLE EN PROFONDEUR.
//
//  LE PROPRIÉTAIRE : « dans le module Unterkunft on doit pouvoir paramétrer en
//  profondeur les paramètres qui sélectionnent les candidats... corrige et
//  optimise ».
//
//  LE FAIT : le volet « Parameter » MONTRAIT les valeurs et ne les changeait
//  pas ; la sélection automatique avait ses cinq raisons écrites en dur.
//
//  CE BANC TIENT :
//   ① TÉMOIN : sans réglage, la sélection est celle d'avant, au cas près ;
//   ② une raison coupée écarte le cas qu'elle seule justifiait, et le
//     compte rendu nomme le RÉGLAGE, pas un domicile inconnu ;
//   ③ un cas justifié par une autre raison reste sélectionné ;
//   ④ une personne exclue ne s'inscrit pas, est nommée, et son candidat
//     automatique se retire avec le motif du réglage ;
//   ⑤ le candidat qu'une MAIN a inscrit pour elle reste ;
//   ⑥ « und » exige les deux seuils ; une valeur inconnue ne compte ni pour
//     ni contre ;
//   ⑦ le formulaire : vide n'est pas zéro, la virgule se lit, chaque refus
//     se nomme, toutes les raisons coupées sont refusées ;
//   ⑧ la porte refuse ce que le formulaire refuse, et enregistre le reste ;
//   ⑨ l'écran a son éditeur, et l'éditeur passe par la porte.
//
//  Aucune donnée personnelle : noms inventés (« … Muster »).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { kandidatenAuswahl, UEBERGANGEN_TEXT } from "../pruefung.js";
import { kandidatPruefen, entfernungLesen, auswahlGruendeVon, nieKandidatVon,
  ENTSCHEIDUNG_PARAMETER_STANDARD } from "../entscheidung.js";
import { formularAus, patchAus } from "../parameterFormular.js";
import { unterkunftEntscheidungRegelnRepository } from "../repository.js";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";

const PORTANT = { tragfaehig: true, vollstaendig: true, fehlt: [] };
/** Un dossier jugé, à la forme du producteur (voir k322-die-auswahl…). */
const fall = (o = {}) => ({
  mitarbeiterId: "m1", mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
  tage: ["2026-10-05", "2026-10-06", "2026-10-07"],
  orientierung: "unterkunft_pruefen", motiv: ["450 km einfache Fahrt"],
  stand: "kandidat", plzStufe: "", signalFamilien: [], routeKm: null,
  erholung: { gemessen: true, anzahl: 0, kleinsteStunden: null }, ...o });
const kand = (o = {}) => ({ id: "k1", mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
  von: "2026-10-05", bis: "2026-10-07", quelle: "automatisch", entfernt: false, ...o });
const aus = (g) => ({ auswahlGruende: { [g]: false } });

describe("K07 · les raisons de la sélection se règlent", () => {
  it("① TÉMOIN — sans réglage, la sélection d'avant, au cas près", () => {
    const faelle = [
      fall(),
      fall({ mitarbeiterName: "Berta Muster", stand: "kein_kandidat", signalFamilien: ["kosten"] }),
      fall({ mitarbeiterName: "Carl Muster", stand: "kein_kandidat", plzStufe: "fern" }),
      fall({ mitarbeiterName: "Dora Muster", stand: "kein_kandidat", plzStufe: "nah" }),
    ];
    const ohne = kandidatenAuswahl({ faelle, kandidaten: [], praemissen: PORTANT });
    const standard = kandidatenAuswahl({ faelle, kandidaten: [], praemissen: PORTANT,
      regeln: { ...ENTSCHEIDUNG_PARAMETER_STANDARD } });
    expect(ohne.anlegen.map((k) => k.mitarbeiterName)).toEqual(["Anton Muster", "Berta Muster", "Carl Muster"]);
    expect(standard.anlegen).toEqual(ohne.anlegen);
    expect(standard.uebergangen).toEqual(ohne.uebergangen);
    expect(auswahlGruendeVon(null), "toutes les raisons allumées par défaut")
      .toEqual({ entfernung: true, kosten: true, strecke: true, ruhezeit: true, schaetzung: true });
  });

  it("② une raison coupée écarte le cas qu'elle seule justifiait, et le dit", () => {
    const r = kandidatenAuswahl({ faelle: [fall()], kandidaten: [], praemissen: PORTANT,
      regeln: aus("entfernung") });
    expect(r.anlegen).toEqual([]);
    expect(r.uebergangen).toEqual([{ mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
      grund: "kriterium_aus" }]);
    expect(UEBERGANGEN_TEXT.kriterium_aus).toMatch(/abgeschalteten Auswahlgrund/);
  });

  it("③ un cas justifié par une AUTRE raison reste sélectionné", () => {
    const r = kandidatenAuswahl({ faelle: [fall({ signalFamilien: ["kosten"] })], kandidaten: [],
      praemissen: PORTANT, regeln: aus("entfernung") });
    expect(r.anlegen.map((k) => k.mitarbeiterName)).toEqual(["Anton Muster"]);
  });

  it("④ une personne exclue n'est pas inscrite, est nommée, et son candidat automatique se retire", () => {
    const regeln = { nieKandidat: [" anton muster ", "Anton Muster"] };
    expect(nieKandidatVon(regeln), "nettoyée, sans doublon").toEqual(["anton muster"]);
    const r = kandidatenAuswahl({ faelle: [fall()], kandidaten: [kand()], praemissen: PORTANT, regeln });
    expect(r.anlegen).toEqual([]);
    expect(r.uebergangen[0].grund).toBe("ausgeschlossen");
    expect(r.bericht[0].namen).toEqual(["Anton Muster"]);
    expect(r.entfernen).toEqual([{ id: "k1",
      grund: "Durch die Auswahlparameter nicht mehr ausgewählt: der Einsatz steht weiter im Plan." }]);
    // TÉMOIN : un cas disparu du plan garde son motif d'avant.
    const weg = kandidatenAuswahl({ faelle: [], kandidaten: [kand()], praemissen: PORTANT, regeln });
    expect(weg.entfernen[0].grund).toMatch(/^Nicht mehr im Plan/);
  });

  it("⑤ le candidat inscrit à la MAIN pour une personne exclue reste", () => {
    const r = kandidatenAuswahl({ faelle: [fall()], kandidaten: [kand({ quelle: "hand" })],
      praemissen: PORTANT, regeln: { nieKandidat: ["Anton Muster"] } });
    expect(r.entfernen).toEqual([]);
  });
});

describe("K07 · « und » exige les deux seuils", () => {
  const e = (km, min) => entfernungLesen({ routeKm: km, routeMinuten: min });
  it("⑥ km atteint mais minutes non : candidat en « oder », pas en « und »", () => {
    expect(kandidatPruefen({ entfernung: e(450, 120), tageInFolge: 3, regeln: {} }).kandidat).toBe(true);
    const und = kandidatPruefen({ entfernung: e(450, 120), tageInFolge: 3,
      regeln: { kandidatVerknuepfung: "und" } });
    expect(und.kandidat).toBe(false);
    expect(und.gruende.join(" ")).toMatch(/beide Schwellen/);
    expect(kandidatPruefen({ entfernung: e(450, 200), tageInFolge: 3,
      regeln: { kandidatVerknuepfung: "und" } }).kandidat).toBe(true);
    // L'inconnu ne compte ni pour ni contre.
    expect(kandidatPruefen({ entfernung: e(450, null), tageInFolge: 3,
      regeln: { kandidatVerknuepfung: "und" } }).kandidat).toBe(true);
  });
});

describe("K07 · le formulaire", () => {
  it("⑦ vide n'est pas zéro, la virgule se lit, chaque refus se nomme", () => {
    const f = formularAus({});
    expect(f.kandidatAbKm).toBe("400");
    expect(f.maxProNachtEuro, "pas de plafond : vide").toBe("");
    const ok = patchAus({ ...f, kandidatAbKm: "250,5", fahrtRegel: "km_satz", kmSatzEuro: "0,30" });
    expect(ok.fehler).toEqual({});
    expect(ok.patch.kandidatAbKm).toBe(250.5);
    expect(ok.patch.kmSatzEuro).toBe(0.3);
    expect(ok.patch.maxProNachtEuro, "vide reste sans valeur").toBeNull();
    const ko = patchAus({ ...f, kandidatAbMinuten: "", mindestTageInFolge: "1,5", fahrtRegel: "km_satz" });
    expect(Object.keys(ko.fehler).sort()).toEqual(["kandidatAbMinuten", "kmSatzEuro", "mindestTageInFolge"]);
    const keinGrund = patchAus({ ...f, auswahlGruende: { entfernung: false, kosten: false,
      strecke: false, ruhezeit: false, schaetzung: false } });
    expect(keinGrund.fehler.auswahlGruende).toMatch(/mindestens ein Auswahlgrund/i);
  });
});

describe("K07 · KETTE — la porte", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); setGlobalDemo(false);
    setVerlaufAkteur({ name: "Anton Muster", rolle: "Verwaltung" });
  });
  it("⑧ la porte refuse ce que le formulaire refuse, et enregistre le reste", async () => {
    const R = unterkunftEntscheidungRegelnRepository;
    await expect(R.parameterSetzen({ kandidatVerknuepfung: "vielleicht" }, "Anton Muster")).rejects.toThrow(/oder/);
    await expect(R.parameterSetzen({ auswahlGruende: { erfunden: true } }, "Anton Muster")).rejects.toThrow(/unbekannter Grund/);
    await expect(R.parameterSetzen({ auswahlGruende: { entfernung: false, kosten: false, strecke: false,
      ruhezeit: false, schaetzung: false } }, "Anton Muster")).rejects.toThrow(/mindestens ein Auswahlgrund/);
    await expect(R.parameterSetzen({ nieKandidat: [3] }, "Anton Muster")).rejects.toThrow(/Liste von Namen/);
    const { patch } = patchAus({ ...formularAus({}), kandidatVerknuepfung: "und",
      nieKandidat: ["Berta Muster"], auswahlGruende: { schaetzung: false } });
    const neu = await R.parameterSetzen(patch, "Anton Muster");
    expect(neu.kandidatVerknuepfung).toBe("und");
    expect(neu.nieKandidat).toEqual(["Berta Muster"]);
    expect(auswahlGruendeVon(neu).schaetzung).toBe(false);
    expect(formularAus(await R.lesen()).kandidatVerknuepfung, "relu tel qu'écrit").toBe("und");
  });
});

describe("K07 · l'écran", () => {
  it("⑨ le volet a son éditeur, et l'éditeur passe par la porte avec un nom", () => {
    const ecran = readFileSync(new URL("../components/UnterkunftEntscheidung.jsx", import.meta.url), "utf8");
    expect(ecran).toMatch(/<UnterkunftParameterEditor /);
    // Le formulaire part des règles ENREGISTRÉES, pas de celles que Kraftstoff complète.
    expect(ecran).toMatch(/regeln=\{qP\.data \|\| \{\}\}/);
    const editor = readFileSync(new URL("../components/UnterkunftParameterEditor.jsx", import.meta.url), "utf8");
    expect(editor).toMatch(/parameterSetzen\(\{ \.\.\.patch, \.\.\.bestaetigung \}/);
    expect(editor).toMatch(/bestaetigungPatch\(akteur/);
  });
});
