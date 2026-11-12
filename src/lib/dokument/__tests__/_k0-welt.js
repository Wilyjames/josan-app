// ============================================================
//  K0 · 30.09.2026 — le monde de démonstration des bancs du lecteur commun
//  (concept Datencenter, clause 267, §6). Fictif, lieux et personnes compris.
//
//  Il porte exactement les cas que le concept nomme :
//   · C1 : UN papier LN (`f-ln`) rattaché à DEUX Kästen par deux fiches
//     `state:ln`, l'une acceptée, l'autre seulement déposée ;
//   · C2 : un Tankbeleg à deux fichiers, un Ausgangsdokument dont le PDF tiré
//     et le retour signé sont deux représentations de la même version, et
//     une v2 de ce document ;
//   · S77 : la pièce d'un Kasten supprimé, qui ne doit se relier à rien ;
//   · une pièce du personnel avec son échéance ;
//   · une source illisible (`state:qualis`), pour `stand()`.
// ============================================================

export const WTAG = "28.09-04.10.26";
export const K0 = `${WTAG}|0`;
export const K1 = `${WTAG}|1`;

const tage = (p) => Array.from({ length: 7 }, (_, d) => ({ sid: `s1-${p}${d}` }));

export const weeks = [{
  tag: WTAG,
  monday: new Date(2026, 8, 28, 12, 0, 0),
  blocks: [
    { titles: ["Beispielstrecke Nord"], days: tage("a") },
    { titles: ["Beispielstrecke Süd"], days: tage("b") },
  ],
}];

export const quellen = {
  lnState: {
    [`${K0}|0`]: { st: "akzeptiert", quelle: "ln_manager", fileId: "f-ln", fname: "LN KW40.pdf",
      wer: "Sakra Beispiel", tage: [0, 1, 2], ts: "2026-09-30T08:00:00.000Z" },
    [`${K1}|0`]: { st: "hochgeladen", quelle: "ln_manager", fileId: "f-ln", fname: "LN KW40.pdf",
      wer: "LN-Management", tage: [0, 1], ts: "2026-09-30T09:00:00.000Z" },
  },
  fuelreq: {
    belege: [{ id: "b1", dateien: ["f-t1", "f-t2"], belegBetrag: 62.4, tankstelle: "Tankstelle Muster",
      createdAt: "2026-09-29T17:00:00.000Z", erfasstVon: "Mitarbeiter Beispiel",
      ziele: [{ baustelleKey: K0, baustelle: "Beispielstrecke Nord" }] }],
    anfragen: [],
  },
  fuhrpark: null,
  verwaltung: {
    maDokumente: [{ id: "m1", mitarbeiterId: "ma-7", dateiId: "f-md", fname: "G25.pdf",
      ablaufAm: "2026-10-10", ausgestelltAm: "2025-10-10" }],
    dokumentTypen: [],
  },
  antraege: [], qualis: [], lohn: [], fotos: {}, rechnungZuordnung: {},
  mitarbeiter: [{ id: "ma-7", name: "Mitarbeiter Beispiel" }],
  anschlaege: [], berichte: [], lohnExporte: [], dokumentationen: [],
  archivierte: [{ id: "arch-1", dokId: `ln:${WTAG}|1|3`, dateiId: "f-arch", name: "LN alt.pdf",
    kategorie: "ln", bezug: "Gelöschter Kasten", herkunft: { view: "ln", key: `${WTAG}|1|3` } }],
  ausgangsdokumente: [
    { id: "dok-1", wurzel: "dok-1", version: 1, vorlage: "LNW-FWD", zustand: "unterschrieben",
      akte: "AKTE-2026-0001", baustelle: K0, sids: ["s1-a0", "s1-a1"],
      zeitraum: { von: "2026-09-28", bis: "2026-09-29" },
      // 08.10.2026 · Wortlaut 451 : une pièce de LN n'entre au centre que si
      // elle porte la marque de l'original de le propriétaire, sans feuille annexe.
      ausgabe: { dateiId: "f-aus", name: "LNW.pdf", am: "2026-09-29T10:00:00.000Z", original: "lnw-fwd", beiblattSeiten: 0 },
      rueckgabe: { dateiId: "f-rueck", name: "LNW signiert.pdf", am: "2026-09-30T10:00:00.000Z" } },
    { id: "dok-2", wurzel: "dok-1", vorgaenger: "dok-1", version: 2, vorlage: "LNW-FWD", zustand: "Entwurf",
      akte: "AKTE-2026-0001", baustelle: K0, sids: ["s1-a0", "s1-a1"],
      zeitraum: { von: "2026-09-28", bis: "2026-09-29" },
      ausgabe: { dateiId: "f-aus2", name: "LNW v2.pdf", am: "2026-09-30T12:00:00.000Z", original: "lnw-fwd", beiblattSeiten: 0 } },
  ],
  _stand: { gelesenAm: "2026-09-30T20:00:00.000Z", fehlendeQuellen: ["state:qualis"] },
};
