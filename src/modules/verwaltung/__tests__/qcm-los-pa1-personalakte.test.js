// ============================================================
//  QCM DES INHABERS, 30.10.2026 · LOS-PA1 — PERSONALAKTE.
//
//  Quelle der Antworten: `docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md` auf
//  `docs/inhaber-entscheide`. Der Wortlaut, wie der Inhaber ihn ausgefüllt
//  hat, steht über jedem Abschnitt und wird nie aus der Umsetzung
//  abgeschrieben.
//
//  VIER IDs, VIER BÄNKE:
//    K09.15b « Documents médicaux : nom et note visibles »
//            → a) Masquer nom et note médicaux pour les profils sans droit
//                 santé (⚠ retrait de vue)
//    K09.19  « Contact d'urgence : qui le voit ? »
//            → a) Corriger le texte selon la règle du serveur, SANS TOUCHER
//                 AUX DROITS
//    K09.8b  « Certificats "obligatoires pour tous" sur le serveur de test »
//            → a) Les remettre « par fonction » (obligatoire décoché), avec
//                 sauvegarde, en test puis en production si pareil
//    K26.7e  « Contact d'urgence lu par les 15 profils bureau »
//            → a) Non : le limiter à la liste retenue en K09.19 (⚠ retrait)
//
//  DATENSCHUTZ, AUSDRÜCKLICH. Für K09.19 und K26.7e gilt GENAU die Liste der
//  Antwort — und die Antwort verweist auf die SERVERREGEL. Diese Bank prüft
//  darum zwei Dinge getrennt: dass die Liste stimmt, UND dass kein Recht
//  gelockert wurde. Die zweite Prüfung ist die wichtigere: ein Entscheid, der
//  einen Text richtigstellt, darf keine Tür öffnen.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import * as XLSX from "xlsx";

// Derselbe enge Ersatz wie in `s1.nachweis-modell.test.js`: `exportWorkbook`
// endet auf `XLSX.writeFile`, einem Browser-Download. Ersetzt wird NUR diese
// eine Funktion; `write`, `read` und `utils` bleiben die echten, und die
// gemessene Mappe ist die, die der Export wirklich gebaut hat.
vi.mock("xlsx", async (echt) => {
  const m = await echt();
  return { ...m, writeFile: (wb) => { globalThis.__pa1_wb = wb; } };
});

import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { standardRollen } from "../../../lib/rechteKatalog.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
import { exportWorkbook, parseWorkbook, stammdatenZusammenfuehren } from "../../../lib/excel.js";
import * as MS from "../medizinSicht.js";

// `notfallkontakt.js` und `pflichtNachzug.js` sind NEUE Dateien: auf der Basis
// `ad11ace5f` gibt es sie nicht, und ein statischer Import würde die ganze
// Datei beim Auflösen zerreißen — ein einziges Rot für vier IDs. So geladen,
// fällt auf der Basis jede ID an ihrer EIGENEN Behauptung, und ein Prüfer
// liest, was fehlt, statt eines Modulfehlers. (`medizinSicht.js` und
// `aktionen.js` gibt es dort; dass ihnen die neuen Ausfuhren fehlen, zeigt
// der Namensraum-Import von selbst.)
let NK = {}, PN = {};
try { NK = await import("../notfallkontakt.js"); } catch { /* auf der Basis noch nicht gebaut */ }
try { PN = await import("../pflichtNachzug.js"); } catch { /* auf der Basis noch nicht gebaut */ }

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
  globalThis.__pa1_wb = null;
});

