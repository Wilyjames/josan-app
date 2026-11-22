// ============================================================
//  G10-KV (M8, 22.11.2026 ; défaut n°794 du relevé E2) — 20261122110000_g10_eventlog_kv_maske.sql : la lecture KV
//  du journal (app_state state:eventlog*, jugée par app_state_lesbar) ne rend plus à teamleiter ni à qm les tranches
//  qui portent une ligne de Fixgehalt (buero_kondition, buero_kondition_entfernt) ou sa Richtigstellung, sous
//  read_from["verlauf:lohn_verdeckt_kv_1122"] = "an".
//  Monde : TOUTES les migrations de la branche SAUF 20261122110000 (= app_state_lesbar de la prod 1b24a72e31),
//  droits de PRODUCTION (m2-s-droits/_welt.js : 15 profils Dispo + MA + anon), et l'état de la prod pour la paie :
//  read_from["verlauf:lohn_verdeckt"] = "an" puis verlauf_lohn_maske_anwenden() (431350/431410).
//  Trois chemins de lecture KV : REST direct (policy app_state_lesen), app_state_praefix_lesen (le chemin du client
//  pour les tranches, SECURITY INVOKER) et kv_tabellen_lesen (SECURITY DEFINER, appelle app_state_lesbar).
//   ⓪ AVANT (fonction prod) : TL et QM lisent le Fixgehalt par les trois chemins, verlauf:lohn_verdeckt « an »,
//      avec ou sans n° 26 ; la clé neuve « an » n'y change rien — le défaut ;
//   ① APRÈS, clé AN : plus aucun Fixgehalt pour TL ni QM ; les tranches sans Fixgehalt, octet pour octet ;
//   ② APRÈS, clé AUS (absente, « aus », « ein », « AN », « true ») : chaque compte, chaque chemin, octet pour octet ;
//   ③ APRÈS, clé AN : témoins — master et chefin (les seuls autres lecteurs du KV du journal en prod) lisent
//      toujours la ligne au KV ; lohn (qui ne lit AUCUNE tranche state:eventlog* en prod, mesuré) et Büro
//      (verwaltung, chefin) lisent toujours la ligne par le Verlauf (verlauf_seite), comme AVANT ; tous les comptes
//      hors TL et QM, octet pour octet ;
//   ④ APRÈS, clé AN : une tranche cachée ne se réécrit pas par la porte REST (rien n'est effacé) ;
//   ⑤ droits : app_state_lesbar garde signature, STABLE, SECURITY DEFINER, search_path, propriétaire, ACL ; son
//      corps = la définition prod + la seule branche greffée (marqueur une fois) ; rejouable ; la fonction neuve
//      n'est exécutable ni par public, ni par anon, ni par authenticated ; role_permissions intact ;
//   ⑥ inverse (supabase/rollback/…_inverse.sql) : md5 et droits = AVANT, fonction neuve retirée, la clé AN ne
//      ferme plus ; le fichier se rejoue ensuite.
//  G10KV_ROT=1 : la migration n'est PAS jouée — ① ③(TL/QM) ④ ⑤ ⑥ sont rouges (le banc ROUGE AVANT).
//  DONNÉES INVENTÉES (aucun montant réel).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, DROLES } from "../m2-s-droits/_welt.js";

const DATEI = "20261122110000_g10_eventlog_kv_maske.sql";
const MIG = () => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", DATEI), "utf8");
const INVERSE = () => fs.readFileSync(path.join(process.cwd(), "supabase/rollback", "20261122110000_g10_eventlog_kv_maske_inverse.sql"), "utf8");
const ROT = process.env.G10KV_ROT === "1";
const SCHALTER = "verlauf:lohn_verdeckt_kv_1122";
const F = "public.app_state_lesbar(text)";
const NEU = "public.verlauf_kv_fix_verdeckt_1122(text)";
const KONTEN = [...DROLES, "ma", "anon"];
const PFADE = ["direkt", "praefix", "tabellen"];
// Montants inventés, choisis pour ne rien rencontrer d'autre dans les réponses.
const FIX = /2617|2833|2941|3157|3379|3412|2719/;

