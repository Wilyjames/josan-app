// ============================================================
//  REPRISE 15.12 — bancs « à vérifier » des corrections 2 et 3 (REPRISE-COORDINATION-1215 §5), clé hotfix:machbarkeit_paar_1215
//  (lib/zwilling/paar1215.js, lib/zwilling/machbarkeit.js ; fiche docs/schalter/hotfix-machbarkeit-paar-1215.md).
//  Repères du concept V2, ch. 18 : R06, R42, R43 (logement nuit par nuit), R48 (stock).
//  Monde factice FIXE : Musterstadt, Auftrag A-MUSTER-42, nuits du lundi 12 au vendredi 16.10.2026 (lib/zwilling/__tests__/
//  _musterstadt-welt.js). Données inventées (erfunden) ; chaque nom finit en « Muster » ou « Beispiel ».
//  Valeurs d'or calculées à la main, écrites en clair à côté de chaque cas. UTC et Europe/Berlin.
//
//  ② NUITS / LITS — une nuit d'Auftrag est couverte par une réservation qui contient cette nuit d'hôtel : de l'arrivée au
//     départ, le départ exclu. Arrivée et départ d'un dossier : la règle de la maison (unterkunft/planFreigabe.js,
//     `naechteDesDossiers` + `aufenthaltDaten`) — « Tagschicht : Tage − 1 Nächte », « Nachtschicht : alle Nächte », un
//     `naechte` porté par le dossier gagne. Jamais plus que la fenêtre von–bis du dossier.
//     · R42 : une personne, 5 nuits ; une réservation valide d'une nuit → 1 nuit sur 5. Un séjour qui finit le jour de
//       l'arrivée (départ le 12) → aucune contribution : la nuit du 12 reste à traiter.
//     · R43 : une réservation annulée (zurückgenommen) est exclue : elle ne donne ni lit ni occupant.
//  ③ STOCK — R48 : deux lignes distinctes de 2 Funkgeräte, stock 2 → besoin 4, manque 2 ; la retransmission de la MÊME
//     ligne (même identifiant `id`) → besoin 2, aucun manque.
//  AUS : l'app d'aujourd'hui, à l'octet (empreinte des résultats complets, relevée sur la base 2cfbe7e8a3).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { MACHBARKEIT_PAAR_SCHALTER, UK_TEXT_1215 } from "../../lib/zwilling/paar1215.js";
import { machbarkeit, ZEILEN_STAND, MACHBARKEIT_TEXT } from "../../lib/zwilling/machbarkeit.js";
import { welt as musterstadt, NAECHTE } from "../../lib/zwilling/__tests__/_musterstadt-welt.js";

const karte = (an) => schalterLeserSetzen(() => (an ? { [MACHBARKEIT_PAAR_SCHALTER]: "an" } : {}));
afterEach(() => schalterLeserSetzen(null));

const [D12, D13, D14, D15, D16] = NAECHTE;   // les 5 nuits de l'Auftrag
// Une décision Unterkunft réservée (forme du dépôt unterkunft/repository.js), à Musterstadt.
const buchung = (id, wer, von, bis, extra = {}) => ({ id, baustelle: "Musterstadt", wahl: "unterkunft",
  angebotName: "Pension Beispiel", quelle: "Telefon", schritt: "gebucht", von, bis, mitarbeiterName: wer, ...extra });
// Le monde : `personen` demandées par nuit (une fonction 100 SI), les décisions données.
function welt(personen, entscheidungen) {
  const x = musterstadt();
  x.auftrag.funktionen = [{ code: "100", anzahl: personen }];
  x.unterkuenfte.entscheidungen = entscheidungen;
  return x;
}
const uk = (r) => r.zeilen.find((z) => z.art === "unterkunft");
const mat = (r) => r.zeilen.find((z) => z.art === "material");
const nacht = (z, iso) => z.naechte1215.find((n) => n.iso === iso);

