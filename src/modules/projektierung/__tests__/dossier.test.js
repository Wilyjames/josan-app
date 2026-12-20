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
import {
  ANGABE_FREI_MAX_ZEICHEN, BEZUG, DOSSIER_ANGABEN, DOSSIER_ANGABEN_FREI, OPTION_FELDER, alsVorlageUebernehmen, angabeBezug, kopfAngaben, neueLesungUebernehmen, neueVersion,
  planende, quittungZuruecknehmen, uebernahmeHinweise, versionLesen, versionenVon, zeichnungenSetzen, zurueckInEntwurf,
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

  it("la feuille : ENTWURF sans nom tant qu'un Hinweis est ouvert ; planification terminée, le Planer seul ; contrôlée, les deux noms et leurs dates, jamais de signature", () => {
    expect(blattOptionen(neu({ abschnitt1: { raeumzeit: "5 s" } }))).toEqual({ status: "entwurf", planer: null, pruefer: null });
    // 17.11.2026 : plus aucun Hinweis ouvert, la sortie est complète (ausgabeStatus.js) ; la case du Planprüfer reste à la 2e personne.
    expect(blattOptionen(neu())).toEqual({ status: "vollstaendig", planer: { firma: "", name: "A. Planer", datum: "01.03.2026" }, pruefer: null });   // M3 c3ox #14 : format allemand, comme le PDF principal
    expect(blattOptionen(geprueft(), { firma: "Banc GmbH" })).toEqual({
      status: "geprueft",
      planer: { firma: "Banc GmbH", name: "A. Planer", datum: "02.03.2026" },
      pruefer: { firma: "Banc GmbH", name: "B. Pruefer", datum: "03.03.2026" },
    });
  });
});

// ════════════════════════════════════════════════════════════
//  16.11.2026 · LES GESTES DU CYCLE DE VIE
// ════════════════════════════════════════════════════════════
const DRITTER = { id: "u-3", name: "C. Dritter" };
const mitRaeumzeit = { abschnitt1: { raeumzeit: "5 s" } };
const bereit = (mehr) => ok(zurPruefungGeben(neu(mehr), { akteur: PLANER, zeit: T(2) }));
const kontrolliert = (mehr) => ok(pruefungAbschliessen(bereit(mehr), { akteur: PRUEFER, zeit: T(3), ergebnis: "geprueft" }));

describe("⑥ une Quittung se retire, en entwurf seulement", () => {
  const quittiert = () => { const d = neu(mitRaeumzeit); const [h] = hinweiseVon(d); return { h, d: ok(quittieren(d, { schluessel: h.schluessel, bemerkung: "gelesen", akteur: PLANER, zeit: T(2) })) }; };

  it("l'alerte est de nouveau ouverte ; le fil dit qui, quand, et l'acquittement retiré", () => {
    const { h, d } = quittiert();
    expect(offenVorPruefung(d)).toEqual([]);
    const d2 = ok(quittungZuruecknehmen(d, { schluessel: h.schluessel, grund: " falscher Hinweis ", akteur: DRITTER, zeit: T(3) }));
    expect(d2.quittiert).toEqual({});
    expect(offenVorPruefung(d2).map((o) => o.code)).toEqual(["raeumzeit_nicht_in_frist"]);
    expect(d2.spur.at(-1)).toEqual({ aktion: "quittung_zurueckgenommen", von: DRITTER, zeit: T(3), version: 1, schluessel: h.schluessel, quittung: { von: PLANER, zeit: T(2), bemerkung: "gelesen" }, grund: "falscher Hinweis" });
    expect(d.quittiert[h.schluessel]).toBeTruthy(); // rien n'est muté
  });

  it("refus : pas de compte, alerte non acquittée, dossier remis ou contrôlé", () => {
    const { h, d } = quittiert();
    expect(quittungZuruecknehmen(d, { schluessel: h.schluessel, akteur: null, zeit: T(3) })).toEqual({ fehler: "akteur_fehlt" });
    expect(quittungZuruecknehmen(d, { schluessel: "gibt|es|nicht", akteur: PLANER, zeit: T(3) })).toEqual({ fehler: "nicht_quittiert" });
    const remis = ok(zurPruefungGeben(d, { akteur: PLANER, zeit: T(3) }));
    expect(quittungZuruecknehmen(remis, { schluessel: h.schluessel, akteur: PLANER, zeit: T(4) })).toEqual({ fehler: "falscher_zustand" });
    const controle = ok(pruefungAbschliessen(remis, { akteur: PRUEFER, zeit: T(4), ergebnis: "geprueft" }));
    expect(quittungZuruecknehmen(controle, { schluessel: h.schluessel, akteur: PLANER, zeit: T(5) })).toEqual({ fehler: "falscher_zustand" });
  });
});

