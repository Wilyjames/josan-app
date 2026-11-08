// ============================================================
//  R3.2 « RLS-Felder » (28.10.2026) — migration 20261028020200 :
//  state:rechnungzuordnung. BANC D'ÉGALITÉ : les gestes de rechnungRepository
//  (bestaetigen, ablehnen, vorschlagWiederherstellen → ln ; zeitraumZuordnen,
//  aufheben → dateien) et de la duplication de Kasten (plan), profil par
//  profil. Hors de la matrice (dateien, ln) : refusé par la RLS de la clé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, lesen, upsert, aendern } from "./_ma-schreiben.js";
import { r32Base, PROFILE, ok, abgewiesen } from "./_r32.js";

const MIGRATION = "20261028020200_r32_feldprojektion_rechnungzuordnung.sql";
const R = () => ({
  "KW43|1": { nr: "R1", betrag: 100, bestaetigt: true, manuell: false, von: "LN-Management", ts: "t" },
  "KW43|2": { nr: "R2", betrag: 50, bestaetigt: true, manuell: false, von: "LN-Management", ts: "t" },
  "KW44|0": { nr: "R3", betrag: 10, bestaetigt: true, manuell: true, zeitraum: true, zr_von: "2026-10-01", zr_bis: "2026-10-31", von: "x", ts: "t" },
});
const ohne = (z, k) => { const n = { ...z }; delete n[k]; return n; };
const G = {
  bestaetigen: (z) => ({ ...z, "KW45|0": { nr: "R9", betrag: 7, bestaetigt: true, manuell: false, von: "LN-Management", ts: "t2" } }),
  ablehnen: (z) => ({ ...z, "KW43|2": { nr: "R2", betrag: 50, bestaetigt: false, abgelehnt: true, abgelehnt_grund: "falsch", abgelehnt_von: "x", abgelehnt_am: "t", von: "x", ts: "t" } }),
  wiederherstellen: (z) => ohne(z, "KW43|1"),
  zeitraumZuordnen: (z) => ({ ...z,
    "KW45|1": { nr: "R7", betrag: 70, bestaetigt: true, manuell: true, zeitraum: true, zr_von: "a", zr_bis: "b", von: "x", ts: "t" },
    "KW45|2": { nr: "R7", betrag: 70, bestaetigt: true, manuell: true, zeitraum: true, zr_von: "a", zr_bis: "b", von: "x", ts: "t" } }),
  anrZuordnen: (z) => ({ ...z, "KW43|1": { nr: "R8", betrag: 1, bestaetigt: true, manuell: true, anr: "A-1", von: "x", ts: "t" } }),
  aufheben: (z) => ohne(z, "KW44|0"),
  // duplication du Kasten 0 de KW43 : 1 → 2, 2 → 3
  dupReindex: (z) => ({ "KW43|2": z["KW43|1"], "KW43|3": z["KW43|2"], "KW44|0": z["KW44|0"] }),
  // hors de toute part
  vorschlagAlsDateien: (z) => ({ ...z, "KW46|0": { nr: "R5", betrag: 5, bestaetigt: true, manuell: false, von: "x", ts: "t" } }),
  betragAendern: (z) => ({ ...z, "KW43|1": { ...z["KW43|1"], betrag: 999 } }),
  zurueck: (z) => z,
};
const LN = ["master", "chefin", "lnb"];
const DATEIEN = ["master", "chefin", "teamleiter", "einsatzleiter", "lnb", "kraftstoff", "fuhrpark", "verwaltung", "lohn"];
const HALTEN = {
  bestaetigen: LN, ablehnen: LN, betragAendern: LN, vorschlagAlsDateien: LN,
  wiederherstellen: DATEIEN, aufheben: DATEIEN, zeitraumZuordnen: DATEIEN, anrZuordnen: DATEIEN,
  dupReindex: ["master", "chefin", "lnb", "einsatzleiter"],
  zurueck: DATEIEN,
};
// la part de dateien sans plan : aufheben retire N'IMPORTE QUELLE entrée — d'une
// réindexation, il ne reste que le retrait (la valeur décalée garde la base)
const TEIL = { dupReindex: Object.fromEntries(DATEIEN.filter((p) => !HALTEN.dupReindex.includes(p))
  .map((p) => [p, (z) => ohne(z, "KW43|1")])) };

