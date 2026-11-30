// ============================================================
//  HOTFIX 19.11.2026 (M6) — 20261119200000 : la PART SERVEUR lit l'entrée de semaine « <tag>_<maId> »
//  de state:conf2 / state:conf sous A22 (read_from["ma:homonym_kein_namensrueckfall"] = "an").
//  Règle jumelle de src/lib/wochenEintrag.js (origin/m6/hf-homonym-lesen-1119 @36f5b3216a) :
//    maId connue : <tag>_<maId>, puis <tag>_<nom>, sans balayage ; sans maId : <tag>_<nom>, puis la clé
//    du jour dont l'entrée porte ce nom.
//   ① bestaetigung_offen (→ _anwesend) : une semaine confirmée sous la clé maId n'est plus « offen » ;
//      deux homonymes ne se lisent pas ; sans maId de cellule : la fiche unique, sinon le nom inscrit ;
//   ② conf_v1_ma_garde : la v1 « <tag>_<nom> » d'un MA est admise quand SON entrée conf2 maId est toute verte ;
//      un homonyme n'emprunte pas l'entrée de l'autre ;
//   ③ conf2_vorbei_garde : la matérialisation de la v1 sous la clé maId (Schicht passée) est admise ;
//   ④ reprise (uebernahme_bestaetigungen, _aenderungen, abweichende_gruppen) et parité : une clé maId qui
//      porte `name` → namens_schluessel(name) et le bon mitarbeiter_id ;
//   ⑤ AUS : chaque fonction rend EXACTEMENT ce que rendait l'ancienne définition, sur les mêmes données.
//  Le monde : toutes les migrations SAUF 20261122200000, ex-20261119200000 (mesure de l'ancienne définition), puis le fichier
//  s'il existe — sans lui, ①–④ sont rouges. Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const DATEI = "20261122200000_hf_homonym_server_lesen_recale.sql";   // n°452 : recalée (ex-20261119200000), corps inchangés
const PFAD = path.join(process.cwd(), "supabase/migrations", DATEI);
const ANNA2 = { sub: "00000000-0000-4000-8000-000011110042", maId: "anna-b", name: "Anna Arndt" };   // l'homonyme de KONTEN.ma
const TAG = "23.11-29.11.26";        // semaine à venir (plan), lundi 2026-11-23
const MONTAG = "2026-11-23";
const VORBEI = "02.11-08.11.26";     // semaine passée (garde « vorbei »)
const JETZT = "2026-11-19T08:00:00Z";
const anna = KONTEN.ma;     // anna-a, « Anna Arndt »
const bernd = KONTEN.ma2;   // bernd-b, « Bernd Baum »
let db;
let mig = false;
const MID = {};             // source_key → mitarbeiter.id
const ALT = {};             // les mesures de l'ANCIENNE définition (avant le fichier)

const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (wert) => wert
  ? db.query(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object('ma:homonym_kein_namensrueckfall', $1::text))
      on conflict (key) do update set value = public.app_config.value || excluded.value`, [wert])
  : db.query("update public.app_config set value = value - 'ma:homonym_kein_namensrueckfall' where key = 'read_from'");
async function kvRoh(key, wert) {   // pose en base, sans déclencheur (comme un état déjà écrit)
  await db.exec("set session_replication_role = replica");
  try {
    await db.query(`insert into public.app_state (key, value, updated_at) values ($1, $2, now())
      on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
  } finally { await db.exec("set session_replication_role = origin"); }
}

// ---- le plan : une semaine à venir, cellules [funktion, gemeldet, abgerechnet, auto, maId, abMaId] ----
const zelle = (gm, maId = "") => ["SAKRA", gm, "", "", maId, ""];
const ZELLEN = [   // [jour, ligne, cellule] — bloc 0
  [0, 0, zelle("Bernd Baum", "bernd-b")],
  [0, 1, zelle("Anna Arndt", "anna-a")],
  [1, 0, zelle("Anna Arndt", "anna-b")],
  [2, 0, zelle("Carl Clever")],              // sans maId de cellule : la fiche unique « carl-c »
  [3, 0, zelle("Anna Arndt")],               // sans maId de cellule, nom porté par DEUX fiches
  [4, 0, zelle("Dora Dorn")],                // sans maId de cellule ni fiche : le nom inscrit
];
const WA = { [`${TAG}_bernd baum`]: "2026-11-17T09:00:00.000Z", [`${TAG}_anna arndt`]: "2026-11-17T09:00:00.000Z",
  [`${TAG}_carl clever`]: "2026-11-17T09:00:00.000Z", [`${TAG}_dora dorn`]: "2026-11-17T09:00:00.000Z" };
