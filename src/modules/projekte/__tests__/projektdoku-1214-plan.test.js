// ============================================================
//  DOK · PROJEKT-DOKUMENTATION (14.12.2026) — le document SUIT LE PLAN (logique pure). Données INVENTÉES (erfunden).
//   ① la KW : lundi → dimanche, années à 53 semaines, passage d'année ; même réponse en UTC et à Berlin
//   ② les Baustellen : un document par Los (n° du Los) ; sans Lose, une Baustelle du plan
//   ③ le contenu : Personal (heures nettes du plan), Anmerkungen, Anweisungen, Material, LN, Nachträge,
//      Abweichungen ; une rubrique vide le dit ; rien d'une autre Baustelle, rien d'une autre semaine
//   ④ ON CHANGE LE PLAN, ON REGÉNÈRE : le contenu suit ; enregistré non signé → « veraltet », pas signable
//   ⑤ APRÈS SIGNATURE : le plan bouge, le document montré ne bouge plus
//   ⑥ le gabarit et le document du moteur PDF : mesurés sans débordement, aucune cellule « zu ergänzen »,
//      aucune signature inventée, les zones vides restent vides
// ============================================================
import { describe, it, expect } from "vitest";
import {
  kwVon, kwAusSchluessel, kwVorwoche, baustellenDesProjekts, dokuInhalt, mitErgaenzung, dokuAnsicht, dokuGabarit, dokuDokument,
  zonenNorm, dokuStand, LEER_TEXT, ZONEN_STANDARD, dokuRechte,
} from "../projektDoku1214.js";
import { messeDokumentPdf, dokumentDateiName } from "../../../lib/dokument/pdf.js";
import { ZU_ERGAENZEN_TEXT } from "../../../lib/dokument/objekt.js";

const leerTag = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" };
const tagMit = (pnr, extra = {}) => ({ ...leerTag, uhrzeit: "07:00-15:00", kunde: "Auftraggeber (erfunden)", anr: "A-OF", pnr, ...extra });
const leerP = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const p = (name, fn = "100 SI") => ({ funktion: fn, gemeldet: name, abgerechnet: "", auto: "" });
// KW 50/2026 : lundi 07.12.2026. `monday` comme l'écrit un appareil de Berlin (minuit local = 23:00Z la veille).
const woche = () => ({ tag: "07.12-13.12.26", monday: "2026-12-06T23:00:00.000Z", blocks: [
  { addr: "Offenbach (erfunden)", rechnr: "", titles: ["OF Los 1 (erfunden)", "", "", "", "", "", ""],
    days: [tagMit("OF-101", { z: { bemerkungen: [{ id: "b1", text: "Gleis 3 frei ab 9 Uhr", autor: "Dispo (erfunden)" }],
      hinweise: [{ id: "h1", kategorie: "sicherheit", kritisch: true, text: "Warnweste Klasse 3" }], betra: "Betra 4711 (erfunden)" } }),
    tagMit("OF-101"), tagMit("OF-101", { status: "Storniert" }), leerTag, leerTag, leerTag, leerTag],
    pers: [{ perDay: [p("Anna Erfunden"), p("Anna Erfunden"), p("Anna Erfunden"), leerP, leerP, leerP, leerP] },
      { perDay: [p("Bodo Erfunden", "200 HFE"), leerP, leerP, leerP, leerP, leerP, leerP] }],
    mat: [{ tag: 0, name: "ATWS", menge: 2, einheit: "Stück" }, { tag: 1, name: "ATWS", menge: "1,5", einheit: "Stück" }, { tag: 2, name: "Kabel", menge: 9, einheit: "m" }] },
  { addr: "", rechnr: "", titles: ["OF Los 2 (erfunden)", "", "", "", "", "", ""],
    days: [tagMit("OF-102"), leerTag, leerTag, leerTag, leerTag, leerTag, leerTag],
    pers: [{ perDay: [p("Cleo Erfunden"), leerP, leerP, leerP, leerP, leerP, leerP] }], mat: [] },
] });
// la semaine suivante : rien ne doit en venir dans KW 50
const woche51 = () => ({ tag: "14.12-20.12.26", monday: "2026-12-13T23:00:00.000Z", blocks: [
  { addr: "", rechnr: "", titles: ["OF Los 1 (erfunden)", "", "", "", "", "", ""], days: [tagMit("OF-101"), leerTag, leerTag, leerTag, leerTag, leerTag, leerTag],
    pers: [{ perDay: [p("Dina Erfunden"), leerP, leerP, leerP, leerP, leerP, leerP] }], mat: [] }] });
