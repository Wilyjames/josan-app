// ============================================================
//  K4 · QCM-LOS-G1 (GF/Controlling) — LA BANK DES SECHS ENTSCHEIDE.
//
//  Quelle : `docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md` (Zweig
//  `origin/docs/inhaber-entscheide`). Befunde : `docs/COCKPIT-TEST/*` auf
//  `test/cockpit-k4-k20`, `-k21` und `test/cockpit-k3-k23`.
//
//  UN `describe` PAR ID, dans l'ordre du lot. Chaque bloc cite le WORTLAUT de
//  la réponse du propriétaire, puis mesure la règle PURE et la PORTE — jamais
//  l'une seule : « un garde-fou que l'écran est seul à tenir n'en est pas un ».
//
//  ROUGE SUR LA BASE `ad11ace5f` : les six règles n'y existent pas (les
//  imports eux-mêmes manquent), donc ce fichier n'y collecte pas.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";

import { entscheidungFehler } from "../../modules/statistik/wirtschaft.js";
import { entscheidungRepository } from "../../modules/statistik/entscheidungen.js";

import {
  nachtragAbrechnungFehler, nachtragZahlungFehler, nachtragZahlungSummeCt,
  nachtragNachweis, hatNachweis,
} from "../../modules/projekte/nachtrag.js";
import { projekteRepository } from "../../modules/projekte/repository.js";
import { nachtragDokument } from "../../modules/projekte/export.js";

import {
  todoFehler, fristPflichtFuerAuftrag,
  KACHEL_KENNZAHLEN, kachelKennzahlen, abteilungsKacheln,
  WIEDERKEHR_MAL, WIEDERKEHR_TAGE, WIEDERKEHR_REF_TABELLE,
  wiederkehrTage, istWiederkehrend, wiederkehrendeFakten, wiederkehrAufgabe,
  berichtKennzahlen,
} from "../../modules/koordination/logic.js";
import { koordinationRepository, KOORD_KEY } from "../../modules/koordination/repository.js";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
//  K20.15 — « a) Échéance obligatoire, effet attendu facultatif »
//  Befund : Cockpit K4/K20, FRAGE F20-1 ; `statistik/wirtschaft.js`
//  (`entscheidungFehler`) n'exigeait ni Frist ni Potenzial.
// ------------------------------------------------------------
describe("K20.15 — eine Maßnahme braucht eine Frist; die erwartete Wirkung bleibt frei", () => {
  const VOLL = { problem: "Marge 2 %", massnahme: "Ein Fahrzeug abziehen",
    verantwortlich: "Einsatzleitung", baustelle: "Karlsruhe Gbf", frist: "2026-11-15" };

  it("die REGEL: ohne Frist kein Vorschlag", () => {
    const { frist, ...ohne } = VOLL;
    expect(frist).toBeTruthy();
    expect(entscheidungFehler(ohne)).toMatch(/Frist ist Pflicht/);
    expect(entscheidungFehler({ ...VOLL, frist: "   " })).toMatch(/Frist ist Pflicht/);
    expect(entscheidungFehler(VOLL)).toBeNull();
  });

  it("die erwartete Wirkung bleibt FREIWILLIG — das ist die zweite Hälfte des Entscheids", () => {
    expect(entscheidungFehler({ ...VOLL, potenzialKosten: 0, potenzialErloes: 0 })).toBeNull();
    expect(entscheidungFehler({ ...VOLL, potenzialKosten: 800 })).toBeNull();
  });

  it("die vier älteren Pflichtfelder bleiben, und ihr Refus nennt weiter sich selbst", () => {
    expect(entscheidungFehler({})).toMatch(/Problem ist Pflicht/);
    expect(entscheidungFehler({ problem: "P" })).toMatch(/Maßnahme/);
    expect(entscheidungFehler({ problem: "P", massnahme: "M" })).toMatch(/Verantwortlicher/);
    expect(entscheidungFehler({ problem: "P", massnahme: "M", verantwortlich: "GF" }))
      .toMatch(/Baustelle ist Pflicht/);
  });

  it("die PORTE sagt dasselbe wie die Regel — vorschlagen UND korrigieren", async () => {
    const { frist, ...ohne } = VOLL;
    await expect(entscheidungRepository.vorschlagen(ohne, "Statistiker"))
      .rejects.toThrow(/Frist ist Pflicht/);
    const e = await entscheidungRepository.vorschlagen({ ...VOLL, frist }, "Statistiker");
    expect(e.frist).toBe("2026-11-15");
    // Une correction ne peut pas faire SORTIR la Frist (même porte).
    await expect(entscheidungRepository.korrigieren({ id: e.id, felder: { frist: "" },
      grund: "Frist weg", akteur: "Statistiker" })).rejects.toThrow(/Frist ist Pflicht/);
  });

  it("der Schirm verlangt dasselbe Feld: das Label trägt « (Pflicht) »", () => {
    const src = lies("../../modules/statistik/components/WirtschaftCockpit.jsx");
    expect(src).toMatch(/tt\("Frist \(Pflicht\)"\)/);
    // Le potentiel ne gagne PAS d'étoile : il reste facultatif.
    expect(src).toMatch(/tt\("Ersparnis-Potenzial €\/Monat"\)/);
    expect(src).not.toMatch(/tt\("Ersparnis-Potenzial €\/Monat \(Pflicht\)"\)/);
  });
});

