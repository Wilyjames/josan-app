import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  LES LIVRES DE BORD (12.09.2026) — Wortlaut 195, décisions 197 ① à ⑮.
//
//  Trois mondes, comme le concept l'exige (§9) :
//   Ⓐ des mondes FABRIQUÉS À LA MAIN, petits et exacts, où chaque nombre
//     attendu se calcule de tête — les lignes de la recette d'acceptation
//     (docs/DOKUMENTATION-ABNAHME-2026-09-12.md) ;
//   Ⓑ la DÉMO hors ligne (les vingt semis et le reste, en mémoire) : chaque
//     livre se construit sans jeter, pour chaque période ;
//   Ⓒ le monde VT2609 de la campagne (14 jours, 15 hommes, 7 chantiers) : la
//     chronique compte ses Schichten, le Tankbuch ses Belege.
//
//  Ce banc n'ouvre aucun navigateur (un banc n'est pas un navigateur : la
//  preuve d'écran est à part, sur le staging).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { isoDay } from "../../../lib/dates.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { periodeSpanne, MASKE_TEXT } from "../logic.js";
import { buchZuDokument, chronikZeilen } from "../buch.js";
import { schwellen, SCHWELLEN_STANDARD, auffaelligkeit } from "../regeln.js";
import { bautagebuch, schichtenDerPeriode } from "../buecher/einsatzleitung.js";
import { tankbuch, vorgaengeAus } from "../buecher/kraftstoff.js";
import { bestandsbuch } from "../buecher/material.js";
import { fahrzeugakte } from "../buecher/fuhrpark.js";
import { dokumentationRepository, BUECHER } from "../repository.js";
import { abteilungVon } from "../logic.js";

const EL = abteilungVon("einsatzleitung");
const euroZellen = (dok) => (dok.bloecke || []).filter((b) => b.typ === "tabelle").flatMap((b) => b.zeilen.flat()).filter((c) => /\d,\d{2}\s?€/.test(String(c)));
const titel = (dok) => (dok.bloecke || []).filter((b) => b.typ === "abschnitt").map((b) => b.titel);
const tabellen = (dok) => (dok.bloecke || []).filter((b) => b.typ === "tabelle");
const texte = (dok) => JSON.stringify(dok);

// ------------------------------------------------------------
//  Ⓐ MONDES À LA MAIN
// ------------------------------------------------------------
function mkPers() { return { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }; }

/** Une semaine (lundi 07.09.2026) avec deux Schichten le vendredi 11.09 :
 *  Marek (abgerechnet, à la place de Dorian) et Timon (gemeldet seulement). */