const projekt = { id: "pj-of", titel: "Offenbach (erfunden)", kunde: "Auftraggeber (erfunden)", pnr: "", anrs: [],
  lose: [{ id: "l1", projektNr: "OF-101", titel: "Nord" }, { id: "l2", projektNr: "OF-102", titel: "Süd" }, { id: "l3", projektNr: "OF-103", titel: "Ost" }, { id: "l4", projektNr: "OF-104", titel: "West" }] };
const nachtraege = [
  { id: "n1", projektId: "pj-of", nr: "N-001", ref: "lv:l1", betreff: "Mehrstunden (erfunden)", status: "erfasst", ts: "2026-12-09T10:00:00Z" },
  { id: "n2", projektId: "pj-of", nr: "N-002", ref: "lv:l2", betreff: "anderer Los", status: "erfasst", ts: "2026-12-09T10:00:00Z" },
  { id: "n3", projektId: "pj-of", nr: "N-003", ref: "lv:l1", betreff: "alte Woche", status: "erfasst", ts: "2026-11-02T10:00:00Z" },
];
const hinweise = { "07.12-13.12.26|0": "Zugang über Tor B (erfunden)" };
const ln = { "07.12-13.12.26|0|0": { st: "hochgeladen" } };
const JETZT = "2026-12-14T07:30:00.000Z";

const rechne = (weeks, bst = "los:l1") => {
  const b = baustellenDesProjekts(projekt, weeks).find((x) => x.id === bst);
  return dokuInhalt({ projekt, baustelle: b, kw: "2026-W50", weeks, nachtraege, hinweise, ln, jetzt: JETZT });
};