// ------------------------------------------------------------
//  K21.17 — « a) Numéro de facture obligatoire, encaissement facultatif »
//  Befund : Cockpit K4/K21, FRAGE F21-1 ; « abgerechnet » ohne Rechnung,
//  ohne Zahlung (`nachtrag.js:144`, `projekte/repository.js:687`).
// ------------------------------------------------------------
describe("K21.17 — abgerechnet trägt seine Rechnungsnummer; der Zahlungseingang ist freiwillig", () => {
  const bisGenehmigt = async () => {
    const p = await projekteRepository.anlegen({ titel: "T", kunde: "DB", pnr: "P-21" }, "PM");
    const n = await projekteRepository.nachtragErfassen({ projektId: p.id, typ: "stunden",
      betreff: "2,5 h über Soll", menge: 2.5, einheit: "h", betrag: 150 }, "PM");
    await projekteRepository.nachtragStatus(n.id, "pruefung", "PM");
    await projekteRepository.nachtragStatus(n.id, "eingereicht", "PM");
    await projekteRepository.nachtragStatus(n.id, "genehmigt", "GF", "", { istGf: true });
    return n;
  };

  it("die REGEL: ohne Nummer keine Abrechnung", () => {
    expect(nachtragAbrechnungFehler({})).toMatch(/Rechnungsnummer ist Pflicht/);
    expect(nachtragAbrechnungFehler({ rechnungNr: "  " })).toMatch(/Rechnungsnummer ist Pflicht/);
    expect(nachtragAbrechnungFehler({ rechnungNr: "RE-2026-0001" })).toBeNull();
  });

  it("die PORTE: der Schritt wird ohne Nummer abgewiesen und schreibt sie mit", async () => {
    const n = await bisGenehmigt();
    await expect(projekteRepository.nachtragStatus(n.id, "abgerechnet", "PM"))
      .rejects.toThrow(/Rechnungsnummer/);
    const fertig = await projekteRepository.nachtragStatus(n.id, "abgerechnet", "PM", "",
      { rechnungNr: "RE-2026-0001" });
    expect(fertig.status).toBe("abgerechnet");
    expect(fertig.rechnungNr).toBe("RE-2026-0001");
  });

  it("ein verbotener Sprung bleibt ein verbotener Sprung — nicht ein fehlendes Feld", async () => {
    const p = await projekteRepository.anlegen({ titel: "T", kunde: "DB", pnr: "P-22" }, "PM");
    const n = await projekteRepository.nachtragErfassen({ projektId: p.id, typ: "frei",
      betreff: "X", betrag: 10 }, "PM");
    await expect(projekteRepository.nachtragStatus(n.id, "abgerechnet", "PM"))
      .rejects.toThrow(/nicht vorgesehen/);
  });

  it("der Zahlungseingang ist FREIWILLIG, mehrfach möglich und ändert den Status nicht", async () => {
    const n = await bisGenehmigt();
    const ab = await projekteRepository.nachtragStatus(n.id, "abgerechnet", "PM", "",
      { rechnungNr: "RE-2026-0002" });
    // Rien n'a été encaissé, et le dossier est pourtant complet.
    expect(ab.zahlungen).toBeUndefined();
    expect(nachtragZahlungSummeCt(ab)).toBe(0);
    const eins = await projekteRepository.nachtragZahlung({ id: n.id, betrag: 100,
      datum: "2026-11-05" }, "Lohn");
    const zwei = await projekteRepository.nachtragZahlung({ id: n.id, betrag: 50,
      datum: "2026-11-20", hinweis: "Rest" }, "Lohn");
    expect(eins.status).toBe("abgerechnet");
    expect(zwei.zahlungen).toHaveLength(2);
    expect(nachtragZahlungSummeCt(zwei)).toBe(15000);
  });

  it("was GESCHRIEBEN wird, muss wahr sein — und vor der Rechnung wird nichts eingenommen", async () => {
    expect(nachtragZahlungFehler({ betrag: "", datum: "2026-11-05" })).toMatch(/Zahlungsbetrag/);
    expect(nachtragZahlungFehler({ betrag: 0, datum: "2026-11-05" })).toMatch(/größer als 0/);
    expect(nachtragZahlungFehler({ betrag: 10, datum: "" })).toMatch(/Datum/);
    expect(nachtragZahlungFehler({ betrag: 10, datum: "05.11.2026" })).toMatch(/JJJJ-MM-TT/);
    expect(nachtragZahlungFehler({ betrag: 10, datum: "2026-11-05" })).toBeNull();
    const n = await bisGenehmigt();
    await expect(projekteRepository.nachtragZahlung({ id: n.id, betrag: 10,
      datum: "2026-11-05" }, "Lohn")).rejects.toThrow(/abgerechneten Nachtrag/);
  });
});

