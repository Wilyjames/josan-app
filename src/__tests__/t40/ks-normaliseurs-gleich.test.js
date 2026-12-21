// ============================================================
//  T40 · étape 5 (M3.t40e5, 13.11.2026, OUI M4 …zv0x) — BANC D'ÉGALITÉ AVANT/APRÈS DES NORMALISEURS EXTRAITS.
//  Le vrai repository (son sGet servi par un monde inventé) = le module pur que l'edge importera, sur des mondes
//  justes, vides, absents et abîmés. Joué AVANT le remplacement des lignes chez le porteur (le module pur est une
//  copie : il doit dire pareil) puis APRÈS (le porteur l'importe : il doit toujours dire pareil).
// ============================================================
import { describe, it, expect, vi } from "vitest";

const h = vi.hoisted(() => ({ welt: new Map(), lesungen: [], karte: {}, fzZeilen: [], fzFehler: null, fzAnfrage: [] }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), backendFuer: (d) => (h.karte[d] === "tables" ? "tables" : "kv") }));
vi.mock("../../supabase.js", () => {
  const kette = (tab) => { const k = { _t: tab }; for (const m of ["select", "neq", "order", "eq", "in"]) k[m] = (...a) => { h.fzAnfrage.push([m, ...a]); return k; };
    k.then = (ok, nein) => Promise.resolve(h.fzFehler ? { data: null, error: { message: h.fzFehler } } : { data: JSON.parse(JSON.stringify(h.fzZeilen)), error: null }).then(ok, nein); return k; };
  return { supabase: { from: (t) => { h.fzAnfrage.push(["from", t]); return kette(t); }, auth: {} } };
});
vi.mock("../../lib/storage.js", async (orig) => {
  const m = await orig();
  const sGet = async (key, fb) => { h.lesungen.push(key); const v = h.welt.has(key) ? h.welt.get(key) : null; return v == null ? JSON.parse(JSON.stringify(fb ?? null)) : JSON.parse(JSON.stringify(v)); };
  return { ...m, sGet };
});