describe("DOK 1214 · Projekt-Dokumentation — le document suit le plan", () => {
  it("① KW lundi → dimanche, années à 53 semaines", () => {
    expect(kwVon("2026-12-14")).toMatchObject({ kw: "2026-W51", montag: "2026-12-14", sonntag: "2026-12-20", label: "KW 51/2026", zeitraum: "14.12.2026 – 20.12.2026" });
    expect(kwVon("2026-12-13").kw).toBe("2026-W50");
    expect(kwVon("2026-12-31").kw).toBe("2026-W53");
    expect(kwVon("2027-01-03")).toMatchObject({ kw: "2026-W53", montag: "2026-12-28", sonntag: "2027-01-03" });
    expect(kwVon("2027-01-04").kw).toBe("2027-W01");
    expect(kwVon("2025-12-29").kw).toBe("2026-W01");
    for (const k of ["2026-W01", "2026-W50", "2026-W53", "2027-W01", "2020-W53"]) expect(kwAusSchluessel(k).kw).toBe(k);
    expect(kwAusSchluessel("2027-W53")).toBe(null);
    expect(kwVorwoche("2026-12-14").kw).toBe("2026-W50");   // lundi : la semaine écoulée
    expect(kwVon("x")).toBe(null);
  });

  it("② un document par Los (les 4 Lose) ; sans Lose, les Baustellen du plan", () => {
    const b = baustellenDesProjekts(projekt, [woche()]);
    expect(b.map((x) => [x.id, x.titel])).toEqual([["los:l1", "Los 101 · Nord"], ["los:l2", "Los 102 · Süd"], ["los:l3", "Los 103 · Ost"], ["los:l4", "Los 104 · West"]]);
    const ohne = baustellenDesProjekts({ id: "x", pnr: "", anrs: ["A-OF"], lose: [] }, [woche()]);
    expect(ohne.map((x) => x.titel)).toEqual(["OF Los 1 (erfunden)", "OF Los 2 (erfunden)"]);
  });

  it("③ le contenu, tiré des données réelles, rien d'ailleurs", () => {
    const I = rechne([woche(), woche51()]);
    expect(I.kw).toMatchObject({ kw: "2026-W50", montag: "2026-12-07", sonntag: "2026-12-13" });
    expect(I.personal.map((x) => [x.datum, x.name, x.funktion, x.von, x.bis, x.stunden])).toEqual([
      ["2026-12-07", "Anna Erfunden", "100 SI", "07:00", "15:00", 7.5],
      ["2026-12-07", "Bodo Erfunden", "200 HELFER", "07:00", "15:00", 7.5],
      ["2026-12-08", "Anna Erfunden", "100 SI", "07:00", "15:00", 7.5]]);
    expect(I.summe).toMatchObject({ personen: 2, schichten: 3, stunden: 22.5 });
    expect(I.abweichungen).toEqual([expect.objectContaining({ datum: "2026-12-09", name: "Anna Erfunden", grund: "Storniert" })]);
    expect(I.anmerkungen).toEqual([expect.objectContaining({ datum: "2026-12-07", text: "Gleis 3 frei ab 9 Uhr" })]);
    expect(I.anweisungen.map((x) => [x.art, x.text])).toEqual([["Sicherheit · kritisch", "Warnweste Klasse 3"], ["Betra", "Betra 4711 (erfunden)"], ["Hinweis zur Baustelle", "Zugang über Tor B (erfunden)"]]);
    expect(I.material).toEqual([{ name: "ATWS", menge: 3.5, einheit: "Stück", tage: "07.12.2026, 08.12.2026" }]);   // le Kabel du jour storniert ne sort pas
    expect(I.leistungsnachweise.map((x) => [x.datum, x.stand])).toEqual([["2026-12-07", "hochgeladen"], ["2026-12-08", "nicht erfasst"], ["2026-12-09", "nicht erfasst"]]);
    expect(I.nachtraege.map((x) => x.nr)).toEqual(["N-001"]);
    expect(JSON.stringify(I)).not.toMatch(/Cleo|Dina|N-002|N-003/);   // ni l'autre Los, ni l'autre semaine
    const leer = rechne([woche()], "los:l3");
    expect(leer.personal).toEqual([]); expect(leer.summe.stunden).toBe(0);
    const D = dokuDokument(leer);
    for (const t of ["personal", "anmerkungen", "anweisungen", "material", "bautagebuch", "leistungsnachweise", "nachtraege", "abweichungen"])
      expect(JSON.stringify(D.tabellen[t]), t).toContain(LEER_TEXT);
  });

  it("④ on change le plan, on regénère : le contenu suit ; l'enregistré non signé devient « veraltet »", () => {
    const w = woche();
    const vorher = rechne([w]);
    const lebend = { id: "d1", zustand: "gespeichert", inhalt: mitErgaenzung(vorher, { anmerkungen: "Ergänzt (erfunden)" }), zonen: ZONEN_STANDARD, unterschriften: [] };
    let a = dokuAnsicht({ lebend, berechnet: vorher });
    expect(a).toMatchObject({ eingefroren: false, veraltet: false, unterschreibbar: true });
    expect(a.inhalt.ergaenzung.anmerkungen).toBe("Ergänzt (erfunden)");
    // le plan change : une heure de plus le mardi, une personne de plus
    w.blocks[0].days[1].uhrzeit = "07:00-16:00";
    w.blocks[0].pers[1].perDay[1] = p("Bodo Erfunden", "200 HFE");
    const nachher = rechne([w]);
    expect(nachher.personal).toHaveLength(4);
    expect(nachher.summe.stunden).toBe(32);   // 7,5 + 7,5 + 8,5 + 8,5 (pause du plan)
    a = dokuAnsicht({ lebend, berechnet: nachher });
    expect(a).toMatchObject({ eingefroren: false, veraltet: true, unterschreibbar: false });
    expect(a.inhalt.summe.stunden, "l'écran montre le plan ACTUEL").toBe(32);
    expect(a.inhalt.ergaenzung.anmerkungen, "les ajouts enregistrés restent").toBe("Ergänzt (erfunden)");
    // sans rien d'enregistré : l'aperçu, toujours le plan actuel
    expect(dokuAnsicht({ berechnet: nachher })).toMatchObject({ eingefroren: false, veraltet: false, unterschreibbar: false });
  });

  it("⑤ après signature, le plan bouge, le document montré ne bouge plus", () => {
    const w = woche();
    const gesichert = rechne([w]);
    const signiert = { id: "d1", zustand: "gespeichert", inhalt: gesichert, zonen: [{ zone: "k1", funktion: "Bauleitung" }, { zone: "k2", funktion: "Koordination" }],
      unterschriften: [{ zone: "k1", name: "Kai Erfunden", funktion: "Teamleiter", zeit: JETZT, bild: "data:image/png;base64,AAAA" }] };
    w.blocks[0].days[0].uhrzeit = "06:00-18:00";
    const nachher = rechne([w]);
    expect(nachher.summe.stunden).not.toBe(gesichert.summe.stunden);
    const a = dokuAnsicht({ lebend: signiert, berechnet: nachher });
    expect(a).toMatchObject({ eingefroren: true, veraltet: false, unterschreibbar: true });   // la 2e zone se signe encore
    expect(a.inhalt).toBe(gesichert);
    expect(dokuAnsicht({ lebend: { ...signiert, zustand: "unterschrieben" }, berechnet: nachher })).toMatchObject({ eingefroren: true, unterschreibbar: false });
    const st = dokuStand([{ ...signiert, baustelle: "los:l1", kw: "2026-W50", fassung: 2 }, { id: "d0", baustelle: "los:l1", kw: "2026-W50", fassung: 1, zustand: "ersetzt" },
      { id: "x", baustelle: "los:l2", kw: "2026-W50", fassung: 1, zustand: "gespeichert" }], { baustelle: "los:l1", kw: "2026-W50" });
    expect(st.lebend.id).toBe("d1"); expect(st.historie.map((x) => x.id)).toEqual(["d0"]);
  });

  it("⑥ gabarit + document : mesurés sans débordement, aucune cellule « zu ergänzen », aucune signature inventée", async () => {
    const I = mitErgaenzung(rechne([woche()]), { anmerkungen: "Zeile eins\nZeile zwei", anweisungen: "Bitte Tor B nutzen" });
    const zonen = zonenNorm([{ zone: "k1", funktion: "Baustellenkoordination" }, { funktion: "Bauüberwachung" }, { funktion: "" }]);
    expect(zonen).toEqual([{ zone: "k1", funktion: "Baustellenkoordination" }, { zone: "k2", funktion: "Bauüberwachung" }]);
    expect(zonenNorm([])).toEqual(ZONEN_STANDARD);
    // le nom du coordinateur prévu (facultatif) : gardé, borné, jamais inventé ; sur la ligne de signature du PDF
    const mitName = zonenNorm([{ zone: "k1", funktion: "Baustellenkoordination", name: "  Kai Erfunden  " }, { funktion: "Bauüberwachung", name: "" }]);
    expect(mitName).toEqual([{ zone: "k1", funktion: "Baustellenkoordination", name: "Kai Erfunden" }, { zone: "k2", funktion: "Bauüberwachung" }]);
    expect(dokuGabarit(I, mitName).unterschriften.map((u) => u.label)).toEqual(["Baustellenkoordination · Kai Erfunden — Name, Datum, Unterschrift", "Bauüberwachung — Name, Datum, Unterschrift"]);
    const G = dokuGabarit(I, zonen);
    const ohne = dokuDokument(I);
    expect(ohne.unterschriften).toEqual([]);
    // le fichier téléchargé porte un nom lisible : Baustelle, KW, numéro de fassung
    expect(dokumentDateiName(G, dokuDokument(I, { fassung: 2 }))).toMatch(/^Josan_projekt-dokumentation_Wochenbericht_Los-[A-Za-z0-9-]+_KW\d{1,2}-\d{4}_v2\.pdf$/);
    expect(dokumentDateiName(G, ohne)).toMatch(/_v1\.pdf$/);
    const plan = await messeDokumentPdf(G, ohne);
    expect(plan.ueberlaeufe).toEqual([]);
    expect(plan.unterschriften.map((u) => u.unterschrift)).toEqual([null, null]);
    const texte = JSON.stringify(plan.bloecke);
    expect(texte).not.toContain(ZU_ERGAENZEN_TEXT);
    expect(texte).toContain("Zeile zwei"); expect(texte).toContain("Bitte Tor B nutzen");
    const mit = dokuDokument(I, { unterschriften: [{ zone: "k1", name: "Kai Erfunden", funktion: "Teamleiter", zeit: JETZT, bild: "data:image/png;base64,AAAA" }, { zone: "k2", name: "Ohne Bild" }] });
    expect(mit.unterschriften).toEqual([{ zone: "k1", name: "Kai Erfunden · Teamleiter", zeit: JETZT, bild: "data:image/png;base64,AAAA" }]);
    const plan2 = await messeDokumentPdf(G, mit);
    expect(plan2.unterschriften[0].unterschrift.zeile).toBe("Kai Erfunden · Teamleiter · 14.12.2026, 08:30");
    expect(plan2.unterschriften[1].unterschrift).toBe(null);
  });

  it("⑥b durées en « Std. », jamais « <chiffre> h » : modèle rendu (écran/PDF) et texte du PDF tiré", async () => {
    const I = rechne([woche()]);
    I.personal = [
      { datum: "2026-12-07", tag: "Mo", name: "Test Erfunden", funktion: "100 SI", von: "07:00", bis: "15:00", stunden: 7.5, stand: "geplant" },
      { datum: "2026-12-08", tag: "Di", name: "Probe Erfunden", funktion: "SAKRA", von: "06:00", bis: "18:00", stunden: 82.5, stand: "geplant" },
    ];
    I.summe = { ...I.summe, personen: 2, schichten: 2, stunden: 90, jeFunktion: [{ funktion: "100 SI", stunden: 60 }, { funktion: "SAKRA", stunden: 30 }] };
    const STUNDE_H = /\d\s*h(?![a-zA-Zäöüß0-9])/;
    const dok = dokuDokument(I);
    const modell = JSON.stringify([dokuAnsicht(I), dok]);
    expect(modell).not.toMatch(STUNDE_H);
    expect(modell).toContain("7,5 Std."); expect(modell).toContain("90 Std."); expect(modell).toContain("100 SI: 60 Std.");
    const G = dokuGabarit(I, ZONEN_STANDARD);
    const plan = await messeDokumentPdf(G, dok);
    const bloecke = JSON.stringify(plan.bloecke);
    expect(bloecke).not.toMatch(STUNDE_H);
    expect(bloecke).toContain("7,5 Std.");
    const { baueDokumentPdf } = await import("../../../lib/dokument/pdf.js");
    const { doc } = await baueDokumentPdf(G, dok, { plan, erstelltAm: JETZT });
    const roh = doc.output();
    const pdfText = [...roh.matchAll(/\(((?:\\.|[^\\)])*)\)\s*Tj/g)].map((m) => m[1]).join("\n");
    expect(pdfText.length).toBeGreaterThan(0);
    expect(pdfText).toContain("7,5 Std."); expect(pdfText).toContain("90 Std.");
    expect(pdfText).not.toMatch(STUNDE_H);
  });

  it("⑦ droits : miroir du serveur", () => {
    const darf = (b, d) => ({ projekte: ["master", "chefin", "statistiker", "projektmanager"], nachtrag: ["master", "chefin", "projektmanager"], plan: ["master", "chefin", "einsatzleiter"] }[b] || []).includes(d);
    const recht = (n, d, std) => std.includes(d);
    for (const d of ["master", "chefin", "projektmanager", "statistiker", "teamleiter", "einsatzleiter"]) expect(dokuRechte({ darf, recht, drole: d }).unterschreiben, d).toBe(true);
    for (const d of ["lohn", "lnb", "material"]) expect(dokuRechte({ darf, recht, drole: d }).erzeugen, d).toBe(false);
  });
});
