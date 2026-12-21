// Banc de betraLesenDb.js : la Betra au format de DB InfraGO (texte numéroté).
// Tout est inventé (Musterstadt, Beispielheim) : aucune Betra réelle, aucun nom.
// La forme des lignes, elle, est celle des Betras réelles relues une à une.
import { describe, expect, it } from "vitest";
import { betraAusText } from "../betraLesen.js";
import { betraDbLesen, istDbBetra } from "../betraLesenDb.js";
import { betraAbgleich, betraNormal, gleisZuordnen } from "../betra.js";
import { betraText } from "../hinweisTextBetra.js";

const KOPF = [
  "Musterregion", "Betra Nr. F 123456-27",
  "In Kraft ab 15.02.2027, 20:00 Uhr", "Außer Kraft ab 07.03.2027, 19:00 Uhr",
  "Betriebs- und Bauanweisung für", "Schwellenwechsel im Bahnhof Musterstadt, Gleis 2",
  "1 Lage der Baustelle", "1.1 VzG-Strecken 9999",
  "2 Zeitangaben", "2.1 Arbeitszeit", "vom 15.02.2027, 20:00 Uhr bis zum 07.03.2027, 19:00 Uhr",
  "Der Berechtigte gemäß Abschnitt 4.2 meldet dem zuständigen Mitarbeiter gemäß",
  "-----------------------------------------------------------------",
  "2.2 Dauer der Gleissperrungen / gesperrte Gleise / Weichen",
  "Gleissperrungen sind zwischen dem Berechtigten gemäß Abschnitt 4.2 und dem",
];
const ENDE = ["2.3 Dauer der Ausschaltung der Oberleitung mit Angaben der Schaltgruppen", "Entfällt"];
const lesen = (mitte, schluss = []) => betraAusText([...KOPF, ...mitte, ...ENDE, ...schluss]);
const codes = (r) => r.hinweise.map((h) => h.code);

describe("l'en-tête et la rubrique 2.1", () => {
  const r = lesen([]);
  it("reconnaît le format et lit le numéro en trois parties", () => {
    expect(istDbBetra(KOPF)).toBe(true);
    expect(r.art).toBe("betra");
    expect(r.betra.nummer).toBe("F 123456-27");
  });
  it("lit « In Kraft ab » / « Außer Kraft ab » et l'Arbeitszeit", () => {
    expect(r.betra).toMatchObject({ gueltigVon: "2027-02-15", gueltigVonZeit: "20:00", gueltigBis: "2027-03-07", gueltigBisZeit: "19:00" });
    expect(r.betra.arbeitszeit).toEqual({ vonDatum: "2027-02-15", vonZeit: "20:00", bisDatum: "2027-03-07", bisZeit: "19:00" });
  });
  it("« F 515570 27 » et « F 515570-27 » dans le même document : un seul numéro", () => {
    const x = betraAusText(["Betra Nr. F 515570 27", "Betriebs- und Bauanweisung für", "Betra-Nr. F 515570-27 gilt weiter"]);
    expect(x.betra.nummer).toBe("F 515570 27");
    expect(codes(x)).not.toContain("betra_nummer_mehrdeutig");
  });
  it("une Arbeitszeit qui dépasse la validité est dite", () => {
    const x = betraAusText([...KOPF.map((z) => (z.startsWith("Außer") ? "Außer Kraft ab 07.03.2027, 06:00 Uhr" : z)), ...ENDE]);
    expect(codes(x)).toContain("betra_arbeitszeit_ausserhalb_geltung");
  });
});

