// ============================================================
//  R3.2 « RLS-Felder » (28.10.2026) — migration 20261028020300 : state:ln.
//  BANC D'ÉGALITÉ : les gestes du LN-Management (ln), du Postfach (dateien :
//  lnHochladen, boxManuellZuordnen, dateiLoeschen) et du plan (duplication,
//  cascade), profil par profil. Hors de la matrice (dateien, ln,
//  tankbeleg_zuordnung) : refusé par la RLS de la clé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, lesen, upsert, aendern, schreiben } from "./_ma-schreiben.js";
import { r32Base, PROFILE, ok, abgewiesen } from "./_r32.js";

const MIGRATION = "20261028020300_r32_feldprojektion_ln.sql";
const L = () => ({
  "KW43|1|0": { st: "geprueft", quelle: "sakra", wer: "Anna", fileId: "f1", fname: "a.pdf", pruefer: "LN", pruefTs: "t", ts: "t" },
  "KW43|1|box": { typ: "auto", bestaetigt: true, von: "2026-10-20", bis: "2026-10-24", akteur: "LN", ts: "t", baustelle: "Baustelle A" },
  "KW43|2|0": { st: "hochgeladen", quelle: "sakra", wer: "Bert", fileId: "f2", fname: "b.pdf", ts: "t" },
});
const ohne = (z, ...ks) => { const n = { ...z }; for (const k of ks) delete n[k]; return n; };
const UPLOAD = { st: "hochgeladen", quelle: "ln_manager", fileId: "f9", fname: "neu.pdf", wer: "Postfach", ts: "t9" };
const G = {
  akzeptieren: (z) => ({ ...z, "KW43|2|0": { ...z["KW43|2|0"], st: "geprueft", pruefer: "LN", pruefTs: "t3" } }),
  phaseSetzen: (z) => ({ ...z, "KW43|1|0": { ...z["KW43|1|0"], phase: "korrektur", phaseVon: "LN", phaseTs: "t" } }),
  neuZuordnen: (z) => ({ ...ohne(z, "KW43|2|0"), "KW43|3|0": { ...z["KW43|2|0"], st: "eingereicht", umgehaengtVon: "KW43|2|0", umgehaengtAm: "t" } }),
  boxAkzeptieren: (z) => ({ ...z, "KW43|2|box": { typ: "auto", bestaetigt: true, von: "a", bis: "b", akteur: "LN", ts: "t" } }),
  hochladen: (z) => ({ ...z, "KW43|1|0": { ...UPLOAD, ersetzt: { st: "geprueft", fileId: "f1" }, dateiPapierkorb: { fileId: "f1", fname: "a.pdf" } } }),
  hochladenNeu: (z) => ({ ...z, "KW44|0|1": UPLOAD }),
  boxManuell: (z) => ({ ...z, "KW43|1|box": { typ: "manuell", bestaetigt: true, von: "x", bis: "y", vonD: 0, bisD: 4, tage: [], akteur: "P", ts: "t", baustelle: "Baustelle A" } }),
  dateiLoeschen: (z) => ({ ...z, "KW43|1|0": { ...z["KW43|1|0"], fileId: null, freigegeben: true, freiTs: "t", dateiPapierkorb: { fileId: "f1", fname: "a.pdf", von: "P", ts: "t", grund: "falsch" } } }),
  dupReindex: (z) => ({ "KW43|2|0": z["KW43|1|0"], "KW43|2|box": z["KW43|1|box"], "KW43|3|0": z["KW43|2|0"] }),
  kaskade: (z) => ohne(z, "KW43|1|0", "KW43|1|box"),
  // hors de toute part
  dateiAnhaengen: (z) => ({ ...z, "KW43|1|0": { ...z["KW43|1|0"], fileId: "f-fremd" } }),
  ablehnenAlsPostfach: (z) => ({ ...z, "KW43|2|0": { ...z["KW43|2|0"], st: "abgelehnt", motiv: "x" } }),
  zurueck: (z) => z,
};
const LN = ["master", "chefin", "lnb"];
const DATEIEN = ["master", "chefin", "teamleiter", "einsatzleiter", "lnb", "kraftstoff", "fuhrpark", "verwaltung", "lohn"];
const LN_PLAN = ["master", "chefin", "lnb", "einsatzleiter"];
const HALTEN = {
  akzeptieren: LN, phaseSetzen: LN, neuZuordnen: LN, boxAkzeptieren: LN, dateiAnhaengen: LN, ablehnenAlsPostfach: LN,
  hochladen: DATEIEN, hochladenNeu: DATEIEN, boxManuell: DATEIEN, dateiLoeschen: DATEIEN,
  dupReindex: LN_PLAN, kaskade: LN,   // Inhaber 27.10. : le plan ne retire rien
  zurueck: [...new Set([...DATEIEN, "kraftstoff"])],
};
const TEIL = {};