// ---- ② les cas ----
const EINE_NACHT = buchung("e-1", "Carla Muster", D12, D12, { naechte: 1, nachtSchicht: true });   // la nuit du 12, seule
// Le séjour antérieur, fini le jour de l'arrivée (départ le 12), sous les trois formes que la maison écrit :
const VORHER = {
  mitNaechten: buchung("e-0", "Dirk Muster", "2026-10-08", D12, { naechte: 4 }),          // 08→12 : nuits 8, 9, 10, 11
  tagschicht: buchung("e-0", "Dirk Muster", "2026-10-08", D12, { nachtSchicht: false }),  // jours 8–12 : 5 − 1 = 4 nuits, départ le 12
  ohneAngabe: buchung("e-0", "Dirk Muster", "2026-10-08", D12),                            // ni nuits ni Nachtschicht : la maison lit « Tagschicht »
};
// Témoin de la frontière : en Nachtschicht, la dernière nuit EST le 12 (départ le 13) — elle compte.
const NACHTSCHICHT_BIS_12 = buchung("e-0", "Dirk Muster", "2026-10-08", D12, { nachtSchicht: true });
const STORNIERT = buchung("e-2", "Dirk Muster", D12, D16, { naechte: 5, nachtSchicht: true, zurueckgenommen: true, ruecknahmeGrund: "storniert (erfunden)" });
const ALLE_NAECHTE = buchung("e-1", "Carla Muster", D12, D16, { naechte: 5, nachtSchicht: true });

describe("② R42 — une personne, cinq nuits : une réservation d'une nuit", () => {
  it("AN : 1 nuit couverte sur 5 (le 12) ; 4 nuits à traiter ; l'arrivée couverte, le départ non", () => {
    karte(true);
    const z = uk(machbarkeit(welt(1, [EINE_NACHT])));
    expect(z.status).toBe(ZEILEN_STAND.LUECKE);
    expect(z.text).toBe(UK_TEXT_1215.TEILWEISE);
    expect([z.gedeckteNaechte, z.naechteGesamt]).toEqual([1, 5]);
    expect(z.fehlendeNaechte).toEqual([D13, D14, D15, D16]);
    expect(z.anreise).toEqual({ iso: D12, gedeckt: true });
    expect(z.abreise).toEqual({ iso: D16, gedeckt: false });
    expect(nacht(z, D12)).toEqual({ iso: D12, betten: 1, benoetigt: 1, belegt: ["Carla Muster"], fehlt: 0, gedeckt: true });
    expect(nacht(z, D13)).toEqual({ iso: D13, betten: 0, benoetigt: 1, belegt: [], fehlt: 1, gedeckt: false });
  });
});

describe("② R42 — un séjour qui finit le jour de l'arrivée ne compte pas cette nuit-là", () => {
  for (const [form, e] of Object.entries(VORHER)) {
    it(`AN (${form}) : aucune contribution — 0 nuit sur 5, la nuit du 12 reste à traiter`, () => {
      karte(true);
      const z = uk(machbarkeit(welt(1, [e])));
      expect(z.status).toBe(ZEILEN_STAND.LUECKE);
      expect([z.gedeckteNaechte, z.naechteGesamt]).toEqual([0, 5]);
      expect(z.fehlendeNaechte).toEqual([D12, D13, D14, D15, D16]);
      expect(z.anreise).toEqual({ iso: D12, gedeckt: false });
      expect(nacht(z, D12)).toEqual({ iso: D12, betten: 0, benoetigt: 1, belegt: [], fehlt: 1, gedeckt: false });
      expect(z.text).toBe(UK_TEXT_1215.KEINE);   // pas « nur für einen Teil der Nächte » : aucune nuit n'est réservée
    });
  }
  it("AN : avec la réservation d'une nuit en plus → toujours 1 nuit sur 5, 1 lit le 12, un seul occupant", () => {
    karte(true);
    for (const e of Object.values(VORHER)) {
      const z = uk(machbarkeit(welt(1, [EINE_NACHT, e])));
      expect([z.gedeckteNaechte, z.fehlendeNaechte.length]).toEqual([1, 4]);
      expect(nacht(z, D12)).toEqual({ iso: D12, betten: 1, benoetigt: 1, belegt: ["Carla Muster"], fehlt: 0, gedeckt: true });
    }
  });
  it("témoin de la frontière : en Nachtschicht, la dernière nuit du séjour EST le 12 (départ le 13) → elle compte", () => {
    karte(true);
    const z = uk(machbarkeit(welt(1, [NACHTSCHICHT_BIS_12])));
    expect([z.gedeckteNaechte, z.fehlendeNaechte]).toEqual([1, [D13, D14, D15, D16]]);
    expect(nacht(z, D12)).toMatchObject({ betten: 1, belegt: ["Dirk Muster"], gedeckt: true });
  });
  it("l'écran (sous la clé) : « 0 von 5 Nächten gebucht », « 5 Nächte offen », « Anreise …: nicht gebucht »", async () => {
    karte(true);
    const { UkNaechte1215 } = await import("../../modules/projekte/machbarkeitPaar1215.jsx");
    const html = renderToStaticMarkup(h(UkNaechte1215, { z: uk(machbarkeit(welt(1, [VORHER.tagschicht]))) }));
    expect(html).toContain("0 von 5 Nächten gebucht");
    expect(html).toContain("5 Nächte offen");
    expect(html).toMatch(/Anreise [^:]+: nicht gebucht/);
  });
  it("AUS (aujourd'hui) : le séjour antérieur vaut « Unterkunft gebucht », gedeckt — inchangé", () => {
    karte(false);
    const z = uk(machbarkeit(welt(1, [VORHER.mitNaechten])));
    expect([z.status, z.text, "naechte1215" in z]).toEqual([ZEILEN_STAND.GEDECKT, MACHBARKEIT_TEXT.UK_GEBUCHT, false]);
  });
});

