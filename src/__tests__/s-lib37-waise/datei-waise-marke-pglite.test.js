// ============================================================
//  FICHIERS ORPHELINS, A2' (13.11.2026, M2.s-lib37) — migration 20261113431440 (numéro A.mig …0dnv, plan
//  relu OUI par chef-serveur-2 …tc69). Interrupteur read_from["app_state.datei_waise_eng"] = « ein ».
//  Monde = toutes les migrations + seed + droits de PRODUCTION, 15 profils Dispo + 1 MA (droits-fuites/_basis.js),
//  comparé à un monde SANS la migration.
//   ① AUS = aujourd'hui (marque calculée ou non) : les lecteurs des 15 fichiers sont les MÊMES que sans la migration ;
//   ② AN : orphelin → auteur + Admin/GF ; sans auteur → Admin/GF ; auteur α (storage.objects.owner) reconnu ;
//   ③ AN : référencés app_state (state:ln, baustellenfotos, dokumente, chat), colonne de fichier, AU de
//      Krankmeldung (5 profils + MA) : inchangés ;
//   ④ AN : référencé SEULEMENT par le registre kv4 (dateien_kv_eintraege, kv_zeilen), par le registre eigen
//      (dispo_profile.daten), par une colonne 2c (arbeitsunfaelle.foto_datei) : PAS orphelin ;
//   ⑤ délai de grâce (fichier jeune non marqué) ; démarque immédiate par le trigger sous AN, inerte sous AUS ;
//   ⑥ calcul idempotent, compteurs sans id, AUCUN DELETE (lignes jamais en baisse) ;
//   ⑧ anon et authenticated → 42501 sur les 4 fonctions ; greffe unique et rejouable ; ETAT-CIBLE.
//  (⑦ coût : datei-waise-marke-kosten-pglite.test.js.)  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code, DROLES, KONTEN } from "../droits-fuites/_basis.js";

export const MIG = "20261113432750_app_state_datei_waise_marke.sql";
const MIG_SQL = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
const ALLE = [...DROLES, "ma"];
const id = (n, p) => `${p}-11111111-aaaa-4bbb-8ccc-${String(n).padStart(12, "0")}`;
const F = {
  waise: id(1, "waise"), ohneAutor: id(2, "waise2"), alpha: id(3, "waise3"), ma: id(4, "maeigen"),
  ln: id(5, "lnref"), fotos: id(6, "bfoto"), doku: id(7, "doku"), chat: id(8, "chatanh"), krank: id(9, "au"),
  spalte: id(10, "unfall"), kv4: id(11, "kv4"), kvzeile: id(12, "kvzeile"), eigen: id(13, "eigen"),
  jung: id(14, "jung"),
};
const ALT = Object.keys(F).filter((k) => k !== "jung");
const blob = JSON.stringify({ name: "x.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,RVJGVU5ERU4=" });