const gr = (ts = "2026-11-18T10:00:00.000Z") => ({ st: "bestaetigt", ts });

/** Les jeux de données de bestaetigung_offen : [conf2, conf]. */
const OFFEN_FAELLE = {
  leer: [{}, {}],
  bernd_maid: [{ [`${TAG}_bernd-b`]: { name: "Bernd Baum", schichten: { "b0:t0:p0": gr() } } }, {}],
  bernd_name: [{ [`${TAG}_bernd baum`]: { schichten: { "b0:t0:p0": gr() } } }, {}],
  bernd_v1_maid: [{}, { [`${TAG}_bernd-b`]: "2026-11-18T10:00:00.000Z" }],
  bernd_v1_name: [{}, { [`${TAG}_bernd baum`]: "2026-11-18T10:00:00.000Z" }],
  //  l'entrée d'Anna A couvre AUSSI la position d'Anna B (b0:t1:p0) : si B lisait l'entrée de A, B serait verte
  homonym: [{ [`${TAG}_anna-a`]: { name: "Anna Arndt", schichten: { "b0:t0:p1": gr(), "b0:t1:p0": gr(), "b0:t3:p0": gr() } } }, {}],
  homonym_beide: [{ [`${TAG}_anna-a`]: { name: "Anna Arndt", schichten: { "b0:t0:p1": gr() } },
    [`${TAG}_anna-b`]: { name: "Anna Arndt", schichten: { "b0:t1:p0": { st: "abgelehnt", grund: "x", ts: "2026-11-18T10:00:00.000Z" } } } }, {}],
  carl_maid: [{ [`${TAG}_carl-c`]: { name: "Carl Clever", schichten: { "b0:t2:p0": gr() } } }, {}],
  dora_name_inscrit: [{ [`${TAG}_dd-1`]: { name: "Dora  Dorn", schichten: { "b0:t4:p0": gr() } } }, {}],
};
const offen = async (conf2, conf) => (await q(`select o.tag, o.wk, o.name, o.ma_id, o.beginn::text b, o.erst_gesendet::text eg, o.ma_zelle
    from public.bestaetigung_offen($1::timestamptz, $2::jsonb, $3::jsonb, $4::jsonb) o order by o.beginn, o.name, o.ma_zelle`,
  [JETZT, JSON.stringify(WA), JSON.stringify(conf2), JSON.stringify(conf)]));
const anwesend = async (conf2, conf) => (await q(`select o.wk, o.ma_id, o.beginn::text b, o.gesendet::text g
    from public.bestaetigung_offen_anwesend($1::timestamptz, $2::jsonb, $3::jsonb, $4::jsonb, '[]'::jsonb, '{}'::jsonb) o order by o.beginn, o.ma_id`,
  [JETZT, JSON.stringify(WA), JSON.stringify(conf2), JSON.stringify(conf)]));
const zellenOffen = (rows) => rows.map((r) => `${r.b.slice(0, 10)}|${r.ma_zelle || "-"}`);

/** Le compte `sub` ajoute `eintrag` sous `schluessel` dans la carte `key`, par la porte du client
 *  (app_state_eigen_lesen / app_state_eigen_schreiben, rôle authenticated). Rend "ok" ou « code: motif ».
 *  `vorher` : l'état posé en base AVANT (sans déclencheur). Transaction annulée. */
