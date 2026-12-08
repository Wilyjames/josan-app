// ============================================================
//  M3 · NACHTRAG TERRAIN (08.12.2026) — banc SERVEUR (PGlite, toutes les migrations).
//  20261208011700_nachtrag_terrain_nachweis.sql : le droit étroit schreiben.nachtrag_nachweis
//  (einsatzleiter, lnb ; master, chefin), la garde trg_18n_nachtrag_terrain et l'exemption
//  étroite de trg_18_pj02. Sous read_from projekte:nachtrag_terrain_1208 = an :
//   · EL/lnb ajoutent des Nachweise et confirment la Mehrleistung d'un Nachtrag existant ;
//   · l'EL déclare une Mehrleistung « gemeldet » sans argent ;
//   · TOUT LE RESTE leur est refusé (montant, statut, naissance, retrait, Mehrleistung changée).
//  AUS : tout leur est refusé. Le Projektmanager, le statistiker : comme avant.
//  ROUGE SANS LA MIGRATION : NT_TERRAIN_OHNE=1. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { setzen, lesen, U } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

const MIGRATION = "20261208011700_nachtrag_terrain_nachweis.sql";
const OHNE = process.env.NT_TERRAIN_OHNE === "1";
const KN = "state:nachtraege", KM = "state:mehrleistungen", S = "projekte:nachtrag_terrain_1208";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(drole, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[drole], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };
/** L'écriture du client : CAS sur la version, insert si la clé n'existe pas. */
async function schreibeAls(drole, key, wert) {
  const vor = (await q("select version from public.app_state where key = $1", [key]))[0];
  return als(drole, async () => {
    if (!vor) { await q("insert into public.app_state (key, value, version) values ($1, $2, 1)", [key, JSON.stringify(wert)]); return; }
    const v = Number(vor.version);
    const r = await q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3 returning version", [key, JSON.stringify(wert), v]);
    if (!r.length) { const e = new Error("0 Zeilen (RLS)"); e.code = "0ROWS"; throw e; }
  });
}
const refus = (r, wer) => {
  expect(r, `${wer} : le serveur a laissé passer`).not.toBeNull();
  expect(["42501", "0ROWS", "P0001"], `${wer} : ${r && r.message}`).toContain(r.code);
};
async function schalter(an) {
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
           on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - $2) || $1::jsonb`,
  [JSON.stringify(an ? { [S]: "an" } : {}), S]);
}
const nt = (x = {}) => ({ id: "n1", nr: "N-1", projektId: "P-77", status: "eingereicht", betreff: "Mehrleistung: Zusatz", betrag: 450, menge: 3, einheit: "h", dateien: [], lnIds: [], einsaetze: [], verlauf: [], ...x });
const ml = (x = {}) => ({ id: "m1", status: "gemeldet", projektId: "P-77", baustelle: "Baustelle Nordkreuz (erfunden)", menge: 3, einheit: "h", beschreibung: "Zusatzposten", fotoIds: [], ...x });

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("① le droit étroit au catalogue et dans role_permissions", () => {
  it("EL et lnb tiennent schreiben.nachtrag_nachweis, PAS schreiben.nachtrag ; teamleiter, statistiker : non", async () => {
    const recht = async (d, r) => (await als(d, () => q("select public.hat_recht($1) h", [r])))[0].h;
    for (const d of ["einsatzleiter", "lnb", "master", "chefin"]) expect(await recht(d, "schreiben.nachtrag_nachweis"), d).toBe(true);
    for (const d of ["einsatzleiter", "lnb"]) {
      expect(await recht(d, "schreiben.nachtrag"), d).toBe(false);
      expect(await recht(d, "schreiben.nachtrag_entscheiden"), d).toBe(false);
    }
    for (const d of ["teamleiter", "statistiker", "lohn", "projektmanager"]) expect(await recht(d, "schreiben.nachtrag_nachweis"), d).toBe(false);
    const k = (await q("select standard, unentziehbar from public.rechte_katalog where recht = 'schreiben.nachtrag_nachweis'"))[0];
    expect([...k.standard].sort()).toEqual(["chefin", "einsatzleiter", "lnb", "master"]);
  });
});

describe("② AN — 3a/3b sur un Nachtrag existant : Nachweis et confirmation, rien d'autre", () => {
  it("EL : ajoute une LN et une pièce, puis confirme la Mehrleistung (une fois)", async () => {
    await schalter(true); await setzen(db, KN, [nt()]);
    expect(await fehler(schreibeAls("einsatzleiter", KN, [nt({ lnIds: ["LN-9"], dateien: [{ dateiId: "d1", name: "ln.pdf" }] })]))).toBeNull();
    const best = { von: "EL (erfunden)", rolle: "einsatzleiter", ts: "2026-12-08T08:00:00Z" };
    expect(await fehler(schreibeAls("einsatzleiter", KN, [nt({ lnIds: ["LN-9"], dateien: [{ dateiId: "d1", name: "ln.pdf" }], mehrleistungBestaetigt: best })]))).toBeNull();
    expect((await lesen(db, KN)).value[0]).toMatchObject({ betrag: 450, status: "eingereicht", lnIds: ["LN-9"], mehrleistungBestaetigt: best });
    refus(await fehler(schreibeAls("einsatzleiter", KN, [nt({ lnIds: ["LN-9"], dateien: [{ dateiId: "d1", name: "ln.pdf" }], mehrleistungBestaetigt: { ...best, von: "Andere" } })])), "EL change la confirmation");
  });
  it("lnb : joint une LN ; le montant, le statut, une pièce retirée → refusés, la valeur ne bouge pas", async () => {
    await schalter(true); await setzen(db, KN, [nt({ dateien: [{ dateiId: "d0" }] })]);
    expect(await fehler(schreibeAls("lnb", KN, [nt({ dateien: [{ dateiId: "d0" }], lnIds: ["LN-1"] })]))).toBeNull();
    const stand = (await lesen(db, KN)).value;
    for (const [name, neu] of [
      ["montant", nt({ dateien: [{ dateiId: "d0" }], lnIds: ["LN-1"], betrag: 9999 })],
      ["statut (genehmigt)", nt({ dateien: [{ dateiId: "d0" }], lnIds: ["LN-1"], status: "genehmigt" })],
      ["statut (eingereicht → abgerechnet)", nt({ dateien: [{ dateiId: "d0" }], lnIds: ["LN-1"], status: "abgerechnet", rechnungNr: "R-1" })],
      ["positionen", nt({ dateien: [{ dateiId: "d0" }], lnIds: ["LN-1"], positionen: [{ nr: "1", menge: 9, preis: 9 }] })],
      ["pièce retirée", nt({ dateien: [], lnIds: ["LN-1"] })],
      ["LN retirée", nt({ dateien: [{ dateiId: "d0" }], lnIds: [] })],
    ]) {
      for (const d of ["lnb", "einsatzleiter"]) refus(await fehler(schreibeAls(d, KN, [neu])), `${d} · ${name}`);
    }
    expect((await lesen(db, KN)).value).toEqual(stand);
  });
  it("EL : ni Nachtrag neuf, ni Nachtrag retiré", async () => {
    await schalter(true); await setzen(db, KN, [nt()]);
    refus(await fehler(schreibeAls("einsatzleiter", KN, [nt(), nt({ id: "n2", nr: "N-2" })])), "EL naissance");
    refus(await fehler(schreibeAls("einsatzleiter", KN, [])), "EL retrait");
    expect((await lesen(db, KN)).value).toEqual([nt()]);
  });
  it("le Projektmanager écrit comme avant ; le statistiker reste refusé (PJ-02) ; le Teamleiter n'entre pas", async () => {
    await schalter(true); await setzen(db, KN, [nt()]);
    expect(await fehler(schreibeAls("projektmanager", KN, [nt({ betrag: 500 })]))).toBeNull();
    refus(await fehler(schreibeAls("statistiker", KN, [nt({ betrag: 500, lnIds: ["LN-x"] })])), "statistiker");
    refus(await fehler(schreibeAls("statistiker", KN, [nt({ betrag: 500 }), nt({ id: "n3" })])), "statistiker naissance");
    refus(await fehler(schreibeAls("teamleiter", KN, [nt({ betrag: 500, lnIds: ["LN-x"] })])), "teamleiter");
  });
});

describe("③ AN — 1a : la Mehrleistung « gemeldet », sans argent", () => {
  it("EL déclare (clé neuve) ; une seconde déclaration s'ajoute", async () => {
    await schalter(true);
    expect(await fehler(schreibeAls("einsatzleiter", KM, [ml()]))).toBeNull();
    expect(await fehler(schreibeAls("einsatzleiter", KM, [ml(), ml({ id: "m2", menge: 1.5 })]))).toBeNull();
    expect((await lesen(db, KM)).value.length).toBe(2);
  });
  it("EL : avec un montant, un lien de Nachtrag, un autre statut, sans Menge, en changeant ou retirant → refusé", async () => {
    await schalter(true); await setzen(db, KM, [ml()]);
    for (const [name, wert] of [
      ["betrag", [ml(), ml({ id: "m3", betrag: 100 })]],
      ["preis", [ml(), ml({ id: "m3", preis: 10 })]],
      ["nachtragId", [ml(), ml({ id: "m3", nachtragId: "n1" })]],
      ["status uebernommen", [ml(), ml({ id: "m3", status: "uebernommen" })]],
      ["Menge 0", [ml(), ml({ id: "m3", menge: 0 })]],
      ["changer m1", [ml({ menge: 99 })]],
      ["retirer m1", []],
    ]) refus(await fehler(schreibeAls("einsatzleiter", KM, wert)), "EL · " + name);
    expect((await lesen(db, KM)).value).toEqual([ml()]);
  });
  it("le Projektmanager la reprend (uebernommen + nachtragId) ; le Teamleiter n'écrit pas la clé", async () => {
    await schalter(true); await setzen(db, KM, [ml()]);
    expect(await fehler(schreibeAls("projektmanager", KM, [ml({ status: "uebernommen", nachtragId: "n1", nachtragNr: "N-1" })]))).toBeNull();
    refus(await fehler(schreibeAls("teamleiter", KM, [ml({ status: "uebernommen", nachtragId: "n1", nachtragNr: "N-1" }), ml({ id: "m9" })])), "teamleiter");
  });
});

describe("④ AUS = la base : le droit étroit seul n'écrit rien", () => {
  it("EL/lnb : Nachweis, confirmation et déclaration refusés", async () => {
    await schalter(false); await setzen(db, KN, [nt()]); await setzen(db, KM, []);
    refus(await fehler(schreibeAls("lnb", KN, [nt({ lnIds: ["LN-1"] })])), "lnb AUS");
    refus(await fehler(schreibeAls("einsatzleiter", KN, [nt({ mehrleistungBestaetigt: { von: "EL" } })])), "EL AUS");
    refus(await fehler(schreibeAls("einsatzleiter", KM, [ml()])), "EL AUS Mehrleistung");
    expect((await lesen(db, KN)).value).toEqual([nt()]);
    expect((await lesen(db, KM)).value).toEqual([]);
    expect(await fehler(schreibeAls("projektmanager", KN, [nt({ lnIds: ["LN-1"] })]))).toBeNull();
  });
});

describe("⑤ état prod : l'EL porte AUSSI schreiben.nachtrag (role_permissions) — trg_18n ne le restreint pas", () => {
  it("EL au droit large : montant, naissance, Nachweis, reprise de Mehrleistung passent ; retrait jugé comme pour le PM, AN comme AUS", async () => {
    await q("insert into public.role_permissions (rolle, permission) values ('einsatzleiter', 'schreiben.nachtrag') on conflict do nothing");
    try {
      expect((await als("einsatzleiter", () => q("select public.hat_recht('schreiben.nachtrag') h")))[0].h).toBe(true);
      for (const an of [true, false]) {
        await schalter(an); await setzen(db, KN, [nt()]); await setzen(db, KM, [ml()]);
        expect(await fehler(schreibeAls("einsatzleiter", KN, [nt({ betrag: 500, positionen: [{ nr: "1", menge: 2, preis: 250 }] })])), `montant · ${an}`).toBeNull();
        expect(await fehler(schreibeAls("einsatzleiter", KN, [nt({ betrag: 500, positionen: [{ nr: "1", menge: 2, preis: 250 }] }), nt({ id: "n2", nr: "N-2", status: "entwurf" })])), `naissance · ${an}`).toBeNull();
        // retrait : la Listen-Wache (28.10) le refuse à TOUS — l'EL au droit large doit être jugé exactement comme le PM.
        const zwei = (await lesen(db, KN)).value, eins = [zwei[0]], code = (r) => (r ? r.code : null);
        const rEl = code(await fehler(schreibeAls("einsatzleiter", KN, eins)));
        await setzen(db, KN, zwei);
        const rPm = code(await fehler(schreibeAls("projektmanager", KN, eins)));
        expect(rEl, `retrait · ${an} : EL comme PM`).toBe(rPm);
        await setzen(db, KN, eins);
        expect(await fehler(schreibeAls("einsatzleiter", KN, [nt({ betrag: 500, positionen: [{ nr: "1", menge: 2, preis: 250 }], lnIds: ["LN-1"], dateien: [] })])), `Nachweis · ${an}`).toBeNull();
        if (!OHNE) expect(await fehler(schreibeAls("einsatzleiter", KM, [ml({ status: "uebernommen", nachtragId: "n1", nachtragNr: "N-1" })])), `reprise · ${an}`).toBeNull();
        expect((await lesen(db, KN)).value[0]).toMatchObject({ betrag: 500, lnIds: ["LN-1"] });
      }
    } finally {
      await q("delete from public.role_permissions where rolle = 'einsatzleiter' and permission = 'schreiben.nachtrag'");
    }
  });
});