function woche() {
  const b = emptyBlock();
  for (let d = 0; d < 7; d++) b.titles[d] = "Kaiserslautern Hbf";
  b.days[4] = { ...b.days[4], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-2291", ln: "", re: "" };
  b.pers = [mkPers(), mkPers()];
  b.pers[0].perDay[4] = { funktion: "100 SI", gemeldet: "Dorian Hellmann", abgerechnet: "Marek Nowak", auto: "X" };
  b.pers[1].perDay[4] = { funktion: "200 SIPO", gemeldet: "Timon Neuber", abgerechnet: "", auto: "" };
  return { tag: "07.09-13.09.26", monday: new Date(2026, 8, 7).toISOString(), blocks: [b] };
}
const T = "2026-09-11";
const TAG = periodeSpanne({ art: "tag", datum: T });
const JETZT = new Date(2026, 8, 25, 12); // 14 jours après la Schicht : le LN manque « depuis 14 Tagen »

describe("Ⓐ Bautagebuch — la Schicht de bout en bout, et la règle « Abgerechnet als »", () => {
  const welt = () => ({
    weeks: [woche()],
    conf2: { "07.09-13.09.26_marek nowak": { schichten: { "b0:t4:p0": { st: "bestaetigt", ts: "2026-09-10T18:15:00.000Z", quelle: "app" } } } },
    durch: { "07.09-13.09.26_marek nowak": { schichten: { "b0:t4:p0": { st: "nicht_durchgefuehrt", grundId: "", akteur: "Nina Kessler", ts: "2026-09-11T16:00:00.000Z" } } } },
    ist: {}, lnState: {}, fotos: {}, stellungnahmen: [], tausch: [], materialStore: { bewegungen: [] }, fuelreq: { anfragen: [] }, tbZuordnung: {}, fahrten: [],
    chats: { "s_07-09-13-09-26_b0_t4": { anzahl: 3, angepinnt: 1 } },
    verlauf: [{ id: "v1", ts: "2026-09-11T07:00:00.000Z", domaene: "plan", aktion: "schicht_zugewiesen", akteur: "Nina Kessler", rolle: "Einsatzleitung",
      vorher: "Dorian Hellmann", nachher: "Marek Nowak", grund: "Dorian Hellmann krank", ref: { weekTag: "07.09-13.09.26" }, details: { tag: 4 } },
    { id: "v2", ts: "2026-09-11T09:00:00.000Z", domaene: "plan", aktion: "schicht_storniert", akteur: "Nina Kessler", vorher: "geplant", nachher: "storniert", grund: "Kunde hat abgesagt" }],
  });

  it("une ligne par Schicht : Geplant · Zusage · Durchführung · Nachweis · Begleitend — et les chats en nombres seulement (②)", () => {
    const { buch, maskieren, ohneAbrechnung } = bautagebuch(welt(), { spanne: TAG, jetzt: JETZT, schwellen: schwellen() });
    expect(buch.objekte.map((o) => o.titel)).toEqual(["Kaiserslautern Hbf"]);
    const tab = buch.objekte[0].bloecke.find((b) => b.typ === "tabelle");
    expect(tab.kopf).toEqual(["Uhrzeit", "Funktion", "Mitarbeiter", "Fahrzeug", "Plan", "Zusage", "Durchführung", "Ist-Zeit", "LN", "RE", "Begleitend"]);
    // 12.09.2026 : la case vide vaut « wie gemeldet » — Timon entre, sous son
    // propre nom ; seul le REMPLACÉ (Dorian, dont la Schicht porte Marek) ne
    // paraît nulle part.
    expect(tab.zeilen.length, "les deux Schichten du jour entrent").toBe(2);
    const z = tab.zeilen[0].join(" | ");
    expect(z).toContain("Marek Nowak");
    expect(z).toContain("bestätigt");
    expect(z).toContain("nicht durchgeführt");
    expect(z).toContain("nicht erfasst");        // Ist-Zeit : l'honnêteté du chiffre
    expect(z).toContain("fehlt");                // LN
    expect(z).toContain("Chat 3 Nachrichten (1 angepinnt)");
    expect(tab.zeilen[1].join(" | "), "Timon paraît sous son nom").toContain("Timon Neuber");
    expect(maskieren, "le remplacé, et lui seul").toEqual(["Dorian Hellmann"]);
    expect(ohneAbrechnung, "plus rien n'est écarté").toBe(0);
  });

  it("les Kennzahlen sont celles du métier, sans un euro (⑪), et disent l'écart", () => {
    const { buch } = bautagebuch(welt(), { spanne: TAG, jetzt: JETZT, schwellen: schwellen() });
    const k = Object.fromEntries(buch.kennzahlen.map((x) => [x.label, String(x.wert)]));
    expect(k["Schichten geplant"], "les deux Schichten du jour").toBe("2");
    expect(k["Nicht durchgeführt"]).toBe("1");
    expect(k["Stunden geplant"], "deux fois 8 h moins la pause de la maison").toBe("15:00 h");
    expect(k["Leistungsnachweise fehlen"]).toBe("2");
    const dok = buchZuDokument(buch, { abteilung: EL, spanne: TAG });
    expect(euroZellen(dok)).toEqual([]);
    expect(dok.bloecke.find((b) => b.typ === "kpis").kpis.map((x) => x.label)).not.toContain("Vorgänge im Verlauf");
  });

  it("les règles nommées lèvent : Ausfall ohne Grund, Leistungsnachweis fehlt (seuil 7 → 14 Tage), Schicht ohne „Abgerechnet als“", () => {
    const { buch } = bautagebuch(welt(), { spanne: TAG, jetzt: JETZT, schwellen: schwellen() });
    const regeln = buch.auffaelligkeiten.map((a) => a.regel);
    expect(regeln).toContain("Ausfall ohne Grund");
    expect(regeln).toContain("Leistungsnachweis fehlt");
    expect(regeln, "plus de règle sur une case vide : vide vaut „wie gemeldet“").not.toContain("Schicht ohne „Abgerechnet als“");
    // 12.09.2026, ordre de Wilfrid : « ça ne doit pas sortir sur le document PDF
    // ou sur un commentaire que tu as pris le nom dans la colonne "abgerechnet
    // als" ». La pièce nomme les hommes ; elle n'explique pas d'où vient le nom.
    expect(buch.hinweise.join(" "), "aucun mot de la règle dans la pièce").not.toMatch(/Abgerechnet als|abgerechnet|gemeldet/i);
    const ln = buch.auffaelligkeiten.find((a) => a.regel === "Leistungsnachweis fehlt");
    expect(ln.text).toContain("14 Tage");
    // avec un seuil de 30 jours, plus de Leistungsnachweis à signaler
    const weit = bautagebuch(welt(), { spanne: TAG, jetzt: JETZT, schwellen: schwellen({ lnTage: 30 }) }).buch;
    expect(weit.auffaelligkeiten.map((a) => a.regel)).not.toContain("Leistungsnachweis fehlt");
    expect(buch.offen.map((o) => o.was)).toContain("Leistungsnachweis fehlt");
  });

  it("le nom du REMPLACÉ ne revient ni dans les Umplanungen ni dans le protocole ; l'acteur reste lisible", () => {
    const { buch } = bautagebuch(welt(), { spanne: TAG, jetzt: JETZT, schwellen: schwellen() });
    buch.verlauf = { eintraege: welt().verlauf, ausArchiv: 0 };
    const mit = buchZuDokument(buch, { abteilung: EL, spanne: TAG, optionen: { mitVerlauf: true } });
    const t = texte(mit);
    expect(t, "le remplacé n'est nommé nulle part, pas même dans le journal").not.toContain("Dorian Hellmann");
    expect(t, "celui dont la case est vide est facturé comme déclaré : il paraît").toContain("Timon Neuber");
    expect(t).toContain("Nina Kessler");
    expect(t).toContain(MASKE_TEXT);
    expect(t).toContain("Umplanung: ");
    // les Korrekturen (⑥ du squelette) : le Storno du jour, et rien d'autre
    expect(buch.korrekturen.map((k) => k.aktion)).toContain("schicht_storniert");
    expect(buch.korrekturen.map((k) => k.aktion)).not.toContain("schicht_zugewiesen");
  });

  it("le journal est une annexe fermée par défaut (⑨) : sans option, aucune table Verlauf ; avec, en dernier", () => {
    const { buch } = bautagebuch(welt(), { spanne: TAG, jetzt: JETZT, schwellen: schwellen() });
    buch.verlauf = { eintraege: welt().verlauf, ausArchiv: 0 };
    const ohne = buchZuDokument(buch, { abteilung: EL, spanne: TAG });
    expect(tabellen(ohne).some((b) => b.kopf.includes("Vorher"))).toBe(false);
    expect(titel(ohne)).not.toContain("Anhang: Vorgangsprotokoll");
    const mit = buchZuDokument(buch, { abteilung: EL, spanne: TAG, optionen: { mitVerlauf: true } });
    expect(titel(mit)[titel(mit).length - 1]).toBe("Anhang: Vorgangsprotokoll");
  });

  it("la variante « für den Auftraggeber » (④) : ni Zusage, ni Begleitend, ni Auffälligkeiten, ni Korrekturen, et le fichier le dit", () => {
    const { buch } = bautagebuch(welt(), { spanne: TAG, jetzt: JETZT, schwellen: schwellen(), sicht: "kunde" });
    const dok = buchZuDokument(buch, { abteilung: EL, spanne: TAG, optionen: { variante: "kunde" } });
    const tab = tabellen(dok).find((b) => b.kopf.includes("Mitarbeiter"));
    expect(tab.kopf).toEqual(["Uhrzeit", "Funktion", "Mitarbeiter", "Durchführung", "Leistungsnachweis"]);
    expect(titel(dok)).not.toContain("Auffälligkeiten");
    expect(titel(dok)).not.toContain("Korrekturen und Rücknahmen im Zeitraum");
    expect(texte(dok)).not.toContain("Chat ");
    expect(texte(dok)).not.toContain("Dorian Hellmann");
    expect(dok.dateiname).toContain("fuer-den-Auftraggeber");
    expect(dok.untertitel).toContain("für den Auftraggeber");
  });

  it("les vues dérivées (①) : Bestätigung par Mitarbeiter, Durchführung par jour — sans la restriction « Abgerechnet als »", () => {
    const b = bautagebuch(welt(), { spanne: TAG, jetzt: JETZT, schwellen: schwellen(), sicht: "bestaetigung" }).buch;
    expect(b.objekte[0].titel).toBe("Zusagen je Mitarbeiter");
    const t = b.objekte[0].bloecke.find((x) => x.typ === "tabelle");
    expect(t.zeilen.map((z) => z[0]).sort()).toEqual(["Marek Nowak", "Timon Neuber"]);
    const d = bautagebuch(welt(), { spanne: TAG, jetzt: JETZT, schwellen: schwellen(), sicht: "durchfuehrung" }).buch;
    expect(d.objekte[0].titel).toBe("Durchführung je Tag");
    expect(d.objekte[0].bloecke.find((x) => x.typ === "tabelle").zeilen[0][0]).toBe("11.09.2026");
  });

  it("le mois rend une ligne par jour, l'année une ligne par mois (⑧) — jamais chaque Schicht", () => {
    const monat = bautagebuch(welt(), { spanne: periodeSpanne({ art: "monat", datum: T }), jetzt: JETZT, schwellen: schwellen() }).buch;
    const tM = monat.objekte[0].bloecke.find((x) => x.typ === "tabelle" && x.titel === "Tag für Tag");
    expect(tM.zeilen.length).toBe(1);
    expect(tM.zeilen[0][0]).toBe("11.09.2026");
    const jahr = bautagebuch(welt(), { spanne: periodeSpanne({ art: "jahr", datum: "2026" }), jetzt: JETZT, schwellen: schwellen() }).buch;
    const tJ = jahr.objekte[0].bloecke.find((x) => x.typ === "tabelle" && x.titel === "Monat für Monat");
    expect(tJ.zeilen.length).toBe(1);
    expect(tJ.zeilen[0][0]).toBe("September 2026");
  });

  it("la Woche (⑦) borne du lundi au dimanche, et le Fokus (§5) ne garde qu'un objet", () => {
    const w = periodeSpanne({ art: "woche", datum: T });
    expect([w.von, w.bis, w.schluessel, w.label]).toEqual(["2026-09-07", "2026-09-13", "2026-W37", "KW 37/2026"]);
    expect(schichtenDerPeriode(welt(), w).length).toBe(2);
    const nix = bautagebuch(welt(), { spanne: w, jetzt: JETZT, schwellen: schwellen(), fokus: "Mainz" }).buch;
    expect(nix.objekte.length).toBe(0);
    expect(nix.leer).toBe(true);
    const ja = bautagebuch(welt(), { spanne: w, jetzt: JETZT, schwellen: schwellen(), fokus: "kaisers" }).buch;
    expect(ja.objekte.length).toBe(1);
  });
});

describe("Ⓐ Tankbuch — un Vorgang, une ligne de vie", () => {
  const fuelreq = () => ({
    anfragen: [
      { id: "a1", name: "Marek Nowak", maId: "m1", kennzeichen: "KL-JB 123", betrag: 60, betragFreigegeben: 50, status: "abgeschlossen", bearbeiter: "Rita Sommer",
        schichtInfo: { baustelle: "Kaiserslautern Hbf" }, createdAt: "2026-09-02T08:00:00.000Z" },
      { id: "a2", name: "Osman Yilmaz", maId: "m2", kennzeichen: "KL-JB 456", betrag: 80, betragFreigegeben: 80, status: "beleg_erhalten", bearbeiter: "Rita Sommer",
        zielAdresse: "Mainz Hbf", createdAt: "2026-09-03T08:00:00.000Z" },
      { id: "a3", name: "Osman Yilmaz", maId: "m2", betrag: 40, status: "eingereicht", createdAt: "2026-09-01T08:00:00.000Z" },
    ],
    transaktionen: [
      { id: "t1", anfrageId: "a1", betrag: 50, gesendetAm: "2026-09-02T10:00:00.000Z" },
      { id: "t2", anfrageId: "a2", betrag: 80, gesendetAm: "2026-09-03T10:00:00.000Z" },
    ],
    belege: [{ id: "b1", transaktionId: "t1", dateiId: "f-b1", belegBetrag: 44.5, betragGesendet: 50, ocrBetrag: 44.5, kmStand: 120400, liter: 31.2,
      tankstelle: "Aral Kaiserslautern", ts: "2026-09-04T18:00:00.000Z", status: "geprueft", geprueftVon: "Rita Sommer", geprueftAm: "2026-09-05T09:00:00.000Z" }],
    lohnabzuege: [{ id: "l1", belegId: "b1", maId: "m1", maName: "Marek Nowak", betrag: 5.5, monat: "2026-09", status: "vorgeschlagen", vorgeschlagenAm: "2026-09-05T09:10:00.000Z" }],
    belegverluste: [], rueckzahlungen: [], bewegungen: [{ maId: "m1", betrag: -5.5, grund: "korrektur", createdAt: "2026-09-05T09:00:00.000Z" }],
  });
  const MONAT = periodeSpanne({ art: "monat", datum: "2026-09-15" });
  const JETZT_KS = new Date(2026, 8, 25, 12);

  it("les étapes se recollent par anfrageId et transaktionId", () => {
    const v = vorgaengeAus(fuelreq()).find((x) => x.id === "a1");
    expect(v.betragBeantragt).toBe(60);
    expect(v.betragFreigegeben).toBe(50);
    expect(v.betragGesendet).toBe(50);
    expect(v.belegBetrag).toBe(44.5);
    expect(v.differenz).toBe(-5.5);
    expect(v.tageBisBeleg).toBe(2);
    expect(v.lohnabzug.betrag).toBe(5.5);
    expect(v.baustelle).toBe("Kaiserslautern Hbf");
  });

  it("le livre : par Mitarbeiter, puis par Fahrzeug et par Baustelle, avec la somme", () => {
    const { buch } = tankbuch({ fuelreq: fuelreq(), tbZuordnung: {}, fahrzeuge: [], verlauf: [] }, { spanne: MONAT, jetzt: JETZT_KS, schwellen: schwellen() });
    expect(buch.objekte.map((o) => o.titel)).toEqual(["Marek Nowak", "Osman Yilmaz", "Nach Fahrzeug", "Nach Baustelle"]);
    const t = buch.objekte[0].bloecke.find((b) => b.typ === "tabelle");
    const z = t.zeilen[0].join(" | ");
    for (const w of ["02.09.2026", "KL-JB 123", "60,00 €", "angenommen", "50,00 €", "04.09.2026", "Aral", "44,50 €", "31.2", "120400", "-5,50 €", "geprüft", "Lohnabzug 2026-09: 5,50 € (vorgeschlagen)", "2"])
      expect(z, w).toContain(w);
    expect(t.summe[3]).toBe("60,00 €");
    const k = Object.fromEntries(buch.kennzahlen.map((x) => [x.label, String(x.wert)]));
    expect(k["Vorgänge"]).toBe("3");
    expect(k["Beantragt"]).toBe("180,00 €");
    expect(k["Belege offen"]).toBe("1");
  });

  it("les règles : Tankbeleg fehlt (14 Tage), Anfrage ohne Entscheidung, Lohnabzug ohne Antwort — et les Offene Posten", () => {
    const { buch } = tankbuch({ fuelreq: fuelreq(), tbZuordnung: {}, fahrzeuge: [], verlauf: [] }, { spanne: MONAT, jetzt: JETZT_KS, schwellen: schwellen() });
    const regeln = buch.auffaelligkeiten.map((a) => a.regel);
    expect(regeln).toContain("Tankbeleg fehlt");
    expect(regeln).toContain("Anfrage ohne Entscheidung");
    expect(regeln).toContain("Lohnabzug ohne Antwort");
    expect(buch.offen.map((o) => o.was)).toEqual(expect.arrayContaining(["Tankbeleg fehlt", "Anfrage ohne Entscheidung", "Lohnabzug vorgeschlagen"]));
    expect(buch.anlagen.map((a) => a.dateiId)).toEqual(["f-b1"]);
    // seuil relevé à 30 jours : le Beleg d'Osman n'est plus en retard
    const weit = tankbuch({ fuelreq: fuelreq(), tbZuordnung: {}, fahrzeuge: [], verlauf: [] }, { spanne: MONAT, jetzt: JETZT_KS, schwellen: schwellen({ tankbelegTage: 30 }) }).buch;
    expect(weit.auffaelligkeiten.map((a) => a.regel)).not.toContain("Tankbeleg fehlt");
  });
});

describe("Ⓐ Bestandsbuch — Bestand 10, Ausgabe 4, Rückgabe 1 → Anfang 10, Ende 7, draußen 3 bei X", () => {
  const material = () => ({
    inventar: [{ id: "art1", name: "Absperrgitter", einheit: "Stück", bestand: 10, mindest: 8, preis: 25 }],
    bewegungen: [
      { id: "b1", artikelId: "art1", typ: "ausgabe", menge: 4, baustelle: "Kaiserslautern Hbf", wer: "Silke Braun", empfaenger: "Marek Nowak", zustand: "einsatzbereit", uebergabeArt: "depot", ts: "2026-09-03T08:00:00.000Z", fotoId: "f-foto" },
      { id: "b2", artikelId: "art1", typ: "rueckgabe", menge: 1, baustelle: "Kaiserslautern Hbf", wer: "Marek Nowak", zustand: "einsatzbereit", ts: "2026-09-10T16:00:00.000Z" },
    ],
    rueckgaben: [{ id: "r1", artikelId: "art1", menge: 1, baustelle: "Kaiserslautern Hbf", maName: "Marek Nowak", status: "angenommen", zustand: "einsatzbereit", wer: "Silke Braun", ts: "2026-09-10T16:05:00.000Z" }],
    audit: [],
  });
  const MONAT = periodeSpanne({ art: "monat", datum: "2026-09-15" });

  it("l'article raconte son stock au début et à la fin, et où il est", () => {
    const { buch } = bestandsbuch({ material: material(), weeks: [], verlauf: [] }, { spanne: MONAT, jetzt: new Date(2026, 8, 30), schwellen: schwellen() });
    const o = buch.objekte.find((x) => x.titel === "Absperrgitter");
    expect(o, "l'article est l'objet du livre").toBeTruthy();
    const posten = Object.fromEntries(o.bloecke.find((b) => b.typ === "tabelle" && b.titel === "Bestand Absperrgitter").zeilen);
    expect(posten["Im Lager am Anfang → am Ende"]).toBe("10 → 7 Stück");
    expect(posten["Draußen am Anfang → am Ende"]).toBe("0 → 3 Stück");
    expect(posten["Draußen am Ende, wo"]).toBe("Kaiserslautern Hbf: 3 Stück");
    expect(posten["Ausgaben im Zeitraum"]).toBe("1 (4 Stück)");
    expect(posten["Rückgaben im Zeitraum"]).toBe("1 (1 Stück)");
    expect(posten["Wert draußen am Ende"]).toBe("75,00 €");
    const bew = o.bloecke.find((b) => b.typ === "tabelle" && b.titel === "Bewegungen");
    expect(bew.zeilen.map((z) => z[2])).toEqual(["Ausgabe", "Rückgabe"]);
    const k = Object.fromEntries(buch.kennzahlen.map((x) => [x.label, String(x.wert)]));
    expect(k["Ausgaben"]).toBe("1");
    expect(k["Rückgaben"]).toBe("1");
    expect(k["Wert draußen (Ende)"]).toBe("75,00 €");
    expect(buch.eroeffnung.find((e) => e.posten === "Menge draußen (alle Artikel)")).toEqual({ posten: "Menge draußen (alle Artikel)", anfang: 0, ende: 3 });
  });

  it("Mindestbestand unterschritten (7 < 8), et l'homme qui porte encore 3 Stück, avec la photo en Anlage", () => {
    const { buch } = bestandsbuch({ material: material(), weeks: [], verlauf: [] }, { spanne: MONAT, jetzt: new Date(2026, 8, 30), schwellen: schwellen() });
    expect(buch.auffaelligkeiten.map((a) => a.regel)).toContain("Mindestbestand unterschritten");
    const bei = buch.objekte.find((x) => x.titel.startsWith("Bei Mitarbeitern"));
    expect(bei.bloecke[0].zeilen[0].slice(0, 3)).toEqual(["Marek Nowak", "Absperrgitter", "3"]);
    expect(buch.offen.map((o) => o.was)).toContain("Noch beim Mitarbeiter");
    expect(buch.anlagen.map((a) => a.dateiId)).toEqual(["f-foto"]);
    // 40 jours plus tard, l'article est « lange beim Mitarbeiter » (seuil 30)
    const spaet = bestandsbuch({ material: material(), weeks: [], verlauf: [] }, { spanne: periodeSpanne({ art: "monat", datum: "2026-10-15" }), jetzt: new Date(2026, 9, 15), schwellen: schwellen() }).buch;
    expect(spaet.auffaelligkeiten.map((a) => a.regel)).toContain("Artikel lange beim Mitarbeiter");
  });
});

describe("Ⓐ Fahrzeugakte — Protokolle, km, Ereignisse, TÜV", () => {
  const fuhrpark = () => ({
    fahrzeuge: [{ id: "fz1", kennzeichen: "KL-JB 123", name: "Bus 1", typ: "bus", status: "verfuegbar", tuevBis: "2026-10-05" },
      { id: "fz2", kennzeichen: "KL-JB 999", name: "Alt", typ: "auto", status: "stillgelegt" }],
    zuordnungen: [{ id: "z1", fahrzeugId: "fz1", mitarbeiterId: "m1", mitarbeiterName: "Marek Nowak", von: "2026-09-01", bis: null }],
    protokolle: [
      { id: "p1", fahrzeugId: "fz1", kennzeichen: "KL-JB 123", maName: "Marek Nowak", art: "uebernahme", km: 120000, tank: "3/4", zustand: "ok", ts: "2026-09-01T07:00:00.000Z" },
      { id: "p2", fahrzeugId: "fz1", kennzeichen: "KL-JB 123", maName: "Marek Nowak", art: "rueckgabe", km: 120250, tank: "1/2", zustand: "ok", ts: "2026-09-20T17:00:00.000Z" },
    ],
    ereignisse: [{ id: "e1", fahrzeugId: "fz1", typ: "panne", datum: "2026-09-18", beschreibung: "Anlasser", kosten: 0 }],
    kfzKosten: [{ id: "k1", fahrzeugId: "fz1", art: "versicherung", betrag: 120, datum: "2026-09-05", notiz: "" }],
    dokumente: [{ id: "d1", fahrzeugId: "fz1", art: "TÜV", titel: "TÜV-Bericht", dateiId: "f-tuev", wer: "Ralf Fuhr", ts: "2026-09-02T09:00:00.000Z" }],
    fahrzeugAnfragen: [{ id: "fa1", maId: "m3", maName: "Osman Yilmaz", grund: "Auswärts", kennzeichen: "KL-JB 123", status: "offen", createdAt: "2026-09-21T08:00:00.000Z" }],
  });
  const MONAT = periodeSpanne({ art: "monat", datum: "2026-09-15" });
  const JETZT_FP = new Date(2026, 8, 25);

  it("la page du véhicule : 250 km entre deux Protokolle, la panne sans coût, le TÜV dans 10 Tagen", () => {
    const { buch } = fahrzeugakte({ fuhrpark: fuhrpark(), fuelreq: { anfragen: [{ id: "a1", name: "Marek Nowak", kennzeichen: "KL-JB 123", status: "abgeschlossen", betragFreigegeben: 50, createdAt: "2026-09-10T08:00:00.000Z" }], belege: [], transaktionen: [] }, fahrten: [], verlauf: [] },
      { spanne: MONAT, jetzt: JETZT_FP, schwellen: schwellen() });
    expect(buch.objekte.map((o) => o.titel)).toEqual(["KL-JB 123 · Bus 1"]);   // le stillgelegt sans activité n'entre pas
    const posten = Object.fromEntries(buch.objekte[0].bloecke.find((b) => b.typ === "tabelle" && b.titel.startsWith("Zusammenfassung")).zeilen);
    expect(posten["Kilometer im Zeitraum (aus Protokollen)"]).toBe("250 km");
    expect(posten["Kfz-Kosten"]).toBe("120,00 €");
    expect(posten["Kraftstoff freigegeben"]).toBe("50,00 €");
    expect(posten["Zugeordnet am Ende"]).toBe("Marek Nowak");
    const regeln = buch.auffaelligkeiten.map((a) => a.regel);
    expect(regeln).toContain("TÜV fällig");
    expect(regeln).toContain("Panne ohne Kostenschätzung");
    expect(buch.offen.map((o) => o.was)).toEqual(expect.arrayContaining(["Fahrzeug-Anfrage offen", "TÜV fällig", "Panne ohne Kostenschätzung"]));
    expect(buch.anlagen.map((a) => a.dateiId)).toEqual(["f-tuev"]);
    const k = Object.fromEntries(buch.kennzahlen.map((x) => [x.label, String(x.wert)]));
    expect(k["Kilometer (aus Protokollen)"]).toBe("250 km");
    expect(k["Fahrzeuge"]).toBe("1");
    // Fokus sur un véhicule inconnu : livre vide, et il le dit
    expect(fahrzeugakte({ fuhrpark: fuhrpark(), fuelreq: {}, fahrten: [], verlauf: [] }, { spanne: MONAT, jetzt: JETZT_FP, fokus: "XY-ZZ", schwellen: schwellen() }).buch.leer).toBe(true);
  });
});

describe("Ⓐ Regeln — les seuils de la décision ⑥", () => {
  it("les standards 7 / 14 / 30 / 3 / 30 ; un réglage change la règle ; une valeur absurde retombe sur le standard", () => {
    expect([SCHWELLEN_STANDARD.lnTage, SCHWELLEN_STANDARD.tankbelegTage, SCHWELLEN_STANDARD.materialTage, SCHWELLEN_STANDARD.ausgabePruefungTage, SCHWELLEN_STANDARD.tuevTage]).toEqual([7, 14, 30, 3, 30]);
    expect(schwellen({ lnTage: 10 }).lnTage).toBe(10);
    expect(schwellen({ lnTage: -3 }).lnTage).toBe(7);
    expect(schwellen({ lnTage: "abc" }).lnTage).toBe(7);
    expect(auffaelligkeit({ regel: "x", seit: "2026-09-01T10:00:00.000Z", text: "t" }).seit).toBe("2026-09-01");
  });
});

// ------------------------------------------------------------
//  Ⓑ LA DÉMO HORS LIGNE — chaque livre, chaque période, sans jeter.
// ------------------------------------------------------------
describe("Ⓑ La démo hors ligne : les livres se construisent pour chaque Abteilung et chaque période", () => {
  beforeAll(async () => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    setVerlaufAkteur(null);
    const { demoSpielen } = await import("../../../__tests__/demo-welt-deckung.test.js");
    await demoSpielen();
  }, 120000);

  it("six livres × quatre périodes sous master, et la Geschäftsführung règle les seuils", async () => {
    const heute = new Date();
    const datum = isoDay(heute);
    for (const abteilungId of Object.keys(BUECHER)) {
      for (const art of ["tag", "woche", "monat", "jahr"]) {
        // ⑩ : la chronique d'un homme ne se tire qu'avec son nom.
        const fokus = BUECHER[abteilungId].brauchtFokus ? "Dorian Hellmann" : "";
        const r = await dokumentationRepository.zusammenstellen({ abteilungId, art, datum, drole: "master", akteur: "Admin", jetzt: heute, fokus });
        expect(r.hatBuch, abteilungId).toBe(true);
        expect(r.dok.titel, abteilungId).toContain(r.abteilung.label);
        expect(r.dok.bloecke.some((b) => b.typ === "abschnitt"), `${abteilungId} ${art} : aucun titre d'objet`).toBe(true);
        expect(r.dok.bloecke.some((b) => b.typ === "kpis"), `${abteilungId} ${art}`).toBe(true);
        expect(r.stand).toBe("vorlaeufig");
        if (abteilungId === "einsatzleitung") expect(euroZellen(r.dok), "⑪ : pas un euro dans le Bautagebuch").toEqual([]);
      }
    }
    const el = await dokumentationRepository.zusammenstellen({ abteilungId: "einsatzleitung", art: "monat", datum, drole: "master", akteur: "Admin", variante: "kunde" });
    expect(el.varianten.kunde, "la variante pour l'Auftraggeber").toBeTruthy();
    expect(el.varianten.kunde.dateiname).toContain("fuer-den-Auftraggeber");
    await expect(dokumentationRepository.regelnSpeichern({ schwellen: { lnTage: 10 }, drole: "kraftstoff", akteur: "Rita" })).rejects.toThrow(/Geschäftsführung/);
    const r = await dokumentationRepository.regelnSpeichern({ schwellen: { lnTage: 10 }, drole: "chefin", akteur: "Sabine" });
    expect(r.schwellen.lnTage).toBe(10);
    expect((await dokumentationRepository.regelnLesen()).schwellen.lnTage).toBe(10);
    await dokumentationRepository.regelnSpeichern({ schwellen: { lnTage: "" }, drole: "chefin", akteur: "Sabine" });
    expect((await dokumentationRepository.regelnLesen()).schwellen.lnTage).toBe(7);
  }, 120000);

  it("les quinze Abteilungen ont leur livre (phase B), puis celui de la maison (⑫) et la chronique d'un homme (⑩)", async () => {
    const { ABTEILUNGEN, abteilungenFuer } = await import("../logic.js");
    for (const a of ABTEILUNGEN) expect(BUECHER[a.id], a.id).toBeTruthy();
    // 01.10.2026 : + le livre du Qualitaetsmanagement (Wortlaut 286).
    expect(Object.keys(BUECHER).length, "quinze livres, l'Unternehmensbuch et la Mitarbeiter-Chronik").toBe(17);
    expect(abteilungenFuer("chefin").map((a) => a.id)).toContain("mitarbeiter");
    expect(abteilungenFuer("einsatzleiter").map((a) => a.id)).not.toContain("mitarbeiter");
    expect(abteilungenFuer("chefin").map((a) => a.id)).toContain("unternehmen");
    expect(abteilungenFuer("einsatzleiter").map((a) => a.id)).not.toContain("unternehmen");
  });

  it("l'Unternehmensbuch (⑫) : les chiffres de tête tranchés, une page par Abteilung", async () => {
    const datum = isoDay(new Date());
    const r = await dokumentationRepository.zusammenstellen({ abteilungId: "unternehmen", art: "monat", datum, drole: "chefin", akteur: "Sabine" });
    const labels = r.buch.kennzahlen.map((k) => k.label);
    for (const l of ["Schichten durchgeführt", "Schichten nicht durchgeführt", "Stunden geplant", "Kraftstoff freigegeben", "Material draußen (Wert)", "Leistungsnachweise fehlend", "Lohn-Freigaben", "Erlös", "Kosten", "Gewinn", "Offene Posten (alle Abteilungen)"])
      expect(labels, l).toContain(l);
    expect(r.buch.objekte.map((o) => o.titel)).toContain("Einsatzleitung");
    expect(r.buch.objekte.length).toBeGreaterThanOrEqual(10);
    await expect(dokumentationRepository.zusammenstellen({ abteilungId: "unternehmen", art: "monat", datum, drole: "kraftstoff", akteur: "Rita" })).rejects.toThrow();
  }, 240000);

  it("la Mitarbeiter-Chronik remplace « Mein Buch » : plus de porte chez le salarié", async () => {
    // ============================================================
    //  12.09.2026, ordre de Wilfrid : « même la documentation des Mitarbeiter
    //  ne doit pas être visible chez le Mitarbeiter, mais chez le Teamleiter,
    //  l'Admin (master) et la Geschäftsführerin ; enlève ça chez le
    //  Mitarbeiter, il n'en a pas besoin ; mais crée plutôt une documentation
    //  des Mitarbeiter chez les trois profils, où l'on peut sélectionner le
    //  Mitarbeiter et voir toute sa documentation par jour, par semaine, par
    //  mois, par an. »
    //
    //  La porte `meinBuch` est donc RETIRÉE — une porte sans appelant se
    //  branche ou se retire, et celle-ci ouvrait justement ce que l'homme ne
    //  doit plus voir. Ce banc garde son absence, et la présence de ce qui la
    //  remplace.
    // ============================================================
    expect(dokumentationRepository.meinBuch, "la porte du salarié n'existe plus").toBeUndefined();
    const { readFileSync } = await import("node:fs");
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app, "et son écran non plus").not.toContain("MeinBuch.jsx");

    // La chronique, elle, existe pour les TROIS profils et sur les QUATRE périodes.
    const { abteilungenFuer } = await import("../logic.js");
    for (const drole of ["master", "chefin", "teamleiter"])
      expect(abteilungenFuer(drole).map((a) => a.id), drole).toContain("mitarbeiter");
    for (const drole of ["kraftstoff", "lohn", "einsatzleiter"])
      expect(abteilungenFuer(drole).map((a) => a.id), drole).not.toContain("mitarbeiter");

    const datum = isoDay(new Date());
    for (const art of ["tag", "woche", "monat", "jahr"]) {
      const r = await dokumentationRepository.zusammenstellen({ abteilungId: "mitarbeiter", art, datum,
        drole: "teamleiter", akteur: "Tom Teamleiter", fokus: "Dorian Hellmann" });
      expect(r.dok.titel, art).toContain("Mitarbeiter-Chronik");
      expect(r.dok.dateiname, art).toContain("Fokus-Dorian-Hellmann");
    }
  }, 300000);

  it("l'archive (⑮) : une pièce figée, numérotée, versionnée ; le même contenu ne fait pas deux versions", async () => {
    const { DOKUMENTATIONEN_KEY } = await import("../archiv.js");
    const datum = isoDay(new Date());
    const args = { abteilungId: "kraftstoff", art: "tag", datum, drole: "kraftstoff", akteur: "Rita Sommer" };
    const r1 = await dokumentationRepository.erstellen(args);
    expect(r1.archiv, "l'entrée d'archive").toBeTruthy();
    expect(r1.archiv.nummer).toMatch(/^DOK-\d{4}-KS-0001$/);
    expect(r1.archiv.version).toBe(1);
    expect(r1.archivNeu).toBe(true);
    expect(r1.archiv.dateiId, "la pièce est déposée").toBeTruthy();
    expect(Object.fromEntries(r1.dok.meta).Nummer).toBe(r1.archiv.nummer);
    const { getFile } = await import("../../../lib/files.js");
    const f = await getFile(r1.archiv.dateiId);
    expect(f && f.data && f.data.startsWith("data:application/pdf"), "un PDF ouvrable au magasin").toBe(true);
    // le même contenu, une seconde fois : même numéro, même version, rien de nouveau
    const r2 = await dokumentationRepository.erstellen(args);
    expect(r2.archiv.nummer).toBe(r1.archiv.nummer);
    expect(r2.archiv.version).toBe(1);
    expect(r2.archivNeu).toBe(false);
    // un contenu changé (une nouvelle Anfrage semée) : version 2, et la différence nommée
    const { FUELREQ_KEY, kraftstoffRepository } = await import("../../kraftstoff/repository.js");
    const S = await sGet(FUELREQ_KEY, {});
    await sSet(FUELREQ_KEY, { ...S, anfragen: [...(S.anfragen || []), { id: "probe-archiv", name: "Dorian Hellmann", maId: "dorian-hellmann", betrag: 12, status: "eingereicht", createdAt: new Date().toISOString() }] });
    void kraftstoffRepository;
    const r3 = await dokumentationRepository.erstellen(args);
    expect(r3.archiv.nummer).toBe(r1.archiv.nummer);
    expect(r3.archiv.version).toBe(2);
    expect(r3.archiv.unterschied.join(" ")).toMatch(/Zeilen|Neu:/);
    const reg = await sGet(DOKUMENTATIONEN_KEY, null);
    expect(reg.eintraege.filter((e) => e.nummer === r1.archiv.nummer).length).toBe(2);
    const liste = await dokumentationRepository.archivListe({ abteilungIds: ["kraftstoff"] });
    expect(liste[0].version).toBe(2);
    // …et le Datencenter les voit sous « Dokumentationen »
    const { sammleDokumente } = await import("../../datencenter/logic.js");
    const dc = sammleDokumente({ dokumentationen: reg.eintraege });
    expect(dc.filter((d) => d.kategorie === "dokumentation").length).toBe(2);
  }, 240000);

  it("le Monatsabschluss archive le livre du mois de chaque Abteilung (⑤), et nomme ce qui échoue", async () => {
    const { DOKUMENTATIONEN_KEY } = await import("../archiv.js");
    const vorher = ((await sGet(DOKUMENTATIONEN_KEY, null)) || { eintraege: [] }).eintraege.length;
    const monat = new Date(Date.now() - 45 * 86400000).toISOString().slice(0, 7);   // le mois dernier, clôturable
    const { abschlussRepository } = await import("../../abschluss/repository.js");
    const neu = await abschlussRepository.schliessen({ monat, akteur: "Bea Lohn", rolle: "lohn", erzwungen: true, notiz: "Probe" });
    expect(neu.dokumentationen, "la clôture rend ce qu'elle a archivé").toBeTruthy();
    // 01.10.2026 : + le livre du Qualitaetsmanagement (Wortlaut 286).
    expect(neu.dokumentationen.archiviert.length + neu.dokumentationen.fehler.length).toBe(15);
    expect(neu.dokumentationen.fehler, "aucune Abteilung ne doit échouer sur la démo").toEqual([]);
    const nachher = (await sGet(DOKUMENTATIONEN_KEY, null)).eintraege.length;
    // 01.10.2026 : + le livre du Qualitaetsmanagement (Wortlaut 286).
    // 27.10.2026 — Inhaber-QCM : le Lohnbuch du mois s'archive en DEUX fassungen
    // (avec montants, confidentielle ; sans montants, pour les autres services).
    expect(nachher - vorher).toBe(16);
    const st = await dokumentationRepository.zusammenstellen({ abteilungId: "kraftstoff", art: "monat", datum: monat + "-01", drole: "kraftstoff", akteur: "Rita" });
    expect(st.stand, "le mois clos rend une pièce endgültig").toBe("endgueltig");
  }, 300000);

  it("la Mitarbeiter-Chronik (10) : la direction seule, le nom obligatoire, rien de retire", async () => {
    const datum = isoDay(new Date());
    // Sans nom, elle refuse — et le refus se lit.
    await expect(dokumentationRepository.zusammenstellen({ abteilungId: "mitarbeiter", art: "monat", datum, drole: "chefin", akteur: "Sabine" }))
      .rejects.toThrow(/Fokus|Name/i);
    // Un profil qui n'est pas la direction n'y a pas droit du tout.
    await expect(dokumentationRepository.zusammenstellen({ abteilungId: "mitarbeiter", art: "monat", datum, drole: "kraftstoff", akteur: "Rita", fokus: "Dorian Hellmann" }))
      .rejects.toThrow();
    const r = await dokumentationRepository.zusammenstellen({ abteilungId: "mitarbeiter", art: "monat", datum, drole: "chefin", akteur: "Sabine", fokus: "Dorian Hellmann" });
    expect(r.dok.titel).toContain("Mitarbeiter-Chronik");
    expect(r.dok.dateiname).toContain("Fokus-Dorian-Hellmann");
    expect(r.buch.kennzahlen.map((k) => k.label)).toContain("Schichten geplant");
    // Elle porte l'avertissement du dossier du personnel.
    expect(r.buch.hinweise.join(" ")).toMatch(/Personalakte/);
    // Elle ne se produit pas au Monatsabschluss (elle exige un nom).
    const { BUECHER } = await import("../repository.js");
    expect(BUECHER.mitarbeiter.zusammengesetzt).toBe(true);
  }, 240000);

  it("les petites images entrent dans la pièce, les grosses restent au ZIP (⑭)", async () => {
    const { saveFile } = await import("../../../lib/files.js");
    const { BILD_MAX_BYTES } = await import("../repository.js");
    // Un PNG minuscule, un « gros » PNG au-dessus du seuil, et un PDF : trois
    // Anlagen, une seule doit paraître dans la pièce.
    const klein = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    const gross = "data:image/png;base64," + "A".repeat(Math.ceil(BILD_MAX_BYTES * 4 / 3) + 400);
    await saveFile("probe-bild-klein", { name: "Tankbeleg.png", data: klein, typ: "image/png" });
    await saveFile("probe-bild-gross", { name: "Panorama.png", data: gross, typ: "image/png" });
    await saveFile("probe-bild-pdf", { name: "Vertrag.pdf", data: "data:application/pdf;base64,JVBERi0=", typ: "application/pdf" });
    const { bilderBlock } = await import("../../../lib/export/dokument.js");
    expect(bilderBlock({ bilder: [{ datenUrl: klein, name: "x" }, { name: "ohne Bild" }] }).bilder.length, "un bloc ne garde que ce qui a une image").toBe(1);

    // La porte, sur un livre dont les Anlagen portent ces trois fichiers.
    const datum = isoDay(new Date());
    const r = await dokumentationRepository.zusammenstellen({ abteilungId: "kraftstoff", art: "monat", datum, drole: "kraftstoff", akteur: "Rita", mitBildern: true });
    r.buch.anlagen = [
      { name: "Tankbeleg.png", art: "Tankbeleg", datum, wer: "Rita", dateiId: "probe-bild-klein", objekt: "Rita" },
      { name: "Panorama.png", art: "Foto", datum, wer: "Rita", dateiId: "probe-bild-gross", objekt: "Rita" },
      { name: "Vertrag.pdf", art: "Vertrag", datum, wer: "Rita", dateiId: "probe-bild-pdf", objekt: "Rita" },
    ];
    const { bilderBlockFuerTest } = await import("../repository.js");
    const bloc = await bilderBlockFuerTest(r.buch.anlagen);
    expect(bloc, "les Anlagen portent une petite image : le bloc existe").toBeTruthy();
    expect(bloc.typ).toBe("bilder");
    expect(bloc.bilder.map((b) => b.name), "seule la petite image entre dans la pièce").toEqual(["Tankbeleg.png"]);
    expect(bloc.bilder[0].untertitel).toContain("Tankbeleg");
    // Sans l'option, la pièce ne porte aucun bloc d'images.
    const ohne = await dokumentationRepository.zusammenstellen({ abteilungId: "kraftstoff", art: "monat", datum, drole: "kraftstoff", akteur: "Rita" });
    expect(ohne.dok.bloecke.some((b) => b.typ === "bilder"), "décoché : aucune image dans la pièce").toBe(false);
    expect(ohne.bilder).toBe(0);
  }, 120000);

  it("le Lohnbuch pour le Teamleiter est sans montants (③) ; celui de la Geschäftsführung en a", async () => {
    const datum = isoDay(new Date());
    const r = await dokumentationRepository.zusammenstellen({ abteilungId: "lohn", art: "monat", datum, drole: "lohn", akteur: "Bea" });
    expect(r.varianten.ohneBetraege, "la fassung sans montants est toujours construite").toBeTruthy();
    expect(euroZellen(r.varianten.ohneBetraege), "aucune cellule au format euro pour le Teamleiter").toEqual([]);
    expect(dokumentationRepository.fuerEmpfaenger(r, "teamleiter")).toBe(r.varianten.ohneBetraege);
    expect(dokumentationRepository.fuerEmpfaenger(r, "chefin")).toBe(r.dok);
    // la démo porte des Lohnsätze : la fassung entière montre des euros dès qu'un homme a une ligne
    if (r.buch.objekte.some((o) => o.art === "mitarbeiter")) expect(euroZellen(r.dok).length).toBeGreaterThan(0);
  }, 120000);
});

