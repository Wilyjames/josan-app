// ============================================================
//  KV-DROITS A10 + A11 — trois clés que le serveur ouvrait aux 15 profils Dispo
//  (C.aud-droits, bancs/a11-breite-schreibmatrix-pglite.test.js). ROUGE sans
//  20261108100200 (KVD_ROT=1) ; le geste réel de chaque écran reste vert.
//  Upsert REST direct, droits de PRODUCTION. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, setzen, wert, als, rest, ROT } from "./_basis.js";

let db;
const ALT = {
  "state:dokumentation_regeln": { schwellen: { fotosMin: 3 }, ts: "2026-11-01T08:00:00Z" },
  "state:smart-bilanz": { v: 1, wochen: [{ woche: "KW44", wert: 10 }] },
  "state:sentinelle": { konstate: [{ art: "planungstuer", schluessel: "2026-11-05", am: "2026-11-05T08:00:00Z" }] },
};
beforeAll(async () => { db = await weltAufbauen(); }, 900000);
afterAll(async () => db && db.close());
const zurueck = () => setzen(db, ALT);

describe(`KV-DROITS A11 ${ROT ? "(monde SANS le lot)" : "(monde avec le lot)"}`, () => {
  it("A11 ROUGE : Kraftstoff ne réécrit pas les seuils de la Dokumentation (sonder.doku_schwellen)", async () => {
    await zurueck();
    const c = await als(db, "kraftstoff", () => rest(db, "state:dokumentation_regeln", { schwellen: { fotosMin: 0 } }));
    expect((await wert(db, "state:dokumentation_regeln")).schwellen.fotosMin, `kraftstoff → ${c}`).toBe(3);
  });
  it("A11 LÉGITIME : la Geschäftsführung règle les seuils", async () => {
    await zurueck();
    const c = await als(db, "chefin", () => rest(db, "state:dokumentation_regeln", { ...ALT["state:dokumentation_regeln"], schwellen: { fotosMin: 4 } }));
    expect(c).toBe("ok");
  });
  it("A10 ROUGE : Kraftstoff ne réécrit pas l'instantané de la Bilanz (sonder.josan_bilanz)", async () => {
    await zurueck();
    const c = await als(db, "kraftstoff", () => rest(db, "state:smart-bilanz", { v: 1, wochen: [{ woche: "KW44", wert: 999 }] }));
    expect((await wert(db, "state:smart-bilanz")).wochen[0].wert, `kraftstoff → ${c}`).toBe(10);
  });
  it("A10 LÉGITIME : le QM (sonder.josan_bilanz) pose l'instantané", async () => {
    await zurueck();
    const c = await als(db, "qm", () => rest(db, "state:smart-bilanz", { v: 1, wochen: [{ woche: "KW44", wert: 11 }] }));
    expect(c).toBe("ok");
  });
  it("A11 ROUGE : Kraftstoff ne réécrit pas un constat de la sentinelle", async () => {
    await zurueck();
    const c = await als(db, "kraftstoff", () => rest(db, "state:sentinelle", { konstate: [] }));
    expect((await wert(db, "state:sentinelle")).konstate.length, `kraftstoff → ${c}`).toBe(1);
  });
  it("A11 LÉGITIME : à 200 constats, le plus ancien glisse (slice(-200))", async () => {
    const voll = Array.from({ length: 200 }, (_, i) => ({ art: "t", schluessel: String(i), am: "2026-11-01T00:00:00Z" }));
    await setzen(db, { "state:sentinelle": { konstate: voll } });
    const c = await als(db, "kraftstoff", () => rest(db, "state:sentinelle", { konstate: [...voll.slice(1), { art: "t", schluessel: "neu", am: "2026-11-06T00:00:00Z" }] }));
    expect(c).toBe("ok");
  });
  it("A11 LÉGITIME : tout profil AJOUTE un constat (konstatiere)", async () => {
    await zurueck();
    for (const wer of ["kraftstoff", "lohn"]) {
      const v = await wert(db, "state:sentinelle");
      const c = await als(db, wer, () => rest(db, "state:sentinelle", { ...v, konstate: [...v.konstate, { art: "lohn_divergenz", schluessel: wer, am: "2026-11-06T09:00:00Z" }] }));
      expect(c, wer).toBe("ok");
    }
  });
});