async function schreiben(sub, key, schluessel, eintrag, vorher = {}) {
  await db.exec("begin");
  try {
    await db.exec("set local session_replication_role = replica");
    for (const [k, v] of Object.entries(vorher)) {
      await db.query(`insert into public.app_state (key, value, updated_at) values ($1, $2, now())
        on conflict (key) do update set value = excluded.value`, [k, JSON.stringify(v)]);
    }
    await db.exec("set local session_replication_role = origin");
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const t = (await db.query("select public.app_state_eigen_lesen($1) r", [key])).rows[0].r;
    const teil = t && t.value ? JSON.parse(t.value) : {};
    const r = (await db.query("select public.app_state_eigen_schreiben($1, $2, $3) r",
      [key, JSON.stringify({ ...teil, [schluessel]: eintrag }), t ? t.version : null])).rows[0].r;
    await db.exec("reset role");
    const nachher = JSON.parse((await db.query("select value from public.app_state where key = $1", [key])).rows[0]?.value || "{}");
    const norm = (k) => k.slice(0, k.indexOf("_") + 1) + k.slice(k.indexOf("_") + 1).replace(/\s+/g, " ").trim().toLowerCase();
    if (r && r.unveraendert) return "unverändert";
    return Object.keys(nachher).map(norm).includes(norm(schluessel)) ? "ok" : `fehlt: ${JSON.stringify(r)}`;
  } catch (e) {
    return `${e.code}: ${e.message}`;
  } finally { await db.exec("rollback"); }
}

// ---- la reprise : un état conf/conf2, la reprise jouée, les lignes lues ; transaction annulée ----
const REPRISE_FAELLE = {
  maid: [{ [`${TAG}_anna-b`]: { name: "Anna Arndt", ts: 5, gedeckt: { am: "2026-11-18T10:00:00.000Z", schluessel: ["b0:t1:p0"] },
    schichten: { "b0:t1:p0": gr() } },
  [`${TAG}_bernd-b`]: { name: "Bernd Baum", schichten: { "b0:t0:p0": { st: "abgelehnt", grund: "krank", ts: "2026-11-18T11:00:00.000Z" } } } },
  { [`${TAG}_bernd baum`]: "2026-11-18T12:00:00.000Z|whatsapp" }],
  name: [{ [`${TAG}_Bernd Baum`]: { schichten: { "b0:t0:p0": gr() } }, [`${TAG}_carl clever`]: { schichten: { "b0:t2:p0": gr() } } }, {}],
  gemischt: [{ [`${TAG}_anna-a`]: { name: "Anna Arndt", schichten: { "b0:t0:p1": gr() } }, [`${TAG}_bernd baum`]: { schichten: { "b0:t0:p0": gr() } },
    [`${TAG}_carl-c`]: { schichten: { "b0:t2:p0": gr() } } }, {}],
};
async function reprise(conf2, conf, { fn = "uebernahme_bestaetigungen", vorlauf = null } = {}) {
  await db.exec("begin");
  try {
    if (vorlauf) {   // un premier état, repris en entier : _aenderungen ne repart que de là
      await kvRoh("state:conf2", vorlauf[0]); await kvRoh("state:conf", vorlauf[1]);
      await db.query("select public.uebernahme_bestaetigungen()");
    }
    await kvRoh("state:conf2", conf2); await kvRoh("state:conf", conf);
    const g = (await q("select public.bestaetigungen_abweichende_gruppen($1::jsonb, $2::jsonb) g", [JSON.stringify(conf), JSON.stringify(conf2)]))[0].g;
    const n = (await q(`select public.${fn}() n`))[0].n;
    const w = await q(`select woche_tag, namens_schluessel, name, mitarbeiter_id::text ma, bestaetigt_am::text ba, quelle::text, gedeckt_am::text ga,
      gedeckte_schluessel::text gs, source_key from public.wochen_bestaetigungen order by source_key`);
    const s = await q(`select woche_tag, namens_schluessel, name, mitarbeiter_id::text ma, schicht_key, status::text, grund, source_key,
      (schicht_id is not null) hat_schicht from public.schicht_bestaetigungen order by source_key`);
    const p = (await q("select public.kvs_bestaetigungen_paritaet() p"))[0].p;
    return { n, w, s, p, g };
  } finally { await db.exec("rollback"); }
}