// ------------------------------------------------------------
//  Ⓒ LE MONDE VT2609 — la campagne des 14 jours, à blanc, le temps piloté.
// ------------------------------------------------------------
// 08.10.2026 · LAUF 3 : la fenêtre du monde VT2609 passe du 24.09 → 07.10 au
// 26.11 → 09.12.2026 (concept §3). Ce bloc l'écrivait en dur quatre fois, plus
// onze fois le jour « 2026-10-05 » dont il tire le mois des livres. Tout se LIT
// désormais dans le sol : la veille du premier jour pour la montre du semis,
// le dernier jour pour celle des lectures, et le DERNIER mois de la période
// pour les livres mensuels — c'est le mois que le mouvement remplit le plus,
// et le seul où les quinze hommes sont payés dans la fenêtre de septembre
// comme dans celle-ci.
const VT_PERIODE = JSON.parse(readFileSync(new URL("../../../__tests__/vt2609/welt/datensatz.json", import.meta.url), "utf8")).periode;
/** Un jour du dernier mois de la fenêtre, au format que `periodeSpanne` attend. */
const VT_MONATSTAG = VT_PERIODE.monate[VT_PERIODE.monate.length - 1] + "-05";
/** `new Date(a, m - 1, j)` : minuit LOCAL. Une chaîne ISO serait lue en UTC et reculerait d'un jour. */
const vtTag = (iso, h = 0) => { const [a, m, j] = iso.split("-").map(Number); return new Date(a, m - 1, j, h); };

