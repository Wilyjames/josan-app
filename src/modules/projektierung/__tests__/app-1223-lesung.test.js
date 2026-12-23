// P2-PROJEKTIERUNG (23.12.2026) — la lecture du plan et de la Betra : ce qui est douteux se dit, rien ne se perd.
import { describe, expect, it } from "vitest";
import { siplaModell } from "../siplaModell.js";
import { kmLesen, kmWerte, pegelLesen, raeumzeitLesen } from "../leseWerte.js";
import { erkannteWerte, planen } from "../logic.js";
import { dossierAnlegen, hinweisArt, korrigieren, modellErsetzen, modellMitKorrekturen, neueLesungUebernehmen, offenVorPruefung, optionSetzen } from "../dossier.js";
import { feldSetzen, fertigstellen, formularAusModell, gleisWeg } from "../siplaManuell.js";
import { lesebericht } from "../lesebericht.js";
import { betraAusText } from "../betraLesen.js";
import { betraBehalten } from "../betra.js";
import * as F from "./siplaFixture.js";

const W = { mitLesung: true, erweitert: true };
const AK = { id: "p", name: "Test Planer" };
const ZEIT = "2026-02-01T00:00:00Z";
const lies = (m) => siplaModell(F.schulfall(m), W);
const codes = (m) => (m.hinweise || []).map((h) => h.code);
/** Une case du plan rendue douteuse. */
function doute(modell, re, von) {
  const s = F.schulfall(modell);
  for (const p of s) for (const z of p.zeilen) if (re.test(z.text)) { z.text = z.text.replace(von, "[?]"); for (const t of z.teile) t.text = t.text.replace(von, "[?]"); }
  return siplaModell(s, W);
}
const neu = (modell) => dossierAnlegen({ id: "d1", modell, akteur: AK, zeit: ZEIT }).dossier;

describe("les kilomètres", () => {
  it("point, hectomètre et second tronçon", () => {
    expect(kmLesen("12.400")).toBe(12.4);
    expect(kmLesen("12,4+50")).toBe(12.45);
    expect(kmLesen("12,45+10")).toBe(null);
    expect(kmWerte("von km 12,400 bis 13,000 und 15,000 bis 16,000")).toEqual([12.4, 13, 15, 16]);
    expect(kmWerte("12,400 bis 13,000")).toEqual([12.4, 13]);
    expect(kmWerte("km 12,400 Abstand 2,50 bis 3,00 m")).toEqual([12.4]);
  });
  it("la voie va jusqu'au bout du second tronçon, et l'alerte sort", () => {
    const m = lies({ ngl1: { km: "von km 12,400 bis 13,000 und 15,000 bis 16,000" } });
    const g = m.gleise.find((x) => x.art === "ngl");
    expect([g.kmVon, g.kmBis]).toEqual([12.4, 16]);
    expect(codes(m)).toContain("km_mehrere_abschnitte");
  });
  it("Abschnitt 1 écrit « 12.400 » : pas le kilomètre douze mille", () => {
    expect(lies({ abschnitt1: { kmVon: "12.400", kmBis: "13.000" } }).abschnitte1[0]).toMatchObject({ kmVon: 12.4, kmBis: 13 });
  });
});

describe("les cases douteuses", () => {
  it("une mesure douteuse bloque, et la saisie au Gleis la lève", () => {
    const m = doute({}, /^5 \[X\] Sicherungsposten/, "[X]");
    const h = m.hinweise.find((x) => x.code === "massnahme_kaestchen_unklar");
    expect(h).toBeTruthy();
    expect(hinweisArt(h.code)).toBe("sperrend");
    const d = korrigieren(neu(m), { gleis: h.gleis, feld: "massnahme", wert: 5, akteur: AK, zeit: ZEIT }).dossier;
    expect(offenVorPruefung(d).map((x) => x.code)).not.toContain("massnahme_kaestchen_unklar");
  });
  it("« Warnung mittels ATWS/Sipo » douteuse n'est pas « pas de Warnung »", () => {
    const m = doute({ agl: { massnahme: 2, hoechstens20: true, warnung: true } }, /Warnung mittels ATWS/, "[X]");
    expect(codes(m)).toContain("kaestchen_unklar");
    expect(offenVorPruefung(neu(m)).some((x) => x.code === "kaestchen_unklar" && x.art === "sperrend")).toBe(true);
  });
  it("sans case douteuse : aucune des deux alertes", () => {
    for (const c of ["massnahme_kaestchen_unklar", "kaestchen_unklar"]) expect(codes(lies())).not.toContain(c);
  });
});