// ------------------------------------------------------------
//  K21.13 — « a) Oui, pièce jointe et lien missions/LN »
//  Befund : Cockpit K4/K21, ROT ; `dateien` ohne Oberfläche, kein Einsatz-
//  und LN-Bezug, und das Kunden-PDF behauptete « Nachweis lückenlos ».
// ------------------------------------------------------------
describe("K21.13 — der Nachtrag trägt Anlage, Einsatz- und LN-Bezug", () => {
  it("die FORM des Nachweises: geputzt, entdoppelt, nichts erfunden", () => {
    expect(nachtragNachweis(null)).toEqual({ dateien: [], einsaetze: [], lnIds: [], anzahl: 0 });
    expect(hatNachweis(null)).toBe(false);
    const nw = nachtragNachweis({ einsaetze: [" S-1 ", "S-1", ""], lnIds: ["LN-7"],
      dateien: [{ dateiId: "f1", name: "foto.jpg" }, null] });
    expect(nw.einsaetze).toEqual(["S-1"]);
    expect(nw.lnIds).toEqual(["LN-7"]);
    expect(nw.dateien).toHaveLength(1);
    expect(nw.anzahl).toBe(3);
    expect(hatNachweis({ lnIds: ["LN-7"] })).toBe(true);
  });

  it("die PORTE der Saisie nimmt die drei Stücke auf", async () => {
    const p = await projekteRepository.anlegen({ titel: "T", kunde: "DB", pnr: "P-13" }, "PM");
    const n = await projekteRepository.nachtragErfassen({ projektId: p.id, typ: "frei",
      betreff: "Zusatzarbeit", betrag: 400,
      dateien: [{ dateiId: "f1", name: "foto.jpg" }],
      einsaetze: ["S-1", "S-1", "S-2"], lnIds: ["LN-7"] }, "PM");
    expect(n.einsaetze).toEqual(["S-1", "S-2"]);
    expect(n.lnIds).toEqual(["LN-7"]);
    expect(n.dateien).toHaveLength(1);
    // `anzahl` est CALCULÉ : il ne vieillit pas dans le magasin.
    expect(n.anzahl).toBeUndefined();
  });

  it("der Nachweis lässt sich NACHREICHEN — ein Nachtrag wird oft vor seinem Beleg notiert", async () => {
    const p = await projekteRepository.anlegen({ titel: "T", kunde: "DB", pnr: "P-14" }, "PM");
    const n = await projekteRepository.nachtragErfassen({ projektId: p.id, typ: "frei",
      betreff: "Zusatzarbeit", betrag: 400 }, "PM");
    expect(hatNachweis(n)).toBe(false);
    const voll = await projekteRepository.nachtragNachweisSetzen({ id: n.id,
      einsaetze: ["S-9"], lnIds: ["LN-1", "LN-2"] }, "PM");
    expect(nachtragNachweis(voll).anzahl).toBe(3);
    expect(hatNachweis(voll)).toBe(true);
  });

  it("das KUNDEN-PDF behauptet nur, was das Dossier trägt", () => {
    const projekt = { titel: "T", kunde: "DB", pnr: "P-15", zeitraum: {} };
    const ohne = nachtragDokument({ projekt, nachtrag: { nr: "N-001", betreff: "X",
      typ: "frei", betrag: 400, menge: 0 } });
    const alles = JSON.stringify(ohne);
    expect(alles).toMatch(/noch keiner angehängt/);
    expect(alles).not.toMatch(/lückenlos/);
    const mit = nachtragDokument({ projekt, nachtrag: { nr: "N-001", betreff: "X",
      typ: "frei", betrag: 400, menge: 0,
      dateien: [{ dateiId: "f1" }], einsaetze: ["S-9"], lnIds: ["LN-1", "LN-2"] } });
    const alles2 = JSON.stringify(mit);
    expect(alles2).toMatch(/Nachweis/);
    expect(alles2).not.toMatch(/noch keiner angehängt/);
    // Il NOMME ce qu'il a : une pièce, un Einsatz, deux LN.
    expect(alles2).toMatch(/1 Anlage\(n\)/);
    expect(alles2).toMatch(/2 Leistungsnachweis\(e\)/);
  });

  it("der Schirm hat die drei Felder und den Knopf, der sie speichert", () => {
    const src = lies("../../modules/projekte/components/ProjekteBereich.jsx");
    expect(src).toMatch(/projekte\.nachtrag-nachweis-einsaetze/);
    expect(src).toMatch(/projekte\.nachtrag-nachweis-ln/);
    expect(src).toMatch(/projekte\.nachtrag-nachweis-datei/);
    expect(src).toMatch(/projekte\.nachtrag-nachweis-speichern/);
  });
});