describe("⑦ retour en entwurf avec motif, et version suivante", () => {
  it("le Prüfer renvoie (zurueckgegeben), le Planer reprend (zurueckgeholt) ; même version", () => {
    const a = ok(zurueckInEntwurf(bereit(), { akteur: PRUEFER, zeit: T(3), grund: " km prüfen " }));
    expect(a).toMatchObject({ zustand: "entwurf", version: 1 });
    expect(a.spur.at(-1)).toMatchObject({ aktion: "zurueckgegeben", von: PRUEFER, grund: "km prüfen" });
    const b = ok(zurueckInEntwurf(bereit(), { akteur: PLANER, zeit: T(3), grund: "noch eine Eingabe" }));
    expect(b.spur.at(-1)).toMatchObject({ aktion: "zurueckgeholt", von: PLANER, grund: "noch eine Eingabe" });
    expect(b.version).toBe(1);
  });

  it("refus : sans motif, sans compte, hors « zur Prüfung »", () => {
    expect(zurueckInEntwurf(bereit(), { akteur: PRUEFER, zeit: T(3), grund: "  " })).toEqual({ fehler: "grund_fehlt" });
    expect(zurueckInEntwurf(bereit(), { akteur: null, zeit: T(3), grund: "x" })).toEqual({ fehler: "akteur_fehlt" });
    expect(zurueckInEntwurf(neu(), { akteur: PRUEFER, zeit: T(3), grund: "x" })).toEqual({ fehler: "falscher_zustand" });
    expect(zurueckInEntwurf(kontrolliert(), { akteur: PRUEFER, zeit: T(4), grund: "x" })).toEqual({ fehler: "falscher_zustand" });
  });

  it("nouvelle version d'un dossier contrôlé : entwurf, version 2, et la version contrôlée reste lisible et figée", () => {
    const v1 = kontrolliert();
    const v2 = ok(neueVersion(v1, { akteur: PLANER, zeit: T(4), grund: " Verlängerung der Betra " }));
    expect(v2).toMatchObject({ zustand: "entwurf", version: 2, pruefer: null, gepruefterPlan: null });
    expect(v2.spur.at(-1)).toMatchObject({ aktion: "neue_version", von: PLANER, version: 2, aus: "geprueft", grund: "Verlängerung der Betra" });
    expect(versionenVon(v2)).toEqual([{ version: 1, zustand: "geprueft", planer: PLANER, pruefer: { ...PRUEFER, zeit: T(3) }, abgeloest: { von: PLANER, zeit: T(4), grund: "Verlängerung der Betra" } }]);
    // La version neuve change ; la version 1 rend toujours son calcul contrôlé.
    const v2b = ok(korrigieren(v2, { gleis: "ngl1", feld: "vArbeitKmh", wert: 160, akteur: PLANER, zeit: T(5) }));
    expect(planVon(v2b).blaetter[0].links.annaeherungsstreckeM).toBe(1120);
    const alt = versionLesen(v2b, 1).dossier;
    expect(alt).toMatchObject({ id: "d-1", version: 1, zustand: "geprueft", archiv: true });
    expect(planVon(alt).blaetter[0].links.annaeherungsstreckeM).toBe(840);
    expect(Object.isFrozen(alt) && Object.isFrozen(alt.gepruefterPlan)).toBe(true);
    expect(alt.spur.every((s) => s.version <= 1)).toBe(true);
    expect(versionLesen(v2b, 2).dossier).toBe(v2b);
    expect(versionLesen(v2b, 7)).toEqual({ fehler: "version_unbekannt" });
    // Le dossier, avec ses versions gardées, survit à l'aller-retour JSON du magasin.
    expect(planVon(versionLesen(JSON.parse(JSON.stringify(v2b)), 1).dossier).blaetter[0].links.annaeherungsstreckeM).toBe(840);
  });

  it("refus : sans motif, sans compte, d'un dossier qui n'est pas contrôlé ; un dossier sorti se rouvre aussi", () => {
    expect(neueVersion(kontrolliert(), { akteur: PLANER, zeit: T(4), grund: "" })).toEqual({ fehler: "grund_fehlt" });
    expect(neueVersion(kontrolliert(), { akteur: null, zeit: T(4), grund: "x" })).toEqual({ fehler: "akteur_fehlt" });
    expect(neueVersion(neu(), { akteur: PLANER, zeit: T(4), grund: "x" })).toEqual({ fehler: "falscher_zustand" });
    expect(neueVersion(bereit(), { akteur: PLANER, zeit: T(4), grund: "x" })).toEqual({ fehler: "falscher_zustand" });
    const sorti = ok(alsExportiertMarkieren(kontrolliert(), { akteur: PLANER, zeit: T(4) }));
    expect(versionenVon(ok(neueVersion(sorti, { akteur: PLANER, zeit: T(5), grund: "x" })))[0]).toMatchObject({ version: 1, zustand: "exportiert" });
  });

  it("corriger un dossier contrôlé (réouverture implicite) garde aussi la version contrôlée", () => {
    const d = ok(korrigieren(kontrolliert(), { gleis: "ngl1", feld: "vArbeitKmh", wert: 160, akteur: PLANER, zeit: T(4) }));
    expect(versionenVon(d).map((v) => v.version)).toEqual([1]);
    expect(planVon(versionLesen(d, 1).dossier).blaetter[0].links.annaeherungsstreckeM).toBe(840);
    // Rouvert depuis « zur Prüfung » : rien n'a été contrôlé, rien n'est gardé.
    expect(ok(korrigieren(bereit(), { gleis: "ngl1", feld: "vArbeitKmh", wert: 160, akteur: PLANER, zeit: T(4) })).versionen).toBeUndefined();
  });
});