const FUNKTIONEN = ["public.bestaetigung_offen(timestamptz,jsonb,jsonb,jsonb)", "public.bestaetigung_offen_anwesend(timestamptz,jsonb,jsonb,jsonb,jsonb,jsonb)",
  "public.conf_v1_ma_garde()", "public.conf2_vorbei_garde()", "public.uebernahme_bestaetigungen()", "public.uebernahme_bestaetigungen_aenderungen()",
  "public.bestaetigungen_abweichende_gruppen(jsonb,jsonb)", "public.kvs_bestaetigungen_paritaet()", "public.kvs_bestaetigungen_voll(text,text,bigint,text)"];
const rechte = async (fs_) => q(`select p.oid::regprocedure::text f, pg_get_function_result(p.oid) res, p.prosecdef d, p.provolatile v,
    array_to_string(p.proconfig, ',') c, has_function_privilege('anon', p.oid, 'execute') anon,
    has_function_privilege('authenticated', p.oid, 'execute') auth, has_function_privilege('service_role', p.oid, 'execute') srv,
    p.proacl::text acl
  from unnest($1::text[]) x(f) join pg_proc p on p.oid = to_regprocedure(x.f) order by 1`, [fs_]);

async function allesMessen(tag) {
  const m = { offen: {}, anwesend: {}, reprise: {}, aenderungen: {} };
  for (const [k, [c2, c1]] of Object.entries(OFFEN_FAELLE)) {
    m.offen[k] = await offen(c2, c1);
    m.anwesend[k] = await anwesend(c2, c1);
  }
  for (const [k, [c2, c1]] of Object.entries(REPRISE_FAELLE)) {
    m.reprise[k] = await reprise(c2, c1);
    m.aenderungen[k] = await reprise(c2, c1, { fn: "uebernahme_bestaetigungen_aenderungen", vorlauf: REPRISE_FAELLE.name });
  }
  ALT[tag] = m;
  return m;
}

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [DATEI, "20261123110000_homonym_conf2_fusion.sql"], bis: DATEI.split("_")[0] });   // l'ANCIENNE définition de chaque fonction — 30.11 (triage) : le monde s'arrête AVANT le fichier ; 20261128230000 et 20261129950000 appellent ses fonctions, « toutes sauf lui » n'est plus un monde posable
  const mail = `${ANNA2.maId}@m2droits.test`;
  await db.query("insert into auth.users (id, email) values ($1, $2)", [ANNA2.sub, mail]);
  await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, 'mitarbeiter', null, $3, $4, true)",
    [ANNA2.sub, mail, ANNA2.maId, ANNA2.name]);
  await kvRoh("app:stammdaten", { mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "anna-b", name: "Anna Arndt" },
    { id: "bernd-b", name: "Bernd Baum" }, { id: "carl-c", name: "Carl Clever" }] });
  for (const [name, sk] of [["Anna Arndt", "anna-a"], ["Anna Arndt", "anna-b"], ["Bernd Baum", "bernd-b"], ["Carl Clever", "carl-c"]]) {
    MID[sk] = (await q("insert into public.mitarbeiter (name, source_key) values ($1, $2) returning id::text id", [name, sk]))[0].id;
  }
  const bs = (await q("insert into public.baustellen (name) values ('S homonym') returning id"))[0].id;
  const w = (await q("insert into public.plan_wochen (tag, monday, kopf) values ($1, $2, $3) returning id", [TAG, MONTAG, JSON.stringify({ tag: TAG })]))[0].id;
  const b = (await q("insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl) values ($1, 0, 60) returning id", [w]))[0].id;
  for (const d of [...new Set(ZELLEN.map((z) => z[0]))]) {
    const s = (await q(`insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh, belegt, source_key)
      values ($1, ($2::date + $3::int), $4, $5, 0, $3, $6, true, $7) returning id`,
    [bs, MONTAG, d, w, b, JSON.stringify(["07:00-15:00", "Kunde", "A-1", "", "", "", ""]), `plan:${TAG}:b0:t${d}`]))[0].id;
    for (const [, pi, z] of ZELLEN.filter((x) => x[0] === d)) {
      await q("insert into public.schicht_zeilen (schicht_id, zeilen_index, roh, source_key) values ($1, $2, $3, $4)",
        [s, pi, JSON.stringify(z), `plan:${TAG}:b0:t${d}:p${pi}`]);
    }
  }
  await schalter(null);
  await allesMessen("aus_alt");
  await schalter("an");
  await allesMessen("an_alt");
  await schalter(null);
  ALT.rechte = await rechte(FUNKTIONEN);
  if (fs.existsSync(PFAD)) {   // sans le fichier (base), ①–④ restent rouges
    await db.exec(fs.readFileSync(PFAD, "utf8"));
    mig = true;
  }
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("⓪ le monde", () => {
  it("l'ancienne définition porte la faute sous AN (mesurée avant le fichier)", () => {
    expect(zellenOffen(ALT.an_alt.offen.bernd_maid)).toContain("2026-11-23|bernd-b");   // confirmée sous la clé maId, mais « offen »
    expect(ALT.an_alt.reprise.maid.s.find((r) => r.schicht_key === "b0:t1:p0").namens_schluessel).toBe("anna-b");
  });
  it("le fichier est posé", () => { expect(mig).toBe(true); });
});