describe("② R43 — une réservation annulée est exclue", () => {
  it("AN : deux personnes, une réservation valide et une annulée sur les 5 nuits → 1 lit pour 2 chaque nuit, un seul occupant", () => {
    karte(true);
    const z = uk(machbarkeit(welt(2, [ALLE_NAECHTE, STORNIERT])));
    expect(z.status).toBe(ZEILEN_STAND.ZU_BESTAETIGEN);
    expect(z.text).toBe(UK_TEXT_1215.ALLE_NAECHTE_BETTEN);
    expect(z.fehlendeNaechte).toEqual([]);
    expect(z.zuWenigBetten).toEqual(NAECHTE);
    for (const iso of NAECHTE) expect(nacht(z, iso)).toEqual({ iso, betten: 1, benoetigt: 2, belegt: ["Carla Muster"], fehlt: 1, gedeckt: true });
  });
  it("AN et AUS : l'annulée seule ne réserve rien — « Kein Angebot erfasst », Lücke, aucune nuit comptée", () => {
    for (const an of [true, false]) {
      karte(an);
      const z = uk(machbarkeit(welt(1, [STORNIERT])));
      expect([z.status, z.text, z.angebot, "naechte1215" in z], String(an)).toEqual([ZEILEN_STAND.LUECKE, MACHBARKEIT_TEXT.UK_KEIN, null, false]);
    }
  });
});

// ---- ③ le stock ----
const mitMaterial = (zeilen) => { const x = musterstadt(); x.weeks[0].blocks[0].mat = []; x.auftrag.material = zeilen; return x; };   // stock 2, rien ailleurs
const ZWEI_ZEILEN = [{ id: "z-1", name: "Funkgerät", menge: 2 }, { id: "z-2", name: "Funkgerät", menge: 2 }];
const WIEDERHOLT = [{ id: "z-1", name: "Funkgerät", menge: 2 }, { id: "z-1", name: "Funkgerät", menge: 2 }];

