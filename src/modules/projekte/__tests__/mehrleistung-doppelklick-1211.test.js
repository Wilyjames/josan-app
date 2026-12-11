// ============================================================
//  rot-q (11.12.2026) — NACHTRAG TERRAIN : LE DEUXIÈME CLIC NE RÉÉCRIT NI NE RETRACE.
//  src/modules/projekte/nachtragTerrainRepository.js (M3-NT 1b269350b1, interrupteur
//  projekte:nachtrag_terrain_1208, AN en production). Trois faiblesses relevées par les fiches
//  LAUF 4 (e3adfb442f, scripts/v10/lauf4/kontrollen.mjs) :
//   ① mehrleistungUebernehmen, même Nachtrag : la ligne mehrleistung_uebernommen s'écrivait deux fois ;
//   ② mehrleistungUebernehmen, AUTRE Nachtrag : le lien était écrasé sans regarder le statut ;
//   ③ nachtragNachweisErgaenzen, même saisie : le Nachtrag était réécrit et la ligne retracée.
//  ROUGE sur 589f294c12 (①②③), VERT avec le correctif. ④ AUS : chaque porte refuse comme avant.
//  DONNÉES INVENTÉES, aucune production.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const spur = vi.hoisted(() => ({ log: [], sets: [] }));
vi.mock("../../../lib/verlauf.js", async (orig) => {
  const m = await orig();
  return { ...m, logEreignis: (e) => { spur.log.push(e && e.aktion); return m.logEreignis(e); } };
});
vi.mock("../../../lib/storage.js", async (orig) => {
  const m = await orig();
  return { ...m, sSet: (k, v, ...rest) => { spur.sets.push(k); return m.sSet(k, v, ...rest); } };
});

import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { nachtragTerrainRepository as r, TERRAIN_AUS } from "../nachtragTerrainRepository.js";
import { MEHRLEISTUNG_KEY } from "../nachtragTerrain.js";
import { NACHTRAG_KEY } from "../logic.js";

const S = "projekte:nachtrag_terrain_1208";
const zaehle = (a) => spur.log.filter((x) => x === a).length;
const schreibt = (k) => spur.sets.filter((x) => x === k).length;
const nullen = () => { spur.log.length = 0; spur.sets.length = 0; };

const ML = { id: "ml-1", status: "gemeldet", menge: 2, einheit: "h", beschreibung: "Absperrung nachgesetzt (erfunden)", baustelle: "B (erfunden)", projektId: "P-77" };
const NT = (id, nr) => ({ id, nr, projektId: "P-77", status: "erfasst", betrag: 0, dateien: [], einsaetze: [], lnIds: [] });

beforeEach(async () => {
  setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _readFromFuerBank({ [S]: "an" });
  setVerlaufAkteur({ drole: "projektmanager", name: "PM (erfunden)" });
  MEM[MEHRLEISTUNG_KEY] = [{ ...ML }];
  MEM[NACHTRAG_KEY] = [NT("n-1", "N-001"), NT("n-2", "N-002")];
  nullen();
});
afterEach(() => { _readFromFuerBank({}); setDemo(false); setVerlaufAkteur(null); });

describe("① mehrleistungUebernehmen, même Nachtrag : une écriture, une ligne", () => {
  it("le second clic rend la Mehrleistung (schonVorhanden) sans sSet ni ligne mehrleistung_uebernommen", async () => {
    const a = await r.mehrleistungUebernehmen("ml-1", { nachtragId: "n-1", nachtragNr: "N-001" }, "PM");
    expect(a).toMatchObject({ status: "uebernommen", nachtragId: "n-1", nachtragNr: "N-001" });
    expect(a.schonVorhanden).toBeUndefined();
    expect(zaehle("mehrleistung_uebernommen")).toBe(1);
    expect(schreibt(MEHRLEISTUNG_KEY)).toBe(1);
    const b = await r.mehrleistungUebernehmen("ml-1", { nachtragId: "n-1", nachtragNr: "N-001" }, "PM");
    expect(b).toMatchObject({ status: "uebernommen", nachtragId: "n-1", schonVorhanden: true, uebernommenTs: a.uebernommenTs });
    expect(zaehle("mehrleistung_uebernommen")).toBe(1);
    expect(schreibt(MEHRLEISTUNG_KEY)).toBe(1);
    expect(await sGet(MEHRLEISTUNG_KEY, [])).toEqual([a]);
  });
});

describe("② mehrleistungUebernehmen, AUTRE Nachtrag : refusé, et le refus dit pourquoi", () => {
  it("le lien à N-001 reste ; le refus nomme le Nachtrag ; rien n'est écrit ni tracé", async () => {
    const a = await r.mehrleistungUebernehmen("ml-1", { nachtragId: "n-1", nachtragNr: "N-001" }, "PM");
    nullen();
    await expect(r.mehrleistungUebernehmen("ml-1", { nachtragId: "n-2", nachtragNr: "N-002" }, "PM"))
      .rejects.toThrow("Diese Mehrleistung ist schon in den Nachtrag N-001 übernommen — sie kann nicht in einen zweiten Nachtrag übernommen werden");
    expect(spur.log).toEqual([]);
    expect(spur.sets).toEqual([]);
    expect(await sGet(MEHRLEISTUNG_KEY, [])).toEqual([a]);
  });
  it("une Mehrleistung « uebernommen » sans nachtragNr : le refus nomme l'id du Nachtrag", async () => {
    MEM[MEHRLEISTUNG_KEY] = [{ ...ML, status: "uebernommen", nachtragId: "n-9", nachtragNr: "" }];
    await expect(r.mehrleistungUebernehmen("ml-1", { nachtragId: "n-2" }, "PM")).rejects.toThrow(/schon in den Nachtrag n-9 übernommen/);
    expect(spur.sets).toEqual([]);
  });
  it("une Mehrleistung « gemeldet » se reprend comme avant (une écriture, une ligne)", async () => {
    const a = await r.mehrleistungUebernehmen("ml-1", { nachtragId: "n-2", nachtragNr: "N-002" }, "PM");
    expect(a).toMatchObject({ status: "uebernommen", nachtragId: "n-2" });
    expect(zaehle("mehrleistung_uebernommen")).toBe(1);
  });
});