describe("① bestaetigung_offen sous AN", () => {
  it("une semaine confirmée sous « <tag>_<maId> » n'est plus « offen » (et la v1 sous la clé maId non plus)", async () => {
    await schalter("an");
    const [c2, c1] = OFFEN_FAELLE.bernd_maid;
    expect(zellenOffen(await offen(c2, c1))).not.toContain("2026-11-23|bernd-b");
    expect((await anwesend(c2, c1)).map((r) => r.ma_id)).not.toContain("bernd-b");
    expect(zellenOffen(await offen(...OFFEN_FAELLE.bernd_v1_maid))).not.toContain("2026-11-23|bernd-b");
    //  l'ancienne clé par le nom reste lue (aucune donnée à migrer)
    expect(zellenOffen(await offen(...OFFEN_FAELLE.bernd_name))).not.toContain("2026-11-23|bernd-b");
    expect(zellenOffen(await offen(...OFFEN_FAELLE.bernd_v1_name))).not.toContain("2026-11-23|bernd-b");
  });
  it("deux homonymes ne se lisent pas : l'entrée d'Anna A ne couvre jamais la cellule d'Anna B", async () => {
    await schalter("an");
    const z = zellenOffen(await offen(...OFFEN_FAELLE.homonym));
    expect(z).not.toContain("2026-11-23|anna-a");
    expect(z).toContain("2026-11-24|anna-b");
    const z2 = zellenOffen(await offen(...OFFEN_FAELLE.homonym_beide));
    expect(z2).not.toContain("2026-11-23|anna-a");
    expect(z2).not.toContain("2026-11-24|anna-b");   // B a répondu (refus) sous SA clé
  });
  it("sans maId de cellule : la fiche UNIQUE à ce nom donne la maId ; sans fiche, le nom inscrit dans l'entrée", async () => {
    await schalter("an");
    expect(zellenOffen(await offen(...OFFEN_FAELLE.carl_maid))).not.toContain("2026-11-25|-");
    expect(zellenOffen(await offen(...OFFEN_FAELLE.dora_name_inscrit))).not.toContain("2026-11-27|-");
    //  témoins : sans entrée, Carl et Dora restent « offen »
    const leer = zellenOffen(await offen(...OFFEN_FAELLE.leer));
    expect(leer).toContain("2026-11-25|-");
    expect(leer).toContain("2026-11-27|-");
  });
});

