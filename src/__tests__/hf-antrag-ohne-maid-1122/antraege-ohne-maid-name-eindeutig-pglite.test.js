// ============================================================
//  HOTFIX 22.11.2026 — 20261122140000 : un Mitarbeiter relit ses demandes
//  ANCIENNES sans maId, quand son nom ne désigne qu'UNE fiche.
//
//  Mesure prod (n°1019, lecture seule) : 13 demandes dans state:antraege,
//  aucune ne porte de maId ; sous antraege_eigen_strikt = ein, leur auteur ne
//  les voit plus. Vert sous antraege:ohne_maid_name_eindeutig_1122 = "an" :
//   ① clé éteinte : la lecture d'avant (rien par le nom sous « strikt ») ;
//   ② allumée, nom unique : l'auteur relit sa demande ENTIÈRE ;
//   ③ deux fiches du même nom : ni l'une ni l'autre (la fuite F-L2-2 reste fermée) ;
//   ④ une fiche SUPPRIMÉE du même nom compte aussi ;
//   ⑤ une demande qui PORTE le maId d'un autre n'est jamais rendue par le nom ;
//   ⑥ porte simple = porte groupée ; ⑦ l'inverse, puis la greffe rejouée ; ACL.
//  Monde PGlite : toutes les migrations. DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { welt, als, KONTEN, MA } from "../lot-l-f-l2-2/_welt.js";