describe("Abschnitt 1", () => {
  it("une machine au Pegel inhabituel ne fait pas perdre les suivantes", () => {
    const m = lies({ abschnitt1: { maschinen: [["1", "Bagger", "85"], ["1", "Schotterpflug", "85-90"], ["1", "Stopfmaschine", "130"]] } });
    expect(m.abschnitte1[0].maschinen.map((x) => [x.maschine, x.dbA])).toEqual([["Bagger", 85], ["Schotterpflug", 90], ["Stopfmaschine", 130]]);
    expect(codes(m)).toContain("maschine_pegel_pruefen");
    expect(pegelLesen("")).toEqual({ dbA: null, genau: false });
  });
  it("« 30 Sek. » est lu ; une Räumzeit illisible ne laisse pas l'autre gagner", () => {
    expect(raeumzeitLesen("30 Sek.").s).toBe(30);
    const zwei = (text) => { const s = F.schulfall({ abschnitt1: { raeumzeit: "5 s" }, agl: { massnahme: 3 } }); s.splice(1, 0, F.seite(9, F.abschnitt1({ raeumzeit: text }))); return siplaModell(s, W); };
    expect(erkannteWerte(zwei("30 Sek."))).toEqual({ raeumzeitAglS: 30 });
    const unklar = zwei("nach Bedarf");
    expect(codes(unklar)).toContain("raeumzeit_nicht_lesbar");
    expect(erkannteWerte(unklar)).toEqual({});
  });
  it("un Arbeitsort sans durée lisible reste un Arbeitsort", () => {
    const m = lies({ abschnitt1: { art: "punktuell", punkte: [["12,450", "10,00", "30"], ["12,700", "10,00", "ca. 30"], ["12,900", "1.200,00", "30"]] } });
    expect(m.abschnitte1[0].punkte.map((p) => p.km)).toEqual([12.45, 12.7, 12.9]);
    expect(codes(m)).toContain("arbeitsort_unvollstaendig");
  });
  it("une longueur « ca. 60 » n'est pas « nicht ausgefüllt »", () => {
    const m = lies({ abschnitt1: { art: "fest", laengeM: "ca. 60" } });
    const z = lesebericht(m, planen(m), {}).abschnitte.flatMap((a) => a.zeilen).find((x) => x.pfad === "abschnitte1.0.laengeM");
    expect(z.zustand).not.toBe("entfaellt");
  });
});

