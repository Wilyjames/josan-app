// ============================================================
//  Z6 · 02.10.2026 — CE QUI ATTEND SA SIGNATURE, QUEL QUE SOIT LE JOUR.
//
//  LE FAIT, signalé par Proprietaire : « celui qui reçoit le Leistungsnachweis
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
      { perDay: tage((d) => (d < 2 ? { gemeldet: "Arvid Brachfeld", funktion: "150 SA" } : LEER)) },
      { perDay: tage((d) => (d < 2 ? { gemeldet: "Enno Sandmark", funktion: "100 SI" } : LEER)) },
    ],
  }],
};
const DATA = { weeks: [WOCHE], stammdaten: { mitarbeiter: [] } };
const LN = { id: "ln1", wurzel: "ln1", version: 1, vorlage: LNW_VORLAGE_ID("infrago"),
  zustand: "Entwurf", baustelle: "KW40|0", anr: "A-2291", zeitraum: { tage: [0, 1] } };
const CKL = { id: "ck1", wurzel: "ck1", version: 1, vorlage: CHECKLISTE_VORLAGE,
  zustand: "Entwurf", baustelle: "KW40|0", anr: "A-2291", zeitraum: { tage: [0, 1] } };
const FABIAN = { name: "Arvid Brachfeld", maId: "" };
const FREMDER = { name: "Sverre Morgental", maId: "" };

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
    const m = sakraMappe(DATA, "Arvid Brachfeld", { jetzt: new Date("2026-10-02T10:00:00"),
      dokumente: [LN], person: FABIAN });
    const duJour = (m.schichten || []).flatMap((s) => (s.dokumente && s.dokumente.liste) || []);
    expect(duJour.map((d) => d.id), "la section du jour l'ignorait : c'était le défaut").toEqual([]);
    expect(m.zurUnterschrift.liste.map((d) => d.id), "la liste neuve le montre").toEqual(["ln1"]);
  });

  it("⑤ la liste est rendue même sans aucune Schicht aujourd'hui", () => {
    const m = sakraMappe(DATA, "Arvid Brachfeld", { jetzt: new Date("2026-10-02T10:00:00"),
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

// ============================================================
//  07.10.2026 — « À SIGNER » ET « POUR INFORMATION » SE DISTINGUENT.
//  Un destinataire sans zone et une personne dont la zone attend des
//  indications voyaient la même ligne muette, et le compteur les comptait
//  comme « à signer ». CE BLOC TIENT :
//   ⑦ une Checkliste complète : la zone SA de Fabian se signe maintenant ;
//   ⑧ une obligation ouverte : la zone RESTE la sienne, elle attend, et la
//     ligne nomme ce qui manque ;
//   ⑨ un destinataire sans zone reçoit pour information, sans attente ;
//   ⑩ l'écran compte seulement ce qui se signe maintenant.
// ============================================================
import { ZU_ART } from "../sakra-mappe.js";
import { readFileSync } from "node:fs";

const OFFEN = { feld: "auftrag", label: "Eigentum der Maßnahme", pflicht: true, grund: "nicht festgelegt" };
const DORIAN = { name: "Enno Sandmark", maId: "" };

describe("Z6 · ce que la ligne attend de la personne", () => {
  it("⑦ une Checkliste complète : la zone SA de Fabian se signe maintenant", () => {
    const [e] = dokumenteZurUnterschrift(DATA, [CKL], FABIAN).liste;
    expect(e.fuerMich).toEqual(["sa"]);
    expect(e.art).toBe(ZU_ART.UNTERSCHREIBEN);
    expect(e.wartet).toEqual([]);
  });

  it("⑧ une obligation ouverte : la zone attend, et la ligne nomme le manque", () => {
    const [e] = dokumenteZurUnterschrift(DATA, [{ ...CKL, zuErgaenzen: [OFFEN] }], FABIAN).liste;
    expect(e.fuerMich, "rien ne se signe avant les indications").toEqual([]);
    expect(e.art).toBe(ZU_ART.WARTET);
    expect(e.wartet).toEqual(["sa"]);
    expect(e.fehlt).toEqual(["Eigentum der Maßnahme"]);
  });

  it("⑨ un destinataire sans zone reçoit pour information", () => {
    // L'équipe ne reçoit que les jours SANS Sakra (`dokumentEmpfaenger`) :
    // le monde de ⑨ est donc un Kasten où Dorian (100 SI) travaille seul.
    const SEUL = { ...DATA, weeks: [{ ...WOCHE, blocks: [{ ...WOCHE.blocks[0],
      pers: [WOCHE.blocks[0].pers[1]] }] }] };
    const r = dokumenteZurUnterschrift(SEUL, [{ ...CKL, zuErgaenzen: [OFFEN] }], DORIAN);
    // TÉMOIN : Dorian est bien destinataire, sinon la liste vide prouverait ③.
    expect(r.liste.length, "Dorian reçoit la Checkliste de son chantier").toBe(1);
    expect(r.liste[0].art).toBe(ZU_ART.KENNTNIS);
    expect(r.liste[0].wartet, "aucune zone ne l'attend, même complète").toEqual([]);
    expect(r.liste[0].fehlt, "le manque ne se dit qu'à qui il concerne").toEqual([]);
  });

  it("⑩ l'écran compte seulement ce qui se signe maintenant", () => {
    const src = readFileSync(new URL("../../components/SakraMappe.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/filter\(\(d\) => d\.art === ZU_ART\.UNTERSCHREIBEN\)\.length/);
    expect(src).toMatch(/data-anker="sakra-mappe-zu-wartet"/);
    expect(src).toMatch(/data-anker="sakra-mappe-zu-kenntnis"/);
  });
});

// ============================================================
//  07.10.2026 — LA SECTION « CHECKLISTE » DE LA SCHICHT LIT SON DOCUMENT.
//  Elle lisait `quellen.checkliste`, qu'aucun appelant ne donne : « nicht
//  gemessen » pour tout le monde, toujours (« même checkliste n'existe pas
//  chez franknami »). CE BLOC TIENT :
//   ⑪ le jour de la Schicht, la section porte la Checkliste et ses manques ;
//   ⑫ un magasin lu sans Checkliste pour cette Schicht le DIT (dokument null) ;
//   ⑬ TÉMOIN : sans magasin lu, la section reste « pas mesurée » ;
//   ⑭ l'écran ouvre la Checkliste depuis la section.
// ============================================================
describe("Z6 · la Checkliste de la Schicht", () => {
  const LUNDI_MATIN = new Date("2026-09-28T08:00:00");
  const mappe = (dokumente) => sakraMappe(DATA, "Arvid Brachfeld", { jetzt: LUNDI_MATIN, dokumente, person: FABIAN });

  it("⑪ le jour de la Schicht, la section porte la Checkliste et ses manques", () => {
    const m = mappe([{ ...CKL, zuErgaenzen: [OFFEN] }]);
    const c = m.schichten[0].checkliste;
    expect(c.gemessen).toBe(true);
    expect(c.dokument && c.dokument.id).toBe("ck1");
    expect(c.liste).toEqual([{ text: "Eigentum der Maßnahme", erledigt: false, pflicht: true }]);
    expect(c.offen).toBe(1);
  });

  it("⑫ un magasin lu sans Checkliste pour cette Schicht le dit", () => {
    const c = mappe([LN]).schichten[0].checkliste;
    expect(c).toEqual({ gemessen: true, liste: [], offen: 0, dokument: null });
  });

  it("⑬ TÉMOIN — sans magasin lu, la section reste « pas mesurée »", () => {
    const m = sakraMappe(DATA, "Arvid Brachfeld", { jetzt: LUNDI_MATIN });
    expect(m.schichten[0].checkliste).toEqual({ gemessen: false });
  });

  it("⑭ l'écran ouvre la Checkliste depuis la section", () => {
    const src = readFileSync(new URL("../../components/SakraMappe.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/data-anker="sakra-mappe-checkliste-oeffnen"/);
    expect(src).toMatch(/onDokument\(s\.checkliste\.dokument\.id\)/);
  });
});