// ------------------------------------------------------------
//  K23.13b — « a) Les chiffres de la tuile du service joints
//  automatiquement, sans saisie »
//  Befund : Cockpit K3/K23, FRAGE ; `kennzahlen` kamen nur aus der Saat.
// ------------------------------------------------------------
describe("K23.13b — die Kennzahlen der Abteilungs-Kachel reisen ohne Eingabe mit", () => {
  it("die TABELLE nennt die Schlüssel JEDER Kachel — und nur, was die Kachel zeigt", () => {
    // Pour chaque Abteilung à tuile : les valeurs nommées se retrouvent
    // DANS la tuile (chiffre principal ou métrique). Un nom qui n'y serait
    // pas ferait dire au rapport ce que la tuile ne dit pas.
    const kacheln = abteilungsKacheln({
      einsatz: { schichten: 11, unbestaetigt: 12, stellungnahmen: 13 },
      kraftstoff: { betrag: 21, offen: 22, belegeFehlen: 23 },
      fuhrpark: { kfzKosten: 31, fahrzeuge: 32, tuevFaellig: 33 },
      verwaltung: { kosten: 41, nichtPlanbar: 42, dokLaeuftAb: 43 },
      lohn: { summe: 51, mitarbeiter: 52, stunden: 53 },
      ln: { offen: 61, gesamt: 62, abgelehnt: 63 },
      material: { positionen: 71, radar: 72, nachbestellen: 73 },
      statistiker: { gewinn: 81, plus: 82, minus: 83, ohneErloes: 84 },
    });
    const welt = { einsatzleiter: { schichten: 11, unbestaetigt: 12, stellungnahmen: 13 },
      kraftstoff: { betrag: 21, offen: 22, belegeFehlen: 23 },
      fuhrpark: { kfzKosten: 31, fahrzeuge: 32, tuevFaellig: 33 },
      verwaltung: { kosten: 41, nichtPlanbar: 42, dokLaeuftAb: 43 },
      lohn: { summe: 51, mitarbeiter: 52, stunden: 53 },
      lnb: { offen: 61, gesamt: 62, abgelehnt: 63 },
      material: { positionen: 71, radar: 72, nachbestellen: 73 },
      statistiker: { gewinn: 81, plus: 82, minus: 83, ohneErloes: 84 } };
    for (const rolle of Object.keys(KACHEL_KENNZAHLEN)) {
      const k = kacheln.find((x) => x.rolle === rolle);
      expect(k, `Kachel ${rolle}`).toBeTruthy();
      const sichtbar = String(k.haupt) + " " + k.metriken.map((m) => m.wert).join(" ");
      const kz = kachelKennzahlen(rolle, welt[rolle]);
      expect(Object.keys(kz).sort(), rolle).toEqual([...KACHEL_KENNZAHLEN[rolle]].sort());
      for (const s of KACHEL_KENNZAHLEN[rolle])
        expect(sichtbar, `${rolle}.${s} steht auf der Kachel`).toContain(String(kz[s]));
    }
  });

  it("was NICHT gemessen ist, bleibt abwesend — und eine gemessene Null ist eine Messung", () => {
    expect(kachelKennzahlen("fuhrpark", { fahrzeuge: 4 })).toEqual({ fahrzeuge: 4 });
    expect(kachelKennzahlen("fuhrpark", { fahrzeuge: 0, tuevFaellig: 0 }))
      .toEqual({ fahrzeuge: 0, tuevFaellig: 0 });
    expect(kachelKennzahlen("fuhrpark", { fahrzeuge: null, tuevFaellig: undefined,
      kfzKosten: NaN })).toBeNull();
    expect(kachelKennzahlen("fuhrpark", {})).toBeNull();
    // Une Abteilung sans tuile n'a pas de Kennzahlen de tuile.
    expect(kachelKennzahlen("chefin", { irgendwas: 1 })).toBeNull();
    expect(kachelKennzahlen("teamleiter", {})).toBeNull();
  });

  it("die PORTE behält sie, und der Leser liest genau sie", async () => {
    const b = await koordinationRepository.berichtSpeichern({ abteilung: "fuhrpark",
      titel: "Statusbericht", text: "Lage.", periode: "tag", datum: "2026-10-30",
      kennzahlen: kachelKennzahlen("fuhrpark", { kfzKosten: 5390, fahrzeuge: 4, tuevFaellig: 1 }) });
    expect(b.kennzahlen).toEqual({ kfzKosten: 5390, fahrzeuge: 4, tuevFaellig: 1 });
    expect(berichtKennzahlen(b).map((k) => k.schluessel).sort())
      .toEqual(["fahrzeuge", "kfzKosten", "tuevFaellig"]);
    // Rien de mesuré → `null`, et le lecteur n'affiche AUCUNE section (il ne
    // montre pas une liste vide, qui se lirait « keine Kennzahl »).
    const leer = await koordinationRepository.berichtSpeichern({ abteilung: "statistiker",
      titel: "Ohne Zahlen", text: "Lage.", periode: "tag", datum: "2026-10-30",
      kennzahlen: kachelKennzahlen("statistiker", {}) });
    expect(leer.kennzahlen).toBeNull();
    expect(berichtKennzahlen(leer)).toEqual([]);
  });

  it("der Schirm schickt sie mit und fragt NICHTS: kein Kennzahlen-Eingabefeld", () => {
    const src = lies("../../modules/todo/components/TodoEcke.jsx");
    // Elles partent avec le rapport…
    expect(src).toMatch(/kennzahlen: f\.kennzahlen \|\| null/);
    // …et elles sont MESURÉES, pas saisies : le band les affiche, il ne les
    // demande pas. Aucun `<input>`/`<textarea>` ne porte `kennzahlen`.
    expect(src).toMatch(/data-anker="bericht-form-kennzahlen"/);
    const band = src.slice(src.indexOf("function BerichtKennzahlenBand("),
      src.indexOf("function BerichtBox("));
    expect(band).not.toMatch(/<input|<textarea|JosanWahl/);
  });
});