const e = (id, aktion, vorher, nachher, details = null, ts = "2026-11-10T08:00:00.000Z") =>
  ({ id, ts, domaene: "lohn", aktion, akteur: "Test", rolle: "lohn", vorher, nachher, ref: id, details, demo: false });
const KV = {
  // la ligne de Fixgehalt, à côté d'une ligne neutre : la tranche entière se tait
  "state:eventlog_tag_2026-11-10": [e("kv-fix", "buero_kondition", '{"modus":"fix","fixgehalt":3379}', '{"modus":"fix","fixgehalt":2617}'),
    e("kv-plan", "schicht_bestaetigt", "offen", "bestaetigt")],
  // sa Richtigstellung qui la nomme par korrigierteAktion (vorher.aktion d'un autre nom)
  "state:eventlog_tag_2026-11-11": [e("kv-korr", "eintrag_richtiggestellt", "3157", "3412",
    { art: "korrektur", korrigiert: "kv-fix", vorher: { aktion: "anders" }, korrigierteAktion: "buero_kondition", richtig: "3412" })],
  // sa Richtigstellung qui la nomme par details.vorher.aktion
  "state:eventlog_tag_2026-11-12": [e("kv-korr2", "eintrag_richtiggestellt", '{"modus":"fix","fixgehalt":2833}', "2941",
    { art: "korrektur", korrigiert: "kv-weg", vorher: { aktion: "buero_kondition_entfernt" }, richtig: "2941" })],
  // le retrait, dans une tranche d'archive, et dans la tranche du jour
  "state:eventlog_archiv_tag_2026-10-01": [e("kv-weg", "buero_kondition_entfernt", '{"modus":"fix","fixgehalt":2833}', null)],
  "state:eventlog": [e("kv-heute", "buero_kondition", null, '{"modus":"fix","fixgehalt":2719}')],
  // une valeur illisible qui nomme le Fixgehalt : cachée (prudence)
  "state:eventlog_tag_ohne-datum": '{"kaputt": "buero_kondition 2719"',
  // TÉMOINS — sans Fixgehalt : inchangées pour TL et QM
  "state:eventlog_tag_2026-11-08": [e("kv-grund", "grundlohn_geaendert", "16,47", "18,23")],
  "state:eventlog_tag_2026-11-09": [e("kv-neutral", "zuschlag_regel_geaendert", "2", "3"),
    e("kv-wieder", "buero_kondition_wiederverwendet", null, "Fiche Test", { gueltigAb: "2026-11-01", name: "Fiche Test" })],
  "state:eventlog_tag_2026-11-07": [e("kv-korr-satz", "eintrag_richtiggestellt", "18,23", "18,59",
    { art: "korrektur", korrigiert: "kv-grund", vorher: { aktion: "grundlohn_geaendert" }, richtig: "18,59" })],
};
const KEYS = Object.keys(KV).sort();
const MIT_FIX = ["state:eventlog", "state:eventlog_archiv_tag_2026-10-01", "state:eventlog_tag_2026-11-10",
  "state:eventlog_tag_2026-11-11", "state:eventlog_tag_2026-11-12", "state:eventlog_tag_ohne-datum"];
const OHNE_FIX = KEYS.filter((k) => !MIT_FIX.includes(k));

