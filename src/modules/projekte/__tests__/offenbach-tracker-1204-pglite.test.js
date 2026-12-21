// ============================================================
//  M10-C4 (grand chantier 04.12.2026, équipe C « Offenbach », lot tracker-lose) — LE SERVEUR devant « LV & Lose » d'un
//  projet Offenbach (PGlite : toutes les migrations + seed + droits de PRODUCTION, 16 rôles — droits-fuites/_basis.js).
//  Un projet Offenbach porte ln_modus = « infrago_buero » : la garde Leitung (20261203000700, étendue à nachtragModell par
//  20261203004300) juge CHAQUE écriture de state:projekte. Ce banc vérifie que le travail quotidien du Tracker passe :
//    ① la saisie d'un LN dans le Los, la Bestell-Nr., le budget du Los, les Parameter : tous les profils « projekte » ;
//    ② la case « Nachtrag-Modell » (AN et AUS) : la Leitung seule (42501 sinon) ; absent = false ;
//    ③ case posée : le travail quotidien continue de passer pour tous les profils « projekte » ;
//    ④ le Nachtrag du Los (state:nachtraege, ref lv:<Los>) s'écrit.
//  AUCUNE base réelle : PGlite en mémoire. DONNÉES INVENTÉES. Aucun code applicatif ni migration touchés par ce lot.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, DROLES, KONTEN } from "../../../__tests__/droits-fuites/_basis.js";
import { bueroProjekt, alleLn, LN, LOS_ID } from "./fixtures/offenbach-tracker-1204.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const ALLE = [...DROLES, "ma"];
async function probe(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }
/** Dans `probe` : la session de `wer` sous un point de reprise. Rend ce que rend fn, sinon le SQLSTATE. */
async function kode(wer, fn) {
  await db.exec("savepoint c4");
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  let r;
  try { r = await fn(); await db.exec("reset role"); }
  catch (e) { await db.exec("rollback to savepoint c4"); await db.exec("reset role"); r = e.code || String(e.message || e); }
  await db.query("select set_config('request.jwt.claims', '', false)");
  return r;
}
const wer = (out, pred) => Object.keys(out).filter((d) => pred(out[d])).sort();
const schreiben = (key, wert) => async () => (await q("update public.app_state set value = $2, version = version + 1 where key = $1 returning version", [key, JSON.stringify(wert)])).length;
const upsert = (key, wert) => async () => (await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1 returning key", [key, JSON.stringify(wert)])).length;
const PJ = ["chefin", "einsatzleiter", "master", "projektmanager", "statistiker", "teamleiter"];   // schreiben.projekte en prod (banc pd-projekte-rechte)
const LEITUNG = ["chefin", "master"];
const OHNE_LEITUNG = PJ.filter((d) => !LEITUNG.includes(d));

const ANDERES = { id: "erfunden-anderes", titel: "Anderes Projekt (erfunden)", kunde: "Kunde Y" };
/** Le monde : deux projets, dont le projet « Büro » tel que posé (un Los, 17 positions, aucun LN, sans la case). */
const welt = (p = bueroProjekt()) => [p, ANDERES];
const mitLos = (fn, p = bueroProjekt()) => ({ ...p, lose: p.lose.map((l) => (l.id === LOS_ID ? fn(l) : l)) });
/** Comme service (sans claims) : l'état posé avant le geste jugé. */
const gesetzt = (projekte) => q("update public.app_state set value = $1 where key = 'state:projekte'", [JSON.stringify(projekte)]);
const gelesen = async () => { const v = (await q("select value from public.app_state where key = 'state:projekte'"))[0].value; return (typeof v === "string" ? JSON.parse(v) : v)[0]; };

beforeAll(async () => {
  db = await basisAufbauen();
  await q("insert into public.app_state (key, value, version) values ('state:projekte', $1, 1)", [JSON.stringify(welt())]);
}, 180000);
afterAll(async () => { if (db) await db.close(); });

describe("① le travail quotidien du Tracker sur un projet Büro (ln_modus posé) : tous les profils « projekte »", () => {
  it("saisir un LN dans le Los (abrufe + 1) : les 6 profils « projekte » = 1 ligne, aucun 42501 ; les autres rôles n'écrivent pas", async () => {
    const out = {};
    for (const d of ALLE) out[d] = await probe(() => kode(d, schreiben("state:projekte", welt(mitLos((l) => ({ ...l, abrufe: [LN.eins()] }))))));
    expect(wer(out, (n) => n === 1)).toEqual(PJ);
    expect(wer(out, (n) => n === "42501").filter((d) => PJ.includes(d))).toEqual([]);
    for (const d of ALLE.filter((x) => !PJ.includes(x))) expect(out[d] === 0 || out[d] === "42501", `${d}: ${out[d]}`).toBe(true);   // pas le droit d'écrire les projets (RLS : 0 ligne, ou refus)
  });
  it("la ligne arrive entière en base : numéro, facture, date, quantités par position (décimales comprises)", async () => {
    const p = await probe(async () => { await kode("projektmanager", schreiben("state:projekte", welt(mitLos((l) => ({ ...l, abrufe: alleLn() }))))); return gelesen(); });
    expect(p.lose[0].abrufe.map((a) => a.ln)).toEqual(["X-2026-0001", "X-2027-0001", "X-2027-0002", "X-2027-0003"]);
    expect(p.lose[0].abrufe[1].mengen["01.01.0050"]).toBe(62.5);
    expect(p.lose[0].abrufe[0]).toMatchObject({ rechnungNr: "RE-E-001", rechnungBrutto: 22662.36, bezahltAm: "2027-01-15" });
    expect(p.ln_modus).toBe("infrago_buero");
    expect(p.lose[0].positionen).toHaveLength(17);
  });
  it("Bestell-Nr., budget du Los et Parameter du Tracker (seuils, vertrag) : les 6 profils « projekte » passent", async () => {
    const neu = { ...mitLos((l) => ({ ...l, bestellNr: "0099/TST/00000011", budgetNetto: 100000 })), tracker: { alarm: 0.25, warn: 0.4, ziel: 0.5, mwst: 0.19 }, vertrag: { auftraggeber: "Auftraggeber AG (erfunden)", vergabeNr: "99TST00002", massnahme: "Maßnahme (erfunden)" } };
    const out = {};
    for (const d of PJ) out[d] = await probe(() => kode(d, schreiben("state:projekte", welt(neu))));
    expect(wer(out, (n) => n === 1)).toEqual(PJ);
  });
  it("« bezahlt am » et « Rechnung brutto » d'un LN, prix et Menge LV d'une position : passent (upsert compris)", async () => {
    const mitLn = mitLos((l) => ({ ...l, abrufe: [LN.drei()] }));
    const out = {};
    for (const d of PJ) out[d] = await probe(async () => { await gesetzt(welt(mitLn));
      return kode(d, upsert("state:projekte", welt(mitLos((l) => ({ ...l, abrufe: [{ ...LN.drei(), bezahltAm: "2027-03-10" }], positionen: l.positionen.map((x, i) => (i === 12 ? { ...x, preis: 3, mengeLV: 80 } : x)) }), mitLn)))); });
    expect(wer(out, (n) => n === 1)).toEqual(PJ);
  });
});

describe("② la case « Nachtrag-Modell » : la Leitung seule", () => {
  it("cocher (nachtragModell: true) : chefin, master = 1 ligne ; les 4 autres profils « projekte » = 42501", async () => {
    const out = {};
    for (const d of ALLE) out[d] = await probe(() => kode(d, schreiben("state:projekte", welt(bueroProjekt("010", { nachtragModell: true })))));
    expect(wer(out, (n) => n === 1)).toEqual(LEITUNG);
    expect(wer(out, (n) => n === "42501").filter((d) => PJ.includes(d))).toEqual(OHNE_LEITUNG);
  });
  it("décocher (true → false) et retirer la clé (true → absent) : la Leitung seule ; rien n'est écrit pour les autres", async () => {
    const aus = {}, weg = {};
    for (const d of PJ) {
      aus[d] = await probe(async () => { await gesetzt(welt(bueroProjekt("010", { nachtragModell: true }))); return kode(d, schreiben("state:projekte", welt(bueroProjekt("010", { nachtragModell: false })))); });
      weg[d] = await probe(async () => { await gesetzt(welt(bueroProjekt("010", { nachtragModell: true }))); return kode(d, schreiben("state:projekte", welt(bueroProjekt()))); });
    }
    expect(wer(aus, (n) => n === 1)).toEqual(LEITUNG);
    expect(wer(weg, (n) => n === 1)).toEqual(LEITUNG);
    expect(wer(aus, (n) => n === "42501")).toEqual(OHNE_LEITUNG);
    const nach = await probe(async () => { await gesetzt(welt(bueroProjekt("010", { nachtragModell: true }))); await kode("projektmanager", schreiben("state:projekte", welt(bueroProjekt("010", { nachtragModell: false })))); return gelesen(); });
    expect(nach.nachtragModell).toBe(true);   // le refus n'a rien laissé
  });
  it("absent = false : un « false » explicite sur un projet sans la case passe pour tous les profils « projekte »", async () => {
    const out = {};
    for (const d of PJ) out[d] = await probe(() => kode(d, schreiben("state:projekte", welt(bueroProjekt("010", { nachtragModell: false })))));
    expect(wer(out, (n) => n === 1)).toEqual(PJ);
  });
  it("cocher ET saisir un LN dans la même écriture, hors Leitung : tout est refusé (42501), le LN n'entre pas", async () => {
    const p = await probe(async () => {
      const r = await kode("projektmanager", schreiben("state:projekte", welt(mitLos((l) => ({ ...l, abrufe: [LN.eins()] }), bueroProjekt("010", { nachtragModell: true })))));
      return { r, p: await gelesen() };
    });
    expect(p.r).toBe("42501");
    expect(p.p.lose[0].abrufe).toEqual([]);
  });
});

describe("③ case posée par la Leitung : le travail quotidien continue pour tous les profils « projekte »", () => {
  const MODELL = () => bueroProjekt("010", { nachtragModell: true });
  it("saisir les LN, poser la Bestell-Nr., changer un prix du LV — en gardant la case : les 6 profils passent", async () => {
    const out = {};
    for (const d of PJ) out[d] = await probe(async () => { await gesetzt(welt(MODELL()));
      return kode(d, schreiben("state:projekte", welt(mitLos((l) => ({ ...l, bestellNr: "0099/TST/00000012", abrufe: alleLn(), positionen: l.positionen.map((x, i) => (i === 0 ? { ...x, preis: 32 } : x)) }), MODELL())))); });
    expect(wer(out, (n) => n === 1)).toEqual(PJ);
  });
  it("l'état relu garde la case, ln_modus et les 4 LN", async () => {
    const p = await probe(async () => { await gesetzt(welt(MODELL())); await kode("teamleiter", schreiben("state:projekte", welt(mitLos((l) => ({ ...l, abrufe: alleLn() }), MODELL())))); return gelesen(); });
    expect(p).toMatchObject({ nachtragModell: true, ln_modus: "infrago_buero" });
    expect(p.lose[0].abrufe).toHaveLength(4);
  });
});

describe("④ le Nachtrag du Los (state:nachtraege, ref lv:<Los>)", () => {
  const NT = [{ id: "nt-e-1", nr: "N-001", projektId: "erfunden-e990000010", ref: `lv:${LOS_ID}`, typ: "budget", status: "erfasst", betrag: 160, betreff: "NT-010-001 · Mengenermittlung Los 010",
    positionen: [{ nr: "03.01.0030", einheit: "St", preis: 2, menge: 80 }] }];
  it("un profil « projekte » l'écrit (première écriture de la clé comprise) ; il se relit entier", async () => {
    const r = await probe(async () => {
      const n = await kode("projektmanager", upsert("state:nachtraege", NT));
      const v = (await q("select value from public.app_state where key = 'state:nachtraege'"))[0];
      return { n, v: v ? (typeof v.value === "string" ? JSON.parse(v.value) : v.value) : null };
    });
    expect(r.n).toBe(1);
    expect(r.v[0]).toMatchObject({ ref: `lv:${LOS_ID}`, status: "erfasst", positionen: [{ nr: "03.01.0030", menge: 80 }] });
  });
});