describe("2.2.n : nuits, jours, « durchgehend », Baugleis", () => {
  const r = lesen([
    "2.2.1 Bahnhof Musterstadt, Gleis 2 mit der Weiche 10",
    "zwischen Asig B in km 6,861 und Esig H in km 7,943",
    "- in den Nächten vom 15./16.02.2027 (Mo/Di) bis 18./19.02.2027 (Do/Fr),",
    "jeweils von 23:30 Uhr bis 04:00 Uhr",
    "- am 20.02.2027 (Sa) und am 21.02.2027 (So), jeweils von 01:10 Uhr bis 05:40 Uhr",
    "durchgehend",
    "Das gesperrte Gleis gemäß 2.2.1 wird zum Baugleis erklärt.",
    "F 123456-27_Muster - Seite 2 von 14 -",
    "2.2.2 Bahnhof Musterstadt, Gleis 1",
    "zwischen Asig C in km 6,894 und Ra12 Weiche 10",
    "während der gesamten Arbeitszeit gemäß 2.1",
    "- in Zug- und Rangierpausen",
    "Die Gleissperrung gemäß Abschnitt 2.2.2 erfolgt ausschließlich zum Schutz von",
    "Beschäftigten aus Gründen der Unfallverhütung.",
  ]);
  const s = r.betra.sperrungen;
  it("une suite de nuits devient une Sperrung « täglich » du premier au dernier soir", () => {
    expect(s[0]).toMatchObject({ nr: "2.2.1", gleis: "2", art: "taeglich", vonDatum: "2027-02-15", vonZeit: "23:30", bisDatum: "2027-02-18", bisZeit: "04:00", baugleis: true, kmVon: 6.861, kmBis: 7.943 });
    expect(s[0].inPausen).toBeUndefined();
  });
  it("« am … und am …, jeweils von … bis … » donne une fenêtre par jour", () => {
    expect(s.slice(1, 3).map((x) => [x.vonDatum, x.vonZeit, x.bisDatum, x.bisZeit, x.art])).toEqual([
      ["2027-02-20", "01:10", "2027-02-20", "05:40", "durchgehend"], ["2027-02-21", "01:10", "2027-02-21", "05:40", "durchgehend"],
    ]);
  });
  it("« während der gesamten Arbeitszeit … in Zug- und Rangierpausen » : l'Arbeitszeit, en pauses seulement, UV-Sperrung", () => {
    expect(s[3]).toMatchObject({ nr: "2.2.2", gleis: "1", art: "durchgehend", vonDatum: "2027-02-15", vonZeit: "20:00", bisDatum: "2027-03-07", bisZeit: "19:00", inPausen: true, uv: true });
    expect(s[3].baugleis).toBeUndefined();
  });
  it("rien n'est laissé de côté, le pied de page ne compte pas", () => {
    expect(s).toHaveLength(4);
    expect(r.unklar).toEqual([]);
    expect(r.offen).toEqual(["langsamfahrstellen"]);
  });
  it("la forme gardée au dossier conserve ces champs", () => {
    const n = betraNormal(r.betra);
    expect(n.sperrungen[3]).toMatchObject({ inPausen: true, uv: true, nr: "2.2.2", bezeichnung: "Bahnhof Musterstadt, Gleis 1" });
    expect(n.arbeitszeit).toEqual(r.betra.arbeitszeit);
  });
});

