// ============================================================
//  Z6 · 02.10.2026 — CE QUI ATTEND SA SIGNATURE, QUEL QUE SOIT LE JOUR.
//
//  LE FAIT, signalé par Wilfrid : « celui qui reçoit le Leistungsnachweis
//  a-t-il un écran pour gérer et pour signer ? », puis « même checkliste
//  n existe pas chez franknami ».
//
//  LA CAUSE, mesurée. Les documents de la Mappe ne vivaient que dans la
//  Schicht DU JOUR (`dokumenteDerSchicht`). Sans Schicht aujourd'hui, ou pour
//  un LN envoyé après ses Schichten, la personne ne voyait RIEN. L'écran
//  « Leistungsnachweise » de la Sakra, lui, ne lit que les dépôts d'août.
//
//  CE BANC TIENT :
//   ① un LN dont la personne est destinataire apparaît, ALORS QUE sa Schicht
//     est passée : c'est tout l'objet de la liste ;
//   ② une Checkliste aussi, et pas seulement les LN ;
//   ③ une personne qui n'est PAS destinataire ne voit rien ;
//   ④ TÉMOIN POSITIF : la Mappe du jour, elle, ne montre pas ce document —
//     sinon ce banc prouverait une liste qui existait déjà ;
//   ⑤ la liste est rendue même SANS Schicht aujourd'hui ;
//   ⑥ un magasin non lu se dit « pas mesuré », jamais « rien à signer ».
// ============================================================
import { describe, it, expect } from "vitest";
import { dokumenteZurUnterschrift, sakraMappe, einsaetzeDesDokuments } from "../sakra-mappe.js";
import { LNW_VORLAGE_ID } from "../lnwVordruck.js";
import { CHECKLISTE_VORLAGE } from "../checkliste.js";

// Lundi 28.09.2026. La Schicht est lundi et mardi (tag 0 et 1), à Kaiserslautern.
const LUNDI = new Date("2026-09-28T00:00:00");
const LEER = {};
const tage = (fn) => Array.from({ length: 7 }, (_, d) => fn(d));
const WOCHE = {
  tag: "KW40", monday: LUNDI,
  blocks: [{
    titles: tage((d) => (d < 2 ? "Kaiserslautern Hbf" : "")),
    days: tage((d) => (d < 2 ? { uhrzeit: "07:00-19:00", kunde: "InfraGo", anr: "A-2291" } : LEER)),
    pers: [
      { perDay: tage((d) => (d < 2 ? { gemeldet: "Fabian Nack", funktion: "150 SA" } : LEER)) },
      { perDay: tage((d) => (d < 2 ? { gemeldet: "Dorian Hellmann", funktion: "100 SI" } : LEER)) },
    ],
  }],
};
const DATA = { weeks: [WOCHE], stammdaten: { mitarbeiter: [] } };
const LN = { id: "ln1", wurzel: "ln1", version: 1, vorlage: LNW_VORLAGE_ID("infrago"),
  zustand: "Entwurf", baustelle: "KW40|0", anr: "A-2291", zeitraum: { tage: [0, 1] } };
const CKL = { id: "ck1", wurzel: "ck1", version: 1, vorlage: CHECKLISTE_VORLAGE,
  zustand: "Entwurf", baustelle: "KW40|0", anr: "A-2291", zeitraum: { tage: [0, 1] } };
const FABIAN = { name: "Fabian Nack", maId: "" };
const FREMDER = { name: "Milan Alder", maId: "" };

describe("Z6 · ce qui attend sa signature, quel que soit le jour", () => {
  it("le monde du banc rattache bien le LN à ses deux Schichten", () => {
    const e = einsaetzeDesDokuments(DATA, LN);
    expect(Array.isArray(e) && e.length, "sans ce lien, le banc ne prouverait rien").toBeGreaterThan(0);
  });

  it("① le LN apparaît chez sa Sakra, alors que sa Schicht est passée", () => {
    const r = dokumenteZurUnterschrift(DATA, [LN], FABIAN);
    expect(r.gemessen).toBe(true);
    expect(r.liste.map((d) => d.id)).toEqual(["ln1"]);
    expect(r.liste[0].wort).toBe("Leistungsnachweis");
    expect(r.liste[0].baustelle).toBe("Kaiserslautern Hbf");
    expect(r.liste[0].von).toBe("2026-09-28");
    expect(r.liste[0].bis).toBe("2026-09-29");
  });

  it("② une Checkliste apparaît aussi, pas seulement les LN", () => {
    const r = dokumenteZurUnterschrift(DATA, [LN, CKL], FABIAN);
    expect(r.liste.map((d) => d.wort).sort()).toEqual(["Checkliste", "Leistungsnachweis"]);
  });

  it("③ qui n'est pas destinataire ne voit rien", () => {
    const r = dokumenteZurUnterschrift(DATA, [LN, CKL], FREMDER);
    expect(r.gemessen).toBe(true);
    expect(r.liste).toEqual([]);
  });

  it("④ TÉMOIN POSITIF — le vendredi 02.10, la Mappe du jour ne montre pas ce LN", () => {
    const m = sakraMappe(DATA, "Fabian Nack", { jetzt: new Date("2026-10-02T10:00:00"),
      dokumente: [LN], person: FABIAN });
    const duJour = (m.schichten || []).flatMap((s) => (s.dokumente && s.dokumente.liste) || []);
    expect(duJour.map((d) => d.id), "la section du jour l'ignorait : c'était le défaut").toEqual([]);
    expect(m.zurUnterschrift.liste.map((d) => d.id), "la liste neuve le montre").toEqual(["ln1"]);
  });

  it("⑤ la liste est rendue même sans aucune Schicht aujourd'hui", () => {
    const m = sakraMappe(DATA, "Fabian Nack", { jetzt: new Date("2026-10-02T10:00:00"),
      dokumente: [LN], person: FABIAN });
    expect(m.schichten || [], "Fabian n'a pas de Schicht le vendredi").toEqual([]);
    expect(m.zurUnterschrift.gemessen).toBe(true);
    expect(m.zurUnterschrift.liste.length).toBe(1);
  });

  it("⑥ un magasin non lu se dit « pas mesuré », jamais « rien à signer »", () => {
    expect(dokumenteZurUnterschrift(DATA, undefined, FABIAN).gemessen).toBe(false);
    expect(dokumenteZurUnterschrift(DATA, null, FABIAN).gemessen).toBe(false);
    expect(dokumenteZurUnterschrift(DATA, [], FABIAN)).toEqual({ gemessen: true, liste: [] });
  });
});