describe("② conf_v1_ma_garde (trg_15y_conf_v1) sous AN", () => {
  const v1 = "2026-11-18T10:00:00.000Z";
  it("la v1 « <tag>_<nom> » du MA est admise quand SON entrée conf2 « <tag>_<maId> » est toute « bestaetigt »", async () => {
    await schalter("an");
    const vorher = { "state:conf2": { [`${TAG}_bernd-b`]: { name: "Bernd Baum", schichten: { "b0:t0:p0": gr() } } }, "state:conf": {} };
    expect(await schreiben(bernd.sub, "state:conf", `${TAG}_Bernd Baum`, v1, vorher)).toBe("ok");
  });
  it("…et refusée tant qu'une Schicht de son entrée maId n'est pas verte", async () => {
    await schalter("an");
    const vorher = { "state:conf2": { [`${TAG}_bernd-b`]: { name: "Bernd Baum", schichten: { "b0:t0:p0": gr(), "b0:t4:p0": { st: "offen" } } } }, "state:conf": {} };
    expect(await schreiben(bernd.sub, "state:conf", `${TAG}_Bernd Baum`, v1, vorher)).toMatch(/^42501: .*nicht ganz bestätigt/);
  });
  it("un homonyme n'emprunte pas l'entrée verte de l'autre", async () => {
    await schalter("an");
    const vorher = { "state:conf2": { [`${TAG}_anna-a`]: { name: "Anna Arndt", schichten: { "b0:t0:p1": gr() } } }, "state:conf": {} };
    expect(await schreiben(ANNA2.sub, "state:conf", `${TAG}_anna-b`, v1, vorher)).toMatch(/^42501: .*nicht ganz bestätigt/);
    expect(await schreiben(anna.sub, "state:conf", `${TAG}_anna-a`, v1, vorher)).toBe("ok");
  });
});

describe("③ conf2_vorbei_garde : la v1 matérialisée sous la clé maId (Schicht passée)", () => {
  it("sous AN, la v1 « <tag>_<nom> » déjà en base couvre l'entrée conf2 « <tag>_<maId> » qui la recopie", async () => {
    await schalter("an");
    const ts = "2026-11-03T10:00:00.000Z";
    const vorher = { "state:conf": { [`${VORBEI}_Bernd Baum`]: ts }, "state:conf2": {} };
    const eintrag = { name: "Bernd Baum", schichten: { "b0:t0:p0": { st: "bestaetigt", ts } } };
    expect(await schreiben(bernd.sub, "state:conf2", `${VORBEI}_bernd-b`, eintrag, vorher)).toBe("ok");
    //  témoin : sans v1 en base, la même écriture reste « vorbei »
    expect(await schreiben(bernd.sub, "state:conf2", `${VORBEI}_bernd-b`, eintrag, { "state:conf": {}, "state:conf2": {} }))
      .toMatch(/^42501: Die Schicht ist vorbei/);
    //  la v1 de l'HOMONYME (autre session) ne couvre pas : Anna B n'a que la v1 au nom… qui est aussi la sienne ;
    //  une v1 sous la clé maId d'Anna A ne couvre pas Anna B
    expect(await schreiben(ANNA2.sub, "state:conf2", `${VORBEI}_anna-b`, { name: "Anna Arndt", schichten: { "b0:t0:p0": { st: "bestaetigt", ts } } },
      { "state:conf": { [`${VORBEI}_anna-a`]: ts }, "state:conf2": {} })).toMatch(/^42501: Die Schicht ist vorbei/);
  });
});

