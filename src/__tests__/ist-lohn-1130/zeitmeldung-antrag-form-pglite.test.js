// ============================================================
//  30.11.2026 · ISTZEIT LOHN → MITARBEITER ④ — LA CONTESTATION ARRIVE AU SERVEUR.
//
//  « Tag nachmelden » / « Reklamieren » / « Zeiten bestreiten » (zeitMeldung, T05 + R10) déposent un Antrag de typ
//  « nachmeldung » ou « reklamation » dans state:antraege, par la porte d'Antrag du MA (App.jsx submit →
//  abwesenheitTor.erfassen → app_state). La garde de FORME de state:antraege (20261111429850, trg_17,
//  read_from["antraege.form_check"] = "ein", relevé en production le 30.11) bornait le typ d'une entrée NEUVE à
//  urlaub, krank, gespraech, sonstige, sonst, tausch, vorschuss : T05 (12.11) est venu APRÈS sans l'étendre.
//  MESURÉ AVANT (TZ_ROT=1 = monde sans 20261130050000) : clé EIN → 23514 « unbekannter Typ » pour les trois dépôts.
//  CORRECTION 20261130050000 : `typ_bekannt` connaît « nachmeldung » et « reklamation », et rien d'autre ne change.
//   ① AUS : passent (inchangé) ;
//   ② EIN : les trois dépôts EXACTS de zeitMeldung/logic.js passent ; l'Urlaub témoin passe ; un typ inconnu reste
//      refusé ; les autres règles jugent toujours les deux typs neufs (id, nom, statut, id double) ;
//   ③ le corps neuf = le corps de 20261111429850, mot pour mot, sauf la liste de typ_bekannt (empreintes md5 dites).
//  Droits de PRODUCTION (supabase/baseline/rollenrechte-produktion.json, _basis.js). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";
import { nachmeldungPayload, reklamationPayload, NACHMELDUNG, REKLAMATION, IST_BESTREITEN } from "../../modules/zeitMeldung/logic.js";

const K = "state:antraege";
const NEU_MIG = "20261130050000_antraege_form_zeitmeldung_typen.sql";
const ALT_MIG = "20261111429850_e8_antraege_form_check.sql";
const ROT = process.env.TZ_ROT === "1";
/** md5(prosrc) de public.antraege_form_verstoesse — à comparer en production avant la pose (voir l'en-tête de la migration). */
export const EMPREINTE_ALT = "6c780fba7f8b818da596e2802f848483";
export const EMPREINTE_NEU = "9f22ca8496c916bc70e59ff07f54908f";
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
const liste = async () => JSON.parse((await db.query("select value from public.app_state where key = $1", [K])).rows[0].value);
/** L'entrée exacte que App.jsx submit écrit (antragMitMaId : maId sous antraege:ma_antrag_maid_1122, « an » en prod). */
const eintrag = (typ, payload, id, extra = {}) => ({ id, typ, name: MA, maId: KONTEN.ma.maId, status: "eingereicht", erstellt: "2026-11-30T08:00:00.000Z", ...payload, ...extra });
const BEZUG = { id: "09.11-15.11.26_0_1_0", site: "BS-999 · Erfunden", src: "pruef", net: 480 };
const nm = (id, extra) => eintrag(NACHMELDUNG, nachmeldungPayload({ datum: "2026-11-20", baustelle: "BS-999 · Erfunden", stunden: "7:30", motiv: "Aushilfe auf Zuruf (erfunden)" }, { monatZu: false }), id, extra);
const rk = (id, extra) => eintrag(REKLAMATION, reklamationPayload({ datum: "2026-11-10", motiv: "Ende war 15:30, nicht 14:00 (erfunden)" }, { bezug: BEZUG, monatZu: true, fileAtt: { fileId: "f-erf", fname: "beleg.pdf" } }), id, extra);
const ib = (id, extra) => eintrag(REKLAMATION, reklamationPayload({ datum: "2026-11-10", motiv: "Nicht von mir erfasst (erfunden)" }, { bezug: BEZUG, fremd: { wer: "Sakra Erfunden", kanal: "sakra" }, sakraMaId: "bert-b" }), id, extra);
const DEPOTS = () => [["nachmeldung", nm("a-nm-1")], ["reklamation", rk("a-rk-1")], ["reklamation · ist_bestreiten", ib("a-rk-2")]];