describe("2.2.n : une nuit, plusieurs voies, le reste en Zugpausen", () => {
  const r = lesen([
    "2.2.1 Bf Musterstadt (Tal) Gleise 713 und 7AA mit der Weiche 702",
    "von Asig 7P3 bis Esig 7AA",
    "in der Nacht 15./16.02.2027 von 22:00 Uhr bis 05:00 Uhr",
    "- durchgehend",
    "sowie während der übrigen Arbeitszeit gemäß Abschnitt 2.1",
    "- Zug- und Rangierpausen",
    "2.2.2 Streckengleis von Musterstadt (Tal) nach Beispielheim mit der Üst Zwischenort",
    "mit den Weichen 734 und 731",
    "zwischen Esig 7AA und Esig 1F",
    "am 16.02.2027 von 01:10 Uhr bis 04:05 Uhr",
    "- durchgehend",
    "2.2.3 Bf Musterstadt",
    "Gleis 580",
    "von GA (Prellbock) Gleis 580 bis Ls 10L580X",
    "vom 15.02.2027, 22:00 Uhr bis 20.02.2027, 05:00 Uhr durchgehend",
    "Das gesperrte Gleis gemäß Abschnitt 2.2.3 wird zum",
    "Baugleis 580 erklärt!",
    "2.2.4 Bf Musterstadt",
    "„ Gleisabschnitt“",
    "von Ls 10L128Y bis Ls 10LW518X",
    "vom 15.02.2027, 22:00 Uhr bis 20.02.2027, 05:00 Uhr in Zug und Rangierpausen",
    "Das gesperrte Gleis gemäß Abschnitt 2.2.4 wird zum",
    "Baugleis 128 erklärt!",
  ]);
  const s = r.betra.sperrungen;
  it("deux voies nommées donnent deux lignes par période", () => {
    expect(s.filter((x) => x.nr === "2.2.1").map((x) => [x.gleis, x.vonDatum, x.vonZeit, x.bisDatum, x.bisZeit, x.inPausen === true])).toEqual([
      ["713", "2027-02-15", "22:00", "2027-02-16", "05:00", false], ["7AA", "2027-02-15", "22:00", "2027-02-16", "05:00", false],
      ["713", "2027-02-15", "20:00", "2027-03-07", "19:00", true], ["7AA", "2027-02-15", "20:00", "2027-03-07", "19:00", true],
    ]);
  });
  it("un Streckengleis garde son nom « von … nach … », sans ses aiguilles", () => {
    expect(s.find((x) => x.nr === "2.2.2")).toMatchObject({ gleis: "Streckengleis von Musterstadt (Tal) nach Beispielheim", vonDatum: "2027-02-16", vonZeit: "01:10", bisDatum: "2027-02-16", bisZeit: "04:05", art: "durchgehend" });
  });
  it("le numéro de voie écrit sur la ligne suivante, ou celui du Baugleis, nomme la voie", () => {
    expect(s.find((x) => x.nr === "2.2.3")).toMatchObject({ gleis: "580", baugleis: true, art: "durchgehend", vonZeit: "22:00", bisDatum: "2027-02-20" });
    expect(s.find((x) => x.nr === "2.2.4")).toMatchObject({ gleis: "128", baugleis: true, inPausen: true });
  });
  it("« 2.2.1 und 2.2.2 » cité plus loin dans le texte n'ouvre pas de Sperrung", () => {
    const x = lesen(["2.2.1 Bf Musterstadt Gleis 3", "- durchgehend"], ["5.2.1 Abweichungen von der Fahrordnung", "Während der Gleissperrung gemäß Abschnitt", "2.2.1 und 2.2.2 (15./16.02.27 von 22:00 Uhr – 01:10 Uhr)"]);
    expect(x.betra.sperrungen.map((y) => y.nr)).toEqual(["2.2.1"]);
  });
});

