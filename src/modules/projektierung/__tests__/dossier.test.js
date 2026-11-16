// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DU DOSSIER
//
//  ① un dossier naît d'un plan lu ; le calcul se refait à chaque lecture ;
//  ② ce que le PDF ne donne pas se saisit, avec auteur et heure ;
//  ③ une alerte se corrige ou s'acquitte avant le contrôle ;
//  ④ le Planer ne se contrôle pas lui-même (Vordruck 132.0118V10) ;
//  ⑤ ce qui a été contrôlé est ce qui sort ; corriger rouvre le dossier.
//  Personnes et plan inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import { siplaModell } from "../siplaModell.js";
import {
  ZUSTAND, alsExportiertMarkieren, blattOptionen, dossierAnlegen, hinweisArt, hinweiseVon, korrigieren, modellMitKorrekturen,
  offenVorPruefung, optionSetzen, planVon, pruefungAbschliessen, quittieren, zurPruefungGeben,
} from "../dossier.js";
import { schulfall } from "./siplaFixture.js";

const PLANER = { id: "u-1", name: "A. Planer" };
const PRUEFER = { id: "u-2", name: "B. Pruefer" };
const T = (n) => `2026-03-0${n}T10:00:00.000Z`;
// Le cas d'école de ces bancs roule à la vitesse locale pendant les travaux :
// l'alerte « la vitesse réduite vaut-elle sur toute l'approche ? » a son
// propre banc (logic.test.js) et ne se mêle pas au parcours du dossier.
const OHNE_LA = { vzul: { agl1: 120, ngl1: 110, ngl2: 80 } };
const fall = (mehr = {}) => schulfall({ ...mehr, tabellen: { ...OHNE_LA, ...mehr.tabellen } });
const neu = (mehr) => dossierAnlegen({ id: "d-1", modell: siplaModell(fall(mehr)), datei: { name: "plan.pdf", sha256: "abc" }, akteur: PLANER, zeit: T(1) }).dossier;
const ok = (r) => { expect(r.fehler).toBeUndefined(); return r.dossier; };

describe("① un dossier naît d'un plan lu", () => {
  it("entwurf, version 1, le Planer est celui qui dépose ; la feuille se calcule du plan", () => {
    const d = neu();
    expect(d).toMatchObject({ id: "d-1", nummer: "XX9-26-00001", zustand: "entwurf", version: 1, planer: PLANER, pruefer: null, datei: { name: "plan.pdf", sha256: "abc" } });
    expect(d.spur).toEqual([{ aktion: "angelegt", von: PLANER, zeit: T(1), version: 1 }]);
    expect(planVon(d).blaetter[0].links.beginnKm).toBe(11.56);
  });

  it("pas de plan, pas de dossier ; pas d'auteur, pas de dossier", () => {
    expect(dossierAnlegen({ id: "x", modell: siplaModell([]), akteur: PLANER, zeit: T(1) })).toEqual({ fehler: "kein_sicherungsplan" });
    expect(dossierAnlegen({ id: "x", modell: siplaModell(schulfall()), akteur: null, zeit: T(1) })).toEqual({ fehler: "akteur_fehlt" });
  });
});