beforeAll(async () => {
  db = await basisAufbauen(ROT ? { ohne: [NEU_MIG] } : {});
  await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "anna-a", name: MA }, { id: "bert-b", name: "Erfunden Bert" }] })]);
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("④ zeitMeldung : le dépôt du MA devant la garde de forme de state:antraege", () => {
  it("préalable : la charge est bien celle de zeitMeldung (typ, art ist_bestreiten, sans heure Ist)", () => {
    const [[, a], [, b], [, c]] = DEPOTS();
    expect([a.typ, b.typ, c.typ, c.art]).toEqual(["nachmeldung", "reklamation", "reklamation", IST_BESTREITEN]);
    expect(a).toMatchObject({ von: "2026-11-20", bis: "2026-11-20", gemeldetMin: 450, zaehltNicht: true });
    expect(c.glockeAuch).toEqual(["ma:bert-b"]);
  });

  it("① clé AUS : nachmeldung et reklamation passent (inchangé)", async () => {
    await db.exec(AUS);
    for (const [n, d] of DEPOTS()) {
      await setzen(basis());
      expect((await schreiben("ma", (l) => [...l, d])).code, n).toBe("ok");
    }
  }, 300000);

  it("② clé EIN (valeur de production au 30.11) : les trois dépôts du MA passent et sont écrits", async () => {
    await db.exec(EIN);
    for (const [n, d] of DEPOTS()) {
      await setzen(basis());
      const r = await schreiben("ma", (l) => [...l, d]);
      expect(r, n).toEqual({ code: "ok", msg: "" });
      expect((await liste()).some((a) => a && a.id === d.id), n).toBe(true);
    }
  }, 300000);

  it("② clé EIN : la décision du Lohn (genehmigt, abgelehnt, rueckfrage) et le retrait du MA passent", async () => {
    await db.exec(EIN);
    for (const status of ["genehmigt", "abgelehnt", "rueckfrage"]) {
      await setzen([...basis(), rk("a-rk-d")]);
      const r = await schreiben("lohn", (l) => l.map((a) => (a.id === "a-rk-d" ? { ...a, status, entscheidGrund: "erfunden", entschieden: "2026-11-30T09:00:00.000Z" } : a)));
      expect(r.code, status).toBe("ok");
    }
    await setzen([...basis(), nm("a-nm-z")]);
    expect((await schreiben("ma", (l) => l.map((a) => (a.id === "a-nm-z" ? { ...a, status: "storniert", zurueckGrund: "erfunden" } : a)))).code).toBe("ok");
  }, 300000);

  it("② clé EIN : l'Urlaub témoin passe ; un typ inconnu reste refusé", async () => {
    await db.exec(EIN);
    await setzen(basis());
    const u = { id: "a-u-1", typ: "urlaub", name: MA, maId: KONTEN.ma.maId, status: "eingereicht", erstellt: "2026-11-30T08:00:00.000Z", von: "2027-01-04", bis: "2027-01-08" };
    expect((await schreiben("ma", (l) => [...l, u])).code).toBe("ok");
    for (const typ of ["ferien", "Reklamation", "nachmeldungen", ""]) {
      await setzen(basis());
      const r = await schreiben("ma", (l) => [...l, nm("a-x", { typ })]);
      expect(r.code, typ).toBe("23514");
      expect(r.msg, typ).toContain("Regel typ_bekannt:");
    }
  }, 300000);

  it("② clé EIN : les autres règles jugent toujours les deux typs neufs", async () => {
    await db.exec(EIN);
    const faelle = [
      ["name_pflicht", (l) => [...l, rk("a-n", { name: "  " })]],
      ["status_bekannt", (l) => [...l, nm("a-s", { status: "vielleicht" })]],
      ["id_pflicht", (l) => [...l, rk("")]],
      ["id_eindeutig", (l) => [...l, nm("a-d"), nm("a-d")]],
    ];
    for (const [regel, fn] of faelle) {
      await setzen(basis());
      const r = await schreiben("chefin", fn);   // un écrivain du bureau, comme le banc e8 (le MA est déjà arrêté plus tôt par la garde du propriétaire, 42501)
      expect(r.code, regel).toBe("23514");
      expect(r.msg, regel).toContain(`Regel ${regel}:`);
      expect(await liste(), regel).toEqual(basis());
    }
  }, 300000);
});

describe("③ le corps : celui de 20261111429850, sauf la liste de typ_bekannt", () => {
  const alterBlock = () => {
    const s = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", ALT_MIG), "utf8");
    const a = s.indexOf("create or replace function public.antraege_form_verstoesse");
    return s.slice(a, s.indexOf("revoke all on function public.antraege_form_verstoesse", a));
  };
  const prosrc = async () => (await db.query("select prosrc, md5(prosrc) m from pg_proc where oid = 'public.antraege_form_verstoesse(jsonb, jsonb)'::regprocedure")).rows[0];
  it("empreintes md5(prosrc) : avant (corps du dépôt, à comparer en prod) et après", async () => {
    await db.exec("begin");
    let alt;
    try { await db.exec(alterBlock()); alt = await prosrc(); } finally { await db.exec("rollback"); }
    const jetzt = await prosrc();
    expect(alt.m, "corps d'avant (20261111429850)").toBe(EMPREINTE_ALT);
    if (ROT) { expect(jetzt.m).toBe(EMPREINTE_ALT); return; }
    expect(jetzt.m, "corps après 20261130050000").toBe(EMPREINTE_NEU);
    const LISTE = "'sonst', 'tausch', 'vorschuss')";
    const neu = "'sonst', 'tausch', 'vorschuss',\n                                             'nachmeldung', 'reklamation')   -- 20261130050000 : T05 (zeitMeldung)";
    expect(alt.prosrc.split(LISTE).length - 1).toBe(1);
    expect(jetzt.prosrc).toBe(alt.prosrc.replace(LISTE, neu));
  }, 300000);
  it("mêmes attributs : sql, immutable, search_path, pas d'exécution pour authenticated", async () => {
    const r = (await db.query(`select l.lanname, p.provolatile, p.proconfig, has_function_privilege('authenticated', p.oid, 'execute') x
      from pg_proc p join pg_language l on l.oid = p.prolang where p.oid = 'public.antraege_form_verstoesse(jsonb, jsonb)'::regprocedure`)).rows[0];
    expect(r).toMatchObject({ lanname: "sql", provolatile: "i", proconfig: ["search_path=public, pg_temp"], x: false });
  }, 300000);
});
