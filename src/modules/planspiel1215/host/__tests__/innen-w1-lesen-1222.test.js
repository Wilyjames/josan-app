// C2-PS-INNEN-W1 · 22.12.2026 — les lectures neuves des sept domaines (planspiel:innen_modell_1222) : clé AUS = le même objet, rien lu ;
// aucune source inventée ; ni nom, ni motif d'absence ; les vraies règles de l'app (lib/schichtKern.js, lib/dokument/abgeleitet.js). Données inventées.
import { describe, it, expect, vi } from "vitest";
import { W1_LESEN, BEREICHE, W1_QUELLEN, bestaetigungenFlach, durchfuehrungFlach, innenW1Quellen, lnDigitalFlach, lnStaendeFlach } from "../innenW1Lesen1222.js";
import { wochenStatusOhnePaie } from "../../../../lib/schichtKern.js";
import { abgeleiteteLnIndex, abgeleiteterLn } from "../../../../lib/dokument/abgeleitet.js";
import { SCHREIB_BEREICHE, darfSchreiben } from "../../../../lib/roles.js";
import { namensSchluessel } from "../../../../lib/format.js";
import { modell as wochenplan } from "../../lesen/innen/modell1222/domaenen/wochenplan.js";

const leer = () => Array.from({ length: 7 }, () => ({}));
const tage = (o) => leer().map((_, d) => ({ uhrzeit: "", status: "", ...(o[d] || {}) }));
const zellen = (o) => leer().map((_, d) => ({ gemeldet: "", maId: "", funktion: "", ...(o[d] || {}) }));
const WEEKS = [{ tag: "w51", monday: "14.12.2026", blocks: [{
  titles: ["Gleis Nord", "Gleis Nord", "", "", "", "", ""], days: tage({ 0: { uhrzeit: "07:00-15:00", sid: "S0" }, 1: { uhrzeit: "07:00-15:00", sid: "S1" } }),
  pers: [{ perDay: zellen({ 0: { gemeldet: "Anna Muster", maId: "m1", funktion: "150 SA" }, 1: { gemeldet: "Anna Muster", maId: "m1", funktion: "150 SA" } }) }],
}] }];
const an = () => true, MO = "2026-12-14";

describe("aplatir, sans rien inventer", () => {
  it("bestaetigungen : une ligne par personne et jour, l'état de l'écran", () => {
    const r = bestaetigungenFlach(WEEKS, {}, {}, wochenStatusOhnePaie);
    expect(r.map((x) => [x.montag, x.bi, x.d, x.pi])).toEqual([[MO, 0, 0, 0], [MO, 0, 1, 0]]);
    expect(r.every((x) => typeof x.st === "string" && x.st)).toBe(true);
    expect(JSON.stringify(r)).not.toMatch(/Anna|Gleis/);
    expect(bestaetigungenFlach(null, {}, {}, wochenStatusOhnePaie)).toBeNull();
  });
  it("durchfuehrung : l'état, jamais le motif", () => {
    const roh = { [`w51_${namensSchluessel("Anna Muster")}`]: { schichten: { "b0:t0:p0": { st: "durchgefuehrt" }, "b0:t1:p0": { st: "nicht_durchgefuehrt", grund: "krank" } } } };
    const r = durchfuehrungFlach(WEEKS, roh);
    expect(r).toEqual([{ montag: MO, bi: 0, d: 0, pi: 0, st: "durchgefuehrt" }, { montag: MO, bi: 0, d: 1, pi: 0, st: "nicht_durchgefuehrt" }]);
    expect(durchfuehrungFlach(WEEKS, null)).toBeNull();
  });
  it("lnStaende : la clé « |box » n'est pas un jour ; la raison seulement avec l'écran LN ; une pièce qui ne compte pas est ignorée", () => {
    const roh = { "w51|0|0": { st: "abgelehnt", motiv: "unleserlich", by: "Bert Beispiel", fileName: "geheim.pdf", ts: "2026-12-15T10:00:00Z", zeitraum: { von: "2026-12-14", bis: "2026-12-15" } }, "w51|0|box": { von: "2026-12-14" }, "w99|0|0": { st: "hochgeladen" }, "w51|0|1": { st: "digital" } };
    const o = { zaehltNicht: (x) => x.st === "digital" };
    expect(lnStaendeFlach(WEEKS, roh, o)).toEqual([{ montag: MO, bi: 0, d: 0, st: "abgelehnt", von: "2026-12-14", bis: "2026-12-15", am: "2026-12-15", motivZu: true }]);   // la raison existe peut-être, elle n'est pas pour ce profil
    expect(lnStaendeFlach(WEEKS, roh, { ...o, mitMotiv: true })[0].motiv).toBe("unleserlich"); expect(lnStaendeFlach(WEEKS, roh, { ...o, mitMotiv: true })[0].motivZu).toBeUndefined();
    expect(JSON.stringify(lnStaendeFlach(WEEKS, roh, { mitMotiv: true }))).not.toMatch(/Bert|geheim/);
    const D = lnStaendeFlach(WEEKS, { "w51|0|0": { st: "akzeptiert", wer: "Bert Beispiel", fname: "nachweis.pdf", ts: "2026-12-15T10:00:00Z", pruefer: "Carla Probe", pruefTs: "2026-12-16T10:00:00Z" } }, { ...o, mitDatei: true })[0];
    expect(D).toMatchObject({ datei: "nachweis.pdf", eingereichtAm: "2026-12-15", pruefer: "Carla Probe", prueftAm: "2026-12-16" }); expect(JSON.stringify(D)).not.toMatch(/Bert/);
  });
  it("lnDigital : signé ou à signer, par la Schicht que la pièce porte", () => {
    const dok = [{ id: "d1", vorlage: "LNW-1", zustand: "unterschrieben", sids: ["S0"], unterschriften: [{}] }, { id: "d2", vorlage: "LNW-1", zustand: "entwurf", sids: ["S1"] }];
    expect(lnDigitalFlach(WEEKS, dok, { index: abgeleiteteLnIndex, zustand: abgeleiteterLn })).toEqual([{ montag: MO, bi: 0, d: 0, st: "unterschrieben" }, { montag: MO, bi: 0, d: 1, st: "abgeleitet" }]);
    expect(lnDigitalFlach(WEEKS, null, { index: abgeleiteteLnIndex, zustand: abgeleiteterLn })).toBeNull();
  });
});