describe("③ R48 — le stock : deux demandes contre une retransmission", () => {
  it("AN, témoin : deux lignes distinctes de 2 pour un stock de 2 → besoin 4, manque 2 chaque nuit", () => {
    karte(true);
    const m = mat(machbarkeit(mitMaterial(ZWEI_ZEILEN)));
    expect(m.status).toBe(ZEILEN_STAND.LUECKE);
    expect(m.positionen).toHaveLength(1);
    expect(m.positionen[0]).toMatchObject({ name: "Funkgerät", menge: 4, zusammengefasst: 2, bestand: 2, defekt: 0 });
    expect(m.positionen[0].naechte.map((n) => [n.iso, n.frei, n.reicht, n.fehlt])).toEqual(NAECHTE.map((iso) => [iso, 2, false, 2]));
    expect(m.text).toBe("4 gebraucht, 2 frei — 2 fehlen (je Nacht)");
  });
  it("AN : la retransmission de la même ligne (même identifiant) → besoin 2, aucun manque", () => {
    karte(true);
    const m = mat(machbarkeit(mitMaterial(WIEDERHOLT)));
    expect(m.status).toBe(ZEILEN_STAND.GEDECKT);
    expect(m.text).toBe(MACHBARKEIT_TEXT.MAT_FREI);
    expect(m.positionen).toHaveLength(1);
    expect(m.positionen[0]).toMatchObject({ name: "Funkgerät", menge: 2, status: "frei" });
    expect("zusammengefasst" in m.positionen[0]).toBe(false);
    expect(m.positionen[0].naechte.map((n) => [n.iso, n.frei, n.reicht, n.fehlt])).toEqual(NAECHTE.map((iso) => [iso, 2, true, 0]));
  });
  it("AN : la même ligne renvoyée avec une autre quantité est UNE ligne — la dernière transmise fait foi (3 → manque 1)", () => {
    karte(true);
    const m = mat(machbarkeit(mitMaterial([{ id: "z-1", name: "Funkgerät", menge: 2 }, { id: "z-1", name: "Funkgerät", menge: 3 }])));
    expect(m.positionen[0]).toMatchObject({ menge: 3 });
    expect(m.positionen[0].naechte.every((n) => n.fehlt === 1)).toBe(true);
    expect(m.text).toBe("3 gebraucht, 2 frei — 1 fehlt (je Nacht)");
  });
  it("AN : retransmission + une ligne distincte → besoin 4 (2 + 2), manque 2", () => {
    karte(true);
    const m = mat(machbarkeit(mitMaterial([...WIEDERHOLT, { id: "z-2", name: "Funkgerät", menge: 2 }])));
    expect(m.positionen[0]).toMatchObject({ menge: 4, zusammengefasst: 2 });
    expect(m.positionen[0].naechte.every((n) => n.fehlt === 2)).toBe(true);
  });
  it("AUS (aujourd'hui) : chaque ligne contre le même stock → « Material in allen Nächten verfügbar », les deux cas", () => {
    karte(false);
    for (const l of [ZWEI_ZEILEN, WIEDERHOLT]) {
      const m = mat(machbarkeit(mitMaterial(l)));
      expect([m.status, m.text, m.positionen.length]).toEqual([ZEILEN_STAND.GEDECKT, MACHBARKEIT_TEXT.MAT_FREI, 2]);
    }
  });
});

// ---- AUS à l'octet ----
const FAELLE = () => [
  welt(1, [EINE_NACHT]), ...Object.values(VORHER).map((e) => welt(1, [e])), ...Object.values(VORHER).map((e) => welt(1, [EINE_NACHT, e])),
  welt(1, [NACHTSCHICHT_BIS_12]), welt(2, [ALLE_NAECHTE, STORNIERT]), welt(1, [STORNIERT]),
  mitMaterial(ZWEI_ZEILEN), mitMaterial(WIEDERHOLT), mitMaterial([...WIEDERHOLT, { id: "z-2", name: "Funkgerät", menge: 2 }]),
];
const md5 = (s) => createHash("md5").update(s).digest("hex");
// Relevée sur la base 2cfbe7e8a3 (clé absente), par fuseau : le lundi du monde est une heure locale.
const AUS_EMPREINTE = { UTC: "cbd266c03b14bd12b67301a77dcda73a", "Europe/Berlin": "b6dbd0790722e192e3f519d670387357" };

describe("AUS = l'app d'aujourd'hui, à l'octet", () => {
  it(`les ${FAELLE().length} cas : résultat complet de machbarkeit() identique à la base (empreinte md5, ${process.env.TZ})`, () => {
    karte(false);
    const aus = JSON.stringify(FAELLE().map((w) => machbarkeit(w)));
    schalterLeserSetzen(() => ({ [MACHBARKEIT_PAAR_SCHALTER]: "aus" }));
    expect(JSON.stringify(FAELLE().map((w) => machbarkeit(w)))).toBe(aus);
    expect(Object.keys(AUS_EMPREINTE)).toContain(process.env.TZ);
    expect(md5(aus)).toBe(AUS_EMPREINTE[process.env.TZ]);
  });
});