// ════════════════════════════════════════════════════════════
//  K09.19 — « Corriger le texte selon la règle du serveur,
//            SANS TOUCHER AUX DROITS »
// ════════════════════════════════════════════════════════════
describe("K09.19 · der Hinweis nennt die Liste der Serverregel — und nur den Text", () => {
  it("① die Regel liest die zwei Rechte, die der Server prüft", () => {
    expect(NK.NOTFALL_RECHTE).toEqual(["personal.select", "mitarbeiter.write"]);
  });

  it("② genau vier der fünfzehn Profile lesen ihn", () => {
    expect(NK.NOTFALL_ALLE_PROFILE, "die fünfzehn Profile des Hauses").toHaveLength(15);
    expect(NK.notfallProfilNamen().slice().sort())
      .toEqual(["Administrator", "Geschäftsführung", "Teamleiter", "Verwaltung"]);
  });

  it("③ die EINSATZLEITUNG ist NICHT dabei — sie hatte das Recht serverseitig nie", () => {
    expect(NK.darfNotfallkontaktLesen("einsatzleiter")).toBe(false);
    expect(NK.NOTFALL_SICHT_TEXT, "und der alte Satz nennt sie nicht mehr")
      .not.toMatch(/Einsatzleitung/);
  });

  it("④ der Satz nennt GENAU die Profile, die die Regel zulässt", () => {
    for (const satz of [NK.NOTFALL_SICHT_TEXT, NK.NOTFALL_SICHT_TEXT_KURZ]) {
      for (const name of NK.notfallProfilNamen())
        expect(satz, `„${name}" muss im Satz stehen`).toContain(name);
      // Und kein Profil, das ihn NICHT lesen darf, steht darin. Das ist die
      // Hälfte, die der alte Satz verletzt hat.
      for (const d of NK.NOTFALL_ALLE_PROFILE)
        if (!NK.darfNotfallkontaktLesen(d))
          expect(satz, `„${DROLE_LABEL[d]}" darf nicht im Satz stehen`).not.toContain(DROLE_LABEL[d]);
    }
  });

  it("⑤ ein unbekanntes oder leeres Profil liest nichts", () => {
    for (const d of ["", null, undefined, "   ", "unbekannt"])
      expect(NK.darfNotfallkontaktLesen(d), `„${d}" liest nichts`).toBe(false);
  });

  it("⑥ KEIN RECHT WURDE ANGEFASST: die Saat der zwei Rechte ist unverändert", () => {
    // `mitarbeiter.write` steht im Katalog der App; seine Standardliste ist
    // der Spiegel der Server-Saat (20260718990000 + 20261010130000 ②).
    expect(standardRollen("mitarbeiter.write"))
      .toEqual(["master", "chefin", "verwaltung", "teamleiter"]);
    // `personal.select` steht NICHT im Katalog der App — es ist ein Recht des
    // Servers. Diese Datei trägt daher nur seinen Rückfall, so wie die
    // Migration 20260902140000 ihn gesät hat, und gibt es niemandem neu.
    expect(standardRollen("personal.select"), "kein Katalogeintrag angelegt").toBe(null);
    // Und der Rückfall hängt nicht als benannte Liste im Code: er steht als
    // Argument in `rechtOderStandard`, die Form, die die Rechte-Regel ③
    // verlangt und die `rollen-inventar-wache` als Rückfall erkennt.
    const regel = readFileSync(new URL("../notfallkontakt.js", import.meta.url), "utf8");
    expect(regel).toContain('rechtOderStandard("personal.select", d, ["master", "chefin", "verwaltung"])');
    expect(regel, "kein eigenes Rechte-Register in dieser Datei").not.toMatch(/^export const \w*REPLI/m);
  });

  it("⑦ die zwei Hinweise am Schirm lesen die Regel, statt sie abzuschreiben", () => {
    expect(APP, "der alte, falsche Satz ist fort")
      .not.toMatch(/sehen nur Geschäftsführung, Einsatzleitung und Administrator/i);
    expect(APP).toContain("{tt(NOTFALL_SICHT_TEXT)}");
    expect(APP).toContain("{tt(NOTFALL_SICHT_TEXT_KURZ)}");
  });
});