describe("le formulaire", () => {
  const wieSchirm = (d, aendern) => {
    const r = fertigstellen(aendern(formularAusModell(modellMitKorrekturen(d.modell, d.korrekturen))));
    expect(r.fehler).toBeUndefined();
    return modellErsetzen(d, { modell: r.modell, akteur: AK, zeit: ZEIT }).dossier;
  };
  const tab = { tabellen: { spalten28: [["agl1", 250], ["ngl1", 400], ["ngl2", 550]], spalten29: [["agl1", 250], ["ngl2", 400], ["ngl1", 550]], vzul: { agl1: 120, ngl1: 120, ngl2: 120 }, v: { agl1: 0, ngl1: 60, ngl2: 60 }, fahrten: { agl1: "Nein", ngl1: "Ja, aus beiden", ngl2: "Ja, aus beiden" } }, ngl2: { name: "9998-1, von Musterstadt nach Dorfhausen", massnahme: 5 } };
  it("la valeur écrite au formulaire gagne sur une saisie d'avant, qui s'y voyait", () => {
    const d = korrigieren(neu(lies(tab)), { gleis: "ngl1", feld: "vArbeitKmh", wert: 80, akteur: AK, zeit: ZEIT }).dossier;
    expect(formularAusModell(modellMitKorrekturen(d.modell, d.korrekturen)).gleise[1].vArbeitKmh).toBe("80");
    const n = wieSchirm(d, (f) => feldSetzen(f, "gleise.1.vArbeitKmh", "120"));
    expect(modellMitKorrekturen(n.modell, n.korrekturen).gleise[1].vArbeitKmh).toBe(120);
  });
  it("une voie ôtée : les saisies des autres les suivent, aucune ne glisse", () => {
    let d = neu(lies(tab));
    d = korrigieren(d, { gleis: "ngl2", feld: "raeumzeitS", wert: 7, akteur: AK, zeit: ZEIT }).dossier;
    d = korrigieren(d, { gleis: "ngl1", feld: "vArbeitKmh", wert: 40, akteur: AK, zeit: ZEIT }).dossier;
    d = optionSetzen(d, { feld: "gleisWerte", wert: { ngl1: { gleisabstandM: 4 }, ngl2: { gleisabstandM: 6 } }, akteur: AK, zeit: ZEIT }).dossier;
    const n = wieSchirm(d, (f) => gleisWeg(f, 1));
    expect(n.optionen.gleisWerte).toEqual({ ngl1: { gleisabstandM: 6 } });
    expect(n.korrekturen.ngl1.raeumzeitS.wert).toBe(7);
    expect(modellMitKorrekturen(n.modell, n.korrekturen).gleise[1].vArbeitKmh).toBe(60);
  });
  it("ouvrir et enregistrer ne perd rien de ce que la lecture savait", () => {
    const m = lies({ agl: { km: "Weiche 702", massnahme: 2, warnung: true }, tabellen: { spalten28: [["agl1", 250], ["ngl1", 400]], spalten29: [["agl1", 250], ["ngl1", 400]], vzul: { agl1: 120, ngl1: 120 }, v: { agl1: 60, ngl1: 110 }, fahrten: { agl1: "Ja, aus beiden", ngl1: "Ja, aus beiden" } } });
    m.gleise[1].gleisabstandM = 4.5; m.gleise[1].faMitReduzierung = true;
    m.abschnitte1[0].weitereAngaben = "Gehört zu XX9-26-00077"; m.kopf.bezugPlaene = ["XX9-26-00077"];
    m.anlagen = [{ seite: 3, zu: "Abschnitt 1", bilder: 1, pfade: 2, drehung: 0, inhaltDrehung: 90, inhaltKasten: { x0: 1, y0: 2, x1: 300, y1: 400 } }];
    const n = wieSchirm(neu(m), (f) => feldSetzen(f, "kopf.betra", "F 1")).modell;
    expect(n.gleise[1]).toMatchObject({ gleisabstandM: 4.5, faMitReduzierung: true });
    expect(n.abschnitte1[0].weitereAngaben).toBe("Gehört zu XX9-26-00077");
    expect(n.kopf.bezugPlaene).toEqual(["XX9-26-00077"]);
    expect(n.anlagen[0]).toMatchObject({ inhaltDrehung: 90, inhaltKasten: { x1: 300 } });
    expect(n.gleise[0].kmAus).toBe("abschnitt_1");
    expect(codes(n)).toContain("km_aus_abschnitt_1");
  });
  it("relire le PDF nomme les valeurs du formulaire qu'il remplace", () => {
    const d = wieSchirm(neu(lies(tab)), (f) => feldSetzen(f, "gleise.1.vArbeitKmh", "120"));
    const r = neueLesungUebernehmen(d, { id: "d2", modell: lies(tab), akteur: AK, zeit: ZEIT });
    expect(r.nichtUebernommen).toContainEqual(expect.objectContaining({ code: "uebernahme_formular_gleis_geaendert", gleis: "ngl1" }));
    expect(offenVorPruefung(r.dossier).map((h) => h.code)).toContain("uebernahme_formular_gleis_geaendert");
  });
});

