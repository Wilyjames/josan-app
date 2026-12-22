// §7.8 « Éviter le double retrait » pour le LIT et le matériel à numéro d'inventaire — fix:v2_bett_doppelabzug_1222 (C2-LUECKEN-A, 22.12.2026).
// Le chemin entier : gesamtPruefen (le moteur que l'app appelle, équipe affectée → occupants) → bettenPruefen ; et l'écran Team
// (naechteJePerson). Données fictives : P1, Haus 1.
import { describe, it, expect, afterEach } from "vitest";
import { bettenPruefen } from "../betten.js";
import { V2_BETT_DOPPELABZUG_1222, koepfeEinmal, ueberbelegt } from "../bettAbzug1222.js";
import { gesamtPruefen } from "../../szenario/gesamt.js";
import { inventarDomaene } from "../../szenario/modellRessourcen.js";
import { naechteJePerson } from "../../teamUnterkunft1219/naechteJePerson.js";
import { tagSegment } from "../../kern/index.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const karte = (wert) => schalterLeserSetzen(() => (wert === undefined ? {} : { [V2_BETT_DOPPELABZUG_1222]: wert }));
afterEach(() => schalterLeserSetzen(null));
const N = "2026-12-15";
const haus = (belegungen, plaetze = 2, plus = {}) => ({ id: "H1", name: "Haus 1", plaetze, status: "Aktiv", belegungen, ...plus });
const bel = (id, maId, plus = {}) => ({ id, ...(maId ? { maId } : {}), von: N, bis: N, ...plus });
const bedarf = (engagementId, ...ids) => ({ engagementId, naechte: [N], personen: ids.map((personId) => ({ personId })) });
const pruefe = (bedarfe, unterkuenfte) => { const r = bettenPruefen({ bedarfe, unterkuenfte }); return { ...Object.fromEntries(r.verdikte.map((v) => [v.engagementId, v])), alle: r }; };
const codes = (v) => v.gruende.map((g) => g.code);

/** Chaque défaut : [nom, besoins, maisons, contrôle AUS (le compte d'avant), contrôle AN]. */
const FAELLE = [
  ["même personne sur A et B la même nuit, un seul lit libre : il vaut pour les deux",
    [bedarf("A", "P1"), bedarf("B", "P1")], [haus([], 1)],
    (r) => expect(r.B.personenNaechte).toMatchObject({ kapazitaet: 0, fehlt: 1 }),
    (r) => { expect(r.A.personenNaechte.kapazitaet).toBe(1); expect(r.B.personenNaechte).toMatchObject({ kapazitaet: 1, fehlt: 0 }); }],
  ["deux Belegungen de la même tête : un lit pris, l'autre reste libre",
    [bedarf("A", "P2")], [haus([bel("1", "P1"), bel("2", "P1", { bett: "B1" })])],
    (r) => expect(r.A.personenNaechte.fehlt).toBe(1),
    (r) => expect(r.A.personenNaechte).toMatchObject({ kapazitaet: 1, fehlt: 0 })],
  ["trois personnes nommées, deux lits, aucun lit nommé : personne n'est prouvé",
    [bedarf("A", "P1", "P2", "P3")], [haus([bel("1", "P1"), bel("2", "P2"), bel("3", "P3")])],
    (r) => { expect(r.A.zustand).toBe("bereit"); expect(r.A.personenNaechte.nachgewiesen).toBe(3); },
    (r) => { expect(r.A.zustand).toBe("zu_bestaetigen"); expect(r.A.personenNaechte.nachgewiesen).toBe(0); expect(r.alle.zuteilungen).toEqual([]);
      expect(r.A.gruende.find((g) => g.code === "BETT_UEBERBELEGT").text).toBe("Mehr Personen als Betten eingetragen — Abgleich nötig: Haus 1 · 3 Personen, 2 Betten · 15.12.2026"); }],
  ["la même personne dans deux maisons : pas « bereit », et aucun troisième lit retiré",
    [bedarf("A", "P1"), bedarf("B", "P9")], [haus([bel("1", "P1")], 1), haus([bel("2", "P1")], 2, { id: "H2", name: "Haus 2" })],
    (r) => expect(r.A.zustand).toBe("bereit"),
    (r) => { expect(r.A.zustand).toBe("zu_bestaetigen"); expect(codes(r.A)).toContain("BETT_ABGLEICH"); expect(r.B.personenNaechte.kapazitaet).toBe(1); }],
  ["Belegung au statut « Storniert » : elle ne tient aucun lit",
    [bedarf("A", "P2")], [haus([bel("1", "P1", { status: "Storniert" })], 1)],
    (r) => expect(r.A.personenNaechte.fehlt).toBe(1),
    (r) => expect(r.A.personenNaechte).toMatchObject({ kapazitaet: 1, fehlt: 0 })],
];