async function saeen(db) {
  const q = (s, p) => db.query(s, p);
  const setState = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  for (const v of Object.values(F)) await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do nothing", ["file:" + v, blob]);
  await q("update public.app_state set updated_at = now() - interval '3 days' where key = any($1)", [ALT.map((k) => "file:" + F[k])]);
  await q("insert into public.app_state_ma_dateiautor (key, profil) values ($1, $2), ($3, $4) on conflict (key) do nothing",
    ["file:" + F.waise, KONTEN.lnb.sub, "file:" + F.ma, KONTEN.ma.sub]);
  await setState("state:ln", [{ id: "ln-1", dateiId: F.ln }]);
  await setState("state:baustellenfotos", { "bs-1": [{ id: "p-1", fileId: F.fotos }] });
  await setState("state:dokumente", [{ id: "d-1", dateiId: F.doku }]);
  await setState("chat:konv:team-1", [{ id: "m-1", text: "Foto", anhang: { fileId: F.chat } }]);
  await setState("state:antraege", [{ id: "a-1", typ: "krank", maId: "anna-a", fileId: F.krank, von: "2026-11-02", bis: "2026-11-03" }]);
  await setState("state:fileindex", Object.values(F));
  await db.exec("set session_replication_role = replica");   // FK et gardes des tables sautées : seule la colonne compte ici
  await q("create table if not exists public.arbeitsunfaelle (id uuid primary key default gen_random_uuid(), foto_datei text)");
  await q("alter table public.arbeitsunfaelle add column if not exists foto_datei text");
  await q("insert into public.arbeitsunfaelle (id, profil, ma_id, unfall_am, baustelle, hergang, koerperteil, erste_hilfe, arbeitsunfaehig, foto_datei) values (gen_random_uuid(), gen_random_uuid(), 'm-banc', now(), 'B', 'H', 'K', false, false, $1)", [F.spalte]);   // train 38 : la vraie table T01 (432240) est dans le monde ; ligne complète, même fait vérifié (foto_datei référencée)
  await q("insert into public.dateien_kv_eintraege (quelle, teil, eintrag_id, daten) values ('state:dateien_status', '', 'e-1', $1)", [JSON.stringify({ id: "e-1", fileId: F.kv4 })]);
  await q("insert into public.kv_zeilen (schluessel, teil, eintrag_id, domaene, daten) values ('state:kosten-x', '', 'z-1', 'rest', $1)", [JSON.stringify({ fileId: F.kvzeile })]);
  await q("insert into public.dispo_profile (email, daten) values ('eigen@df.test', $1)", [JSON.stringify({ bild: F.eigen })]);
  await db.exec("set session_replication_role = origin");
  // (α) l'auteur par le bucket : storage.objects.owner (créé ici si le décor ne l'a pas)
  await db.exec("create schema if not exists storage");
  await q("create table if not exists storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner uuid)");
  await q("alter table storage.objects add column if not exists owner uuid");
  await q("insert into storage.objects (bucket_id, name, owner) values ('kv-dateien', $1, $2)", ["file:" + F.alpha, KONTEN.fuhrpark.sub]);
}
const schalter = (db, an) => db.query(an
  ? "update public.app_config set value = coalesce(value, '{}'::jsonb) || '{\"app_state.datei_waise_eng\":\"ein\"}'::jsonb where key = 'read_from'"
  : "update public.app_config set value = value - 'app_state.datei_waise_eng' where key = 'read_from'");
const berechnen = async (db) => (await db.query("select public.app_state_datei_waisen_berechnen() r")).rows[0].r;
const zeilen = async (db) => (await db.query("select count(*)::int n from public.app_state_datei_waise")).rows[0].n;
const markiert = async (db, k) => (await db.query("select waise from public.app_state_datei_waise where key = $1", ["file:" + F[k]])).rows[0]?.waise ?? null;
async function leser(db, v) {
  const out = [];
  for (const r of ALLE) if ((await als(db, r, () => db.query("select 1 from public.app_state where key = $1", ["file:" + v]))).rows.length) out.push(r);
  return out.sort();
}
async function alleLeser(db) { const o = {}; for (const [k, v] of Object.entries(F)) o[k] = await leser(db, v); return o; }

let mit, ohne, vorher, nachher, zaehler1;
const ZEILEN = [];
beforeAll(async () => {
  [mit, ohne] = await Promise.all([basisAufbauen({}), basisAufbauen({ ohne: [MIG] })]);
  for (const db of [mit, ohne]) {
    await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
    await saeen(db);
  }
  vorher = await alleLeser(ohne);
}, 900000);
afterAll(async () => {
  if (process.env.WAISE_ZEIGEN) fs.writeFileSync(process.env.WAISE_ZEIGEN, JSON.stringify({ vorher, nachher, zaehler1, ZEILEN }, null, 1));
  await mit?.close(); await ohne?.close();
});

describe("A2' · AUS = aujourd'hui", () => {
  it("témoin : sans la migration, les orphelins sont lus par les 15 Dispo (la faute)", () => {
    for (const k of ["waise", "ohneAutor", "alpha"]) expect(vorher[k], k).toEqual([...DROLES].sort());
  });
  it("① AUS, marque NON calculée : lecteurs identiques au monde sans la migration", async () => {
    await schalter(mit, false);
    expect(await alleLeser(mit)).toEqual(vorher);
  });
  it("① AUS, marque CALCULÉE : lecteurs toujours identiques (la marque seule ne ferme rien)", async () => {
    zaehler1 = await berechnen(mit); ZEILEN.push(await zeilen(mit));
    expect(await alleLeser(mit)).toEqual(vorher);
  });
});