// ------------------------------------------------------------
//  K23.7 — « a) Même fait 3 fois en 4 semaines → une tâche au chef d'équipe
//  "problème d'organisation à régler" »
//  Befund : Cockpit K3/K23, FRAGE ; keine Wiederholungserkennung.
// ------------------------------------------------------------
describe("K23.7 — dreimal in vier Wochen wird ein organisatorisches Problem", () => {
  const T = (iso) => new Date(iso + "T09:00:00Z");

  it("die ZAHLEN des Entscheids stehen an EINER Stelle", () => {
    expect(WIEDERKEHR_MAL).toBe(3);
    expect(WIEDERKEHR_TAGE).toBe(28);
  });

  it("die REGEL zählt TAGE, nicht Aufrufe — und nur die im Fenster", () => {
    const jetzt = T("2026-10-30");
    // Trois fois le même jour : une occurrence.
    expect(wiederkehrTage(["2026-10-30", "2026-10-30", "2026-10-30"], { jetzt }))
      .toEqual(["2026-10-30"]);
    expect(istWiederkehrend(["2026-10-30", "2026-10-30", "2026-10-30"], { jetzt })).toBe(false);
    // Deux jours : pas encore.
    expect(istWiederkehrend(["2026-10-16", "2026-10-30"], { jetzt })).toBe(false);
    // Trois jours dans les quatre semaines : oui.
    expect(istWiederkehrend(["2026-10-09", "2026-10-16", "2026-10-30"], { jetzt })).toBe(true);
    // Un jour HORS fenêtre ne compte plus (plus de 28 jours).
    expect(wiederkehrTage(["2026-09-01", "2026-10-16", "2026-10-30"], { jetzt }))
      .toEqual(["2026-10-16", "2026-10-30"]);
    expect(istWiederkehrend(["2026-09-01", "2026-10-16", "2026-10-30"], { jetzt })).toBe(false);
  });

  it("die LISTE nennt die Fakten über der Schwelle, mit den Tagen als Beleg", () => {
    const jetzt = T("2026-10-30");
    const w = wiederkehrendeFakten([
      { faktId: "a", text: "Tankbeleg fehlt", tage: ["2026-10-09", "2026-10-16", "2026-10-30"] },
      { faktId: "b", text: "LN fehlt", tage: ["2026-10-30"] },
    ], { jetzt });
    expect(w).toHaveLength(1);
    expect(w[0].faktId).toBe("a");
    expect(w[0].tage).toHaveLength(3);
  });

  it("WAS STATT EINER WEITEREN ERINNERUNG ENTSTEHT: eine Aufgabe für den Teamleiter", () => {
    const v = wiederkehrAufgabe({ faktId: "beleg_fehlt:7", text: "Tankbeleg fehlt",
      tage: ["2026-10-09", "2026-10-16", "2026-10-30"] });
    expect(v.besitzerRolle).toBe("teamleiter");
    expect(v.titel).toMatch(/Organisatorisches Problem klären: Tankbeleg fehlt/);
    expect(v.beschreibung).toMatch(/3× in 4 Wochen/);
    expect(v.refTabelle).toBe(WIEDERKEHR_REF_TABELLE);
    expect(v.refId).toBe("beleg_fehlt:7");
    // Elle naît d'une mesure : personne ne l'a confiée, donc K23.9 ne lui
    // demande pas de Termin — et `todoFehler` l'accepte telle quelle.
    expect(v.quelle).toBe("auto_vorschlag");
    expect(todoFehler(v)).toBeNull();
    expect(wiederkehrAufgabe({})).toBeNull();
  });

  it("die PORTE: zwei Tage schweigen, der dritte legt GENAU EINE Aufgabe an", async () => {
    const fakten = [{ id: "beleg_fehlt:7", text: "Tankbeleg fehlt", ziel: "fuel" }];
    const a = await koordinationRepository.faktenGesehen({ fakten, tag: "2026-10-09" });
    const b = await koordinationRepository.faktenGesehen({ fakten, tag: "2026-10-16" });
    expect(a.neueAufgaben).toHaveLength(0);
    expect(b.neueAufgaben).toHaveLength(0);
    const c = await koordinationRepository.faktenGesehen({ fakten, tag: "2026-10-30" });
    expect(c.neueAufgaben).toHaveLength(1);
    expect(c.neueAufgaben[0].besitzerRolle).toBe("teamleiter");
    expect(c.neueAufgaben[0].refId).toBe("beleg_fehlt:7");
    const { todos } = await koordinationRepository.uebersicht();
    expect(todos.filter((t) => t.refTabelle === WIEDERKEHR_REF_TABELLE)).toHaveLength(1);
  });

  it("derselbe Morgen zweimal ist EIN Tag, und eine offene Aufgabe wird nicht gedoppelt", async () => {
    const fakten = [{ id: "beleg_fehlt:7", text: "Tankbeleg fehlt" }];
    for (const tag of ["2026-10-09", "2026-10-09", "2026-10-16", "2026-10-16"])
      expect((await koordinationRepository.faktenGesehen({ fakten, tag })).neueAufgaben)
        .toHaveLength(0);
    await koordinationRepository.faktenGesehen({ fakten, tag: "2026-10-30" });
    // Le fait reste là : la tâche ouverte suffit, on n'en empile pas une seconde.
    await koordinationRepository.faktenGesehen({ fakten, tag: "2026-10-31" });
    await koordinationRepository.faktenGesehen({ fakten, tag: "2026-11-01" });
    await koordinationRepository.faktenGesehen({ fakten, tag: "2026-11-02" });
    const { todos } = await koordinationRepository.uebersicht();
    expect(todos.filter((t) => t.refTabelle === WIEDERKEHR_REF_TABELLE)).toHaveLength(1);
  });

  it("nach dem Signal zählt die nächste Wiederholung von NEUEM — drei frische Tage", async () => {
    const fakten = [{ id: "beleg_fehlt:7", text: "Tankbeleg fehlt" }];
    for (const tag of ["2026-10-09", "2026-10-16", "2026-10-30"])
      await koordinationRepository.faktenGesehen({ fakten, tag });
    const s = MEM[KOORD_KEY];
    const e = s.faktenVerlauf.find((x) => x.faktId === "beleg_fehlt:7");
    expect(e.tage, "der Zähler steht wieder auf null").toEqual([]);
    expect(e.gemeldet, "das Signal bleibt datiert").toHaveLength(1);
  });

  it("ohne gemessenes Faktum wird NICHTS geschrieben", async () => {
    const r = await koordinationRepository.faktenGesehen({ fakten: [], tag: "2026-10-30" });
    expect(r.neueAufgaben).toHaveLength(0);
    expect(MEM[KOORD_KEY]).toBeUndefined();
  });

  it("der Schirm des Morgen-Digests ist der Melder — eine Notiz je Tag", () => {
    const src = lies("../../modules/koordination/components/GfCockpit.jsx");
    expect(src).toMatch(/koFakten\(\{ fakten, tag: faktenTag \}\)/);
    expect(src).toMatch(/const koFakten = \(ko && ko\.faktenGesehen\)/);
    expect(src).toMatch(/const faktenTag = isoDay\(new Date\(\)\)/);
  });
});