const DATEI = "20261122140000_hf_antraege_ohne_maid_name_eindeutig.sql";
const pfad = (ordner, datei) => path.join(process.cwd(), "supabase", ordner, datei);
const INVERSE = pfad("rollback", "20261122140000_hf_antraege_ohne_maid_name_eindeutig_inverse.sql");
const KLE = "antraege:ohne_maid_name_eindeutig_1122";
const KEY = "state:antraege";
const FN = "public.app_state_ma_antraege_sicht(text, jsonb, text, text)";
const DRITTE = "00000000-0000-4000-8000-0000111100c3";
// md5 de pg_get_functiondef, mesurés au PGlite (toutes les migrations de la prod 6fbf1afa6a). VORHER = le corps de
// 20261111419500 : M6 a relevé en prod, en lecture seule, le 22.11 à 12:30:57Z, une empreinte qui commence par 8b10f37e5ad3.
const MD5_VORHER = "8b10f37e5ad344548387aa12aa3cace5", MD5_NACHHER = "040c00bde5a213908dd92981644f2fc7";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (key, wert) => db.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(wert)]);
const karte = async (k, wert) => {
  await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (wert == null) await db.query("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  else await db.query("update public.app_config set value = jsonb_set(value, array[$1], to_jsonb($2::text), true) where key = 'read_from'", [k, wert]);
};
const heisst = (id, name) => db.query("update public.mitarbeiter set name = $1 where id = $2", [name, id]);
async function liest(wer) {
  return als(db, wer, async () => {
    const [{ r: eins }] = (await db.query("select public.app_state_eigen_lesen($1) r", [KEY])).rows;
    const [{ r: viele }] = (await db.query("select public.app_state_eigen_viele_lesen(array[$1]::text[]) r", [KEY])).rows;
    const lesen = (e) => (e && e.value != null ? (typeof e.value === "string" ? JSON.parse(e.value) : e.value) : null);
    const nachId = (l) => Object.fromEntries((l || []).map((a) => [a.id, a]));
    return { eins: nachId(lesen(eins)), viele: nachId(lesen(viele && viele[KEY])) };
  });
}
const md5 = async () => (await q(`select md5(pg_get_functiondef(to_regprocedure('${FN}'))) m`))[0].m;
const darf = async () => (await q(`select has_function_privilege('authenticated', '${FN}', 'execute') a, has_function_privilege('anon', '${FN}', 'execute') b`))[0];

beforeAll(async () => {
  db = await welt([]);
  const anna = KONTEN.anna.name, ben = KONTEN.ben.name;
  await setzen("app:stammdaten", { mitarbeiter: [{ id: "anna-a", name: anna }, { id: "ben-b", name: ben }] });
  await setzen(KEY, [
    { id: "a-alt", name: anna, typ: "urlaub", art: "Urlaub", von: "2026-12-01", bis: "2026-12-02", status: "eingereicht", detail: "alt, ohne maId" },
    { id: "a-fremd", name: anna, maId: "ben-b", typ: "urlaub", art: "Urlaub", von: "2026-12-07", bis: "2026-12-08", status: "eingereicht", detail: "trägt Bens maId" },
    { id: "b-alt", name: ben, typ: "krank", art: "Krank", von: "2026-12-03", bis: "2026-12-03", status: "eingereicht", detail: "Ben alt, ohne maId" },
  ]);
  // la fiche JSON et sa ligne de table sont la MÊME personne (source_key, comme la reprise de la prod)
  await db.query("update public.mitarbeiter set source_key = 'anna-a' where id = $1", [MA.anna]);
  await db.query("update public.mitarbeiter set source_key = 'ben-b' where id = $1", [MA.ben]);
  await karte("antraege_eigen_strikt", "ein");
}, 600000);
afterAll(async () => { await db?.close(); });

describe("20261122140000 · le repli étroit par le nom", () => {
  it("① clé ÉTEINTE (strikt ein) : la lecture d'avant — la demande sans maId n'est pas « la mienne »", async () => {
    await karte(KLE, null);
    const { eins } = await liest("anna");
    expect(eins["a-alt"]?.detail).toBeUndefined();
    await karte(KLE, "ein");   // seule la valeur exacte « an » allume
    expect((await liest("anna")).eins["a-alt"]?.detail).toBeUndefined();
  });

  it("② ALLUMÉE, nom unique : Anna relit ENTIÈRE sa demande ancienne ; Ben la sienne ; chacun pas celle de l'autre", async () => {
    await karte(KLE, "an");
    const a = (await liest("anna")).eins, b = (await liest("ben")).eins;
    expect(a["a-alt"].detail).toBe("alt, ohne maId");
    expect(a["b-alt"]?.detail).toBeUndefined();
    expect(b["b-alt"].detail).toBe("Ben alt, ohne maId");
    expect(b["a-alt"]?.detail).toBeUndefined();
  });

  it("⑤ une demande qui porte le maId d'un AUTRE n'est jamais rendue par le nom", async () => {
    await karte(KLE, "an");
    expect((await liest("anna")).eins["a-fremd"]?.detail).toBeUndefined();
  });

  it("⑥ la porte simple et la porte groupée disent pareil", async () => {
    await karte(KLE, "an");
    const { eins, viele } = await liest("anna");
    expect(viele).toEqual(eins);
  });

  it("③ deux fiches du MÊME nom : ni l'une ni l'autre ne reçoit le détail (F-L2-2 reste fermée)", async () => {
    await karte(KLE, "an");
    await heisst(MA.ben, KONTEN.anna.name);
    try {
      expect((await liest("anna")).eins["a-alt"]?.detail).toBeUndefined();
      expect((await liest("ben")).eins["a-alt"]?.detail).toBeUndefined();
    } finally { await heisst(MA.ben, KONTEN.ben.name); }
    expect((await liest("anna")).eins["a-alt"].detail).toBe("alt, ohne maId");
  });

  it("④ une fiche SUPPRIMÉE du même nom compte aussi : pas de détail", async () => {
    await karte(KLE, "an");
    await db.query("insert into public.mitarbeiter (id, name, quelle, deleted_at) values ($1, $2, 'bank', now())", [DRITTE, KONTEN.anna.name]);
    try { expect((await liest("anna")).eins["a-alt"]?.detail).toBeUndefined(); }
    finally { await db.query("delete from public.mitarbeiter where id = $1", [DRITTE]); }
    expect((await liest("anna")).eins["a-alt"].detail).toBe("alt, ohne maId");
  });

  it("③b (M8, 14:13Z) homonyme dans app:stammdaten SEUL — la table porte encore l'ancien nom : ni l'un ni l'autre ne reçoit le détail", async () => {
    await karte(KLE, "an");
    const sd = { mitarbeiter: [{ id: "anna-a", name: KONTEN.anna.name }, { id: "ben-b", name: KONTEN.ben.name }] };
    // l'identité d'un compte vient d'ABORD de app:stammdaten (app_state_ma_akte) : Ben y porte le nom d'Anna, la table non.
    await setzen("app:stammdaten", { mitarbeiter: [sd.mitarbeiter[0], { id: "ben-b", name: KONTEN.anna.name }] });
    try {
      const b = (await liest("ben")).eins, a = (await liest("anna")).eins;
      expect(b["a-alt"]?.detail, "Ben lit la demande d'Anna").toBeUndefined();
      expect(a["a-alt"]?.detail, "nom ambigu : pas de repli pour Anna non plus").toBeUndefined();
    } finally { await setzen("app:stammdaten", sd); }
  });

  it("③c fail-closed : app:stammdaten illisible ou sans liste → pas de repli", async () => {
    await karte(KLE, "an");
    const sd = { mitarbeiter: [{ id: "anna-a", name: KONTEN.anna.name }, { id: "ben-b", name: KONTEN.ben.name }] };
    await setzen("app:stammdaten", { mitarbeiter: "kaputt" });
    try { expect((await liest("anna")).eins["a-alt"]?.detail).toBeUndefined(); }
    finally { await setzen("app:stammdaten", sd); }
  });

  it("③d une fiche JSON SANS ligne de table rapprochée et une ligne du même nom : deux personnes → pas de repli", async () => {
    await karte(KLE, "an");
    await db.query("update public.mitarbeiter set source_key = null where id = $1", [MA.anna]);
    try { expect((await liest("anna")).eins["a-alt"]?.detail).toBeUndefined(); }
    finally { await db.query("update public.mitarbeiter set source_key = 'anna-a' where id = $1", [MA.anna]); }
    expect((await liest("anna")).eins["a-alt"].detail).toBe("alt, ohne maId");
  });

  it("la fonction d'unicité : nom vide, inconnu → false ; nom unique → true ; personne ne peut l'appeler directement", async () => {
    const eind = async (n) => (await q("select public.app_state_ma_antrag_name_eindeutig(public.app_state_ma_namensschluessel($1)) r", [n]))[0].r;
    expect(await eind(KONTEN.anna.name)).toBe(true);
    expect(await eind("Niemand Unbekannt")).toBe(false);
    expect((await q("select public.app_state_ma_antrag_name_eindeutig('') r"))[0].r).toBe(false);
    expect((await q("select public.app_state_ma_antrag_name_eindeutig(null) r"))[0].r).toBe(false);
    const r = (await q("select has_function_privilege('authenticated', 'public.app_state_ma_antrag_name_eindeutig(text)', 'execute') a, has_function_privilege('anon', 'public.app_state_ma_antrag_name_eindeutig(text)', 'execute') b"))[0];
    expect(r).toEqual({ a: false, b: false });
  });

  it("sans « strikt » : la clé ne change rien (le nom vaut comme avant)", async () => {
    await karte("antraege_eigen_strikt", null);
    try {
      await karte(KLE, null); const ohne = (await liest("anna")).eins;
      await karte(KLE, "an"); const mit = (await liest("anna")).eins;
      expect(mit).toEqual(ohne);
      expect(ohne["a-alt"].detail).toBe("alt, ohne maId");
    } finally { await karte("antraege_eigen_strikt", "ein"); }
  });
});

describe("20261122140000 · la forme, l'inverse, les droits", () => {
  it("le fichier : greffe gardée, aucun DELETE, aucun DROP, aucune donnée", () => {
    const roh = fs.readFileSync(pfad("migrations", DATEI), "utf8").replace(/--[^\n]*/g, "");
    expect(/\b(delete|drop|truncate|insert|update)\b/i.test(roh)).toBe(false);
    expect(roh).toContain("/* 20261122140000 */");
    expect(roh).toContain("LOT L F-L2-2");
  });

  it("le rejeu de 20261111419500 (qui remplace tout corps portant son marqueur) ne défait PAS la greffe", async () => {
    const vorher = await md5();
    expect(vorher).toBe(MD5_NACHHER);
    await db.exec(__anwenden(() => fs.readFileSync(pfad("migrations", "20261111419500_lot_l_antraege_eigen_nur_mit_id.sql"), "utf8")));
    expect(await md5()).toBe(vorher);
    await karte(KLE, "an");
    expect((await liest("anna")).eins["a-alt"].detail).toBe("alt, ohne maId");
  });

  it("⑦ la greffe est posée ; l'inverse rend le corps d'avant ; rejouée, elle revient à l'identique ; ACL inchangée", async () => {
    const def = async () => (await q(`select pg_get_functiondef(to_regprocedure('${FN}')) d`))[0].d;
    const nachher = await md5();
    expect(nachher).toBe(MD5_NACHHER);
    expect(await def()).toContain("/* 20261122140000 */");
    expect(await darf()).toEqual({ a: false, b: false });
    await db.exec(__anwenden(() => fs.readFileSync(INVERSE, "utf8")));
    expect(await md5()).toBe(MD5_VORHER);
    const zurueck = await def();
    expect(zurueck).not.toContain("20261122140000");
    expect(zurueck).not.toContain(KLE);
    expect(zurueck).toContain("and a.nk = p_name and not v_strikt)");
    expect((await q("select to_regprocedure('public.app_state_ma_antrag_name_eindeutig(text)') is null as weg"))[0].weg).toBe(true);
    expect(await darf()).toEqual({ a: false, b: false });
    await db.exec(__anwenden(() => fs.readFileSync(INVERSE, "utf8")));   // idempotente
    await db.exec(__anwenden(() => fs.readFileSync(pfad("migrations", DATEI), "utf8")));
    expect(await md5()).toBe(nachher);
    await db.exec(__anwenden(() => fs.readFileSync(pfad("migrations", DATEI), "utf8")));   // rejouable
    expect(await md5()).toBe(nachher);
    expect(await darf()).toEqual({ a: false, b: false });
  });
});
