// ============================================================
//  AUDIT APP · LOT LN — correctif 20261128412000 (lot DSGVO2, 28.11.2026) : la cloche du dépôt MA
//  (trg_97_ln_ma_eingang_glocke, 20261128210000) rend josan.intern TEL QU'ELLE L'A TROUVÉ, même quand elle
//  échoue AVANT d'avoir lu sa valeur d'entrée.
//  Reproduction : la correction d'un LN refusé dont le compteur anzahlAblehnungen ne tient pas dans un int
//  (« 99999999999 ») lève integer out of range au calcul de la ronde, AVANT la lecture de v_intern ; le
//  gestionnaire remettait josan.intern à '' au lieu de sa valeur d'entrée.
//   ROUGE (sans 412000) : josan.intern = 'probe' avant l'écriture, '' après ;
//   VERT  (avec 412000) : 'probe' après ; le dépôt passe dans les deux cas ; le chemin normal ne change pas.
//  PGlite + toutes les migrations sauf 412000 (w4/_ma-schreiben.js). DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, aendern, lesen } from "../w4/_ma-schreiben.js";
import { ohneSupabaseExtension } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261128412000_ln_ma_eingang_glocke_intern.sql";
const MIG_PFAD = path.join(process.cwd(), "supabase", "migrations", MIG);
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261128412000_ln_ma_eingang_glocke_intern_inverse.sql");
const LNB = "00000000-0000-4000-8000-0000000a4a19";
const zelle = (name, id) => ["Sakra", name, "", "", id, ""];
const leer = () => ["", "", "", ""];
const WOCHE = {
  tag: "KW47", monday: "2026-11-16T00:00:00.000Z",
  blocks: [{ a: "Baustelle A", rn: "", t: ["", "A", "A", "A", "", "", ""], d: [], m: [],
    p: [[leer(), zelle("Anna Arndt", "anna-a"), zelle("Anna Arndt", "anna-a"), zelle("Anna Arndt", "anna-a"), leer(), leer(), leer()]] }],
};
const K = "state:ln";
const meta = (ts, fileId) => ({ st: "hochgeladen", fileId, fname: "ln.pdf", wer: "Anna Arndt", quelle: "mitarbeiter", baustelle: "A", tage: [2], ts });
const abgelehnt = (runde) => ({ st: "abgelehnt", wer: "Anna Arndt", quelle: "mitarbeiter", fileId: "f-0", anzahlAblehnungen: runde, pruefer: "LNB", pruefTs: "2026-11-18T08:00:00Z" });

let db;
const glocken = async () => (await db.query("select quelle_id, typ, titel from public.notifications where empfaenger_id = $1 and quelle_id like 'ln-eingereicht:%' order by quelle_id", [LNB])).rows;
const intern = async () => (await db.query("select current_setting('josan.intern', true) v")).rows[0].v;

/** La correction du Mitarbeiter, dans UNE transaction où josan.intern vaut déjà « probe ». */
async function korrigieren(tag, fileId, runde) {
  await setzen(db, K, { ...(await lesen(db, K)).value, [`KW47|0|${tag}`]: abgelehnt(runde) });
  await db.exec("begin");
  try {
    await db.query("select set_config('josan.intern', 'probe', true)");
    const r = await aendern(db, "anna", K, (m) => ({ ...(m || {}), [`KW47|0|${tag}`]: { ...meta(`2026-11-1${tag}T19:00:00Z`, fileId), tage: [tag] } }), {});
    const v = await intern();
    await db.exec("commit");
    return { r, v, st: (await lesen(db, K)).value[`KW47|0|${tag}`].st };
  } catch (e) { await db.exec("rollback"); throw e; }
}