describe("A2' · le calcul hors lecture", () => {
  it("⑥ compteurs seulement, jamais un id", () => {
    expect(Object.keys(zaehler1).sort()).toEqual(["demarkiert", "geprueft", "markiert", "markiert_ohne_autor"]);
    for (const v of Object.values(zaehler1)) expect(typeof v).toBe("number");
    expect(JSON.stringify(zaehler1)).not.toMatch(/11111111/);
  });
  it("② / ④ / ⑤ : sont marqués EXACTEMENT les 4 orphelins vrais (waise, ohneAutor, alpha, ma)", async () => {
    const m = (await mit.query("select key from public.app_state_datei_waise where waise order by key")).rows.map((r) => r.key);
    expect(m).toEqual(["waise", "ohneAutor", "alpha", "ma"].map((k) => "file:" + F[k]).sort());
    expect(zaehler1.markiert).toBe(4);
    expect(zaehler1.markiert_ohne_autor).toBe(1);
  });
  it("⑤ délai de grâce : le fichier jeune (< 1 h) n'est pas marqué", async () => {
    expect(await markiert(mit, "jung")).toBe(null);
  });
  it("② auteurs : ma_dateiautor (lnb, ma), storage_owner (α : fuhrpark), sans auteur", async () => {
    const r = Object.fromEntries((await mit.query("select key, autor::text a, autor_quelle q from public.app_state_datei_waise")).rows.map((x) => [x.key, [x.a, x.q]]));
    expect(r["file:" + F.waise]).toEqual([KONTEN.lnb.sub, "ma_dateiautor"]);
    expect(r["file:" + F.ma]).toEqual([KONTEN.ma.sub, "ma_dateiautor"]);
    expect(r["file:" + F.alpha]).toEqual([KONTEN.fuhrpark.sub, "storage_owner"]);
    expect(r["file:" + F.ohneAutor]).toEqual([null, null]);
  });
  it("⑥ idempotent : un 2e calcul rend les mêmes marques, sans ligne en moins", async () => {
    const avant = (await mit.query("select key, waise, autor from public.app_state_datei_waise order by key")).rows;
    const z2 = await berechnen(mit); ZEILEN.push(await zeilen(mit));
    expect(z2.markiert).toBe(4); expect(z2.demarkiert).toBe(0);
    expect((await mit.query("select key, waise, autor from public.app_state_datei_waise order by key")).rows).toEqual(avant);
  });
});

describe("A2' · AN", () => {
  beforeAll(async () => { await schalter(mit, true); nachher = await alleLeser(mit); }, 600000);
  it("② orphelin avec auteur : lnb (auteur) + Admin/GF", () => { expect(nachher.waise).toEqual(["chefin", "lnb", "master"]); });
  it("② orphelin sans auteur : Admin/GF seulement", () => { expect(nachher.ohneAutor).toEqual(["chefin", "master"]); });
  it("② orphelin à auteur α (storage owner) : fuhrpark + Admin/GF", () => { expect(nachher.alpha).toEqual(["chefin", "fuhrpark", "master"]); });
  it("② orphelin du MA : le MA (son propre juge) + Admin/GF", () => { expect(nachher.ma).toEqual(["chefin", "ma", "master"]); });
  it("③ référencés app_state (state:ln, baustellenfotos, dokumente, chat) : inchangés", () => {
    for (const k of ["ln", "fotos", "doku", "chat"]) { expect(nachher[k], k).toEqual(vorher[k]); expect(nachher[k].length, k).toBeGreaterThan(3); }
  });
  it("③ l'AU d'une Krankmeldung (témoin ba-04) garde ses lecteurs : 5 profils + MA", () => {
    expect(nachher.krank).toEqual(vorher.krank);
    expect(nachher.krank).toEqual(["chefin", "einsatzleiter", "ma", "master", "teamleiter", "verwaltung"]);
  });
  it("④ référencé SEULEMENT par le registre kv4 (dateien_kv_eintraege) : PAS orphelin", () => { expect(nachher.kv4).toEqual(vorher.kv4); });
  it("④ référencé SEULEMENT par kv_zeilen (kv4) : PAS orphelin", () => { expect(nachher.kvzeile).toEqual(vorher.kvzeile); });
  it("④ référencé SEULEMENT par le registre eigen (dispo_profile.daten) : PAS orphelin", () => { expect(nachher.eigen).toEqual(vorher.eigen); });
  it("④ référencé SEULEMENT par une colonne 2c (arbeitsunfaelle.foto_datei) : PAS orphelin", () => { expect(nachher.spalte).toEqual(vorher.spalte); });
  it("⑤ le fichier jeune (non marqué) : inchangé", () => { expect(nachher.jung).toEqual(vorher.jung); });
  it("④ la session MA ne change sur aucun fichier", () => {
    for (const k of Object.keys(F)) expect(nachher[k].includes("ma"), k).toBe(vorher[k].includes("ma"));
  });
});

