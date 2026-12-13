// ============================================================
//  N5 (Z1, 13.12.2026) · serveur-1213 §2 : « 23514 sur app_state_eigen_schreiben_eintrag (2 fois le 07.12), pas élucidé ».
//  L'audit cherchait une contrainte CHECK et n'a vu que kv_zeilen_waechter.bereich. Or 23514 est AUSSI le code des
//  gardes métier qui lèvent `check_violation` ou `errcode = '23514'` sur les trois clés que le client écrit par
//  cette porte (src/lib/kvEigenEintrag.js : state:fuelreq, state:antraege, state:sonstige_antraege — TOUTE écriture
//  d'un Mitarbeiter sur ces clés passe par _eintrag dès que la base est connue, même interrupteur AUS) :
//    · tankbeleg_doppel_pruefen (trg_11, state:fuelreq) : « Dieser Tankbeleg wurde bereits eingereicht » ;
//    · tankbeleg_freigabe_ziele_pruefen, kraftstoff_tag_absage_pruefen, kraftstoff_beleg_* (fuelreq) ;
//    · app_state_antraege_form_garde (trg_17, state:antraege, read_from["antraege.form_check"]).
//  CE BANC REPRODUIT le 23514 sur _eintrag et prouve qu'il n'en est PAS la cause :
//    ① un Tankbeleg déjà envoyé, renvoyé (même photo) par le Mitarbeiter : 23514 par _eintrag, 23514 par
//      l'ancienne porte, même message, rien d'écrit ; interrupteur eigen_eintrag AUS ou EIN : pareil ;
//    ② un Urlaub « bis avant von » sous antraege.form_check : 23514 (antraege_form_bis_vor_von) par les deux portes ;
//    ③ le renvoi d'une demande déjà passée (réponse perdue, base périmée) : PT409 nommé, JAMAIS 23514, la
//      demande n'est pas doublée ; aucune écriture valide n'est refusée en 23514 par la fusion par ligne ;
//    ④ la contrainte kv_zeilen_waechter.bereich (seul CHECK du chemin) : la porte borne les zones avant (≤ 400).
//  Conclusion : refus métier voulu, en allemand ; aucune migration de correction côté serveur (rapport N5).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, U } from "../w4/_ma-schreiben.js";

const KONTO = { ...U, master: "00000000-0000-4000-8000-0000000e5201" };
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTO[wer], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
async function teil(wer, key) {
  const r = await als(wer, async () => (await q("select public.app_state_eigen_lesen($1) r", [key]))[0].r);
  return { text: r.value, value: JSON.parse(r.value), version: Number(r.version) };
}
const ruf = (fn, wer, args) => als(wer, async () => {
  try { return { ok: true, r: (await q(`select public.${fn}(${args.map((_, i) => "$" + (i + 1)).join(", ")}) r`, args))[0].r }; }
  catch (e) { return { ok: false, code: e.code, constraint: e.constraint || null, message: String(e.message || e).split("\n")[0] }; }
});
const alt = (wer, key, wert, version) => ruf("app_state_eigen_schreiben", wer, [key, JSON.stringify(wert), version]);
const neu = (wer, key, wert, version, basis) => ruf("app_state_eigen_schreiben_eintrag", wer, [key, JSON.stringify(wert), version, basis]);
const schalter = (karte) => db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(karte)]);
const stand = async (key) => JSON.stringify(await q("select value::jsonb as value, version from public.app_state where key = $1", [key]));

const FUEL = { anfragen: [{ id: "an-b1", maId: "bert-b", name: "Bert Brandt", status: "angenommen" }, { id: "an-b2", maId: "bert-b", name: "Bert Brandt", status: "angenommen" }],
  transaktionen: [{ id: "tx-b1", anfrageId: "an-b1", betrag: 40 }, { id: "tx-b2", anfrageId: "an-b2", betrag: 30 }],
  belege: [{ id: "bl-b1", transaktionId: "tx-b1", status: "eingereicht", dateiId: "datei-n5-1", belegBetrag: 40 },
           { id: "bl-b2", transaktionId: "tx-b2", status: "fehlt" }],
  bewegungen: [], konten: {}, chats: [] };
const urlaub = (id, von, bis) => ({ id, name: "Bert Brandt", maId: "bert-b", typ: "urlaub", von, bis, status: "beantragt" });