let db;
beforeAll(async () => { db = await r32Base(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("state:rechnungzuordnung — chaque geste, chaque profil", () => {
  for (const [geste, halten] of Object.entries(HALTEN)) {
    for (const p of PROFILE) {
      const soll = halten.includes(p);
      const teil = TEIL[geste] && TEIL[geste][p];
      it(`${p} · ${geste} → ${soll ? "passe" : teil ? "projeté" : "refusé"}`, async () => {
        await setzen(db, "state:rechnungzuordnung", R());
        const r = await aendern(db, p, "state:rechnungzuordnung", G[geste]);
        if (teil) { ok(r, p); expect((await lesen(db, "state:rechnungzuordnung")).value).toEqual(teil(R())); return; }
        if (!soll) { abgewiesen(r, p); expect((await lesen(db, "state:rechnungzuordnung")).value).toEqual(R()); return; }
        ok(r, p);
        expect((await lesen(db, "state:rechnungzuordnung")).value).toEqual(G[geste](R()));
      });
    }
  }
});

describe("la projection : par entrée", () => {
  it("le Postfach rattache une période et, d'un instantané périmé, réécrit un Vorschlag : la période passe, le Vorschlag garde la base", async () => {
    await setzen(db, "state:rechnungzuordnung", G.ablehnen(R()));
    ok(await aendern(db, "verwaltung", "state:rechnungzuordnung", () => G.zeitraumZuordnen(R())), "verwaltung");
    expect((await lesen(db, "state:rechnungzuordnung")).value).toEqual(G.zeitraumZuordnen(G.ablehnen(R())));
  });
  it("le plan ne pose pas une entrée nouvelle sous couvert de réindexation", async () => {
    await setzen(db, "state:rechnungzuordnung", R());
    abgewiesen(await aendern(db, "einsatzleiter", "state:rechnungzuordnung",
      (z) => ({ ...z, "KW43|3": { ...z["KW43|2"], betrag: 1 } })), "einsatzleiter");
    abgewiesen(await aendern(db, "einsatzleiter", "state:rechnungzuordnung",
      (z) => ({ ...z, "KW47|3": z["KW43|2"] })), "einsatzleiter");
  });
  it("le plan ne déplace que vers le haut, ne retire rien (Inhaber 27.10.)", async () => {
    await setzen(db, "state:rechnungzuordnung", R());
    // descente (cascade) : refusée au Planer qui n'a que plan… l'Einsatzleiter tient aussi dateien (aufheben) :
    // seul le retrait passe, la valeur descendue garde la base
    ok(await aendern(db, "einsatzleiter", "state:rechnungzuordnung", (z) => ({ "KW43|0": z["KW43|1"], "KW43|1": z["KW43|2"], "KW44|0": z["KW44|0"] })), "einsatzleiter");
    expect((await lesen(db, "state:rechnungzuordnung")).value).toEqual({ "KW43|1": R()["KW43|1"], "KW44|0": R()["KW44|0"] });
  });
  it("Ganz-Ersetzen : le Postfach vide la carte (aufheben de tout), ne repose que ses entrées ; la Geschäftsführung restaure", async () => {
    await setzen(db, "state:rechnungzuordnung", R());
    ok(await upsert(db, "fuhrpark", "state:rechnungzuordnung", {}), "fuhrpark");
    expect((await lesen(db, "state:rechnungzuordnung")).value).toEqual({});
    // de la carte entière, seule l'entrée de forme Postfach (période) se pose
    ok(await upsert(db, "fuhrpark", "state:rechnungzuordnung", R()), "fuhrpark");
    expect((await lesen(db, "state:rechnungzuordnung")).value).toEqual({ "KW44|0": R()["KW44|0"] });
    abgewiesen(await upsert(db, "fuhrpark", "state:rechnungzuordnung", { ...R(), "KW44|0": R()["KW44|0"] }), "fuhrpark");
    ok(await upsert(db, "chefin", "state:rechnungzuordnung", R()), "chefin");
    expect((await lesen(db, "state:rechnungzuordnung")).value).toEqual(R());
  });
});

describe("ROUGE sans la migration", () => {
  it("sans 20261028020200, le Fuhrpark (dateien) réécrit les montants", async () => {
    const roh = await r32Base({ ohne: [MIGRATION] });
    try {
      await setzen(roh, "state:rechnungzuordnung", R());
      ok(await aendern(roh, "fuhrpark", "state:rechnungzuordnung", G.betragAendern), "fuhrpark");
    } finally { await roh.close(); }
  }, 300000);
});