describe("⑧ les quatre yeux, en entier", () => {
  it("quiconque a saisi, réglé ou acquitté depuis le dernier contrôle ne contrôle pas", () => {
    // Le Prüfer règle une valeur, le Planer remet : le Prüfer a planifié.
    const d1 = ok(optionSetzen(neu(), { feld: "planKmAbsteigend", wert: true, akteur: PRUEFER, zeit: T(2) }));
    const remis = ok(zurPruefungGeben(d1, { akteur: PLANER, zeit: T(3) }));
    expect(planende(remis).map((p) => p.id).sort()).toEqual(["u-1", "u-2"]);
    expect(pruefungAbschliessen(remis, { akteur: PRUEFER, zeit: T(4), ergebnis: "geprueft" }).fehler).toBe("planer_darf_nicht_pruefen");
    expect(pruefungAbschliessen(remis, { akteur: PLANER, zeit: T(4), ergebnis: "geprueft" }).fehler).toBe("planer_darf_nicht_pruefen");
    expect(ok(pruefungAbschliessen(remis, { akteur: DRITTER, zeit: T(4), ergebnis: "geprueft" })).zustand).toBe("geprueft");
    // Celui qui n'a fait qu'acquitter a planifié lui aussi.
    const d2 = neu(mitRaeumzeit);
    const q = ok(quittieren(d2, { schluessel: hinweiseVon(d2)[0].schluessel, akteur: PRUEFER, zeit: T(2) }));
    expect(pruefungAbschliessen(ok(zurPruefungGeben(q, { akteur: PLANER, zeit: T(3) })), { akteur: PRUEFER, zeit: T(4), ergebnis: "geprueft" }).fehler).toBe("planer_darf_nicht_pruefen");
  });

  it("renvoyer n'est pas planifier ; ce qui a été contrôlé une fois ne compte plus à la version suivante", () => {
    const zurueck = ok(zurueckInEntwurf(bereit(), { akteur: PRUEFER, zeit: T(3), grund: "km prüfen" }));
    const wieder = ok(zurPruefungGeben(zurueck, { akteur: PLANER, zeit: T(4) }));
    expect(ok(pruefungAbschliessen(wieder, { akteur: PRUEFER, zeit: T(5), ergebnis: "geprueft" })).zustand).toBe("geprueft");
    // Version 2 planifiée par l'ancien Prüfer : l'ancien Planer peut la contrôler, pas lui.
    const v2 = ok(korrigieren(kontrolliert(), { gleis: "ngl1", feld: "vArbeitKmh", wert: 100, akteur: PRUEFER, zeit: T(4) }));
    const q = hinweiseVon(v2).filter((h) => h.art === "zu_quittieren").reduce((d, h) => ok(quittieren(d, { schluessel: h.schluessel, bemerkung: "geprüft", akteur: PRUEFER, zeit: T(4) })), v2);
    const remis = ok(zurPruefungGeben(q, { akteur: PRUEFER, zeit: T(5) }));
    expect(planende(remis)).toEqual([PRUEFER]);
    expect(pruefungAbschliessen(remis, { akteur: PRUEFER, zeit: T(6), ergebnis: "geprueft" }).fehler).toBe("planer_darf_nicht_pruefen");
    expect(ok(pruefungAbschliessen(remis, { akteur: PLANER, zeit: T(6), ergebnis: "geprueft" })).pruefer).toMatchObject(PLANER);
  });
});