let db;
const A = {}, B = {};
const q = async (sql, p) => (await db.query(sql, p)).rows;
const versuch = async (fn) => { try { return await fn(); } catch (x) { return { fehler: x.code || String(x.message) }; } };
const schalter = async (key, wert) => {
  await q(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
  await q(wert == null ? `update public.app_config set value = value - $1::text where key = 'read_from'`
    : `update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'`,
  wert == null ? [key] : [key, wert]);
};
const KV_AN = (w) => schalter(SCHALTER, w);
const N26 = (w) => schalter("verlauf:lohnsatz_maske", w);
const LOHN_VERDECKT = async (w) => { await schalter("verlauf:lohn_verdeckt", w); await q("select public.verlauf_lohn_maske_anwenden()"); };

const lies = (konto) => als(db, konto, async () => ({
  direkt: await versuch(() => q("select key, value from public.app_state where key = any($1) order by key", [KEYS])),
  praefix: await versuch(async () => (await q("select key, value from public.app_state_praefix_lesen('state:eventlog', 20000)"))
    .filter((r) => KEYS.includes(r.key))),
  tabellen: await versuch(() => q("select key, value, da, quelle, abweichung from public.kv_tabellen_lesen($1::text[]) order by key", [KEYS])),
}));
const alleLesen = async () => { const o = {}; for (const k of KONTEN) o[k] = await lies(k); return o; };
/** Pour chaque compte : les chemins par lesquels un Fixgehalt sort. */
const lecks = (stand, konten) => {
  const o = {};
  for (const k of konten) for (const p of PFADE) if (FIX.test(JSON.stringify(stand[k][p]))) (o[k] ||= []).push(p);
  return o;
};
/** Les clés réellement rendues (valeur non nulle) par un chemin. */
const schluessel = (r) => (Array.isArray(r) ? r.filter((x) => x.value != null).map((x) => x.key) : r);
async function rechte(f = F) {
  return (await q(`select md5(pg_get_functiondef(p.oid)) md5, p.proacl::text acl, p.prosecdef secdef, p.provolatile vol,
      p.proconfig::text cfg, pg_get_userbyid(p.proowner) owner, pg_get_function_identity_arguments(p.oid) args, p.prorettype::regtype::text ret
    from pg_proc p where p.oid = to_regprocedure($1)`, [f]))[0];
}
const def = async (f = F) => (await q("select pg_get_functiondef(to_regprocedure($1)) d", [f]))[0]?.d ?? null;
const rp = async () => (await q("select count(*)::int n, md5(string_agg(rolle::text || permission, ',' order by rolle::text, permission)) h from public.role_permissions"))[0];
const seite = (konto) => als(db, konto, () => versuch(() => q("select ref, aktion, vorher, nachher, details from public.verlauf_seite(p_limit => 500) where ref = any($1) order by ref", [["ev-fix", "ev-plan"]])));
const roh = async (key) => (await q("select value from public.app_state where key = $1", [key]))[0]?.value ?? null;

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [DATEI] });   // app_state_lesbar de la PROD (1b24a72e31)
  await db.exec("set session_replication_role = replica");
  for (const [k, v] of Object.entries(KV)) await q("insert into public.app_state (key, value) values ($1, $2)", [k, typeof v === "string" ? v : JSON.stringify(v)]);
  await db.exec("set session_replication_role = origin");
  // la même ligne de Fixgehalt dans event_log : le chemin par lequel Lohn et Büro la lisent (verlauf_seite)
  for (const [ref, aktion, vorher, nachher] of [["ev-fix", "buero_kondition", '{"modus":"fix","fixgehalt":3379}', '{"modus":"fix","fixgehalt":2617}'],
    ["ev-plan", "schicht_bestaetigt", "offen", "bestaetigt"]])
    await q(`insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, vorher, nachher, payload, demo, quelle_key)
             values (now(), 'lohn.g10kv', 'lohn', $1, null, 'Test', 'lohn', $2, $3, $4, '{}'::jsonb, false, 'verlauf')`, [aktion, ref, vorher, nachher]);
  await LOHN_VERDECKT("an");   // l'état de la prod : 431350 allumée
  A.mitRecht = [];
  for (const k of KONTEN) {
    const r = k === "anon" ? false : await als(db, k, async () => (await q("select public.app_state_lese_recht('lohn.betraege_lesen') r"))[0].r);
    if (r) A.mitRecht.push(k);
  }
  A.ohneRecht = KONTEN.filter((k) => !A.mitRecht.includes(k));
  A.rechte = await rechte();
  A.def = await def();
  A.rp = await rp();
  A.vor = await alleLesen();
  A.seite = {}; for (const k of KONTEN) A.seite[k] = await seite(k);
  await N26("an"); A.vor26 = await alleLesen(); await N26(null);
  await KV_AN("an"); A.anVor = await alleLesen(); await KV_AN(null);
  await LOHN_VERDECKT(null); A.vorOhne431350 = await alleLesen(); await LOHN_VERDECKT("an");
  A.rohe = {}; for (const k of KEYS) A.rohe[k] = await roh(k);
  if (!ROT) await db.exec(MIG());
  B.rechte = await rechte();
  B.def = await def();
}, 900000);
afterAll(async () => { await db?.close(); });