describe("② ce que le PDF ne donne pas se saisit", () => {
  const ohneV = { tabellen: { v: { agl1: 0, ngl2: 0 } } };

  it("vitesse de 2.9 absente : bloquant, pas de feuille ; saisie → la feuille sort, la saisie est signée", () => {
    const d = neu(ohneV);
    expect(planVon(d).blaetter).toEqual([]);
    expect(offenVorPruefung(d).map((o) => o.code)).toEqual(expect.arrayContaining(["geschwindigkeit_2_9_fehlt", "geschwindigkeit_fehlt"]));
    const d2 = ok(korrigieren(d, { gleis: "ngl1", feld: "vArbeitKmh", wert: 80, akteur: PLANER, zeit: T(2) }));
    expect(d2.korrekturen).toEqual({ ngl1: { vArbeitKmh: { wert: 80, von: PLANER, zeit: T(2) } } });
    expect(planVon(d2).blaetter[0].links.annaeherungsstreckeM).toBe(560);
    // 80 km/h saisis sous une vitesse locale de 110 : la feuille sort, et le
    // module demande si la vitesse réduite vaut bien sur toute l'approche.
    expect(offenVorPruefung(d2).map((o) => o.code)).toEqual(["la_annaeherung_pruefen"]);
    // Le plan lu, lui, n'a pas bougé.
    expect(d2.modell.gleise[1].vArbeitKmh).toBeNull();
  });

  it("retirer la saisie rend le blocage", () => {
    const d2 = ok(korrigieren(neu(ohneV), { gleis: "ngl1", feld: "vArbeitKmh", wert: 80, akteur: PLANER, zeit: T(2) }));
    const d3 = ok(korrigieren(d2, { gleis: "ngl1", feld: "vArbeitKmh", wert: null, akteur: PLANER, zeit: T(3) }));
    expect(d3.korrekturen).toEqual({});
    expect(planVon(d3).blaetter).toEqual([]);
  });

  it("refus : voie inconnue, champ inconnu, valeur qui n'est pas un nombre", () => {
    const d = neu();
    expect(korrigieren(d, { gleis: "ngl9", feld: "vArbeitKmh", wert: 80, akteur: PLANER, zeit: T(2) }).fehler).toBe("gleis_unbekannt");
    expect(korrigieren(d, { gleis: "ngl1", feld: "name", wert: 80, akteur: PLANER, zeit: T(2) }).fehler).toBe("feld_unbekannt");
    expect(korrigieren(d, { gleis: "ngl1", feld: "vArbeitKmh", wert: "80", akteur: PLANER, zeit: T(2) }).fehler).toBe("wert_ungueltig");
  });

  it("mesure non cochée dans le PDF : saisie de la mesure, l'alerte de lecture tombe", () => {
    const modell = siplaModell(schulfall({ ngl1: { massnahme: 0 } }));
    const m2 = modellMitKorrekturen(modell, { ngl1: { massnahme: { wert: 5 } } });
    expect(m2.gleise[1].massnahme).toBe(5);
    expect(m2.hinweise).toEqual([]);
    expect(modell.hinweise).toHaveLength(1);
  });

  it("le sens des km du plan est un réglage du dossier", () => {
    const d = ok(optionSetzen(neu(), { feld: "planKmAbsteigend", wert: true, akteur: PLANER, zeit: T(2) }));
    expect(planVon(d).blaetter[0].links.beginnKm).toBe(13.84);
    expect(optionSetzen(d, { feld: "zuschlagS", wert: 10, akteur: PLANER, zeit: T(2) }).fehler).toBe("feld_unbekannt");
  });
});

describe("③ une alerte se corrige ou s'acquitte", () => {
  const mitRaeumzeit = { abschnitt1: { raeumzeit: "5 s" } };

  it("trois espèces : bloquante, à acquitter, simple information", () => {
    expect(hinweisArt("km_fehlt")).toBe("sperrend");
    expect(hinweisArt("raeumzeit_nicht_in_frist")).toBe("zu_quittieren");
    expect(hinweisArt("mehrere_blaetter_schutzgleis_nennen")).toBe("info");
    // Un code que cette liste ne connaît pas encore demande au moins une lecture.
    expect(hinweisArt("irgendein_neuer_code")).toBe("zu_quittieren");
  });

  it("une alerte non acquittée retient le dossier ; acquittée, il part", () => {
    const d = neu(mitRaeumzeit);
    const [h] = hinweiseVon(d);
    expect(h).toMatchObject({ code: "raeumzeit_nicht_in_frist", art: "zu_quittieren", quittiert: null });
    expect(zurPruefungGeben(d, { akteur: PLANER, zeit: T(2) })).toMatchObject({ fehler: "noch_offen", offen: [{ code: "raeumzeit_nicht_in_frist" }] });
    const d2 = ok(quittieren(d, { schluessel: h.schluessel, bemerkung: " Arbeitsgleis gesperrt ", akteur: PLANER, zeit: T(2) }));
    expect(hinweiseVon(d2)[0].quittiert).toEqual({ von: PLANER, zeit: T(2), bemerkung: "Arbeitsgleis gesperrt" });
    expect(ok(zurPruefungGeben(d2, { akteur: PLANER, zeit: T(3) })).zustand).toBe("zur_pruefung");
  });

  it("une alerte bloquante ne s'acquitte pas, une alerte inconnue non plus", () => {
    const d = neu({ ngl1: { km: "gesamter Bahnhof" } });
    const sperre = hinweiseVon(d).find((h) => h.code === "km_fehlt");
    expect(quittieren(d, { schluessel: sperre.schluessel, akteur: PLANER, zeit: T(2) }).fehler).toBe("sperrend_nicht_quittierbar");
    expect(quittieren(d, { schluessel: "gibt|es|nicht", akteur: PLANER, zeit: T(2) }).fehler).toBe("hinweis_unbekannt");
  });
});