describe("la Betra", () => {
  const kopf = ["Betriebs- und Bauanweisung", "Betra Nr. F 123456-26", "In Kraft ab 01.02.2026, 00:00 Uhr", "Außer Kraft ab 31.03.2026, 24:00 Uhr", "2.1 Arbeitszeit", "vom 01.02.2026, 00:00 Uhr bis 31.03.2026, 24:00 Uhr", "2.2 Dauer der Gleissperrungen", "2.2.1 Bf Musterstadt, Gleis 2"];
  const sperr = (...z) => betraAusText([...kopf, ...z], { lfErweitert: true }).betra.sperrungen.map((s) => [s.art, s.vonDatum, s.vonZeit, s.bisDatum, s.bisZeit]);
  it("des heures après minuit tombent sur le jour du matin, sur une ligne ou deux", () => {
    expect(sperr("in den Nächten 16./17.02.2026 bis 19./20.02.2026 von 00:30 Uhr bis 04:30 Uhr")).toEqual([["taeglich", "2026-02-17", "00:30", "2026-02-20", "04:30"]]);
    expect(sperr("in der Nacht 16./17.02.2026", "von 00:30 Uhr bis 04:30 Uhr")).toEqual([["durchgehend", "2026-02-17", "00:30", "2026-02-17", "04:30"]]);
    expect(sperr("in den Nächten 16./17.02.2026 bis 19./20.02.2026 von 22:00 Uhr bis 05:00 Uhr")).toEqual([["taeglich", "2026-02-16", "22:00", "2026-02-19", "05:00"]]);
  });
  it("« jeweils von … bis … » n'est pas une fermeture d'un bout à l'autre", () => {
    const soll = [["taeglich", "2026-03-09", "22:00", "2026-03-19", "05:00"]];
    expect(sperr("vom 09.03.2026, 22:00 Uhr bis 20.03.2026, 05:00 Uhr", "jeweils von 22:00 Uhr bis 05:00 Uhr")).toEqual(soll);
    expect(sperr("vom 09.03.2026, 22:00 Uhr bis 20.03.2026, 05:00 Uhr, jeweils von 22:00 Uhr bis 05:00 Uhr")).toEqual(soll);
    expect(sperr("vom 09.03.2026, 22:00 Uhr bis 20.03.2026, 05:00 Uhr, täglich")[0][0]).toBe(null);
  });
  it("« am … bis … » ne perd pas le jour du milieu en silence", () => {
    const r = betraAusText([...kopf, "am 10.03.2026 bis 12.03.2026 von 22:00 Uhr bis 05:00 Uhr"]);
    expect(r.unklar).toHaveLength(1);
  });
  it("ce qui est déjà saisi reste, et l'écart se dit", () => {
    expect(betraBehalten({ nummer: "F 1-26" }, { nummer: "F 2-26" })).toHaveLength(1);
    expect(betraBehalten({ nummer: "F 123456-26" }, { nummer: "F 123456 26" })).toEqual([]);
  });
  it("une négation ou deux vitesses ne se lisent jamais comme leur contraire", () => {
    for (const z of ["Gleis 3 nicht gesperrt vom 10.03.2026 bis 12.03.2026", "Gleis 3 darf nicht befahren werden, Nachbargleis 4 mit 80 km/h", "Lf 1 km 12,400 bis 13,000 v = 160 km/h, dann v = 40 km/h"]) {
      const r = betraAusText(["Betra Nr. F 123456-26", z]);
      expect([r.betra.sperrungen, r.betra.gleise, r.betra.langsamfahrstellen, r.unklar]).toEqual([[], [], [], [z]]);
    }
  });
});