// ------------------------------------------------------------
//  K23.9 — « a) Obligatoire pour une tâche donnée à un autre service,
//  facultative pour ses propres tâches »
//  Befund : Cockpit K3/K23, FRAGE ; `koordination/logic.js:149` liess den
//  Termin beim Zuweisen offen (am Schirm angenommen).
// ------------------------------------------------------------
describe("K23.9 — ein Auftrag an einen anderen Fachbereich braucht einen Termin", () => {
  const AN_ANDERE = { titel: "DATEV-Export", besitzerRolle: "lohn",
    quelle: "zugewiesen", zugewiesenVon: "teamleiter" };

  it("die REGEL zieht die Grenze dort, wo der Entscheid sie zieht", () => {
    expect(fristPflichtFuerAuftrag(AN_ANDERE)).toBe(true);
    // Ses PROPRES tâches : libre.
    expect(fristPflichtFuerAuftrag({ ...AN_ANDERE, quelle: "selbst" })).toBe(false);
    expect(fristPflichtFuerAuftrag({ ...AN_ANDERE, besitzerRolle: "teamleiter" })).toBe(false);
    // Les Vorschläge de la machine ne sont confiés par personne.
    expect(fristPflichtFuerAuftrag({ ...AN_ANDERE, quelle: "auto_vorschlag" })).toBe(false);
    expect(fristPflichtFuerAuftrag({ ...AN_ANDERE, zugewiesenVon: "" })).toBe(false);
    expect(fristPflichtFuerAuftrag(null)).toBe(false);
  });

  it("die REGEL und die PORTE sagen dasselbe", async () => {
    expect(todoFehler(AN_ANDERE)).toMatch(/Termin/);
    expect(todoFehler({ ...AN_ANDERE, deadline: "2026-11-20T00:00:00.000Z" })).toBeNull();
    expect(todoFehler({ ...AN_ANDERE, quelle: "selbst" })).toBeNull();
    await expect(koordinationRepository.todoSpeichern(AN_ANDERE)).rejects.toThrow(/Termin/);
    const t = await koordinationRepository.todoSpeichern({ ...AN_ANDERE,
      deadline: "2026-11-20T00:00:00.000Z" });
    expect(t.deadline).toBe("2026-11-20T00:00:00.000Z");
    // Ses propres tâches passent sans date.
    const eigen = await koordinationRepository.todoSpeichern({ titel: "Bestand prüfen",
      besitzerRolle: "material", quelle: "selbst" });
    expect(eigen.deadline).toBeNull();
  });

  it("eine PERSONNE nommée sans Abteilung verlangt den Termin — man kann nicht behaupten, es sei derselbe Fachbereich", () => {
    expect(todoFehler({ titel: "Nur für Anna", besitzerId: "u-anna",
      quelle: "zugewiesen", zugewiesenVon: "teamleiter" })).toMatch(/Termin/);
  });

  it("eine TEIL-Korrektur urteilt über den zusammengeführten Stand, nicht über die Nutzlast", async () => {
    const t = await koordinationRepository.todoSpeichern({ ...AN_ANDERE,
      deadline: "2026-11-20T00:00:00.000Z" });
    // Le formulaire qui corrige une faute de frappe ne NOMME pas `deadline` :
    // la date écrite tient, et la porte ne refuse pas. (Le destinataire, lui,
    // est exigé de la charge utile depuis toujours — ce banc ne change pas
    // cette porte-là, il mesure celle de la Frist.)
    const korr = await koordinationRepository.todoSpeichern({ id: t.id,
      titel: "DATEV-Export 11", besitzerRolle: "lohn" });
    expect(korr.titel).toBe("DATEV-Export 11");
    expect(korr.deadline).toBe("2026-11-20T00:00:00.000Z");
    // Effacer la date EXPRESSÉMENT est refusé.
    await expect(koordinationRepository.todoSpeichern({ ...AN_ANDERE, id: t.id, deadline: "" }))
      .rejects.toThrow(/Termin/);
    // La règle PURE dit la même chose que la porte, avec l'ancien en main.
    expect(todoFehler({ id: t.id, titel: "X", besitzerRolle: "lohn" }, t)).toBeNull();
    expect(todoFehler({ ...AN_ANDERE, id: t.id, deadline: "" }, t)).toMatch(/Termin/);
  });

  it("die Aufgabe aus einem Bericht geht an die meldende Abteilung — mit Termin", async () => {
    const b = await koordinationRepository.berichtSpeichern({ abteilung: "kraftstoff",
      titel: "Tankkarte gesperrt", text: "Karte 4 gesperrt.", periode: "tag",
      datum: "2026-10-27", autor: "K. Erfunden" });
    const { berichtAufgabeVorlage } = await import("../../modules/koordination/logic.js");
    await expect(koordinationRepository.todoSpeichern({
      ...berichtAufgabeVorlage(b), zugewiesenVon: "chefin" })).rejects.toThrow(/Termin/);
    const t = await koordinationRepository.todoSpeichern({
      ...berichtAufgabeVorlage(b, { frist: "2026-11-05" }), zugewiesenVon: "chefin" });
    expect(t.besitzerRolle).toBe("kraftstoff");
    expect(t.deadline).toBe("2026-11-05");
  });

  it("die beiden Zuweisungs-Schirme markieren das Feld — dieselbe Funktion wie die Porte", () => {
    for (const rel of ["../../modules/koordination/components/GfCockpit.jsx",
      "../../modules/koordination/components/TeamleiterBereich.jsx"]) {
      const src = lies(rel);
      expect(src, rel).toMatch(/fristPflichtFuerAuftrag\(\{/);
      expect(src, rel).toMatch(/\{tt\("Deadline"\)\}\{fristPflicht \? " \*" : ""\}/);
    }
    // Et le lecteur de rapport demande la date avant de poser la tâche.
    const leser = lies("../../modules/koordination/components/BerichtLeser.jsx");
    expect(leser).toMatch(/bericht-leser-aufgabe-frist/);
    expect(leser).toMatch(/tt\("Termin der Aufgabe \(Pflicht\)"\)/);
  });
});