describe("§7.8 · le même lit jamais retiré deux fois", () => {
  for (const [nom, bedarfe, haeuser, aus, an] of FAELLE) {
    it(`AN : ${nom}`, () => { karte("an"); an(pruefe(bedarfe, haeuser)); });
    it(`AUS : ${nom} → le compte d'avant, le même pour absente, « aus » et sans carte`, () => {
      karte(undefined); const a = pruefe(bedarfe, haeuser); aus(a);
      karte("aus"); const b = pruefe(bedarfe, haeuser);
      schalterLeserSetzen(null); const c = pruefe(bedarfe, haeuser);
      expect(JSON.stringify(b)).toBe(JSON.stringify(a)); expect(JSON.stringify(c)).toBe(JSON.stringify(a));
    });
  }
  it("AN : un lit nommé reste prouvé même dans une maison trop pleine ; ceux sans lit nommé non", () => {
    karte("an");
    const r = pruefe([bedarf("A", "P1", "P2", "P3")], [haus([bel("1", "P1", { bett: "B1" }), bel("2", "P2"), bel("3", "P3")])]);
    expect(r.A.naechte[0].personen.map((p) => p.art)).toEqual(["nachgewiesen", "doppelt", "doppelt"]);
  });
  it("AN : réservation sans nom ni Baustelle alors qu'un lit manque : comptée (prudent) et « Abgleich nötig »", () => {
    karte("an");
    const r = pruefe([bedarf("A", "P1")], [haus([bel("1", null)], 1)]);
    expect(r.A.personenNaechte.fehlt).toBe(1); expect(codes(r.A)).toContain("BETT_OHNE_NAMEN");
  });
  it("AN : nombre de lits inconnu (0) → rien n'est jugé trop plein ; deux personnes anonymes ne sont jamais rapprochées", () => {
    karte("an");
    expect(ueberbelegt(haus([], 0), [bel("1", "P1"), bel("2", "P2")]).zuViele.size).toBe(0);
    const r = pruefe([{ engagementId: "A", naechte: [N], anzahl: 1 }, { engagementId: "B", naechte: [N], anzahl: 1 }], [haus([], 1)]);
    expect(r.B.personenNaechte.fehlt).toBe(1);
    expect(koepfeEinmal([bel("1", null), bel("2", null), bel("3", "P1"), bel("4", "P1")]).belegt).toBe(3);
  });
  it("AN : trois recalculs = le même résultat (le provisoire est remplacé, jamais ajouté) ; un cas sans défaut ne change pas", () => {
    const normal = () => pruefe([bedarf("A", "P1"), bedarf("B", "P2")], [haus([bel("1", "P1")])]);
    karte(undefined); const vorher = JSON.stringify(normal());
    karte("an"); for (let i = 0; i < 3; i += 1) expect(JSON.stringify(normal())).toBe(vorher);
  });
  it("de bout en bout (gesamtPruefen) : P1 travaille sur A le 15 et sur B dans la même nuit, un lit libre → aucun lit manquant", () => {
    const s = tagSegment(N), mitte = s.von + 720;
    const e = (id, von, bis) => ({ engagementId: id, baustelle: id, segment: { von, bis }, posten: [], bett: { naechte: [N], personen: [{ personId: "P1" }] } });
    const lauf = () => gesamtPruefen({ engagements: [e("A", s.von, mitte), e("B", mitte, s.bis)], personal: { ressourcen: [], zuteilungen: [], quellen: {} }, betten: { unterkuenfte: [haus([], 1)] } })
      .betten.verdikte.map((v) => v.personenNaechte.fehlt);
    karte(undefined); expect(lauf()).toEqual([0, 1]);
    karte("an"); expect(lauf()).toEqual([0, 0]);
  });
  it("écran Team : trois personnes pour deux lits → « doppelt », jamais « nachgewiesen » ; AUS : comme hier", () => {
    const e = { team: ["P1", "P2", "P3"].map((id) => ({ id, name: id })), naechte: [N], unterkuenfte: [haus([bel("1", "P1"), bel("2", "P2"), bel("3", "P3")])], akteur: "chefin" };
    karte(undefined); expect(naechteJePerson(e).nachgewiesen).toBe(naechteJePerson(e).soll);
    karte("an"); const r = naechteJePerson(e);
    expect(r.nachgewiesen).toBe(0); expect(r.doppelt).toBe(r.soll); expect(r.personen[0].zellen[0].warum).toBe("mehr Personen als Betten");
  });
});

describe("§7.8 · matériel à numéro d'inventaire : une seule fois (déjà tenu, prouvé ici)", () => {
  const S = tagSegment(N), seg = (a, b) => ({ von: S.von + a * 60, bis: S.von + b * 60 });
  const frage = (engagementId, segment) => ({ engagementId, baustelle: "A", segment, inventar: [{ artikel: "Funkgerät", anzahl: 1 }] });
  const einheit = { inventarNr: "INV-1", artikel: "Funkgerät", zustand: "bereit", ort: "A" };
  it("deux chantiers aux mêmes heures : un seul prend INV-1 ; aux heures suivantes : les deux ; l'entrée n'est pas modifiée", () => {
    const modell = { inventar: [einheit, { ...einheit }] };   // la même unité retransmise
    const zugleich = inventarDomaene([frage("E1", seg(6, 14)), frage("E2", seg(10, 18))], modell);
    expect([zugleich.get("E1").gewaehlt, zugleich.get("E2").gewaehlt]).toEqual([["INV-1"], []]);
    expect(zugleich.get("E2").zustand).toBe("nicht_moeglich");
    const nacheinander = inventarDomaene([frage("E1", seg(6, 10)), frage("E2", seg(10, 14))], modell);
    expect(nacheinander.get("E2").gewaehlt).toEqual(["INV-1"]);
    expect(modell.inventar[0]).toEqual(einheit);
  });
});