// ════════════════════════════════════════════════════════════
//  K26.7e — « Non : le limiter à la liste retenue en K09.19 (⚠ retrait) »
// ════════════════════════════════════════════════════════════
describe("K26.7e · die Mappe trägt den Notfallkontakt nur noch mit dem Recht", () => {
  const LEUTE = [
    { id: "m1", name: "Beispiel, Chris", tel: "+4915112345", start: "Hanau",
      geburtstag: "1990-03-04", sprache: "de", notfallName: "Beispiel, Alex", notfallTel: "+4915199999" },
    { id: "m2", name: "Beispiel, Dana", tel: "+4915122222", start: "Rodgau",
      geburtstag: "1988-07-12", sprache: "de", notfallName: "Beispiel, Eli", notfallTel: "+4915188888" },
  ];
  const daten = () => ({ weeks: [], stammdaten: { mitarbeiter: LEUTE, verbrauch: 8, preis: 1.7 } });
  const gebaut = (opt) => { globalThis.__pa1_wb = null; exportWorkbook(daten(), opt); return globalThis.__pa1_wb; };
  const zelle = (wb, a) => { const ws = wb.Sheets.Stammdaten; return ws[a] ? ws[a].v : undefined; };

  it("① MIT dem Recht steht er in der Mappe, wie bisher", () => {
    const wb = gebaut({ notfallkontakt: true });
    expect(zelle(wb, "V3")).toBe("NOTFALLKONTAKT NAME");
    expect(zelle(wb, "W3")).toBe("NOTFALLKONTAKT TEL");
    expect(zelle(wb, "V4")).toBe("Beispiel, Alex");
    expect(zelle(wb, "W5")).toBe("+4915188888");
  });

  it("② OHNE das Recht trägt sie ihn nicht — Kopfzeile und Zellen bleiben leer", () => {
    const wb = gebaut({ notfallkontakt: false });
    for (const a of ["V3", "W3", "V4", "W4", "V5", "W5"])
      expect(zelle(wb, a), `${a} bleibt leer`).toBe(undefined);
    expect(zelle(wb, "H4"), "der Rest der Mappe bleibt vollständig").toBe("Beispiel, Chris");
    expect(zelle(wb, "T4"), "auch der Geburtstag, der sein eigenes Recht hat").toBe("1990-03-04");
  });

  it("③ VERSCHLOSSEN, wenn niemand ein Recht nachweist (ein Aufrufer ohne Angabe)", () => {
    const wb = gebaut(undefined);
    expect(zelle(wb, "V3"), "sich hier zu irren kostet eine Telefonnummer").toBe(undefined);
    expect(zelle(wb, "V4")).toBe(undefined);
  });

  it("④ RÜCKWEG UNVERSEHRT: ohne Recht ausgefahren und wieder eingelesen löscht nichts", () => {
    const buf = XLSX.write(gebaut({ notfallkontakt: false }), { type: "array", bookType: "xlsx" });
    const gelesen = parseWorkbook(XLSX.read(buf, { type: "array", cellDates: true }));
    const alt = { mitarbeiter: LEUTE };
    const neu = stammdatenZusammenfuehren(alt, gelesen.stammdaten, { dateiName: "Probe" });
    const m1 = neu.mitarbeiter.find((m) => m.id === "m1");
    expect(m1.notfallName, "kein Kontakt wird vom Wiedereinlesen gelöscht").toBe("Beispiel, Alex");
    expect(m1.notfallTel).toBe("+4915199999");
  });

  it("⑤ ⚠ RETRAIT: elf der fünfzehn Büroprofile lesen ihn nicht mehr", () => {
    const ohne = NK.NOTFALL_ALLE_PROFILE.filter((d) => !NK.darfNotfallkontaktLesen(d));
    expect(ohne).toHaveLength(11);
    for (const d of ohne)
      expect(NK.darfNotfallkontaktLesen(d), `${DROLE_LABEL[d]} liest ihn nicht`).toBe(false);
  });

  it("⑥ der Schirm fragt dieselbe Regel, die den Hinweis schreibt", () => {
    expect(APP).toContain("exportWorkbook(data,{notfallkontakt:darfNotfallkontaktLesen(session?.drole)})");
  });
});

// ════════════════════════════════════════════════════════════
//  K09.15b — « Masquer NOM ET NOTE médicaux pour les profils sans droit
//             santé (⚠ retrait de vue) »
// ════════════════════════════════════════════════════════════
describe("K09.15b · Name und Vermerk medizinischer Papiere bleiben ohne Gesundheitsrecht verborgen", () => {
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

  it("⑩ und der Platzhalter für eine gesperrte Export-Spalte ist fort — er zerstörte den Rückweg", () => {
    const q = readFileSync(new URL("../notfallkontakt.js", import.meta.url), "utf8");
    expect(q).not.toMatch(/export const NOTFALL_EXPORT_GESPERRT/);
    expect(q).toContain("ist deshalb entfernt");
    expect(q).toContain("Platzhalter gehört in KEINE Zelle");
  });
});