describe("⑨ le même plan relu : ce qui vise encore la même chose passe, le reste est nommé", () => {
  const ohneV = { tabellen: { v: { agl1: 0, ngl2: 0 } } };
  /** L'ancien dossier : une vitesse saisie, deux réglages, un dessin, et son alerte acquittée. */
  const alt = (mehr = {}) => {
    let d = ok(korrigieren(neu({ ...ohneV, ...mehr }), { gleis: "ngl1", feld: "vArbeitKmh", wert: 80, akteur: PLANER, zeit: T(2) }));
    d = ok(optionSetzen(d, { feld: "sicherheitszuschlagS", wert: 30, akteur: PLANER, zeit: T(2) }));
    d = ok(optionSetzen(d, { feld: "tunnel", wert: { kmVon: 12.5, kmBis: 12.9, nischen: true }, akteur: PLANER, zeit: T(2) }));
    d = ok(zeichnungenSetzen(d, { zeichnungen: { 0: { referenzen: [{ x: 10, y: 20, km: 12.4 }], versatz: {}, seite: 5 } }, akteur: PLANER, zeit: T(2) }));
    for (const h of hinweiseVon(d).filter((x) => x.art === "zu_quittieren")) d = ok(quittieren(d, { schluessel: h.schluessel, bemerkung: "La gilt durchgehend", akteur: PLANER, zeit: T(3) }));
    return d;
  };
  const lesung = (d, mehr, wer = PLANER) => neueLesungUebernehmen(d, { id: "d-2", modell: siplaModell(fall({ ...ohneV, ...mehr })), datei: { name: "plan-v2.pdf" }, akteur: wer, zeit: T(5) });

  it("même contenu, autres dates (prolongation) : tout passe, rien à refaire", () => {
    const a = alt();
    const r = lesung(a, { kopf: { nummer: "XX9-26-00001", betra: "B-77" } });
    expect(r.fehler).toBeUndefined();
    expect(r.nichtUebernommen).toEqual([]);
    expect(r.dossier).toMatchObject({ id: "d-2", nummer: a.nummer, zustand: "entwurf", version: 1, lesung: 2, vorgaenger: { id: "d-1", version: 1 }, datei: { name: "plan-v2.pdf" } });
    expect(r.dossier.korrekturen).toEqual(a.korrekturen);
    expect(r.dossier.optionen).toEqual(a.optionen);
    expect(r.dossier.zeichnungen).toEqual(a.zeichnungen);
    expect(r.dossier.quittiert).toEqual(a.quittiert);
    expect(r.uebernommen.map((u) => u.art).sort()).toEqual(["angabe", "angabe", "korrektur", "quittung", "zeichnung"]);
    expect(offenVorPruefung(r.dossier)).toEqual([]);
    expect(r.dossier.spur.map((s) => s.aktion)).toEqual(["angelegt", "uebernommen"]);
    expect(JSON.parse(JSON.stringify(a))).toEqual(a); // l'ancien n'est pas touché
  });

  it("la voie a changé : sa saisie, son acquittement et le dessin ne passent pas ; les km ont bougé : le tunnel non plus", () => {
    const a = alt();
    const r = lesung(a, { ngl1: { km: "von km 12,400 bis km 13,200" } });
    expect(r.dossier.korrekturen).toEqual({});
    expect(r.dossier.optionen).toEqual({ sicherheitszuschlagS: 30 });
    expect(r.dossier.zeichnungen).toBeUndefined();
    expect(r.dossier.quittiert).toEqual({});
    expect(r.nichtUebernommen.map((o) => [o.art, o.code])).toEqual([
      ["angabe", "uebernahme_angabe_lage_geaendert"], ["korrektur", "uebernahme_korrektur_gleis_geaendert"],
      ["zeichnung", "uebernahme_zeichnung_blatt_geaendert"], ["quittung", "uebernahme_quittung_hinweis_entfallen"],
    ]);
    expect(r.dossier.uebernahme.offen).toEqual(r.nichtUebernommen);
    // Ce qui n'est pas repris retient le dossier jusqu'à ce que le planificateur l'ait vu (sauf l'acquittement).
    const eigene = uebernahmeHinweise(r.dossier);
    expect(eigene.map((h) => h.code)).toEqual(["uebernahme_angabe_lage_geaendert", "uebernahme_korrektur_gleis_geaendert", "uebernahme_zeichnung_blatt_geaendert"]);
    expect(offenVorPruefung(r.dossier).map((o) => o.code)).toEqual(expect.arrayContaining(eigene.map((h) => h.code)));
    const h = hinweiseVon(r.dossier).find((x) => x.code === "uebernahme_korrektur_gleis_geaendert");
    expect(h).toMatchObject({ gleis: "ngl1", feld: "vArbeitKmh", wert: 80, art: "zu_quittieren" });
    expect(ok(quittieren(r.dossier, { schluessel: h.schluessel, bemerkung: "neu eingegeben", akteur: PLANER, zeit: T(6) })).quittiert[h.schluessel]).toBeTruthy();
  });

  it("une voie disparue est nommée comme telle ; un acquittement dont l'alerte a changé de valeur ne passe pas", () => {
    let a = ok(optionSetzen(neu(), { feld: "gleisWerte", wert: { ngl2: { seitlicherGleisbereichM: 1.5 }, ngl7: { gbm: true } }, akteur: PLANER, zeit: T(2) }));
    a = { ...a, korrekturen: { ngl7: { vArbeitKmh: { wert: 60, von: PLANER, zeit: T(2) } } } };
    const r = neueLesungUebernehmen(a, { id: "d-2", modell: siplaModell(fall()), akteur: PLANER, zeit: T(5) });
    expect(r.dossier.optionen).toEqual({ gleisWerte: { ngl2: { seitlicherGleisbereichM: 1.5 } } });
    expect(r.nichtUebernommen.map((o) => [o.code, o.gleis])).toEqual([["uebernahme_angabe_gleis_fehlt", "ngl7"], ["uebernahme_korrektur_gleis_fehlt", "ngl7"]]);
    // Feste Absperrung à 140 puis à 150 km/h : la même alerte, d'autres valeurs en jeu → de nouveau ouverte.
    const fa = (v) => ({ ngl1: { massnahme: 2 }, tabellen: { vzul: { agl1: 120, ngl1: 160, ngl2: 80 }, v: { agl1: 0, ngl1: v, ngl2: 0 } } });
    let b = neu(fa(140));
    const hb = hinweiseVon(b).find((x) => x.code === "feste_absperrung_121_160");
    b = ok(quittieren(b, { schluessel: hb.schluessel, bemerkung: "2.15 liegt vor", akteur: PLANER, zeit: T(2) }));
    const gleich = neueLesungUebernehmen(b, { id: "d-2", modell: siplaModell(fall(fa(140))), akteur: PLANER, zeit: T(5) });
    expect(gleich.dossier.quittiert[hb.schluessel]).toEqual({ von: PLANER, zeit: T(2), bemerkung: "2.15 liegt vor" });
    const anders = neueLesungUebernehmen(b, { id: "d-2", modell: siplaModell(fall(fa(150))), akteur: PLANER, zeit: T(5) });
    expect(anders.dossier.quittiert).toEqual({});
    expect(offenVorPruefung(anders.dossier).map((o) => o.code)).toContain("feste_absperrung_121_160");
  });

  it("repris d'un dossier non contrôlé, ses auteurs ont planifié le neuf ; repris d'un dossier contrôlé, non", () => {
    const r = lesung(alt(), {}, DRITTER);
    expect(planende(r.dossier).map((p) => p.id).sort()).toEqual(["u-1", "u-3"]);
    const remis = ok(zurPruefungGeben(r.dossier, { akteur: DRITTER, zeit: T(6) }));
    expect(pruefungAbschliessen(remis, { akteur: PLANER, zeit: T(7), ergebnis: "geprueft" }).fehler).toBe("planer_darf_nicht_pruefen");
    const c = ok(pruefungAbschliessen(ok(zurPruefungGeben(alt(), { akteur: PLANER, zeit: T(3) })), { akteur: PRUEFER, zeit: T(4), ergebnis: "geprueft" }));
    expect(planende(lesung(c, {}, DRITTER).dossier)).toEqual([DRITTER]);
  });

  it("refus : autre plan, pas d'ancien dossier, même identifiant, fichier qui n'est pas un plan, pas de compte", () => {
    const a = alt();
    expect(lesung(a, { kopf: { nummer: "XX9-26-00002" } })).toEqual({ fehler: "anderer_sicherungsplan" });
    expect(neueLesungUebernehmen(null, { id: "d-2", modell: siplaModell(fall()), akteur: PLANER, zeit: T(5) })).toEqual({ fehler: "vorgaenger_fehlt" });
    expect(neueLesungUebernehmen(a, { id: "d-1", modell: siplaModell(fall(ohneV)), akteur: PLANER, zeit: T(5) })).toEqual({ fehler: "gleiche_id" });
    expect(neueLesungUebernehmen(a, { id: "d-2", modell: siplaModell([]), akteur: PLANER, zeit: T(5) })).toEqual({ fehler: "kein_sicherungsplan" });
    expect(lesung(a, {}, null)).toEqual({ fehler: "akteur_fehlt" });
  });

  it("ce que chaque réglage vise est déclaré ; un champ sans déclaration ne passe que si tout le plan est resté le même", () => {
    expect(angabeBezug("sicherheitszuschlagS")).toBe(BEZUG.FREI);
    expect(angabeBezug("raeumzeitAglS")).toBe(BEZUG.ABSCHNITT1);
    expect(angabeBezug("sh2SicherheitsabstandM")).toBe(BEZUG.FREI);
    expect(angabeBezug("gleisWerte")).toBe(BEZUG.GLEIS);
    expect(angabeBezug("tunnel")).toBe(BEZUG.LAGE);
    expect(angabeBezug("kennzeichnung36")).toBe(BEZUG.TEXT_2_12);
    for (const feld of DOSSIER_ANGABEN_FREI) expect(angabeBezug(feld), feld).toBe(BEZUG.MODELL);
    const a = ok(optionSetzen(neu(), { feld: "betra", wert: { nummer: "B-1" }, akteur: PLANER, zeit: T(2) }));
    expect(neueLesungUebernehmen(a, { id: "d-2", modell: siplaModell(fall()), akteur: PLANER, zeit: T(5) }).dossier.optionen).toEqual({ betra: { nummer: "B-1" } });
    const r = neueLesungUebernehmen(a, { id: "d-2", modell: siplaModell(fall({ texte: { t214: "TWS höchstens 400 m" } })), akteur: PLANER, zeit: T(5) });
    expect(r.dossier.optionen).toEqual({});
    expect(r.nichtUebernommen).toEqual([{ art: "angabe", feld: "betra", code: "uebernahme_angabe_plan_geaendert" }]);
  });
});