describe("A2' · le trigger de démarque", () => {
  it("⑤ AN : une référence qui arrive dans app_state démarque AUSSITÔT, et rend la lecture", async () => {
    await schalter(mit, true);
    expect(await markiert(mit, "ohneAutor")).toBe(true);
    await mit.query("insert into public.app_state (key, value, version) values ('state:ln_nachtrag', $1, 1)", [JSON.stringify([{ dateiId: F.ohneAutor }])]);
    expect(await markiert(mit, "ohneAutor")).toBe(false);
    expect(await leser(mit, F.ohneAutor)).toEqual(vorher.ohneAutor);
    ZEILEN.push(await zeilen(mit));
  });
  it("⑤ AUS : le trigger ne fait RIEN (la marque reste)", async () => {
    await schalter(mit, false);
    expect(await markiert(mit, "alpha")).toBe(true);
    await mit.query("insert into public.app_state (key, value, version) values ('state:aus_probe', $1, 1)", [JSON.stringify([{ dateiId: F.alpha }])]);
    expect(await markiert(mit, "alpha")).toBe(true);
    await mit.query("delete from public.app_state where key = 'state:aus_probe'");   // nettoyage du banc (monde local)
  });
  it("⑤ même si l'interrupteur ne se lit pas (app_config illisible), l'écriture passe", async () => {
    await mit.exec("alter function public.app_state_datei_waise_an() rename to app_state_datei_waise_an_weg");
    try {
      expect(await code(mit.query("insert into public.app_state (key, value, version) values ('state:panne_schalter', '[1]', 1)"))).toBe("ok");
    } finally { await mit.exec("alter function public.app_state_datei_waise_an_weg() rename to app_state_datei_waise_an"); }
  });
  it("⑧ une ancre AUS-06 en DOUBLE fait refuser la greffe (exception, rien posé)", async () => {
    const d = (await mit.query("select pg_get_functiondef('public.app_state_lesbar(text)'::regprocedure) d")).rows[0].d;
    const ohne = d.replace("public.app_state_datei_waise_urteil(p_key) /* WAISE 13.11 */, ", "");
    const anker = "public.app_state_lese_rest_urteil(p_key) /* 20261111429500 AUS-06 */";
    await mit.exec("begin");
    try {
      await mit.exec(ohne.replace(anker, anker + ", " + anker));
      expect(await code(mit.exec(MIG_SQL))).not.toBe("ok");
    } finally { await mit.exec("rollback"); }
    const d2 = (await mit.query("select pg_get_functiondef('public.app_state_lesbar(text)'::regprocedure) d")).rows[0].d;
    expect(d2).toBe(d);
  });
  it("⑤ une erreur dans la démarque ne fait JAMAIS tomber l'écriture", async () => {
    await schalter(mit, true);
    await mit.exec("alter table public.app_state_datei_waise rename to app_state_datei_waise_weg");
    try {
      expect(await code(mit.query("insert into public.app_state (key, value, version) values ('state:panne', '[1]', 1)"))).toBe("ok");
    } finally { await mit.exec("alter table public.app_state_datei_waise_weg rename to app_state_datei_waise"); }
    expect((await mit.query("select count(*)::int n from public.app_state where key = 'state:panne'")).rows[0].n).toBe(1);
    await schalter(mit, false);
  });
  it("⑥ re-calcul après la démarque : l'orphelin re-référencé reste démarqué ; AUCUNE ligne n'a disparu", async () => {
    const z = await berechnen(mit); ZEILEN.push(await zeilen(mit));
    expect(await markiert(mit, "ohneAutor")).toBe(false);
    expect(z.markiert).toBe(3);
    for (let i = 1; i < ZEILEN.length; i++) expect(ZEILEN[i], `lignes ${ZEILEN.join("→")}`).toBeGreaterThanOrEqual(ZEILEN[i - 1]);
  });
  it("⑥ le calcul et le trigger ne contiennent aucun DELETE", () => {
    const ohneKommentar = MIG_SQL.replace(/--[^\n]*/g, "");
    expect(ohneKommentar).not.toMatch(/\bdelete\b/i);
  });
});