beforeAll(async () => {
  db = await baseAufbauen({ ohne: [MIG] });
  await db.query("insert into auth.users (id, email) values ($1, 'lnb2@test')", [LNB]);
  await db.query("insert into public.profiles (id, email, role, drole, aktiv) values ($1, 'lnb2@test', 'disposition', 'lnb', true)", [LNB]);
  await setzen(db, "plan:week:KW47", WOCHE);
  await setzen(db, K, {});
  await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value",
    [JSON.stringify({ "ln:ma_eingang_glocke_1128": "an" })]);
}, 1200000);
afterAll(async () => { if (db) await db.close(); });

describe("cloche du dépôt MA : josan.intern rendu tel quel", () => {
  it("ROUGE sans 412000 : une erreur levée tôt remet josan.intern à vide (le dépôt passe, aucune cloche)", async () => {
    const x = await korrigieren(1, "f-1", "99999999999");
    expect(x.r.ok, JSON.stringify(x.r)).toBe(true);
    expect(x.st).toBe("hochgeladen");
    expect(x.v).toBe("");
    expect(await glocken()).toEqual([]);
  });
  it("pose : rejouable ; même corps que 210000 hors la lecture de v_intern ; mêmes droits", async () => {
    const acl = async () => (await db.query("select proacl::text a, prosecdef s from pg_proc where oid = 'public.ln_ma_eingang_glocke_trg()'::regprocedure")).rows[0];
    const vor = await acl();
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(MIG_PFAD, "utf8"))));
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(MIG_PFAD, "utf8"))));
    expect(await acl()).toEqual(vor);
    const koerper = (f) => { const t = fs.readFileSync(f, "utf8"); return t.slice(t.indexOf("\nas $$"), t.indexOf("end $$;")); };
    const alt = koerper(path.join(process.cwd(), "supabase", "migrations", "20261128210000_ln_ma_eingang_glocke.sql")).split("\n").filter((l) => !/^\s*--/.test(l));
    const neu = koerper(MIG_PFAD).split("\n").filter((l) => !/^\s*--/.test(l));
    const weg = alt.filter((l) => !neu.includes(l));
    const dazu = neu.filter((l) => !alt.includes(l));
    expect(weg.map((l) => l.trim())).toEqual(["v_intern  text;", "v_intern := current_setting('josan.intern', true);"]);
    expect(dazu.map((l) => l.trim())).toEqual(["v_intern  text := current_setting('josan.intern', true);"]);
  });
  it("VERT : la même erreur tôt rend josan.intern = « probe » ; le dépôt passe", async () => {
    const x = await korrigieren(2, "f-2", "99999999999");
    expect(x.r.ok, JSON.stringify(x.r)).toBe(true);
    expect(x.st).toBe("hochgeladen");
    expect(x.v).toBe("probe");
  });
  it("le chemin normal ne change pas : la cloche « korrigiert — 2. Prüfung » part, josan.intern rendu", async () => {
    const x = await korrigieren(3, "f-3", 1);
    expect(x.r.ok, JSON.stringify(x.r)).toBe(true);
    expect(x.v).toBe("probe");
    const g = (await glocken()).find((y) => y.quelle_id === "ln-eingereicht:KW47|0|3");
    expect(g && g.typ).toBe("ln_korrigiert");
    expect(g.titel).toBe("Leistungsnachweis korrigiert — 2. Prüfung");
  });
  it("aller → retour (corps de 210000) → re-aller", async () => {
    const m = async () => (await db.query("select md5(prosrc) m from pg_proc where oid = 'public.ln_ma_eingang_glocke_trg()'::regprocedure")).rows[0].m;
    const neu = await m();
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(INVERSE, "utf8"))));
    const zurueck = await m();
    expect(zurueck).not.toBe(neu);
    await db.exec("begin");
    const t = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", "20261128210000_ln_ma_eingang_glocke.sql"), "utf8");
    await db.exec(t.slice(t.indexOf("create or replace function public.ln_ma_eingang_glocke_trg()"), t.lastIndexOf("drop trigger if exists")));
    expect(await m()).toBe(zurueck);
    await db.exec("rollback");
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(MIG_PFAD, "utf8"))));
    expect(await m()).toBe(neu);
  });
});