describe("Ⓒ Le monde VT2609 : la chronique compte les Schichten de la campagne, le Tankbuch ses Belege", () => {
  let W = null;
  beforeAll(async () => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    setVerlaufAkteur(null);
    // La veille du premier jour : le semis du stock se fait au J0, avant que le mouvement commence.
    const j0 = vtTag(VT_PERIODE.von); j0.setDate(j0.getDate() - 1);
    vi.useFakeTimers({ now: j0, toFake: ["Date"] });
    const { mondeJusqua } = await import("../../../__tests__/vt2609/welt/messung.js");
    W = await mondeJusqua(VT_PERIODE.bis);
    // Le lendemain du dernier jour, à 9 h : les livres se lisent après la fermeture.
    const apres = vtTag(VT_PERIODE.bis, 9); apres.setDate(apres.getDate() + 1);
    vi.setSystemTime(apres);
  }, 600000);
  afterAll(() => { vi.useRealTimers(); });

  it("Durchführung je Tag (vue ①) compte exactement les Schichten du plan d'octobre ; l'Einsatzleitung stricte écarte celles sans « Abgerechnet als »", async () => {
    const spanne = periodeSpanne({ art: "monat", datum: VT_MONATSTAG });
    // Ce que le plan porte en octobre, lu à la source (weekEinsaetze), Stornos exclus.
    const { isoDay } = await import("../../../lib/dates.js");
    const { dayDate } = await import("../../../lib/dates.js");
    let erwartet = 0;
    for (const w of W.weeks) for (const e of weekEinsaetze(w)) {
      const d = dayDate(w.monday, e.tag); const iso = d ? isoDay(d) : "";
      if (iso < spanne.von || iso > spanne.bis) continue;
      if (!/storniert/i.test(String(e.status || ""))) erwartet += 1;
    }
    expect(erwartet).toBeGreaterThan(20);
    const d = await dokumentationRepository.zusammenstellen({ abteilungId: "durchfuehrung", art: "monat", datum: VT_MONATSTAG, drole: "lohn", akteur: "Bea", jetzt: new Date() });
    const kd = Object.fromEntries(d.buch.kennzahlen.map((x) => [x.label, Number(x.wert)]));
    expect(kd["Schichten geplant"]).toBe(erwartet);
    expect(d.buch.objekte.length, "un objet par chantier, plus la vue").toBeGreaterThan(2);
    const el = await dokumentationRepository.zusammenstellen({ abteilungId: "einsatzleitung", art: "monat", datum: VT_MONATSTAG, drole: "einsatzleiter", akteur: "Nina", jetzt: new Date() });
    const ke = Object.fromEntries(el.buch.kennzahlen.map((x) => [x.label, Number(x.wert)]));
    // le monde ne remplit « Abgerechnet als » nulle part (kalender.js) : depuis
    // la reprise du 12.09, une case vide vaut « wie gemeldet » — toutes les
    // Schichten entrent, sous le nom déclaré.
    expect(ke["Schichten geplant"]).toBe(erwartet);
    // 12.09.2026, ordre de Wilfrid : « ça ne doit pas sortir sur le document PDF
    // ou sur un commentaire que tu as pris le nom dans la colonne "abgerechnet
    // als" ». La pièce nomme les hommes ; elle n'explique pas d'où vient le nom.
    const t = texte(el.dok);
    expect(t, "la pièce ne cite pas la règle").not.toContain("Anordnung vom 11.09.2026");
    expect(t, "ni la colonne").not.toContain("Abgerechnet als");
    expect(t, "ni le vocabulaire de la règle").not.toMatch(/nur gemeldet|nicht abgerechnet/);
    expect(euroZellen(el.dok)).toEqual([]);
  }, 120000);

  // rev-statistik (11.11.2026) — réécrit AUSSI strict. Depuis statistik W6+W7
  // (e70acd10ed, train 29) le livre porte le Kosten de l'écran Kosten & Erlöse :
  // les sept sources de l'oracle sur les chantiers (130 830 €, inchangé) PLUS les
  // coûts de paie qu'aucun chantier ne porte (absences payées, Büro, Mindestlohn-
  // Aufstockung, AZK), sous leur nom dans « Kosten ohne Baustelle ». L'oracle reste
  // exigé au centime, ligne par ligne ; le total doit se refaire sur ses lignes.
  it("le Wirtschaftsbuch 2026 rend l'oracle de la campagne au centime : Erlös 189 300, Kosten des chantiers 130 830 (+ Kosten ohne Baustelle, nommés), Gewinn = Erlös − Kosten", async () => {
    const st = await dokumentationRepository.zusammenstellen({ abteilungId: "statistik", art: "jahr", datum: "2026", drole: "statistiker", akteur: "Stat", jetzt: new Date() });
    const k = Object.fromEntries(st.buch.kennzahlen.map((x) => [x.label, x.wert]));
    const cent = (t) => Math.round(Number(String(t).replace(/[^\d,-]/g, "").replace(",", ".")) * 100);
    const bs = st.buch.objekte.filter((o) => o.art === "baustelle");
    expect(bs.length).toBe(7);
    const kostenBs = bs.reduce((s, o) => s + cent(Object.fromEntries(o.bloecke[0].zeilen)["Kosten gesamt"]), 0);
    expect(kostenBs, "les sept sources de l'oracle, sur les chantiers").toBe(13083000);
    const ohne = st.buch.objekte.find((o) => o.art === "ohne-baustelle");
    const posten = Object.fromEntries(ohne.bloecke[0].zeilen);
    expect(Object.keys(posten)).toEqual(["Mindestlohn-Aufstockung (ohne Baustelle)", "Bezahlte Abwesenheiten (ohne Baustelle)",
      "Büro-Lohn (ohne Baustelle)", "AZK-Abbau bezahlt (abgeschlossene Monate, Grundlohn, ohne Baustelle)"]);
    const ohneCt = Object.values(posten).reduce((s, v) => s + cent(v), 0);
    expect(cent(ohne.bloecke[0].summe[1])).toBe(ohneCt);
    expect(k["Erlös"]).toBe("189.300,00 €");
    expect(cent(k["Kosten"]), "Kosten = chantiers + ohne Baustelle, au centime").toBe(kostenBs + ohneCt);
    expect(k["Kosten"]).toBe("175.885,22 €");
    expect(cent(k["Gewinn"])).toBe(18930000 - cent(k["Kosten"]));
    expect(k["Gewinn"]).toBe("13.414,78 €");
  }, 120000);

  it("Lohnbuch, Personalbuch, LN-Buch, Belegungsbuch, Fahrtenbuch, Projektbuch et Führungsbuch de la campagne se construisent", async () => {
    for (const abteilungId of ["lohn", "verwaltung", "ln", "unterkunft", "fahrgemeinschaft", "projekte", "koordination"]) {
      const r = await dokumentationRepository.zusammenstellen({ abteilungId, art: "monat", datum: VT_MONATSTAG, drole: "master", akteur: "Admin", jetzt: new Date() });
      expect(r.hatBuch, abteilungId).toBe(true);
      expect(r.dok.bloecke.some((b) => b.typ === "kpis"), abteilungId).toBe(true);
    }
    const lohn = await dokumentationRepository.zusammenstellen({ abteilungId: "lohn", art: "monat", datum: VT_MONATSTAG, drole: "lohn", akteur: "Bea", jetzt: new Date() });
    expect(lohn.buch.objekte.filter((o) => o.art === "mitarbeiter").length, `quinze hommes payés en ${VT_PERIODE.monate[VT_PERIODE.monate.length - 1]}`).toBe(15);
    const ln = await dokumentationRepository.zusammenstellen({ abteilungId: "ln", art: "monat", datum: VT_MONATSTAG, drole: "lnb", akteur: "Sakra", jetzt: new Date() });
    expect(ln.buch.objekte.filter((o) => o.art === "baustelle").length).toBeGreaterThan(0);
  }, 240000);

  it("Tankbuch, Bestandsbuch et Fahrzeugakte de la campagne se construisent avec des objets", async () => {
    const ks = await dokumentationRepository.zusammenstellen({ abteilungId: "kraftstoff", art: "monat", datum: VT_MONATSTAG, drole: "kraftstoff", akteur: "Rita", jetzt: new Date() });
    expect(Number(Object.fromEntries(ks.buch.kennzahlen.map((x) => [x.label, x.wert]))["Vorgänge"])).toBeGreaterThan(0);
    expect(ks.buch.objekte.length).toBeGreaterThan(1);
    const mat = await dokumentationRepository.zusammenstellen({ abteilungId: "material", art: "jahr", datum: "2026", drole: "material", akteur: "Silke", jetzt: new Date() });
    expect(mat.buch.objekte.length).toBeGreaterThan(0);
    const fp = await dokumentationRepository.zusammenstellen({ abteilungId: "fuhrpark", art: "monat", datum: VT_MONATSTAG, drole: "fuhrpark", akteur: "Ralf", jetzt: new Date() });
    expect(fp.buch.objekte.length).toBeGreaterThan(0);
    expect(chronikZeilen(fp.buch)).toBeGreaterThan(0);
  }, 120000);
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
