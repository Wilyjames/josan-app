// ============================================================
//  VW-02 (train 41, couloir C9) — LES QUATRE GESTES QUI NE TOUCHENT
//  AUCUN FICHIER PARTAGÉ.
//
//  Le reste de fix-verw-2 (m2/fix-verw-2-1111 @bfbfabd15b). Quatre modules
//  neufs, quatre interrupteurs, tous AUS au départ :
//
//   ① AV-08 — le nom masqué d'un type médical n'est plus réécrit dans le
//     registre. AUS : la copie masquée repart telle quelle (le vrai nom est
//     perdu, c'est le défaut d'aujourd'hui). AN : le vrai nom revient et le
//     drapeau « maskiert » part.
//   ② AV-16 — le bouton « × » des Stammdaten suit la PORTE de la cascade
//     (domaine verwaltung), pas le droit d'écriture sur les Stammdaten :
//     fermé au Teamleiter. AUS : l'écran garde la valeur qu'il calculait.
//   ③ AV-22 — une pièce Pflicht passée à « geprueft » sonne chez
//     l'Einsatzleitung ET chez le Lohn, sans jamais nommer le type
//     (Art. 9 DSGVO). AUS : aucune cloche neuve.
//   ④ AV-23 — la cloche d'échéance à J-7 et moins passe en « hoch » ;
//     J-30 et J-14 restent « wichtig ». AUS : rien ne bouge.
//
//  Personnes FICTIVES. Aucune lecture de staging ni de prod.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const SCHALTER = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({
  ...(await orig()),
  schalterAn: (k) => SCHALTER[k] === "an",
}));

const alles = (an) => {
  for (const k of Object.keys(SCHALTER)) delete SCHALTER[k];
  if (!an) return;
  SCHALTER["verwaltung:medizin_name_bewahren"] = "an";
  SCHALTER["verwaltung:entfernen_tor_folgt_recht"] = "an";
  SCHALTER["verwaltung:pflicht_freigabe_glocke"] = "an";
  SCHALTER["verwaltung:ablauf_j7_hoch"] = "an";
};

beforeEach(() => alles(false));

// ---------------------------------------------------------------- ① AV-08
describe("① AV-08 : le nom masqué ne repart pas dans le registre", () => {
  it("AUS : la copie masquée ressort telle quelle — le vrai nom reste perdu", async () => {
    const { merkeOriginal, entmaskiert } = await import("../medizinOriginal.js");
    const echt = { id: "t1", name: "Höhentauglichkeit G41" };
    const maske = merkeOriginal({ id: "t1", name: "Pflichtuntersuchung", maskiert: true }, echt);
    expect(entmaskiert(maske)).toBe(maske);
    expect(entmaskiert(maske).name).toBe("Pflichtuntersuchung");
  });

  it("AN : le vrai nom revient et le drapeau part", async () => {
    alles(true);
    const { merkeOriginal, entmaskiert } = await import("../medizinOriginal.js");
    const echt = { id: "t1", name: "Höhentauglichkeit G41", stufe: 2 };
    const maske = merkeOriginal({ id: "t1", name: "Pflichtuntersuchung", stufe: 2, maskiert: true }, echt);
    const raus = entmaskiert(maske);
    expect(raus.name).toBe("Höhentauglichkeit G41");
    expect(raus.stufe).toBe(2);
    expect("maskiert" in raus).toBe(false);
  });

  it("AN : un type NON masqué ressort au même octet (même objet)", async () => {
    alles(true);
    const { entmaskiert } = await import("../medizinOriginal.js");
    const t = { id: "t2", name: "Ersthelfer" };
    expect(entmaskiert(t)).toBe(t);
    expect(entmaskiert(null)).toBe(null);
  });

  it("AN sans original connu : le drapeau part, le nom masqué reste — rien n'est inventé", async () => {
    alles(true);
    const { entmaskiert } = await import("../medizinOriginal.js");
    const raus = entmaskiert({ id: "t3", name: "Pflichtuntersuchung", maskiert: true });
    expect(raus.name).toBe("Pflichtuntersuchung");
    expect("maskiert" in raus).toBe(false);
  });
});

// ---------------------------------------------------------------- ② AV-16
describe("② AV-16 : le bouton « × » suit la porte, fermée au Teamleiter", () => {
  // Porte standard du domaine « verwaltung » : master, chefin, verwaltung.
  // Le Teamleiter n'y est pas — c'est tout le défaut d'AV-16.
  const RECHTE = null;

  it("AN : la Verwaltung passe, le Teamleiter non", async () => {
    alles(true);
    const { darfMitarbeiterEntfernen } = await import("../mitarbeiterEntfernenDarf.js");
    expect(darfMitarbeiterEntfernen("verwaltung", RECHTE)).toBe(true);
    expect(darfMitarbeiterEntfernen("teamleiter", RECHTE)).toBe(false);
    expect(darfMitarbeiterEntfernen("", RECHTE)).toBe(false);
    expect(darfMitarbeiterEntfernen(null, RECHTE)).toBe(false);
  });

  it("AUS : l'écran garde EXACTEMENT la valeur qu'il calculait déjà", async () => {
    const { entfernenKnopfSichtbar } = await import("../mitarbeiterEntfernenDarf.js");
    expect(entfernenKnopfSichtbar("teamleiter", true, RECHTE)).toBe(true);
    expect(entfernenKnopfSichtbar("verwaltung", false, RECHTE)).toBe(false);
  });

  it("AN : l'écran suit la porte et ferme le Teamleiter", async () => {
    alles(true);
    const { entfernenKnopfSichtbar } = await import("../mitarbeiterEntfernenDarf.js");
    expect(entfernenKnopfSichtbar("teamleiter", true, RECHTE)).toBe(false);
    expect(entfernenKnopfSichtbar("verwaltung", false, RECHTE)).toBe(true);
  });
});