import { kraftstoffRepository, FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";
import { norm, leitstandAus, verbrauchRegelnAus, fahrzeugZeileAus, FAHRZEUG_SPALTEN, FAHRZEUG_AUSSER_DIENST } from "../../modules/kraftstoff/fuelreqRein.js";
import { FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { norm as fuhrNorm } from "../../modules/fuhrpark/fuhrparkRein.js";
import { listeFuerAnfrage } from "../../modules/fuhrpark/logic.js";

const FUELREQ = [
  ["absent", undefined],
  ["null", null],
  ["tableau", []],
  ["vide", {}],
  ["abîmé", { anfragen: "x", transaktionen: 3, belege: null, bewegungen: {}, konten: [], chats: "y", rueckzahlungen: 1 }],
  ["juste", {
    anfragen: [{ id: "a1", maId: "ma-1", status: "angenommen", schichtId: "KW41-2026_0_0_0", betragFreigegeben: 40 },
      { id: "a2", maId: "ma-2", status: "eingereicht" }, { id: "a3", maId: "ma-1", status: "angenommen", betragFreigegeben: 12 }],
    transaktionen: [{ id: "t1", anfrageId: "a1" }, { id: "t3", anfrageId: "a3" }],
    belege: [{ id: "b1", transaktionId: "t1" }, { id: "b3", transaktionId: "t3", geloescht: true, deletedAt: "2026-10-02" },
      { id: "b4", transaktionId: "t9", geloescht: true, deletedAt: "2026-10-05" }],
    rueckzahlungen: [{ anfrageId: "a1", status: "erledigt", erledigtAm: "2026-10-03" }, { anfrageId: "a1", status: "erledigt", erledigtAm: "2026-10-09" },
      { anfrageId: "a3", status: "offen" }, null],
    bewegungen: [{ id: "m1" }], konten: { "ma-1": 3 }, chats: [{ id: "c1" }], lohnabzuege: [{ id: "l1" }], belegverluste: [{ id: "v1" }],
    verbrauchRegeln: { schwelleProzent: 35, wegToleranzProzent: 0, wegToleranzVon: "K", wegToleranzAm: "2026-10-01", gesetztVon: "K", gesetztAm: "2026-10-01" },
  }],
  ["règles illisibles", { verbrauchRegeln: { schwelleProzent: "zehn", wegToleranzProzent: "zehn" } }],
  ["règles négatives", { verbrauchRegeln: { schwelleProzent: -5, wegToleranzProzent: -1 } }],
  ["règles nulles", { verbrauchRegeln: null }],
];

describe("T40 e5 · kraftstoff : repository = fuelreqRein (leitstand, verbrauchRegeln)", () => {
  for (const [name, roh] of FUELREQ) {
    it(`monde « ${name} »`, async () => {
      h.welt.clear(); if (roh !== undefined) h.welt.set(FUELREQ_KEY, roh);
      h.lesungen = [];
      const lt = await kraftstoffRepository.leitstand();
      const rg = await kraftstoffRepository.verbrauchRegeln();
      expect(h.lesungen.every((k) => k === FUELREQ_KEY)).toBe(true);
      const S = norm(roh === undefined ? null : JSON.parse(JSON.stringify(roh)));
      expect(leitstandAus(S)).toEqual(lt);
      expect(verbrauchRegelnAus(S)).toEqual(rg);
    });
  }
});

const FUHRPARK = [
  ["absent", undefined], ["vide", {}], ["tableau nu (seed P3)", [{ id: "f1", kennzeichen: "SP-XX 2", verbrauch: 7 }, { id: "f0", kennzeichen: "AA-XX 1", status: "stillgelegt" }]],
  ["juste", { fahrzeuge: [{ id: "f1", kennzeichen: "SP-XX 2", verbrauch: 7, mitarbeiterId: "ma-1", tuevBis: "2026-02-01" }, { id: "f2", kennzeichen: "KA-XX 3", typ: "transporter" }, null],
    einstellungen: { standardVerbrauch: 9 } }],
];
const ZEILEN = [
  { id: "u1", kennzeichen: "SP-XX 2", typ: "auto", verbrauch_l_100km: 6.5, status: "verfuegbar", aktueller_mitarbeiter_id: "uuid-1", tuev_bis: "2026-02-01" },
  { id: "u2", kennzeichen: "KA-XX 3", typ: "transporter", verbrauch_l_100km: null, status: "werkstatt", aktueller_mitarbeiter_id: null, tuev_bis: null },
];

describe("T40 e5 · fahrzeuge : repository = fuhrparkRein / fuelreqRein, selon read_from.kraftstoff", () => {
  for (const [name, roh] of FUHRPARK) {
    it(`kv, monde « ${name} »`, async () => {
      h.karte = {}; h.welt.clear(); if (roh !== undefined) h.welt.set(FUHRPARK_KEY, roh);
      const app = await kraftstoffRepository.fahrzeuge();
      const S = fuhrNorm(roh === undefined ? null : JSON.parse(JSON.stringify(roh)));
      expect(listeFuerAnfrage(S.fahrzeuge, S.einstellungen)).toEqual(app);
    });
  }
  it("tables : la projection et la forme des lignes", async () => {
    h.karte = { kraftstoff: "tables" }; h.fzZeilen = ZEILEN; h.fzFehler = null; h.fzAnfrage = [];
    const app = await kraftstoffRepository.fahrzeuge();
    expect(app).toEqual(ZEILEN.map(fahrzeugZeileAus));
    expect(h.fzAnfrage).toEqual([["from", "fahrzeuge"], ["select", FAHRZEUG_SPALTEN], ["neq", "status", FAHRZEUG_AUSSER_DIENST], ["order", "kennzeichen"]]);
  });
  it("tables en panne : l'app retombe sur le KV", async () => {
    h.karte = { kraftstoff: "tables" }; h.fzFehler = "boom"; h.welt.clear(); h.welt.set(FUHRPARK_KEY, FUHRPARK[3][1]);
    const app = await kraftstoffRepository.fahrzeuge();
    const S = fuhrNorm(JSON.parse(JSON.stringify(FUHRPARK[3][1])));
    expect(app).toEqual(listeFuerAnfrage(S.fahrzeuge, S.einstellungen));
    h.fzFehler = null; h.karte = {};
  });
});