describe("innenW1Quellen", () => {
  const basis = { weeks: WEEKS, mitarbeiter: [{ id: "m1", name: "Anna Muster" }] };
  const spione = () => Object.fromEntries(["bestaetigungen", "durchfuehrung", "lnStaende", "lnDigital", "sperren", "nachweise", "kontoMa", "projektStunden", "fotos", "rechnungsdateien", "unterschriftsdokumente", "personal", "rueckmeldungen", "lnAnfragen", "wege"].map((n) => [n, vi.fn(async () => [])]));
  const darf = async (p) => Object.fromEntries(BEREICHE.map((b) => [b, darfSchreiben(b, p, null)]));
  it("clé AUS, autre domaine ou aucun écran : le même objet, aucune lecture", async () => {
    for (const [d, o] of [["wochenplan", { an: () => false, rechte: ["plan"] }], ["finanzen", { an, rechte: ["plan"] }], ["wochenplan", { an, rechte: ["home"] }], ["wochenplan", { an: () => { throw new Error("x"); }, rechte: ["plan"] }]]) {
      const lesen = spione(), dd = vi.fn(darf);
      expect(await innenW1Quellen(d, basis, { ...o, lesen, darf: dd })).toBe(basis);
      expect(Object.values(lesen).some((f) => f.mock.calls.length) || dd.mock.calls.length > 0).toBe(false);
    }
  });
  it("AN : chaque domaine reçoit ses sources, une lecture tombée reste absente, une source déjà posée garde la main", async () => {
    for (const [d, namen] of Object.entries(W1_QUELLEN)) {
      const lesen = spione(); lesen.lnStaende = vi.fn(async () => { throw new Error("weg"); }); lesen.lnDigital = vi.fn(async () => null);
      const r = await innenW1Quellen(d, { ...basis, durchfuehrung: [{ x: 1 }] }, { an, rechte: ["plan", "berichte", "stamm", "projekte"], profil: "chefin", lesen, darf });
      expect(r.durchfuehrung).toEqual([{ x: 1 }]);
      expect(lesen.durchfuehrung).not.toHaveBeenCalled();
      expect("lnStaende" in r || "lnDigital" in r).toBe(false);
      for (const n of namen.filter((x) => !["durchfuehrung", "lnStaende", "lnDigital"].includes(x))) { expect(r[n], `${d}.${n}`).toEqual([]); expect(r.quellenAm[n]).toMatch(/^20/); }
      expect(r.darf.plan).toBe(true);
    }
    expect(basis.quellenAm).toBeUndefined();
  });
  it("les pièces de la Baustelle : une seule lecture du Datencenter, sans nom de fichier ; sans l'écran ou sorte non lue : null", async () => {
    const R = await import("../../../datencenter/logic.js"), { belegeAuszug } = await import("../innenW3Belege1222.js"), tag = WEEKS[0].tag;
    const q = { fotos: { [`${tag}|0`]: [{ id: "f1", fileId: "d1", name: "IMG_geheim.jpg", note: "privat", ts: "2026-12-14T10:00:00Z", von: "Anna Muster" }], "fremd|0": [{ id: "f2", fileId: "d2", name: "x" }] }, rechnungZuordnung: {}, ausgangsdokumente: [] };
    const laden = vi.fn(async (kategorien, o) => belegeAuszug(q, { R, kategorien, ...o, status: {}, kaputt: ["state:rechnungzuordnung"] })), b = { weeks: WEEKS };
    const l = (n, rechte = ["plan", "datencenter"]) => W1_LESEN[n](b, rechte, "einsatzleiter", laden);
    const f = await l("fotos"); expect(f).toHaveLength(1); expect(f[0]).toMatchObject({ id: "foto:f1", bi: 0, titel: null, datei: true, stand: "neu", urteil: null }); expect(f[0].montag).toMatch(/^\d{4}-\d\d-\d\d$/); expect(JSON.stringify(f)).not.toMatch(/geheim|privat|Anna/);
    expect(await l("rechnungsdateien")).toBeNull(); expect(await l("unterschriftsdokumente")).toEqual([]); expect(laden).toHaveBeenCalledTimes(1);
    expect(await l("fotos", ["plan"])).toBeNull();
  });
  it("chaque droit demandé existe dans roles.js", () => { for (const b of BEREICHE) expect(!!SCHREIB_BEREICHE[b], b).toBe(true); });
  it("bout à bout : le Wochenplan montre la Schicht avec sa Bestätigung lue", async () => {
    const lesen = { ...spione(), bestaetigungen: async (b) => bestaetigungenFlach(b.weeks, {}, {}, wochenStatusOhnePaie) };
    const g = await innenW1Quellen("wochenplan", basis, { an, rechte: ["plan"], profil: "chefin", lesen, darf });
    const M = wochenplan({ gelesen: g, heute: "2026-12-14", rechte: ["plan"], profil: "chefin" });
    expect(M.objekte).toHaveLength(2);
    expect(M.nichtGelesen).not.toContain("Bestätigungen");
  });
});