describe("ce qui ne se devine pas", () => {
  it("une année fausse n'est corrigée que si le jour de semaine ET la validité désignent la même année, et c'est dit", () => {
    const r = lesen(["2.2.1 Bahnhof Musterstadt, Gleis 2", "- in den Nächten vom 15./16.02.2026 (Mo/Di) bis 18./19.02.2027 (Do/Fr),", "jeweils von 23:30 Uhr bis 04:00 Uhr", "durchgehend"]);
    expect(r.betra.sperrungen[0]).toMatchObject({ vonDatum: "2027-02-15", bisDatum: "2027-02-18", art: "taeglich" });
    const h = r.hinweise.find((x) => x.code === "betra_jahr_berichtigt");
    expect(h).toMatchObject({ geschrieben: "2026", gelesen: "2027", rubrik: "2.2.1" });
    expect(betraText(h)).toContain("2026");
  });
  it("un jour de semaine qui ne tombe pas juste, sans correction possible : la ligne n'est pas reprise", () => {
    const r = lesen(["2.2.1 Bahnhof Musterstadt, Gleis 2", "am 17.02.2027 (Fr) von 01:10 Uhr bis 05:40 Uhr", "- durchgehend"]);
    expect(r.betra.sperrungen.map((x) => x.vonDatum)).toEqual([null]);
    expect(codes(r)).toContain("betra_wochentag_passt_nicht");
    expect(r.unklar).toContain("am 17.02.2027 (Fr) von 01:10 Uhr bis 05:40 Uhr");
  });
  it("une période hors de la validité de la Betra n'est pas reprise", () => {
    const r = lesen(["2.2.1 Bahnhof Musterstadt, Gleis 2", "vom 15.04.2027, 22:00 Uhr bis 20.04.2027, 05:00 Uhr durchgehend"]);
    expect(codes(r)).toContain("betra_sperrzeit_ausserhalb_geltung");
    expect(r.betra.sperrungen[0].vonDatum).toBeNull();
  });
  it("une ligne qui porte deux fins n'est pas reprise", () => {
    const r = lesen(["2.2.1 Bahnhof Musterstadt, Gleis 2", "vom 15.02.2027, 22:00 Uhr bis 20.02.2027, 05:00 Uhr 21.02.2027, 16:00 Uhr"]);
    expect(codes(r)).toContain("betra_zeitangabe_unsicher");
    expect(r.betra.sperrungen[0].vonDatum).toBeNull();
  });
  it("une Berichtigung : seuls le numéro et son rang sont repris, les lignes de temps sont rendues", () => {
    const r = betraAusText(["Berichtigung 1 Betra Nr. F 123456-27", ...KOPF.slice(2), "2.2.1 Bahnhof Musterstadt, Gleis 2", "- am 20.02.2026 2027 (Sa), von 01:10 Uhr bis 05:40 Uhr", "durchgehend", "während der gesamten Arbeitszeit gemäß 2.1", ...ENDE]);
    expect(r.betra.nummer).toBe("F 123456-27");
    expect(r.betra.berichtigung).toBe(1);
    expect(r.betra.sperrungen).toEqual([]);
    expect(r.betra.gueltigVon).toBeNull();
    expect(codes(r)).toContain("betra_berichtigung");
    expect(r.unklar).toContain("- am 20.02.2026 2027 (Sa), von 01:10 Uhr bis 05:40 Uhr");
    expect(r.unklar).toContain("während der gesamten Arbeitszeit gemäß 2.1");
  });
  it("un Sicherungsplan donné à la place de la Betra est refusé", () => {
    const r = betraAusText(["Sicherungsplan Nr. XX1-27-00001 zu Betra Nr.", "In Kraft ab 15.02.2027, 20:00 Uhr", "Außer Kraft ab 07.03.2027, 19:00 Uhr"]);
    expect(r.art).toBeNull();
    expect(codes(r)).toEqual(["betra_ist_sicherungsplan"]);
    expect(r.erkannt).toBe(0);
  });
});