describe("③ nachtragNachweisErgaenzen : même saisie = rien d'écrit ; saisie neuve = une écriture, une ligne", () => {
  it("le second clic identique : ok, unveraendert, ni sSet ni ligne nachtrag_nachweis_ergaenzt", async () => {
    setVerlaufAkteur({ drole: "lnb", name: "LNB (erfunden)" });
    const e = { id: "n-1", lnIds: ["23.11-29.11.26|2|3"], dateien: [{ dateiId: "d1", name: "ln.pdf" }], einsaetze: [] };
    const a = await r.nachtragNachweisErgaenzen(e, "LNB");
    expect(a.lnIds).toEqual(["23.11-29.11.26|2|3"]);
    expect(a.unveraendert).toBeUndefined();
    expect(zaehle("nachtrag_nachweis_ergaenzt")).toBe(1);
    expect(schreibt(NACHTRAG_KEY)).toBe(1);
    const vorher = JSON.stringify(await sGet(NACHTRAG_KEY, []));
    const b = await r.nachtragNachweisErgaenzen(e, "LNB");
    expect(b).toMatchObject({ id: "n-1", unveraendert: true, lnIds: a.lnIds, dateien: a.dateien });
    expect(zaehle("nachtrag_nachweis_ergaenzt")).toBe(1);
    expect(schreibt(NACHTRAG_KEY)).toBe(1);
    expect(JSON.stringify(await sGet(NACHTRAG_KEY, []))).toBe(vorher);
    // un sous-ensemble de ce qui est déjà là (rien de neuf) : pareil
    await r.nachtragNachweisErgaenzen({ id: "n-1", lnIds: ["23.11-29.11.26|2|3"] }, "LNB");
    expect(zaehle("nachtrag_nachweis_ergaenzt")).toBe(1);
    expect(schreibt(NACHTRAG_KEY)).toBe(1);
  });
  it("une saisie neuve : l'union, une écriture et une ligne de plus, comme avant", async () => {
    setVerlaufAkteur({ drole: "lnb", name: "LNB (erfunden)" });
    await r.nachtragNachweisErgaenzen({ id: "n-1", lnIds: ["LN-1"] }, "LNB");
    const b = await r.nachtragNachweisErgaenzen({ id: "n-1", lnIds: ["LN-1", "LN-2"], einsaetze: ["S-1"] }, "LNB");
    expect(b.lnIds).toEqual(["LN-1", "LN-2"]);
    expect(b.einsaetze).toEqual(["S-1"]);
    expect(b.unveraendert).toBeUndefined();
    expect(zaehle("nachtrag_nachweis_ergaenzt")).toBe(2);
    expect(schreibt(NACHTRAG_KEY)).toBe(2);
  });
  it("le refus d'un autre champ reste (la règle étroite juge toujours une vraie écriture)", async () => {
    setVerlaufAkteur({ drole: "lnb", name: "LNB (erfunden)" });
    await expect(r.nachtragNachweisErgaenzen({ id: "n-x", lnIds: ["LN-1"] }, "LNB")).rejects.toThrow("Nachtrag nicht gefunden");
    expect(spur.sets).toEqual([]);
  });
});

describe("④ AUS (interrupteur éteint) : inchangé — chaque porte refuse avant toute lecture", () => {
  it("les quatre portes refusent avec TERRAIN_AUS ; rien n'est écrit ni tracé", async () => {
    _readFromFuerBank({});
    const avant = JSON.stringify({ ml: MEM[MEHRLEISTUNG_KEY], nt: MEM[NACHTRAG_KEY] });
    await expect(r.mehrleistungUebernehmen("ml-1", { nachtragId: "n-1" }, "PM")).rejects.toThrow(TERRAIN_AUS);
    await expect(r.mehrleistungUebernehmen("ml-1", { nachtragId: "n-2" }, "PM")).rejects.toThrow(TERRAIN_AUS);
    await expect(r.nachtragNachweisErgaenzen({ id: "n-1", lnIds: [] }, "PM")).rejects.toThrow(TERRAIN_AUS);
    await expect(r.mehrleistungMelden({ menge: 1, einheit: "h", beschreibung: "x", baustelle: "B" }, "PM")).rejects.toThrow(TERRAIN_AUS);
    await expect(r.mehrleistungBestaetigen("n-1", "PM")).rejects.toThrow(TERRAIN_AUS);
    expect(spur.log).toEqual([]);
    expect(spur.sets).toEqual([]);
    expect(JSON.stringify({ ml: MEM[MEHRLEISTUNG_KEY], nt: MEM[NACHTRAG_KEY] })).toBe(avant);
  });
});