describe("G10-KV · ⓪ AVANT — la fonction prod rend le Fixgehalt du journal KV à TL et QM", () => {
  it("le droit lohn.betraege_lesen est celui de la prod : master, chefin, lohn", () => {
    expect([...A.mitRecht].sort()).toEqual(["chefin", "lohn", "master"]);
  });
  it("ROUGE documenté : verlauf:lohn_verdeckt « an », TL et QM lisent le Fixgehalt par les trois chemins KV", () => {
    expect(lecks(A.vor, A.ohneRecht)).toEqual({ teamleiter: PFADE, qm: PFADE });
  });
  it("même chose avec n° 26 (verlauf:lohnsatz_maske) posé en plus", () => {
    expect(lecks(A.vor26, A.ohneRecht)).toEqual({ teamleiter: PFADE, qm: PFADE });
  });
  it("la clé neuve « an » sur la fonction prod : rien ne change (le trou que ① ferme)", () => {
    expect(JSON.stringify(A.anVor)).toBe(JSON.stringify(A.vor));
  });
});

describe("G10-KV · ① APRÈS, clé AN — plus de Fixgehalt pour TL ni QM", () => {
  it("aucun Fixgehalt, par aucun chemin KV, pour aucun compte sans lohn.betraege_lesen (verlauf:lohn_verdeckt « an »)", async () => {
    await KV_AN("an");
    try { expect(lecks(await alleLesen(), A.ohneRecht)).toEqual({}); } finally { await KV_AN(null); }
  });
  it("idem avec n° 26 posé, et idem clé KV seule (verlauf:lohn_verdeckt retirée) : la clé neuve suffit", async () => {
    await KV_AN("an"); await N26("an");
    try { expect(lecks(await alleLesen(), A.ohneRecht)).toEqual({}); } finally { await N26(null); }
    await LOHN_VERDECKT(null);
    try { expect(lecks(await alleLesen(), A.ohneRecht)).toEqual({}); } finally { await LOHN_VERDECKT("an"); await KV_AN(null); }
  });
  it("TL et QM : les tranches à Fixgehalt (ligne, retrait, Richtigstellung, illisible) disparaissent ; les autres, octet pour octet", async () => {
    await KV_AN("an");
    try {
      const nach = { teamleiter: await lies("teamleiter"), qm: await lies("qm") };
      for (const k of ["teamleiter", "qm"]) {
        for (const p of PFADE) {
          const vor = schluessel(A.vor[k][p]);
          expect(vor, `${k}/${p} AVANT`).toEqual(expect.arrayContaining(MIT_FIX));
          expect(schluessel(nach[k][p]), `${k}/${p}`).toEqual(vor.filter((x) => !MIT_FIX.includes(x)));
          const pick = (r) => JSON.stringify(r.filter((x) => OHNE_FIX.includes(x.key)));
          expect(pick(nach[k][p]), `${k}/${p} sans Fixgehalt`).toBe(pick(A.vor[k][p]));
        }
      }
    } finally { await KV_AN(null); }
  });
});