describe("A2' · droits sur les fonctions, greffe, ETAT-CIBLE", () => {
  const FN = ["app_state_datei_waisen_berechnen()", "app_state_datei_waise_urteil('file:x')", "app_state_datei_waise_an()"];
  for (const f of FN) {
    it(`⑧ anon → 42501 : ${f}`, async () => {
      await mit.exec("set role anon");
      try { expect(await code(mit.query(`select public.${f}`))).toBe("42501"); } finally { await mit.exec("reset role"); }
    });
    it(`⑧ authenticated (lnb, appel direct) → 42501 : ${f}`, async () => {
      expect(await als(mit, "lnb", () => code(mit.query(`select public.${f}`)))).toBe("42501");
    });
  }
  it("⑧ la fonction du trigger n'est pas appelable (anon → 42501 ou refus)", async () => {
    await mit.exec("set role anon");
    try { expect(await code(mit.query("select public.app_state_datei_waise_demarque_trg()"))).not.toBe("ok"); } finally { await mit.exec("reset role"); }
  });
  it("⑧ la table de la marque est fermée à authenticated (RLS sans policy : 0 ligne lue, écriture refusée)", async () => {
    expect((await mit.query("select count(*)::int n from public.app_state_datei_waise")).rows[0].n).toBeGreaterThan(0);
    expect((await als(mit, "master", () => mit.query("select * from public.app_state_datei_waise"))).rows).toEqual([]);
    expect(await als(mit, "master", () => code(mit.query("insert into public.app_state_datei_waise (key) values ('file:x')")))).toBe("42501");
    expect(await als(mit, "master", () => mit.query("update public.app_state_datei_waise set waise = false returning key"))).toMatchObject({ rows: [] });
  });
  it("⑧ greffe UNE fois, avant AUS-06, et la migration est rejouable", async () => {
    await mit.exec(MIG_SQL);
    const d = (await mit.query("select pg_get_functiondef('public.app_state_lesbar(text)'::regprocedure) d")).rows[0].d;
    expect(d.split("app_state_datei_waise_urteil").length - 1).toBe(1);
    expect(d.indexOf("app_state_datei_waise_urteil")).toBeLessThan(d.indexOf("app_state_lese_rest_urteil"));
  });
  // « prod » = constat de la carte prod réelle (ETAT-CIBLE régénéré 24.11) : allumée par la pose groupée V5.g du 16.11 (bus f45eb57f3b, travail/M4/pose/logs/V5/prod-apres-M6.json). « staging » = monde neuf (banc t12) : AUS.
  it("⑧ ETAT-CIBLE.json porte la clé read_from : \"ein\" en prod (constat, V5.g), AUS au staging (monde neuf)", () => {
    const c = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs/schalter/ETAT-CIBLE.json"), "utf8"));
    const e = c.eintraege.find((x) => x.quelle === "read_from" && x.cle === "app_state.datei_waise_eng");
    expect(e).toMatchObject({ prod: "ein", staging: null, valeur_ein: "ein", migration: MIG });
  });
});
