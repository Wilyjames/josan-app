// ============================================================
//  30.11.2026 · ISTZEIT LOHN → MITARBEITER ④ — LA CONTESTATION ARRIVE-T-ELLE AU SERVEUR ?
//
//  « Tag nachmelden » / « Reklamieren » / « Zeiten bestreiten » (zeitMeldung, T05 + R10) déposent un Antrag de typ
//  « nachmeldung » ou « reklamation » dans state:antraege, par la porte d'Antrag du MA (App.jsx submit →
//  abwesenheitTor.erfassen → app_state). La garde de FORME de state:antraege (20261111429850, trg_17,
//  read_from["antraege.form_check"] = "ein", relevé en production le 30.11) borne le typ d'une entrée NEUVE à
//  urlaub, krank, gespraech, sonstige, sonst, tausch, vorschuss — T05 (12.11) est venu APRÈS et n'y a pas ajouté
//  ses deux typs. Ce banc MESURE, avec les droits de production, la charge exacte que zeitMeldung/logic.js produit.
//  CONSTAT (pas une correction) : clé AUS → passe ; clé EIN (la prod) → 23514 « unbekannter Typ ». Quand une
//  migration ajoutera « nachmeldung » et « reklamation » à `typ_bekannt`, ② change de sens : c'est voulu.
//  DONNÉES INVENTÉES.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";
import { nachmeldungPayload, reklamationPayload, NACHMELDUNG, REKLAMATION } from "../../modules/zeitMeldung/logic.js";

const K = "state:antraege";
const EIN = `insert into public.app_config (key, value) values ('read_from', '{"antraege.form_check": "ein"}'::jsonb)
             on conflict (key) do update set value = public.app_config.value || '{"antraege.form_check": "ein"}'::jsonb`;
const AUS = "update public.app_config set value = value - 'antraege.form_check' where key = 'read_from'";
const MA = KONTEN.ma.name;   // inventé (monde du banc)
let db;

async function als(wer, f) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await f(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** La porte du client (src/supabase.js set), comme le banc e8 : la ligne si visible, sinon la part du MA. */
async function schreiben(wer, fn) {
  let code = "ok"; let msg = "";
  try {
    await als(wer, async () => {
      const sicht = (await db.query("select value, version from public.app_state where key = $1", [K])).rows[0];
      if (sicht) {
        const r = await db.query("update public.app_state set value = $2, version = $3, updated_at = now() where key = $1 and version = $4",
          [K, JSON.stringify(fn(JSON.parse(sicht.value))), Number(sicht.version) + 1, Number(sicht.version)]);
        if (!r.affectedRows) code = "0-ligne";
      } else {
        const t = (await db.query("select public.app_state_eigen_lesen($1) r", [K])).rows[0].r;
        const teil = t ? JSON.parse(t.value) : [];
        await db.query("select public.app_state_eigen_schreiben($1, $2, $3)", [K, JSON.stringify(fn(Array.isArray(teil) ? teil : [])), t ? Number(t.version) : 0]);
      }
    });
  } catch (e) { code = e.code || "err"; msg = String(e.message || e); }
  return { code, msg };
}
const basis = () => [{ id: "u-basis", typ: "urlaub", name: "Erfunden Bert", maId: "bert-b", status: "eingereicht", erstellt: "2026-11-10T08:00:00.000Z", von: "2026-12-01", bis: "2026-12-05" }];
async function setzen(wert) {
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
                  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [K, JSON.stringify(wert)]);
}
/** L'entrée exacte que App.jsx submit écrit (antragMitMaId : maId sous antraege:ma_antrag_maid_1122, « an » en prod). */
const eintrag = (typ, payload, id) => ({ id, typ, name: MA, maId: KONTEN.ma.maId, status: "eingereicht", erstellt: "2026-11-30T08:00:00.000Z", ...payload });
const DEPOTS = () => [
  ["nachmeldung", eintrag(NACHMELDUNG, nachmeldungPayload({ datum: "2026-11-20", baustelle: "BS-999 · Erfunden", stunden: "8", motiv: "Aushilfe auf Zuruf (erfunden)" }), "a-nm-1")],
  ["reklamation", eintrag(REKLAMATION, reklamationPayload({ datum: "2026-11-10", motiv: "Ende war 15:30, nicht 14:00 (erfunden)" }, { bezug: { id: "09.11-15.11.26_0_1_0", site: "BS-999 · Erfunden", src: "pruef", net: 480 } }), "a-rk-1")],
  ["reklamation · ist_bestreiten", eintrag(REKLAMATION, reklamationPayload({ datum: "2026-11-10", motiv: "Nicht von mir erfasst (erfunden)" }, { bezug: { id: "09.11-15.11.26_0_1_0", site: "BS-999 · Erfunden", src: "pruef", net: 480 }, fremd: { wer: "Lohn Erfunden", kanal: "lohn" } }), "a-rk-2")],
];

beforeAll(async () => {
  db = await basisAufbauen();
  await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "anna-a", name: MA }, { id: "bert-b", name: "Erfunden Bert" }] })]);
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("④ zeitMeldung : le dépôt du MA devant la garde de forme de state:antraege", () => {
  it("① clé AUS : nachmeldung et reklamation passent", async () => {
    await db.exec(AUS);
    for (const [n, d] of DEPOTS()) {
      await setzen(basis());
      expect((await schreiben("ma", (l) => [...l, d])).code, n).toBe("ok");
    }
  }, 300000);
  it("② clé EIN (valeur de production au 30.11) : CONSTAT — refus 23514, typ inconnu, rien d'écrit", async () => {
    await db.exec(EIN);
    for (const [n, d] of DEPOTS()) {
      await setzen(basis());
      const r = await schreiben("ma", (l) => [...l, d]);
      if (process.env.ZEIGE) console.log(n, r);
      expect(r.code, n).toBe("23514");
      expect(r.msg, n).toContain(`unbekannter Typ „${d.typ}“`);
      const l = JSON.parse((await db.query("select value from public.app_state where key = $1", [K])).rows[0].value);
      expect(l.some((a) => a && a.id === d.id), n).toBe(false);
    }
  }, 300000);
  it("témoin : sous EIN, un Urlaub du même MA passe (la garde n'est pas cassée)", async () => {
    await db.exec(EIN);
    await setzen(basis());
    const u = { id: "a-u-1", typ: "urlaub", name: MA, maId: KONTEN.ma.maId, status: "eingereicht", erstellt: "2026-11-30T08:00:00.000Z", von: "2027-01-04", bis: "2027-01-08" };
    expect((await schreiben("ma", (l) => [...l, u])).code).toBe("ok");
  }, 300000);
});