describe("④ reprise et parité sous AN : une clé maId qui porte `name`", () => {
  it("uebernahme_bestaetigungen : namens_schluessel = celui du nom, mitarbeiter_id = la fiche de la maId", async () => {
    await schalter("an");
    const r = await reprise(...REPRISE_FAELLE.maid);
    const a = r.s.find((x) => x.schicht_key === "b0:t1:p0");
    expect(a).toMatchObject({ namens_schluessel: "anna arndt", name: "Anna Arndt", ma: MID["anna-b"], status: "bestaetigt", hat_schicht: true });
    const bb = r.s.find((x) => x.schicht_key === "b0:t0:p0");
    expect(bb).toMatchObject({ namens_schluessel: "bernd baum", ma: MID["bernd-b"], status: "abgelehnt", grund: "krank" });
    const wa = r.w.find((x) => x.source_key === `conf:${TAG}_anna-b`);
    expect(wa).toMatchObject({ namens_schluessel: "anna arndt", ma: MID["anna-b"] });
    //  la v1 au nom et l'entrée maId de Bernd tombent sur la MÊME ligne de semaine
    expect(r.w.filter((x) => x.namens_schluessel === "bernd baum")).toHaveLength(1);
    expect(r.p).toMatchObject({ kv: 2, fehlt: 0 });
    expect(r.g.sort()).toEqual([`14:${TAG}anna arndt`, `14:${TAG}bernd baum`].sort());
  });
  it("uebernahme_bestaetigungen_aenderungen : les mêmes réponses que la reprise entière", async () => {
    await schalter("an");
    const ganz = await reprise(...REPRISE_FAELLE.maid);
    const teil = await reprise(...REPRISE_FAELLE.maid, { fn: "uebernahme_bestaetigungen_aenderungen", vorlauf: REPRISE_FAELLE.name });
    const proj = (rows) => rows.filter((x) => x.namens_schluessel !== "carl clever")
      .map(({ woche_tag, namens_schluessel, schicht_key, ma, status, grund }) => ({ woche_tag, namens_schluessel, schicht_key, ma, status, grund }))
      .sort((a, b) => a.schicht_key.localeCompare(b.schicht_key));
    expect(proj(teil.s)).toEqual(proj(ganz.s));
    expect(proj(teil.s)).toHaveLength(2);
  });
  it("une clé maId SANS `name` garde l'ancienne lecture (rien de deviné)", async () => {
    await schalter("an");
    const r = await reprise(...REPRISE_FAELLE.gemischt);
    expect(r.s.find((x) => x.schicht_key === "b0:t2:p0").namens_schluessel).toBe("carl-c");
    expect(r.s.find((x) => x.schicht_key === "b0:t0:p1")).toMatchObject({ namens_schluessel: "anna arndt", ma: MID["anna-a"] });
  });
});

describe("⑤ AUS : exactement l'ancienne définition, sur les mêmes données", () => {
  it("bestaetigung_offen, _anwesend, la reprise entière, _aenderungen, la parité, les groupes", async () => {
    await schalter(null);
    const neu = await allesMessen("aus_neu");
    expect(neu).toEqual(ALT.aus_alt);
  });
  it("une valeur autre que « an » vaut AUS", async () => {
    await schalter("aus");
    expect(await allesMessen("aus_wert")).toEqual(ALT.aus_alt);
    await schalter(null);
  });
  it("AUS : la garde v1 et la garde « vorbei » jugent comme avant", async () => {
    await schalter(null);
    const v1 = "2026-11-18T10:00:00.000Z";
    expect(await schreiben(bernd.sub, "state:conf", `${TAG}_Bernd Baum`, v1,
      { "state:conf2": { [`${TAG}_bernd-b`]: { name: "Bernd Baum", schichten: { "b0:t0:p0": gr() } } }, "state:conf": {} }))
      .toMatch(/^42501: .*nicht ganz bestätigt/);
    expect(await schreiben(bernd.sub, "state:conf", `${TAG}_Bernd Baum`, v1,
      { "state:conf2": { [`${TAG}_Bernd Baum`]: { schichten: { "b0:t0:p0": gr() } } }, "state:conf": {} })).toBe("ok");
    const ts = "2026-11-03T10:00:00.000Z";
    expect(await schreiben(bernd.sub, "state:conf2", `${VORBEI}_Bernd Baum`, { schichten: { "b0:t0:p0": { st: "bestaetigt", ts } } },
      { "state:conf": { [`${VORBEI}_Bernd Baum`]: ts }, "state:conf2": {} })).toBe("ok");
  });
  it("signature, SECURITY DEFINER, search_path, droits : ceux de l'ancienne définition ; la fonction neuve est fermée", async () => {
    expect(await rechte(FUNKTIONEN)).toEqual(ALT.rechte);
    const [h] = await rechte(["public.a22_wochen_eintrag_schluessel(jsonb,text,text,text)"]);
    expect(h).toMatchObject({ d: false, c: "search_path=public, pg_temp", anon: false, auth: false });
  });
});