describe("⑩ un dossier sert de modèle au plan voisin", () => {
  const voisin = (mehr = {}) => siplaModell(fall({ kopf: { nummer: "XX9-26-00002" }, ...mehr }));

  it("les réglages passent, ni saisie, ni acquittement, ni dessin ; rien n'en devient une alerte", () => {
    let v = ok(korrigieren(neu(mitRaeumzeit), { gleis: "ngl1", feld: "kmVon", wert: 12.35, akteur: PLANER, zeit: T(2) }));
    v = ok(optionSetzen(v, { feld: "sicherheitszuschlagS", wert: 30, akteur: PLANER, zeit: T(2) }));
    v = ok(optionSetzen(v, { feld: "systemProfil", wert: "zoellner_mfw", akteur: PLANER, zeit: T(2) }));
    v = ok(optionSetzen(v, { feld: "tunnel", wert: { kmVon: 12.5, kmBis: 12.9 }, akteur: PLANER, zeit: T(2) }));
    v = ok(quittieren(v, { schluessel: hinweiseVon(v).find((h) => h.art === "zu_quittieren").schluessel, akteur: PLANER, zeit: T(3) }));
    const r = alsVorlageUebernehmen(v, { id: "d-9", modell: voisin({ ngl1: { km: "von km 14,000 bis km 14,600" } }), datei: { name: "nachbar.pdf" }, akteur: DRITTER, zeit: T(5) });
    expect(r.dossier).toMatchObject({ id: "d-9", nummer: "XX9-26-00002", zustand: "entwurf", version: 1, planer: DRITTER, korrekturen: {}, quittiert: {} });
    expect(r.dossier.optionen).toEqual({ sicherheitszuschlagS: 30, systemProfil: "zoellner_mfw" });
    expect(r.dossier.zeichnungen).toBeUndefined();
    expect(r.nichtUebernommen).toEqual([{ art: "angabe", feld: "tunnel", code: "uebernahme_angabe_lage_geaendert" }]);
    expect(r.dossier.uebernahme).toMatchObject({ art: "vorlage", aus: { id: "d-1", nummer: "XX9-26-00001" } });
    expect(uebernahmeHinweise(r.dossier)).toEqual([]);
    expect(planVon(r.dossier).blaetter[0].zuschlagS).toBe(30);
    expect(r.dossier.spur.at(-1)).toMatchObject({ aktion: "aus_vorlage", von: DRITTER, vorlageNummer: "XX9-26-00001", uebernommen: 2, offen: 1 });
    expect(planende(r.dossier)).toEqual([DRITTER]);
  });

  it("refus : le même plan (c'est une nouvelle lecture), pas de modèle, pas de plan, pas de compte", () => {
    const v = neu();
    expect(alsVorlageUebernehmen(v, { id: "d-9", modell: siplaModell(fall()), akteur: PLANER, zeit: T(5) })).toEqual({ fehler: "gleicher_sicherungsplan" });
    expect(alsVorlageUebernehmen(null, { id: "d-9", modell: voisin(), akteur: PLANER, zeit: T(5) })).toEqual({ fehler: "vorgaenger_fehlt" });
    expect(alsVorlageUebernehmen(v, { id: "d-9", modell: siplaModell([]), akteur: PLANER, zeit: T(5) })).toEqual({ fehler: "kein_sicherungsplan" });
    expect(alsVorlageUebernehmen(v, { id: "d-9", modell: voisin(), akteur: null, zeit: T(5) })).toEqual({ fehler: "akteur_fehlt" });
    expect(alsVorlageUebernehmen(v, { id: "d-1", modell: voisin(), akteur: PLANER, zeit: T(5) })).toEqual({ fehler: "gleiche_id" });
  });
});