describe("④ le Planer ne se contrôle pas lui-même", () => {
  const bereit = () => ok(zurPruefungGeben(neu(), { akteur: PLANER, zeit: T(2) }));

  it("le même compte est refusé, un autre compte passe", () => {
    expect(pruefungAbschliessen(bereit(), { akteur: PLANER, zeit: T(3), ergebnis: "geprueft" }).fehler).toBe("planer_darf_nicht_pruefen");
    const d = ok(pruefungAbschliessen(bereit(), { akteur: PRUEFER, zeit: T(3), ergebnis: "geprueft" }));
    expect(d).toMatchObject({ zustand: "geprueft", pruefer: { ...PRUEFER, zeit: T(3) } });
  });

  it("le même compte sous un autre nom affiché reste le même compte", () => {
    expect(pruefungAbschliessen(bereit(), { akteur: { id: "u-1", name: "Anderer Name" }, zeit: T(3), ergebnis: "geprueft" }).fehler).toBe("planer_darf_nicht_pruefen");
  });

  it("refus avec motif : retour en entwurf ; sans motif : refusé", () => {
    expect(pruefungAbschliessen(bereit(), { akteur: PRUEFER, zeit: T(3), ergebnis: "zurueck", grund: "  " }).fehler).toBe("grund_fehlt");
    const d = ok(pruefungAbschliessen(bereit(), { akteur: PRUEFER, zeit: T(3), ergebnis: "zurueck", grund: "km prüfen" }));
    expect(d.zustand).toBe("entwurf");
    expect(d.spur.at(-1)).toMatchObject({ aktion: "zurueckgegeben", grund: "km prüfen", von: PRUEFER });
  });

  it("on ne contrôle pas un entwurf, et on n'envoie pas deux fois", () => {
    expect(pruefungAbschliessen(neu(), { akteur: PRUEFER, zeit: T(3), ergebnis: "geprueft" }).fehler).toBe("falscher_zustand");
    expect(zurPruefungGeben(bereit(), { akteur: PLANER, zeit: T(3) }).fehler).toBe("falscher_zustand");
  });
});

describe("⑤ ce qui a été contrôlé est ce qui sort", () => {
  const geprueft = () => ok(pruefungAbschliessen(ok(zurPruefungGeben(neu(), { akteur: PLANER, zeit: T(2) })), { akteur: PRUEFER, zeit: T(3), ergebnis: "geprueft" }));

  it("le calcul est figé au contrôle : un réglage de la maison changé plus tard ne le touche pas", () => {
    const d = geprueft();
    expect(d.gepruefterPlan.blaetter[0].zuschlagS).toBe(25);
    expect(planVon(d, { zuschlagS: 35 }).blaetter[0].zuschlagS).toBe(25);
  });

  it("pas d'export sans contrôle", () => {
    expect(alsExportiertMarkieren(neu(), { akteur: PLANER, zeit: T(2) }).fehler).toBe("nicht_geprueft");
    expect(ok(alsExportiertMarkieren(geprueft(), { akteur: PLANER, zeit: T(4) })).zustand).toBe(ZUSTAND.EXPORTIERT);
  });

  it("corriger un dossier contrôlé le rouvre : version 2, plus de Prüfer, plus de calcul figé", () => {
    const d = ok(korrigieren(geprueft(), { gleis: "ngl1", feld: "vArbeitKmh", wert: 160, akteur: PLANER, zeit: T(4) }));
    expect(d).toMatchObject({ zustand: "entwurf", version: 2, pruefer: null, gepruefterPlan: null });
    expect(d.spur.map((s) => s.aktion)).toEqual(["angelegt", "zur_pruefung", "geprueft", "wieder_geoeffnet", "korrigiert"]);
    expect(planVon(d).blaetter[0].links.annaeherungsstreckeM).toBe(1120);
  });

  it("la feuille : ENTWURF sans nom ; contrôlée, les deux noms et leurs dates, jamais de signature", () => {
    expect(blattOptionen(neu())).toEqual({ status: "entwurf", planer: null, pruefer: null });
    expect(blattOptionen(geprueft(), { firma: "Banc GmbH" })).toEqual({
      status: "geprueft",
      planer: { firma: "Banc GmbH", name: "A. Planer", datum: "2026-03-02" },
      pruefer: { firma: "Banc GmbH", name: "B. Pruefer", datum: "2026-03-03" },
    });
  });
});