beforeAll(async () => {
  db = await baseAufbauen();
  await setzen(db, "app:stammdaten", { firma: "Josan", schreibrechte: {}, mitarbeiter: [
    { id: "anna-a", name: "Anna Arndt", email: "anna@test", tel: "1" }, { id: "bert-b", name: "Bert Brandt", email: "bert@test", tel: "2" }] });
  await db.query("insert into auth.users (id, email) values ($1, 'master@n5e.test')", [KONTO.master]);
  await db.query("insert into public.profiles (id, email, role, drole, name) values ($1, 'master@n5e.test', 'disposition', 'master', 'Vera Verwaltung')", [KONTO.master]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("① le Tankbeleg renvoyé : 23514 métier, par les deux portes", () => {
  for (const karte of [{}, { eigen_eintrag: "ein", eigen_zeile: "ein" }]) {
    it(`eigen_eintrag ${karte.eigen_eintrag || "AUS"} : _eintrag et l'ancienne porte rendent le même 23514, rien d'écrit`, async () => {
      await schalter(karte);
      await setzen(db, "state:fuelreq", FUEL);
      const b = await teil("bert", "state:fuelreq");
      expect(b.text).toContain("bl-b2");
      // la case « fehlt » reçoit… la photo du beleg déjà envoyé
      const wert = { ...b.value, belege: b.value.belege.map((x) => (x.id === "bl-b2" ? { ...x, status: "eingereicht", dateiId: "datei-n5-1", belegBetrag: 30 } : x)) };
      const vor = await stand("state:fuelreq");
      const r1 = await neu("bert", "state:fuelreq", wert, b.version, b.text);
      expect(r1).toMatchObject({ ok: false, code: "23514", message: "Dieser Tankbeleg wurde bereits eingereicht" });
      expect(await stand("state:fuelreq")).toBe(vor);
      const r2 = await alt("bert", "state:fuelreq", wert, b.version);
      expect(r2).toMatchObject({ ok: false, code: "23514", message: r1.message });
      expect(await stand("state:fuelreq")).toBe(vor);
      // la même case avec une AUTRE photo passe : la porte n'y est pour rien
      const gut = { ...b.value, belege: b.value.belege.map((x) => (x.id === "bl-b2" ? { ...x, status: "eingereicht", dateiId: "datei-n5-2", belegBetrag: 30 } : x)) };
      expect(await neu("bert", "state:fuelreq", gut, b.version, b.text)).toMatchObject({ ok: true });
    }, 120000);
  }
});

describe("② antraege.form_check : un Urlaub « bis avant von »", () => {
  it("23514 antraege_form_bis_vor_von par _eintrag et par l'ancienne porte ; un Urlaub juste passe", async () => {
    await schalter({ eigen_eintrag: "ein", eigen_zeile: "ein", "antraege.form_check": "ein" });
    await setzen(db, "state:antraege", [urlaub("u-b0", "2026-12-01", "2026-12-02")]);
    const b = await teil("bert", "state:antraege");
    const falsch = [...b.value, urlaub("u-b1", "2026-12-20", "2026-12-18")];
    const vor = await stand("state:antraege");
    const r1 = await neu("bert", "state:antraege", falsch, b.version, b.text);
    expect(r1).toMatchObject({ ok: false, code: "23514", constraint: "antraege_form_bis_vor_von" });
    expect(r1.message).toMatch(/^Ungültiger Antrag in state:antraege — Regel bis_vor_von/);
    expect(await alt("bert", "state:antraege", falsch, b.version)).toMatchObject({ ok: false, code: "23514", constraint: "antraege_form_bis_vor_von" });
    expect(await stand("state:antraege")).toBe(vor);
    expect(await neu("bert", "state:antraege", [...b.value, urlaub("u-b1", "2026-12-18", "2026-12-20")], b.version, b.text)).toMatchObject({ ok: true });
    await schalter({ eigen_eintrag: "ein", eigen_zeile: "ein" });
  }, 120000);
});

describe("③ le renvoi d'une demande déjà passée", () => {
  it("PT409 nommé, jamais 23514 ; la demande n'est pas doublée", async () => {
    await schalter({ eigen_eintrag: "ein", eigen_zeile: "ein" });
    await setzen(db, "state:fuelreq", FUEL);
    const b = await teil("bert", "state:fuelreq");
    const wert = { ...b.value, anfragen: [...b.value.anfragen, { id: "an-b3", maId: "bert-b", name: "Bert Brandt", status: "eingereicht" }] };
    expect(await neu("bert", "state:fuelreq", wert, b.version, b.text)).toMatchObject({ ok: true });
    // la réponse s'est perdue : le téléphone renvoie la même chose, avec la base d'avant
    const r = await neu("bert", "state:fuelreq", wert, b.version, b.text);
    expect(r.ok).toBe(false);
    expect(r.code).toBe("PT409");
    expect((await lesen(db, "state:fuelreq")).value.anfragen.filter((a) => a.id === "an-b3")).toHaveLength(1);
  }, 120000);
});

describe("④ la seule contrainte CHECK du chemin", () => {
  it("kv_zeilen_waechter.bereich 1..400 : app_state_eigen_eintrag_bereiche rend NULL au-delà (jamais une zone hors borne)", async () => {
    const lang = "x".repeat(420);
    const r = (await q(`select public.app_state_eigen_eintrag_bereiche('state:antraege', '[]'::jsonb, $1::jsonb) z`,
      [JSON.stringify([{ id: "a1", name: lang }])]))[0].z;
    expect(r).toBeNull();
    const ok = (await q(`select public.app_state_eigen_eintrag_bereiche('state:antraege', '[]'::jsonb, $1::jsonb) z`,
      [JSON.stringify([{ id: "a1", name: "Bert Brandt", clientRequestId: "r-1" }])]))[0].z;
    for (const z of ok) expect(z.length >= 1 && z.length <= 400).toBe(true);
  });
});