describe("⑪ les champs libres des autres chantiers, le dessin, et la ligne de liste", () => {
  it("chaque champ libre s'écrit en entier, s'efface, et survit à un aller-retour JSON", () => {
    expect([...DOSSIER_ANGABEN_FREI]).toEqual(["betra", "aufbau", "akustik", "lf", "kalkulation", "pruefliste", "sonder", "fa", "bedarf", "handschalter", "wochenplan", "einweisung", "streckenband", "austausch", "manuell", "faAbschnitt1", "lfAbschnitt1"]);
    let d = neu();
    for (const feld of DOSSIER_ANGABEN_FREI) {
      expect(DOSSIER_ANGABEN, feld).toContain(feld);
      expect(OPTION_FELDER, feld).toContain(feld);
      const wert = feld === "pruefliste" ? [{ punkt: 1, ok: true }, { punkt: 2, ok: false, text: "Ä ö ü ß" }] : { von: feld, zahl: 1.5, liste: [1, 2, { tief: null }], an: true };
      d = ok(optionSetzen(d, { feld, wert, akteur: PLANER, zeit: T(2) }));
      expect(d.optionen[feld]).toEqual(wert);
      expect(d.optionen[feld]).not.toBe(wert); // une copie : l'appelant ne tient plus le dossier par sa valeur
      expect(d.spur.at(-1)).toEqual({ aktion: "option_gesetzt", von: PLANER, zeit: T(2), version: 1, feld, gesetzt: true });
    }
    const zurueck = JSON.parse(JSON.stringify(d));
    expect(zurueck).toEqual(d);
    expect(Object.keys(zurueck.optionen).sort()).toEqual([...DOSSIER_ANGABEN_FREI].sort());
    expect(planVon(zurueck).blaetter[0].links.beginnKm).toBe(11.56); // le calcul n'en est pas troublé
    for (const feld of DOSSIER_ANGABEN_FREI) {
      d = ok(optionSetzen(d, { feld, wert: undefined, akteur: PLANER, zeit: T(3) }));
      expect(feld in d.optionen, feld).toBe(false);
      expect(d.spur.at(-1)).toMatchObject({ feld, gesetzt: false });
    }
    expect(JSON.parse(JSON.stringify(d)).optionen).toEqual({});
    expect(ok(optionSetzen(ok(optionSetzen(d, { feld: "fa", wert: { a: 1 }, akteur: PLANER, zeit: T(3) })), { feld: "fa", wert: null, akteur: PLANER, zeit: T(4) })).optionen).toEqual({});
  });

  it("refus : autre chose qu'un objet, un objet trop lourd, pas de compte ; un dossier remis se rouvre comme pour tout réglage", () => {
    const d = neu();
    for (const wert of ["text", 12, true]) expect(optionSetzen(d, { feld: "betra", wert, akteur: PLANER, zeit: T(2) }), String(wert)).toEqual({ fehler: "wert_ungueltig" });
    const schleife = {}; schleife.ich = schleife;
    expect(optionSetzen(d, { feld: "betra", wert: schleife, akteur: PLANER, zeit: T(2) })).toEqual({ fehler: "wert_ungueltig" });
    expect(optionSetzen(d, { feld: "betra", wert: { text: "x".repeat(ANGABE_FREI_MAX_ZEICHEN) }, akteur: PLANER, zeit: T(2) })).toEqual({ fehler: "wert_zu_gross" });
    expect(ok(optionSetzen(d, { feld: "betra", wert: { text: "x".repeat(ANGABE_FREI_MAX_ZEICHEN - 20) }, akteur: PLANER, zeit: T(2) })).optionen.betra.text).toHaveLength(ANGABE_FREI_MAX_ZEICHEN - 20);
    expect(optionSetzen(d, { feld: "betra", wert: { a: 1 }, akteur: null, zeit: T(2) })).toEqual({ fehler: "akteur_fehlt" });
    expect(ok(optionSetzen(kontrolliert(), { feld: "betra", wert: { a: 1 }, akteur: PLANER, zeit: T(4) }))).toMatchObject({ zustand: "entwurf", version: 2, pruefer: null });
  });

  it("le dessin laisse une ligne au fil, une seule par suite de retouches ; en entwurf seulement", () => {
    const z = (x) => ({ 0: { referenzen: [{ x, y: 1, km: 12.4 }], versatz: {}, seite: 5 } });
    const d1 = ok(zeichnungenSetzen(neu(), { zeichnungen: z(1), akteur: PLANER, zeit: T(2) }));
    const d2 = ok(zeichnungenSetzen(d1, { zeichnungen: z(2), akteur: PLANER, zeit: T(3) }));
    expect(d2.zeichnungen).toEqual(z(2));
    expect(d2.spur.map((s) => [s.aktion, s.zeit])).toEqual([["angelegt", T(1)], ["zeichnung_geaendert", T(3)]]);
    expect(ok(zeichnungenSetzen(d2, { zeichnungen: z(3), akteur: DRITTER, zeit: T(4) })).spur).toHaveLength(3);
    expect(planende(d2)).toEqual([PLANER]);
    expect(zeichnungenSetzen(bereit(), { zeichnungen: z(1), akteur: PLANER, zeit: T(3) })).toEqual({ fehler: "falscher_zustand" });
    expect(zeichnungenSetzen(neu(), { zeichnungen: [], akteur: PLANER, zeit: T(3) })).toEqual({ fehler: "wert_ungueltig" });
    expect(zeichnungenSetzen(neu(), { zeichnungen: z(1), akteur: null, zeit: T(3) })).toEqual({ fehler: "akteur_fehlt" });
  });

  it("la ligne de liste : Strecke ou Betriebsstelle, validité, lecture, versions gardées", () => {
    expect(kopfAngaben(neu())).toEqual({
      betra: null, betriebsstelle: null, strecke: "9999-1 / VzG-Strecke: Musterstadt - Beispielheim",
      gueltigVon: { datum: "09.03.2026", uhrzeit: "08:00" }, gueltigBis: { datum: "20.03.2026", uhrzeit: "17:00" }, lesung: 1, vorgaengerId: null, versionenGeprueft: 0,
    });
    expect(kopfAngaben(neu({ abschnitt1: { bahnhof: true } }))).toMatchObject({ betriebsstelle: "Musterstadt Hbf", strecke: null });
    expect(kopfAngaben(ok(neueVersion(kontrolliert(), { akteur: PLANER, zeit: T(4), grund: "x" }))).versionenGeprueft).toBe(1);
    expect(kopfAngaben({})).toMatchObject({ betriebsstelle: null, gueltigVon: null, lesung: 1 });
  });
});