describe("3.1.1 : Langsamfahrstellen et Lf-Signale", () => {
  const LA = [
    "3 Geschwindigkeitseinschränkungen und andere Besonderheiten für Zugfahrten",
    "3.1 Standorte der Langsamfahrsignale, Zugbeeinflussung",
    "3.1.1 Langsamfahrstellen",
    "La 40 im Bahnhof Musterstadt",
    "vom 16.02.2027, 04:00 Uhr bis 01.03.2027, 01:10 Uhr:",
    "Züge in Fahrtrichtung Altdorf – Beispielheim:",
    "von km 7,122 bis km 7,600 (Zustand während Bauarbeiten) 478 m 40 km/h",
    "Standorte der Lf-Signale / PZB-Sicherung:",
    "Lf-Signal Kennziffer in km Bemerkung",
    "Lf 1 4 5,778 rechts",
    "Lf 1w 4 7,122 rechts, am Bahnsteigende Gleis 1+2",
    "Lf 2 --- 7,122 rechts, am Bahnsteigende Gleis 1+2",
    "Lf 3 --- 7,600 rechts",
    "Züge in Fahrtrichtung Beispielheim – Altdorf:",
    "von km 7,600 bis km 7,177 (Zustand während Bauarbeiten) 423 m 40 km/h",
    "Lf 1 4 8,600 rechts",
    "Lf 2 --- 7,600 rechts",
    "Lf 3 --- 7,177 rechts, hinter dem BÜ-Belag",
    "3.1.2 Aufstellung und Entfernung der Langsamfahrsignale",
    "3.2 Angaben für die La",
    "Musterstadt 7,1 - 7,6 17.02. 01.03. Abst Lf 1-2: 1344 m",
    "5.3.1 Infrastrukturparameter",
    "Geringster Gleisabstand 4,5 m",
    "Es erfolgt keine Warnung von Beschäftigten mittels Automatischem Warnsystem (ATWS)",
  ];
  const r = lesen([], LA);
  const la = r.betra.langsamfahrstellen;
  it("une Langsamfahrstelle par sens, avec sa longueur, sa validité et ses signaux", () => {
    expect(la).toHaveLength(2);
    expect(la[0]).toMatchObject({ kmVon: 7.122, kmBis: 7.6, vKmh: 40, laengeM: 478, richtung: "Altdorf – Beispielheim", bezeichnung: "Bahnhof Musterstadt", vonDatum: "2027-02-16", vonZeit: "04:00", bisDatum: "2027-03-01", bisZeit: "01:10" });
    expect(la[0].signale).toEqual([
      { signal: "Lf 1", kennziffer: 4, km: 5.778, bemerkung: "rechts" },
      { signal: "Lf 1w", kennziffer: 4, km: 7.122, bemerkung: "rechts, am Bahnsteigende Gleis 1+2" },
      { signal: "Lf 2", kennziffer: null, km: 7.122, bemerkung: "rechts, am Bahnsteigende Gleis 1+2" },
      { signal: "Lf 3", kennziffer: null, km: 7.6, bemerkung: "rechts" },
    ]);
    expect(la[1]).toMatchObject({ kmVon: 7.6, kmBis: 7.177, laengeM: 423, richtung: "Beispielheim – Altdorf" });
    expect(la[1].signale.map((x) => x.km)).toEqual([8.6, 7.6, 7.177]);
  });
  it("le tableau « Angaben für la La » (colonnes éclatées) n'est ni lu ni signalé", () => {
    expect(r.unklar).toEqual([]);
    expect(r.offen).toEqual(["sperrungen"]);
  });
  it("lit le Gleisabstand et l'absence d'avertissement dans la voie fermée", () => {
    expect(r.betra.gleisabstandM).toBe(4.5);
    expect(r.betra.keineWarnung).toBe(true);
    expect(betraNormal(r.betra)).toMatchObject({ gleisabstandM: 4.5, keineWarnung: true });
    expect(betraNormal(r.betra).langsamfahrstellen[0].signale).toHaveLength(4);
  });
  it("une longueur ou une Kennziffer qui ne colle pas est dite", () => {
    const x = betraDbLesen([...KOPF, ...ENDE, ...LA.map((z) => z.replace("478 m", "500 m").replace("Lf 1 4 8,600", "Lf 1 6 8,600"))]);
    expect(x.hinweise.map((h) => h.code)).toEqual(expect.arrayContaining(["la_laenge_passt_nicht", "la_kennziffer_passt_nicht"]));
    expect(betraText(x.hinweise.find((h) => h.code === "la_laenge_passt_nicht"))).toContain("478");
  });
  it("« Entfällt » sous la rubrique 3 : pas de La, et rien ne reste ouvert", () => {
    const x = lesen(["2.2.1 Bf Musterstadt Gleis 3", "vom 15.02.2027, 22:00 Uhr bis 20.02.2027, 05:00 Uhr durchgehend"], ["3 Geschwindigkeitseinschränkungen und andere Besonderheiten für Zugfahrten", "Entfällt"]);
    expect(x.betra.ohneLa).toBe(true);
    expect(x.offen).toEqual([]);
  });
});

describe("la voie de la Betra retrouvée dans le plan", () => {
  const modell = { gleise: [
    { art: "agl", nr: 1, name: "XMU / Bf Musterstadt Gleis 2 zwischen Esig A und Esig H sowie Gleis 1 zwischen Ra12 W10 und Ra12 W1" },
    { art: "ngl", nr: 1, name: "XMU / Bf Musterstadt (Tal) Gleis 702/712 von Esig 7A bis Asig 7P2" },
    { art: "agl", nr: 2, name: "9999 Gleis von Bf Musterstadt nach Bf Beispielheim von Esig 7AA bis Esig 1F" },
    { art: "ngl", nr: 2, name: "9999 Gleis von Bf Beispielheim nach Bf Musterstadt Auf Höhe von Weiche 211" },
  ] };
  it("par le numéro de voie écrit dans le nom du plan, s'il ne désigne qu'une voie", () => {
    expect(gleisZuordnen({ gleis: "2" }, modell)).toBe("agl1");
    expect(gleisZuordnen({ gleis: "712" }, modell)).toBe("ngl1");
    expect(gleisZuordnen({ gleis: "713" }, modell)).toBeNull();
  });
  it("par « von A nach B », dans le bon sens", () => {
    expect(gleisZuordnen({ gleis: "Streckengleis von Musterstadt (Tal) nach Beispielheim" }, modell)).toBe("agl2");
    expect(gleisZuordnen({ gleis: "Streckengleis von Beispielheim nach Musterstadt (Tal)" }, modell)).toBe("ngl2");
  });
  it("deux voies du plan portent le numéro : rien n'est choisi", () => {
    const zwei = { gleise: [{ art: "agl", nr: 1, name: "Bf Musterstadt Gleis 2" }, { art: "ngl", nr: 1, name: "Bf Beispielheim Gleis 2 und 3" }] };
    expect(gleisZuordnen({ gleis: "2" }, zwei)).toBeNull();
  });
});