let db;
beforeAll(async () => { db = await r32Base(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("state:ln — chaque geste, chaque profil", () => {
  for (const [geste, halten] of Object.entries(HALTEN)) {
    for (const p of PROFILE) {
      const soll = halten.includes(p);
      const teil = TEIL[geste] && TEIL[geste][p];
      it(`${p} · ${geste} → ${soll ? "passe" : teil ? "projeté" : "refusé"}`, async () => {
        await setzen(db, "state:ln", L());
        const r = await aendern(db, p, "state:ln", G[geste]);
        if (teil) { ok(r, p); expect((await lesen(db, "state:ln")).value).toEqual(teil(L())); return; }
        if (!soll) { abgewiesen(r, p); expect((await lesen(db, "state:ln")).value).toEqual(L()); return; }
        ok(r, p);
        expect((await lesen(db, "state:ln")).value).toEqual(G[geste](L()));
      });
    }
  }
});

describe("la projection : par entrée et par champ", () => {
  it("le Postfach détache un fichier d'un instantané d'avant le contrôle : le détachement passe, le contrôle reste", async () => {
    await setzen(db, "state:ln", G.akzeptieren(L()));
    ok(await aendern(db, "fuhrpark", "state:ln", () => G.dateiLoeschen(L())), "fuhrpark");
    expect((await lesen(db, "state:ln")).value).toEqual(G.dateiLoeschen(G.akzeptieren(L())));
  });
  it("le Postfach ne pose pas un contrôle en déguisant l'entrée", async () => {
    await setzen(db, "state:ln", L());
    abgewiesen(await aendern(db, "teamleiter", "state:ln",
      (z) => ({ ...z, "KW43|2|0": { ...z["KW43|2|0"], st: "geprueft", quelle: "ln_manager" } })), "teamleiter");
  });
  it("le plan ne déplace que vers le haut (duplication) — la descente d'une cascade est refusée", async () => {
    await setzen(db, "state:ln", L());
    abgewiesen(await aendern(db, "einsatzleiter", "state:ln",
      (z) => ({ "KW43|0|0": z["KW43|1|0"], "KW43|0|box": z["KW43|1|box"], "KW43|1|0": z["KW43|2|0"] })), "einsatzleiter");
    expect((await lesen(db, "state:ln")).value).toEqual(L());
  });
  it("Ganz-Ersetzen : refusé au Postfach (il ne retire rien), la Geschäftsführung restaure", async () => {
    await setzen(db, "state:ln", L());
    abgewiesen(await upsert(db, "verwaltung", "state:ln", {}), "verwaltung");
    abgewiesen(await upsert(db, "qm", "state:ln", {}), "qm");
    // 28.10.2026 (EXT-19 · 3.5.4, Inhaber-Entscheid 14:5xZ, Listen-Wache 20261030290000) : l'upsert AVEUGLE qui
    // perd des LN est refusé même à la Geschäftsführung (P0001) ; vider passe par la geste (`schreiben` annonce).
    expect((await upsert(db, "chefin", "state:ln", {})).code).toBe("P0001");
    expect((await lesen(db, "state:ln")).value).toEqual(L());
    ok(await schreiben(db, "chefin", "state:ln", {}), "chefin");
    expect((await lesen(db, "state:ln")).value).toEqual({});
  });
});

describe("ROUGE sans la migration", () => {
  it("sans 20261028020300, le Postfach (dateien) pose un contrôle", async () => {
    const roh = await r32Base({ ohne: [MIGRATION] });
    try {
      await setzen(roh, "state:ln", L());
      ok(await aendern(roh, "fuhrpark", "state:ln", G.akzeptieren), "fuhrpark");
    } finally { await roh.close(); }
  }, 300000);
});