describe("G10-KV · ② APRÈS, clé AUS — octet pour octet", () => {
  for (const wert of [null, "aus", "ein", "AN", "true"]) {
    it(`clé ${wert == null ? "absente" : `« ${wert} »`} : chaque compte, chaque chemin, comme AVANT`, async () => {
      await KV_AN(wert);
      try { expect(JSON.stringify(await alleLesen())).toBe(JSON.stringify(A.vor)); } finally { await KV_AN(null); }
    }, 300000);
  }
  it("clé absente, n° 26 posé : comme AVANT ; clé absente, verlauf:lohn_verdeckt retirée : comme AVANT", async () => {
    await N26("an");
    try { expect(JSON.stringify(await alleLesen())).toBe(JSON.stringify(A.vor26)); } finally { await N26(null); }
    await LOHN_VERDECKT(null);
    try { expect(JSON.stringify(await alleLesen())).toBe(JSON.stringify(A.vorOhne431350)); } finally { await LOHN_VERDECKT("an"); }
  }, 300000);
});

describe("G10-KV · ③ APRÈS, clé AN — témoins", () => {
  it("au KV : en prod, seuls master, chefin, teamleiter, qm lisent les tranches du journal (lohn : aucune, mesuré)", () => {
    for (const p of PFADE) expect(KONTEN.filter((k) => Array.isArray(A.vor[k][p]) && schluessel(A.vor[k][p]).length), p).toEqual(["master", "chefin", "teamleiter", "qm"]);
    for (const p of PFADE) expect(schluessel(A.vor.lohn[p]), `lohn/${p}`).toEqual([]);
  });
  it("au KV : master et chefin lisent toujours la ligne de Fixgehalt et ses Richtigstellungen, comme AVANT", async () => {
    await KV_AN("an");
    try {
      for (const k of ["master", "chefin"]) {
        const r = await lies(k);
        expect(JSON.stringify(r), k).toBe(JSON.stringify(A.vor[k]));
        for (const p of PFADE) expect(schluessel(r[p]), `${k}/${p}`).toEqual(expect.arrayContaining(MIT_FIX));
      }
    } finally { await KV_AN(null); }
  });
  it("par le Verlauf (verlauf_seite) : lohn, chefin, master lisent la ligne de Fixgehalt ; chaque compte comme AVANT", async () => {
    await KV_AN("an");
    try {
      for (const k of ["lohn", "chefin", "master"]) expect(A.seite[k].map((x) => x.ref), k).toContain("ev-fix");
      expect(JSON.stringify(A.seite.lohn)).toMatch(/2617/);
      for (const k of KONTEN) expect(JSON.stringify(await seite(k)), k).toBe(JSON.stringify(A.seite[k]));
    } finally { await KV_AN(null); }
  });
  it("tous les comptes hors TL et QM (Dispo, MA, anon) : octet pour octet comme AVANT", async () => {
    await KV_AN("an");
    try {
      const nach = await alleLesen();
      for (const k of KONTEN.filter((x) => !["teamleiter", "qm"].includes(x))) expect(JSON.stringify(nach[k]), k).toBe(JSON.stringify(A.vor[k]));
    } finally { await KV_AN(null); }
  });
});

describe("G10-KV · ④ APRÈS, clé AN — une tranche cachée ne se réécrit pas", () => {
  it("TL : UPDATE et upsert REST d'une tranche à Fixgehalt n'y changent rien (la ligne de paie reste)", async () => {
    await KV_AN("an");
    try {
      const k = "state:eventlog_tag_2026-11-10";
      const upd = await als(db, "teamleiter", () => versuch(async () => (await db.query("update public.app_state set value = '[]' where key = $1", [k])).affectedRows ?? 0));
      const ups = await als(db, "teamleiter", () => versuch(() => q("insert into public.app_state (key, value) values ($1, '[]') on conflict (key) do update set value = excluded.value", [k])));
      expect(upd === 0 || (upd && upd.fehler), `update : ${JSON.stringify(upd)}`).toBeTruthy();
      expect(ups && ups.fehler, `upsert : ${JSON.stringify(ups)}`).toBeTruthy();
      for (const key of KEYS) expect(await roh(key), key).toBe(A.rohe[key]);
    } finally { await KV_AN(null); }
  });
});