describe("le contrôle tient compte des Zugpausen et des fermetures partielles", () => {
  const modell = { kopf: { betra: "F 123456-27", inKraft: { datum: "15.02.2027", uhrzeit: "21:00" }, ausserKraft: { datum: "16.02.2027", uhrzeit: "05:00" } }, gleise: [
    { art: "agl", nr: 1, name: "Bf Musterstadt Gleis 2" }, { art: "ngl", nr: 1, name: "Bf Musterstadt Gleis 1", vArbeitKmh: 100, vZulKmh: 100 },
  ] };
  const plan = { tabelle31: [{ gleis: "agl1", sperrung: "Ja" }, { gleis: "ngl1", sperrung: "Nein" }], rechnungen: [] };
  const betra = (sperrungen) => ({ nummer: "F 123456 27", gueltigVon: "2027-02-15", gueltigVonZeit: "20:00", gueltigBis: "2027-03-07", gueltigBisZeit: "19:00", sperrungen });
  const ganz = { art: "durchgehend", vonDatum: "2027-02-15", vonZeit: "20:00", bisDatum: "2027-03-07", bisZeit: "19:00" };
  it("le numéro écrit avec une espace ou un tiret est le même", () => {
    expect(betraAbgleich(modell, plan, betra([{ gleis: "2", ...ganz }])).nummer.gleich).toBe(true);
  });
  it("voie fermée au plan, fermée « in Zugpausen » seulement dans la Betra : à vérifier", () => {
    const r = betraAbgleich(modell, plan, betra([{ gleis: "2", ...ganz, inPausen: true }]));
    expect(r.hinweise.find((h) => h.code === "betra_sperrung_nur_in_pausen")).toMatchObject({ stufe: "offen", gleis: "agl1" });
  });
  it("voie voisine fermée une partie de la nuit seulement : une information, pas un écart", () => {
    const r = betraAbgleich(modell, plan, betra([{ gleis: "2", ...ganz }, { gleis: "1", art: "durchgehend", vonDatum: "2027-02-16", vonZeit: "01:10", bisDatum: "2027-02-16", bisZeit: "04:05" }]));
    expect(r.hinweise.find((h) => h.code === "betra_gesperrt_zeitweise_plan_nicht")).toMatchObject({ stufe: "info", gleis: "ngl1" });
    expect(r.hinweise.map((h) => h.code)).not.toContain("betra_gesperrt_plan_nicht");
  });
  it("voie voisine fermée toute la validité du plan alors que le plan y roule : un écart", () => {
    const r = betraAbgleich(modell, plan, betra([{ gleis: "2", ...ganz }, { gleis: "1", ...ganz }]));
    expect(r.hinweise.find((h) => h.code === "betra_gesperrt_plan_nicht")).toMatchObject({ stufe: "abweichung" });
  });
  it("une Schicht couverte seulement par une Sperrung en Zugpausen est signalée comme telle", () => {
    const r = betraAbgleich(modell, plan, betra([{ gleis: "2", ...ganz, inPausen: true }]), { schichten: [{ datum: "2027-02-16", beginn: "22:00", ende: "05:00" }] });
    expect(r.schichten[0]).toMatchObject({ inSperrzeit: true, nurInPausen: true });
    expect(r.hinweise.map((h) => h.code)).toContain("schicht_nur_in_zugpausen");
  });
});
