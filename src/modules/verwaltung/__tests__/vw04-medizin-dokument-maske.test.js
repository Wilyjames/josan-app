// 14.11.2026 · TRAIN 41 · VW-04 (M2.a2-droits ; couvre B14 du 42, décision M4 17:32Z) — documents médicaux : nom de l'examinateur et note masqués sans
// droit santé. Repris de feat/qcm-pa1 @9642d99804 (K09.15b, clauses ①–⑨ telles quelles) SOUS l'interrupteur
// personal:medizin_dokument_maske (AUS par défaut : retrait de vue). Les clauses « AUS » prouvent la vue d'hier.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import * as MS from "../medizinSicht.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { standardRollen } from "../../../lib/rechteKatalog.js";

const AN = () => schalterLeserSetzen(() => ({ [MS.MEDIZIN_DOKUMENT_MASKE_SCHALTER]: "an" }));
afterEach(() => schalterLeserSetzen(null));

describe("VW-04 · AN · K09.15b · Name und Vermerk medizinischer Papiere bleiben ohne Gesundheitsrecht verborgen", () => {
  const TYPEN = [
    { id: "t-med", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch" },
    { id: "t-schein", name: "Prüfungsschein 375 HIB", kategorie: "pruefung" },
    { id: "t-unbekannt", name: "Etwas", kategorie: "frei-erfunden" },
  ];
  const DOK = [
    { id: "d-med", typId: "t-med", mitarbeiterId: "m1", ausgestelltAm: "2024-09-01",
      ablaufAm: "2027-11-01", notiz: "Befund: eingeschränkt, Nachuntersuchung in 6 Monaten",
      fname: "bahnarzt-befund.pdf",
      pruefung: { status: "unklar", am: "2026-10-01T09:00:00.000Z", wer: "Dr. Beispiel",
        notiz: "Attest unleserlich, Arzt rückgefragt" } },
    { id: "d-schein", typId: "t-schein", mitarbeiterId: "m1", ablaufAm: "2027-01-01",
      notiz: "Original im Ordner", fname: "schein.pdf",
      pruefung: { status: "geprueft", am: "2026-09-01T09:00:00.000Z", wer: "Verwaltung", notiz: "ok" } },
    { id: "d-unbekannt", typId: "t-unbekannt", mitarbeiterId: "m1", notiz: "etwas",
      pruefung: { status: "geprueft", am: "2026-09-01T09:00:00.000Z", wer: "Verwaltung" } },
  ];
  const vw = { dokumentTypen: TYPEN, maDokumente: DOK };
  const sicht = () => MS.medizinSicht(vw, "qm");
  const med = () => sicht().maDokumente.find((d) => d.id === "d-med");
  beforeEach(AN);

  it("① der VERMERK der Prüfung ist fort — und sein Platz ist benannt", () => {
    expect(med().pruefung.notiz, "der Befund in Prosa").toBe(undefined);
    expect(med().pruefung.notizMaskiert, "der Schirm weiß, dass dort etwas war").toBe(true);
    expect(MS.MEDIZIN_NOTIZ_MASKE_HINWEIS).toMatch(/Gesundheitsdaten lesen/);
  });

  it("② der NAME des Prüfers ist fort — neben dem Namen des Mitarbeiters nennt er den Arzt", () => {
    expect(med().pruefung.wer).toBe(undefined);
    expect(med().pruefung.werMaskiert).toBe(true);
  });

  it("③ Vermerk und Dateiname des Dokuments sind fort", () => {
    expect(med().notiz).toBe(null);
    expect(med().fname, "ein Dateiname nennt die Untersuchung").toBe(null);
  });

  it("④ DIE FRIST BLEIBT — sie ist, was das QM braucht (Konzept §19)", () => {
    expect(med().ablaufAm).toBe("2027-11-01");
    expect(med().ausgestelltAm).toBe("2024-09-01");
    expect(med().pruefung.status, "DASS geprüft wurde, bleibt lesbar").toBe("unklar");
    expect(med().pruefung.am, "und WANN").toBe("2026-10-01T09:00:00.000Z");
  });

  it("⑤ ein NICHT medizinisches Papier bleibt unberührt", () => {
    const s = sicht().maDokumente.find((d) => d.id === "d-schein");
    expect(s).toBe(DOK[1]);
    expect(s.pruefung.notiz).toBe("ok");
    expect(s.notiz).toBe("Original im Ordner");
  });

  it("⑥ eine UNBEKANNTE Kategorie wird maskiert — sich zu irren kostet eine Gesundheitsangabe", () => {
    const u = sicht().maDokumente.find((d) => d.id === "d-unbekannt");
    expect(u.maskiert).toBe(true);
    expect(u.notiz).toBe(null);
    expect(u.pruefung.wer).toBe(undefined);
  });

  it("⑦ wer das Gesundheitsrecht TRÄGT, sieht alles unverändert", () => {
    for (const d of MS.GESUNDHEIT_REPLI)
      expect(MS.medizinSicht(vw, d), `${d} sieht die Akte ganz`).toBe(vw);
  });

  it("⑧ dieselbe Liste ergibt dieselbe maskierte Liste (kein Neurechnen je Rendern)", () => {
    expect(MS.dokumenteMaskiert(DOK, TYPEN)).toBe(MS.dokumenteMaskiert(DOK, TYPEN));
    expect(MS.medizinSicht(vw, "qm").maDokumente).toBe(MS.medizinSicht(vw, "qm").maDokumente);
  });

  // ------------------------------------------------------------
  //  ⑨ · ROT 1 von K3-PRÜFER-W (#43, 30.10.2026 21:16Z), nachgespielt.
  //
  //  DIESELBE Dokumentenliste, DIESELBE Referenz — nur die TYPEN sind
  //  andere: ein Typ, der vorher „pruefung" war, ist jetzt „medizinisch".
  //  Genau das passiert in der echten Kette: `dokumentTypSpeichern` schreibt
  //  `{ ...S, dokumentTypen: … }` und lässt `maDokumente` dieselbe Referenz.
  //  Vorher hing der Speicher allein an `dokumente` und gab das ALTE,
  //  unmaskierte Ergebnis zurück — der Befund in Prosa und der Name des
  //  Betriebsarztes blieben dem QM sichtbar, also fiel das ⚠ retrait aus.
  //
  //  Und ⑧ bleibt grün: der Treffer greift weiter, solange `typen`
  //  dieselbe Referenz ist. Beide Zusicherungen stehen nebeneinander, weil
  //  genau ihr Zusammenspiel der Fehler war.
  // ------------------------------------------------------------
  it("⑨ wird ein Typ nachträglich medizinisch, maskiert DIESELBE Liste sofort", () => {
    const vorher = MS.dokumenteMaskiert(DOK, TYPEN);
    const schein = vorher.find((d) => d.id === "d-schein");
    expect(schein, "solange der Typ „pruefung\" ist, bleibt er offen").toBe(DOK[1]);
    expect(schein.pruefung.notiz).toBe("ok");

    // Die Verwaltung stellt den Typ um. Neue Typen-Liste, GLEICHE Dokumente.
    const TYPEN_NEU = TYPEN.map((t) => (t.id === "t-schein" ? { ...t, kategorie: "medizinisch" } : t));
    const nachher = MS.dokumenteMaskiert(DOK, TYPEN_NEU);
    const jetzt = nachher.find((d) => d.id === "d-schein");
    expect(jetzt, "eine neue Antwort, keine aus dem Speicher").not.toBe(DOK[1]);
    expect(jetzt.maskiert).toBe(true);
    expect(jetzt.notiz, "der Vermerk des Dokuments").toBe(null);
    expect(jetzt.fname).toBe(null);
    expect(jetzt.pruefung.notiz, "der Befund in Prosa").toBe(undefined);
    expect(jetzt.pruefung.wer, "der Name des Prüfers").toBe(undefined);
    expect(jetzt.pruefung.notizMaskiert).toBe(true);
    expect(jetzt.pruefung.werMaskiert).toBe(true);

    // und der Weg zurück gilt auch: dieselbe Liste, die alten Typen
    expect(MS.dokumenteMaskiert(DOK, TYPEN).find((d) => d.id === "d-schein")).toBe(DOK[1]);
  });
});

describe("VW-04 · AUS (défaut) : la vue d'hier", () => {
  const TYPEN = [{ id: "t-med", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch" }];
  const DOK = [{ id: "d-med", typId: "t-med", notiz: "Befund", fname: "befund.pdf",
    pruefung: { status: "unklar", am: "2026-10-01T09:00:00.000Z", wer: "Dr. Beispiel", notiz: "Attest" } }];
  const vw = { dokumentTypen: TYPEN, maDokumente: DOK };
  it("sans carte : maDokumente est la MÊME liste, non masquée ; seuls les noms de types restent masqués (r33)", () => {
    const s = MS.medizinSicht(vw, "qm");
    expect(s.maDokumente).toBe(DOK);
    expect(s.dokumentTypen[0].maskiert).toBe(true);
  });
  it("une autre valeur que « an » (ein, aus, true) : toujours la vue d'hier", () => {
    for (const v of ["ein", "aus", true]) {
      schalterLeserSetzen(() => ({ [MS.MEDIZIN_DOKUMENT_MASKE_SCHALTER]: v }));
      expect(MS.medizinSicht(vw, "qm").maDokumente, String(v)).toBe(DOK);
    }
  });
  it("un lecteur qui jette : AUS", () => {
    schalterLeserSetzen(() => { throw new Error("carte illisible"); });
    expect(MS.medizinSicht(vw, "qm").maDokumente).toBe(DOK);
  });
});

describe("VW-04 · le catalogue et le repli (décision M4 17:42Z)", () => {
  const R = "personal.gesundheit_lesen";
  it("AUS : le droit n'est PAS au catalogue du client (l'écran des droits d'hier)", () => {
    expect(standardRollen(R)).toBe(null);
  });
  it("AN : le droit est au catalogue, standard = le serveur (030000 ; semis 040700 + 030100 ⑤)", () => {
    AN();
    expect(standardRollen(R)).toEqual(["master", "chefin", "verwaltung", "teamleiter", "einsatzleiter"]);
  });
  it("le repli de liestGesundheit reste STRICT, AUS comme AN : TL et EL ne lisent pas la santé avant la table", () => {
    for (const an of [false, true]) {
      if (an) AN();
      for (const r of ["master", "chefin", "verwaltung"]) expect(MS.liestGesundheit(r), `${r} an=${an}`).toBe(true);
      for (const r of ["teamleiter", "einsatzleiter", "qm", "lohn", "", null]) expect(MS.liestGesundheit(r), `${r} an=${an}`).toBe(false);
    }
  });
});