// ════════════════════════════════════════════════════════════
//  K09.8b — « Les remettre PAR FONCTION (obligatoire décoché),
//            avec sauvegarde, en test puis en production si pareil »
// ════════════════════════════════════════════════════════════
describe("K09.8b · die Pflichtuntersuchungen gelten je Funktion, nicht für alle", () => {
  const NAMEN = ["Psychologische Untersuchung", "Bahnarzt-Untersuchung"];

  it("① die zwei Typen des Entscheids sind benannt, und es sind genau diese zwei", () => {
    expect(PN.MEDIZIN_JE_FUNKTION.map((t) => t.name)).toEqual(NAMEN);
    for (const t of PN.MEDIZIN_JE_FUNKTION) expect(t.kategorie).toBe("medizinisch");
  });

  it("② ein NEUES Register bekommt sie ohne Haken; der Aufenthaltstitel behält ihn", async () => {
    await verwaltungRepository.standardTypenSicherstellen();
    const u = await verwaltungRepository.uebersicht();
    for (const n of NAMEN)
      expect(u.dokumentTypen.find((t) => t.name === n).pflicht, `${n} ohne Haken`).toBe(false);
    expect(u.dokumentTypen.filter((t) => t.pflicht).map((t) => t.name),
      "ein Stück wird weiterhin von allen verlangt")
      .toEqual(["Aufenthaltstitel und Arbeitserlaubnis"]);
  });

  it("③ ein BESTEHENDES Register verliert den Haken — einmal, und mit Rückweg", async () => {
    await sSet(VERWALTUNG_KEY, { dokumentTypen: [
      { id: "a", name: "Psychologische Untersuchung", kategorie: "medizinisch", pflicht: true },
      { id: "b", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true },
      { id: "c", name: "Aufenthaltstitel und Arbeitserlaubnis", kategorie: "aufenthalt_arbeit", pflicht: true },
    ], maDokumente: [], dokumentTypenStandardVersion: 4 });
    await verwaltungRepository.standardTypenSicherstellen();
    const S = await sGet(VERWALTUNG_KEY, null);
    expect(S.dokumentTypen.find((t) => t.id === "a").pflicht).toBe(false);
    expect(S.dokumentTypen.find((t) => t.id === "b").pflicht).toBe(false);
    expect(S.dokumentTypen.find((t) => t.id === "c").pflicht, "der Aufenthaltstitel bleibt").toBe(true);

    // « AVEC SAUVEGARDE » : die Zeile IST der Rückweg — Zustand vorher und
    // nachher, je Typ, mit dem Grund des Inhabers.
    const spur = (await verlaufListe()).find((e) => e && e.aktion === "dokumenttypen_pflicht_je_funktion");
    expect(spur, "ein Akt ohne Spur hat nicht stattgefunden").toBeTruthy();
    for (const n of NAMEN) {
      expect(spur.vorher).toContain(`${n} = Pflicht (alle Funktionen)`);
      expect(spur.nachher).toContain(`${n} = je Funktion, kein Pflicht`);
    }
    expect(spur.grund).toContain("K09.8b");
    expect(spur.details.entpflichtet.map((x) => x.id).sort()).toEqual(["a", "b"]);
  });

  it("④ der Verlaufscode trägt ein deutsches Label", () => {
    expect(AKTION_LABEL.dokumenttypen_pflicht_je_funktion)
      .toBe("Pflichtuntersuchungen je Funktion gestellt");
  });

  it("⑤ IDEMPOTENT: ein zweiter Lauf findet den Haken ab und schweigt", () => {
    const einmal = PN.medizinJeFunktionNachziehen([
      { id: "a", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true }]);
    expect(einmal.entpflichtet).toHaveLength(1);
    const zweimal = PN.medizinJeFunktionNachziehen(einmal.dokumentTypen);
    expect(zweimal.entpflichtet).toHaveLength(0);
    expect(zweimal.dokumentTypen, "dieselbe Liste zurück: der Aufrufer schreibt nicht")
      .toBe(einmal.dokumentTypen);
  });

  it("⑥ ein Typ, der nicht mehr der des Semis ist, GEHÖRT DER VERWALTUNG", () => {
    const fremd = [
      { id: "u", name: "Bahnarzt-Untersuchung (Haus)", kategorie: "medizinisch", pflicht: true },
      { id: "v", name: "Bahnarzt-Untersuchung", kategorie: "schein", pflicht: true },
      { id: "w", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true, deletedAt: "2026-10-01" },
    ];
    const r = PN.medizinJeFunktionNachziehen(fremd);
    expect(r.entpflichtet, "umbenannt, umkategorisiert, weggelegt: alle drei bleiben")
      .toEqual([]);
    expect(r.dokumentTypen).toBe(fremd);
  });

  it("⑦ KEINE Funktionsliste wird geraten — der Entscheid nennt keine", async () => {
    await verwaltungRepository.standardTypenSicherstellen();
    const u = await verwaltungRepository.uebersicht();
    for (const n of NAMEN) {
      const t = u.dokumentTypen.find((x) => x.name === n);
      expect(t, `${n} bleibt im Register, bearbeitbar`).toBeTruthy();
      expect(t.voraussetzungFuerFunktionen || [],
        "eine geratene Liste sperrt Menschen, die niemand sperren wollte").toEqual([]);
    }
  });
});