// ---------------------------------------------------------------- ③ AV-22
describe("③ AV-22 : la pièce Pflicht contrôlée prévient la dispo et la paie", () => {
  const alt = { id: "d9", mitarbeiterId: "ma-7", typId: "tp-1", pruefung: { status: "unklar" } };
  const typ = { id: "tp-1", pflicht: true, name: "Führerschein C" };

  it("AUS : aucune cloche neuve", async () => {
    const { freigabeMeldungen } = await import("../freigabeMelden.js");
    expect(freigabeMeldungen({ alt, status: "geprueft", typ, maName: "Testperson A" })).toEqual([]);
  });

  it("AN : deux cloches, Einsatzleitung et Lohn, id déterministe", async () => {
    alles(true);
    const { freigabeMeldungen } = await import("../freigabeMelden.js");
    const l = freigabeMeldungen({ alt, status: "geprueft", typ, maName: "Testperson A" });
    expect(l.map((n) => n.an)).toEqual(["dispo:einsatzleiter", "dispo:lohn"]);
    expect(l.map((n) => n.id)).toEqual(["dok-freigabe:d9:dispo:einsatzleiter", "dok-freigabe:d9:dispo:lohn"]);
    expect(freigabeMeldungen({ alt, status: "geprueft", typ, maName: "Testperson A" }).map((n) => n.id)).toEqual(l.map((n) => n.id));
  });

  it("AN : la cloche ne nomme JAMAIS le type (Art. 9 DSGVO)", async () => {
    alles(true);
    const { freigabeMeldungen } = await import("../freigabeMelden.js");
    const l = freigabeMeldungen({ alt, status: "geprueft", typ, maName: "Testperson A" });
    for (const n of l) expect(JSON.stringify(n)).not.toContain("Führerschein");
  });

  it("AN : rien hors du PASSAGE vers geprueft d'une pièce Pflicht", async () => {
    alles(true);
    const { freigabeMeldungen } = await import("../freigabeMelden.js");
    expect(freigabeMeldungen({ alt, status: "unklar", typ })).toEqual([]);
    expect(freigabeMeldungen({ alt, status: "geprueft", typ: { ...typ, pflicht: false } })).toEqual([]);
    expect(freigabeMeldungen({ alt: { ...alt, pruefung: { status: "geprueft" } }, status: "geprueft", typ })).toEqual([]);
    expect(freigabeMeldungen({ alt: { id: "d9" }, status: "geprueft", typ })).toEqual([]);
    expect(freigabeMeldungen({})).toEqual([]);
  });
});

// ---------------------------------------------------------------- ④ AV-23
describe("④ AV-23 : J-7 sonne « hoch », J-30 reste « wichtig »", () => {
  const lot = () => ([
    { id: "ablauf:d1:30", typ: "dokument_ablauf", prioritaet: "wichtig" },
    { id: "ablauf:d2:14", typ: "dokument_ablauf", prioritaet: "wichtig" },
    { id: "ablauf:d3:7", typ: "dokument_ablauf", prioritaet: "wichtig" },
    { id: "ablauf:d4:0", typ: "dokument_ablauf", prioritaet: "hoch" },
    { id: "ablauf:d5:3", typ: "dokument_ablauf", prioritaet: "normal" },
    { id: "andere:x:3", typ: "dokument_freigegeben", prioritaet: "wichtig" },
  ]);

  it("AUS : le lot ressort octet pour octet", async () => {
    const { ablaufPrioritaetSetzen } = await import("../ablaufPrioritaet.js");
    expect(ablaufPrioritaetSetzen(lot())).toEqual(lot());
  });

  it("AN : seuls les paliers ≤ 7 des cloches d'échéance « wichtig » montent", async () => {
    alles(true);
    const { ablaufPrioritaetSetzen } = await import("../ablaufPrioritaet.js");
    expect(ablaufPrioritaetSetzen(lot()).map((n) => n.prioritaet))
      .toEqual(["wichtig", "wichtig", "hoch", "hoch", "normal", "wichtig"]);
  });

  it("AN : le palier se lit dans l'id, et un id sans palier ne bouge pas", async () => {
    alles(true);
    const { ablaufStufeAusId, ablaufPrioritaetSetzen } = await import("../ablaufPrioritaet.js");
    expect(ablaufStufeAusId("ablauf:d1:30")).toBe(30);
    expect(ablaufStufeAusId("ablauf:d1:spaet")).toBe(null);
    expect(ablaufStufeAusId(null)).toBe(null);
    expect(ablaufPrioritaetSetzen([{ id: "ablauf:d1:spaet", typ: "dokument_ablauf", prioritaet: "wichtig" }])[0].prioritaet).toBe("wichtig");
    expect(ablaufPrioritaetSetzen(null)).toBe(null);
  });
});