describe("G10-KV · ⑤ droits et forme", () => {
  it("app_state_lesbar : signature, STABLE, SECURITY DEFINER, search_path, propriétaire, ACL inchangés", () => {
    const ohneMd5 = ({ md5, ...r }) => r;   // eslint-disable-line no-unused-vars
    expect(ohneMd5(B.rechte)).toEqual(ohneMd5(A.rechte));
    expect(B.rechte.secdef).toBe(true);
    expect(B.rechte.vol).toBe("s");
  });
  it("son corps = la définition prod + la seule branche greffée, marqueur une fois", () => {
    const alt = "              when public.app_state_ist_personal(p_key) then public.authorize('personal.select')";
    expect(A.def.split(alt).length - 1).toBe(1);
    expect(B.def.split("20261122110000 g10kv").length - 1).toBe(1);
    const neu = MIG().match(/v_neu constant text := \$n\$([\s\S]*?)\$n\$;/)[1];
    expect(B.def).toBe(A.def.replace(alt, neu));
    // la place : après les quatre branches nommées (registres T2 ③), avant smart-bilanz et le else
    const g = B.def.indexOf("20261122110000 g10kv");
    expect(g).toBeGreaterThan(B.def.indexOf("app_state_ist_personal(p_key) then"));
    expect(g).toBeLessThan(B.def.indexOf("else coalesce("));
    if (B.def.includes("/* 20261111429930 */")) expect(g).toBeLessThan(B.def.indexOf("/* 20261111429930 */"));
  });
  it("rejouable : le fichier rejoué ne change rien", async () => {
    await db.exec(MIG());
    expect(await def()).toBe(B.def);
    expect(await rechte()).toEqual(B.rechte);
  });
  it("la fonction neuve : SECURITY DEFINER, search_path ; ni public, ni anon, ni authenticated ; clé absente → false", async () => {
    const r = (await q(`select p.prosecdef, p.proconfig::text cfg,
        has_function_privilege('anon', p.oid, 'execute') a, has_function_privilege('authenticated', p.oid, 'execute') au,
        coalesce(p.proacl::text, '') acl from pg_proc p where p.oid = to_regprocedure($1)`, [NEU]))[0];
    expect(r.prosecdef).toBe(true);
    expect(r.cfg).toMatch(/search_path=public, pg_temp/);
    expect([r.a, r.au]).toEqual([false, false]);
    expect(r.acl).not.toMatch(/(^|[{,])=X/);   // pas de droit pour PUBLIC
    for (const k of KEYS) expect((await q("select public.verlauf_kv_fix_verdeckt_1122($1) v", [k]))[0].v, k).toBe(false);
  });
  it("role_permissions intact", async () => {
    expect(await rp()).toEqual(A.rp);
  });
});

describe("G10-KV · ⑥ inverse (supabase/rollback)", () => {
  it("md5 et droits de app_state_lesbar = AVANT ; fonction neuve retirée ; la clé AN ne ferme plus ; le fichier se rejoue", async () => {
    await db.exec(INVERSE());
    expect(await rechte()).toEqual(A.rechte);
    expect(await def()).toBe(A.def);
    expect((await q("select to_regprocedure($1) r", [NEU]))[0].r).toBeNull();
    await KV_AN("an");
    try { expect(JSON.stringify(await alleLesen())).toBe(JSON.stringify(A.vor)); } finally { await KV_AN(null); }
    await db.exec(INVERSE());   // greffe absente : NOTICE, rien
    expect(await def()).toBe(A.def);
    await db.exec(MIG());
    expect(await def()).toBe(B.def);
    await KV_AN("an");
    try { expect(lecks(await alleLesen(), A.ohneRecht)).toEqual({}); } finally { await KV_AN(null); }
  }, 300000);
});
