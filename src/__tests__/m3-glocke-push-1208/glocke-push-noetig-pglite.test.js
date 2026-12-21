// ============================================================
//  M3 · glocke-push 1208 — migration 20261208030000 (clé SERVEUR glocke:push_noetig_1208, AUS à la pose).
//  Le téléphone de la GF, du Teamleiter et de l'Administrator ne sonne que pour ce que leur cloche garde
//  (glocke:noetig_1208, src/modules/notifications/glockeNoetig.js). Le push part de push_faellige_beanspruchen (SQL) :
//  la fonction de bord push-dispatch ne pousse que ce qu'elle lui rend.
//   ① témoin (monde SANS 20261208030000) : md5 du corps d'hier, ce que la prise rend (le « hier ») ;
//   ② JS = SQL sur une table commune : noetigKategorie = glocke_noetig_kategorie, istNoetig = glocke_ist_noetig
//      (tous les typ littéraux de src/ + les motifs, × adresses × priorités × échéance × profils), motifs recopiés à la
//      lettre ; glocke_konto_noetig = kontoNoetig ; glocke_push_noetig = glockePushNoetig (le compte jugé par la Leitung) ;
//   ③ posée, clé absente / « aus » / carte illisible : la prise rend EXACTEMENT le témoin, rien n'est écrit en plus ;
//   ④ clé AN : la prise rend le témoin moins ce que la cloche cache ; ces lignes sont closes « nicht_noetig », restent à la
//      cloche ; konto: et les autres profils : inchangés ; GF / Teamleiter / Admin perdent chacun quelque chose ;
//   ⑤ comptage à blanc (docs/schalter/glocke-push-noetig-1208-zaehlen.sql) = la fonction, compte par compte ;
//   ⑥ inverse : 55000 sous la clé AN, puis le corps d'hier à l'octet, fonctions retirées, rejouable ; garde 55000.
//  DONNÉES INVENTÉES.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import {
  istNoetig, noetigKategorie, kontoNoetig, glockePushNoetig, RE_ESKALATION, RE_RESULTAT, RE_ENTSCHEIDUNG, RE_RECHT, RE_AUFGABE,
  RE_TECHNIK, RE_PERSOENLICH,
} from "../../modules/notifications/glockeNoetig.js";

const MIG_F = "20261208030000_glocke_push_noetig.sql";
const lies = (...p) => { const f = path.join(process.cwd(), ...p); return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : ""; };
const MIG = lies("supabase", "migrations", MIG_F);
const INV = lies("supabase", "rollback", MIG_F.replace(".sql", "_inverse.sql"));
const ZAEHLEN = lies("docs", "schalter", "glocke-push-noetig-1208-zaehlen.sql");
const ZERLEGEN = lies("docs", "schalter", "glocke-push-noetig-1208-zerlegen.sql");
const NEU = "glocke:push_noetig_1208";
const MD5_HIER = "4573c724f592aa36fa0517a2c2a09ea0";   // 20261107120200
const MD5_NEU = "e062571db7241c95323708903df96079";    // 20261208030000
const SIG = "public.push_faellige_beanspruchen(integer)";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const ex = async (sql) => { try { await db.exec(sql); return "ok"; } catch (e) { return e.code || String(e.message || e); } };
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const ohneSchalter = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const md5 = async () => (await eins(`select md5(p.prosrc) m from pg_proc p where p.oid = to_regprocedure('${SIG}')`)).m;

// ---- les comptes du banc (inventés) : ceux du monde + deux comptes à plusieurs profils ----
const KOMBI = {
  chefin_fuhrpark: { sub: "00000000-0000-4000-8000-000012080001", drole: "chefin", droles: ["fuhrpark"] },
  tl_master: { sub: "00000000-0000-4000-8000-000012080002", drole: "teamleiter", droles: ["master"] },
  gf_el: { sub: "00000000-0000-4000-8000-000012080003", drole: "chefin", droles: ["chefin", "einsatzleiter"] },   // la forme du compte de la GF en prod
};
const MIT_ABO = { master: KONTEN.master, chefin: KONTEN.chefin, teamleiter: KONTEN.teamleiter, fuhrpark: KONTEN.fuhrpark, ma: KONTEN.ma, ...KOMBI };
const profileVon = (k) => [...new Set([k.role === "mitarbeiter" ? null : k.drole, ...(k.droles || [])].filter(Boolean))];
const KONTO_NACH_SUB = Object.fromEntries(Object.entries(MIT_ABO).map(([name, k]) => [k.sub, { name, role: k.role || "disposition", profile: profileVon(k) }]));

/** La règle du COMPTE, en JS : glockePushNoetig (glockeNoetig.js), la référence de glocke_push_noetig. */
const pushJs = (n, profile) => glockePushNoetig(n, profile);

// ---- la table commune ----
const ADRESSEN = ["dispo", "dispo:master", "dispo:chefin", "dispo:teamleiter", "dispo:fuhrpark", "dispo:verwaltung", "konto:00000000-0000-4000-8000-000000000001", "ma:*", "global", ""];
const PRIOS = ["info", "wichtig", "kritisch", "hoch", "", "KRITISCH"];
const PROFILE = ["master", "chefin", "teamleiter", "fuhrpark", "lohn", ""];
function typen() {
  const s = new Set(["", "nachricht", "urlaub", "urlaub_neu", "kraftstoff_anfrage", "kraftstoff_anfrage_x", "err", "err_x", "aufgabe_neu", "x_aufgabe_neu",
    "ziel_erreicht", "braucht_gf", "ln_eskalation", "lohnabzug_zurueck", "antrag_neu_abgelehnt", "antrag_neu_abgelehnt_x", "vertrag_endet", "Arbeitsunfall", "BACKUP_FEHLT"]);
  for (const re of [RE_ESKALATION, RE_RESULTAT, RE_ENTSCHEIDUNG, RE_RECHT, RE_AUFGABE, RE_TECHNIK]) {
    for (const t of re.source.replace(/^\(|\)$/g, "").split("|")) {
      const w = t.replace(/[\^$]/g, "");
      s.add(w); s.add("x_" + w); s.add(w + "_x"); s.add(w + "_genehmigt"); s.add(w + "_erledigt");
    }
  }
  // tous les typ littéraux du code (src/), pour juger sur les vrais noms
  const geh = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== "node_modules" && e.name !== "__tests__") geh(p); }
    else if (/\.(js|jsx)$/.test(e.name)) for (const m of fs.readFileSync(p, "utf8").matchAll(/\btyp:\s*["']([A-Za-z0-9_]+)["']/g)) s.add(m[1]);
  } };
  geh(path.join(process.cwd(), "src"));
  return [...s];
}

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG_F] });
  await db.exec("set timezone to 'UTC'");
  for (const k of Object.values(KOMBI)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.sub.slice(-4) + "@glockepush.test"]);
    await q("insert into public.profiles (id, email, role, drole, droles, aktiv) values ($1, $2, 'disposition', $3, $4, true)",
      [k.sub, k.sub.slice(-4) + "@glockepush.test", k.drole, k.droles]);
  }
  for (const [name, k] of Object.entries(MIT_ABO)) {
    await q("insert into public.push_subscriptions (profile_id, endpoint, keys) values ($1, $2, '{\"p256dh\":\"x\",\"auth\":\"y\"}')",
      [k.sub, "https://push.example/" + name]);
  }
  // les avis : envoyés par la Verwaltung, par la vraie porte (glocke_senden → glocke_empfaenger → une ligne par compte)
  const liste = [];
  const ADR = ["dispo", "dispo:master", "dispo:chefin", "dispo:teamleiter", "dispo:fuhrpark", "dispo:einsatzleiter", "konto:" + KONTEN.chefin.sub, "konto:" + KOMBI.gf_el.sub];
  const TYP = ["schicht_kritisch", "urlaub_freigabe", "urlaub_genehmigt", "ln_eskalation", "arbeitsunfall", "aufgabe_neu", "backup_fehlt", "nachricht", "dispo_erwaehnung", "dispo_nachricht"];
  let i = 0;
  for (const an of ADR) for (const typ of TYP) for (const prioritaet of ["info", "kritisch"]) for (const dl of [null, "2026-12-20T10:00:00Z"]) {
    i += 1;
    liste.push({ id: "gp-" + i, an, typ, prioritaet, titel: "Test " + i, text: "Testtext " + typ, ...(dl ? { deadline: dl } : {}) });
  }
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.verwaltung.sub, role: "authenticated" })]);
  const r = await eins("select public.glocke_senden($1::jsonb) r", [JSON.stringify(liste)]);
  await q("select set_config('request.jwt.claims', '', false)");
  if (!r || !r.r) throw new Error("glocke_senden : " + JSON.stringify(r));
}, 900_000);
afterAll(async () => { await db?.close(); });

/** Tout ce que la prise rend, tour après tour, dans une transaction ANNULÉE ; `nach` lit l'état avant l'annulation. */
async function prise(nach) {
  await db.exec("begin");
  try {
    const alle = [];
    for (let t = 0; t < 20; t += 1) {
      const r = await q("select to_jsonb(p) j from public.push_faellige_beanspruchen(200) p");
      if (!r.length) break;
      alle.push(...r.map((x) => x.j));
    }
    const extra = nach ? await nach() : null;
    return { genommen: alle.map((j) => ({ ...j, stand: String(j.stand) })).sort((a, b) => (a.id < b.id ? -1 : 1)), extra };
  } finally { await db.exec("rollback"); }
}
const zeilenVon = async (ids) => q(`select id::text, empfaenger_id::text, an, typ, prioritaet::text as prioritaet, deadline
  from public.notifications where id = any($1::uuid[])`, [ids]);

let HIER;
describe("① témoin : le corps de 20261107120200", () => {
  it("md5 d'hier ; la prise rend les avis de chaque compte abonné, aucun « nicht_noetig »", async () => {
    expect(await md5()).toBe(MD5_HIER);
    HIER = (await prise()).genommen;
    expect(HIER.length).toBeGreaterThan(200);
    const parKonto = {};
    for (const j of HIER) parKonto[KONTO_NACH_SUB[j.empfaenger_id]?.name || "?"] = (parKonto[KONTO_NACH_SUB[j.empfaenger_id]?.name || "?"] || 0) + 1;
    for (const name of ["master", "chefin", "teamleiter", "fuhrpark", "chefin_fuhrpark", "tl_master", "gf_el"]) expect(parKonto[name], name).toBeGreaterThan(0);
    expect((await eins("select count(*)::int n from public.notifications where push_ergebnis = 'nicht_noetig'")).n).toBe(0);
  });
});

describe("20261208030000 posée", () => {
  let pose = "absente";
  beforeAll(async () => { if (MIG) pose = await ex(MIG); });   // absente : chaque cas est ROUGE, pas sauté

  it("pose ok, rejouable ; md5 du corps neuf ; en-tête, droits et signature d'hier", async () => {
    expect(pose, MIG_F).toBe("ok");
    expect(await md5()).toBe(MD5_NEU);
    expect(await ex(MIG), "rejouable").toBe("ok");
    expect(await md5()).toBe(MD5_NEU);
    const f = await eins(`select p.prosecdef, p.provolatile, p.proconfig, pg_get_function_result(p.oid) r from pg_proc p where p.oid = to_regprocedure('${SIG}')`);
    expect(f.prosecdef).toBe(true);
    expect(f.provolatile).toBe("v");
    expect(f.proconfig).toEqual(['search_path=""']);
    expect(f.r).toContain("nur_abo uuid");
    const recht = async (rolle, sig) => (await eins("select has_function_privilege($1, $2, 'execute') x", [rolle, sig])).x;
    expect(await recht("service_role", SIG)).toBe(true);
    for (const rolle of ["anon", "authenticated"]) {
      expect(await recht(rolle, SIG), rolle).toBe(false);
      expect(await recht(rolle, "public.glocke_push_noetig(uuid, text, text, text, timestamptz)"), rolle).toBe(false);
      expect(await recht(rolle, "public.glocke_push_noetig_an()"), rolle).toBe(false);
    }
  });

  it("② les motifs SQL sont ceux de glockeNoetig.js, à la lettre (migration ET comptage à blanc)", () => {
    expect(ZAEHLEN, "comptage à blanc présent").not.toBe("");
    for (const re of [RE_ESKALATION, RE_RESULTAT, RE_ENTSCHEIDUNG, RE_RECHT, RE_AUFGABE, RE_TECHNIK]) {
      expect(MIG.includes(`'${re.source}'`), re.source).toBe(true);
      expect(ZAEHLEN.includes(`'${re.source}'`), re.source).toBe(true);
      expect(ZERLEGEN.includes(`'${re.source}'`), re.source).toBe(true);
      expect(re.flags, "aucun drapeau (i, g…) : le SQL lit lower(typ)").toBe("");
    }
    for (const t of [MIG, ZAEHLEN, ZERLEGEN]) expect(t.includes(`~ '${RE_PERSOENLICH.source}'`)).toBe(true);
  });

  it("② JS = SQL : noetigKategorie et istNoetig sur la table commune", async () => {
    const T = typen();
    expect(T.length).toBeGreaterThan(300);
    const kat = await q("select t, public.glocke_noetig_kategorie(t) k from unnest($1::text[]) t", [T]);
    const kAbw = kat.filter((r) => r.k !== noetigKategorie({ typ: r.t }));
    expect(kAbw, "catégories qui divergent").toEqual([]);
    const fall = [];
    for (const typ of T) for (const an of ADRESSEN) for (const prioritaet of PRIOS) for (const deadline of [null, "2026-12-20T10:00:00Z"]) fall.push({ typ, an, prioritaet, deadline });
    const sql = await q(`select f.i, d.drole, public.glocke_ist_noetig(f.an, f.typ, f.prioritaet, f.deadline, d.drole) x
      from jsonb_to_recordset($1::jsonb) as f(i int, an text, typ text, prioritaet text, deadline timestamptz), unnest($2::text[]) d(drole)`,
    [JSON.stringify(fall.map((f, i) => ({ i, ...f }))), PROFILE]);
    expect(sql.length).toBe(fall.length * PROFILE.length);
    const abw = sql.filter((r) => r.x !== istNoetig(fall[r.i], { art: "dispo", drole: r.drole || undefined })).slice(0, 10).map((r) => ({ ...fall[r.i], drole: r.drole }));
    expect(abw, "istNoetig ≠ glocke_ist_noetig").toEqual([]);
    const ko = await q(`select f.i, public.glocke_konto_noetig(f.typ, f.prioritaet, f.deadline) x
      from jsonb_to_recordset($1::jsonb) as f(i int, typ text, prioritaet text, deadline timestamptz)`, [JSON.stringify(fall.map((f, i) => ({ i, ...f })))]);
    expect(ko.filter((r) => r.x !== kontoNoetig(fall[r.i])).slice(0, 10).map((r) => fall[r.i]), "kontoNoetig ≠ glocke_konto_noetig").toEqual([]);
    // la table n'est pas triviale : chaque profil des trois garde ET cache
    for (const d of ["master", "chefin", "teamleiter"]) {
      const v = sql.filter((r) => r.drole === d).map((r) => r.x);
      expect(v.includes(true) && v.includes(false), d).toBe(true);
    }
  }, 300_000);

  it("② JS = SQL : glocke_push_noetig (le compte : tous ses profils qui voient la ligne)", async () => {
    const T = ["schicht_kritisch", "urlaub_freigabe", "urlaub_genehmigt", "ln_eskalation", "arbeitsunfall", "aufgabe_neu", "backup_fehlt", "nachricht", "dokument_ablauf", "dispo_erwaehnung", "dispo_nachricht", "tagesbericht_braucht_gf"];
    const fall = [];
    for (const typ of T) for (const an of [...ADRESSEN, "dispo:einsatzleiter", "dispo:unbekannt"]) for (const prioritaet of ["info", "wichtig", "kritisch"]) for (const deadline of [null, "2026-12-20T10:00:00Z"]) fall.push({ typ, an, prioritaet, deadline });
    const subs = Object.keys(KONTO_NACH_SUB);
    const sql = await q(`select f.i, s.sub::text sub, public.glocke_push_noetig(s.sub, f.an, f.typ, f.prioritaet, f.deadline) x
      from jsonb_to_recordset($1::jsonb) as f(i int, an text, typ text, prioritaet text, deadline timestamptz), unnest($2::uuid[]) s(sub)`,
    [JSON.stringify(fall.map((f, i) => ({ i, ...f }))), subs]);
    const abw = sql.filter((r) => r.x !== pushJs(fall[r.i], KONTO_NACH_SUB[r.sub].profile)).slice(0, 10).map((r) => ({ ...fall[r.i], konto: KONTO_NACH_SUB[r.sub].name }));
    expect(abw, "glocke_push_noetig ≠ JS").toEqual([]);
    // dispo:<profil inconnu> chez un pur master : dans AUCUNE cloche (istDispoZiel), le push se ferme aussi — dit
    expect((await eins("select public.glocke_push_noetig($1, 'dispo:unbekannt', 'nachricht', 'info', null) x", [KONTEN.master.sub])).x).toBe(false);
    // compte sans profil Dispo (salarié) / compte inconnu : inchangé
    expect((await eins("select public.glocke_push_noetig($1, 'dispo', 'nachricht', 'info', null) x", [KONTEN.ma.sub])).x).toBe(true);
    expect((await eins("select public.glocke_push_noetig('00000000-0000-4000-8000-00000000dead', 'dispo', 'nachricht', 'info', null) x")).x).toBe(true);
  });

  it("③ clé absente, « aus », carte illisible : la prise rend EXACTEMENT le témoin, rien n'est clos", async () => {
    expect(pose, MIG_F).toBe("ok");
    const zu = () => eins("select count(*)::int n from public.notifications where push_ergebnis = 'nicht_noetig'");
    let r = await prise(zu);
    expect(r.genommen).toEqual(HIER);
    expect(r.extra.n).toBe(0);
    await schalter({ [NEU]: "aus" });
    r = await prise(zu);
    expect(r.genommen).toEqual(HIER);
    expect(r.extra.n).toBe(0);
    await schalter({ [NEU]: "AN" });   // seule « an » allume
    expect((await eins("select public.glocke_push_noetig_an() x")).x).toBe(false);
    await ohneSchalter(NEU);
    await db.exec("begin");
    try {
      await q("update public.app_config set value = '\"kaputt\"'::jsonb where key = 'read_from'");
      expect((await eins("select public.glocke_push_noetig_an() x")).x).toBe(false);
      await q("delete from public.app_config where key = 'read_from'");
      expect((await eins("select public.glocke_push_noetig_an() x")).x).toBe(false);
    } finally { await db.exec("rollback"); }
  });

  it("③ app_config.value en TEXT (comme en prod) : la clé se lit", async () => {
    await db.exec("begin");
    try {
      // le monde de banc ne laisse pas changer le type de la colonne (0A000 : vues/policies) : on met à sa place,
      // le temps d'une transaction annulée, une app_config à value TEXT — la forme de la prod
      await db.exec(`alter table public.app_config rename to app_config_banc;
        create table public.app_config (key text primary key, value text not null);
        insert into public.app_config (key, value) values ('read_from', '{"glocke:noetig_1208":"an","glocke:push_noetig_1208":"an"}')`);
      expect((await eins("select pg_typeof(value)::text t from public.app_config")).t).toBe("text");
      expect((await eins("select public.glocke_push_noetig_an() x")).x).toBe(true);
      await q("update public.app_config set value = '{\"glocke:push_noetig_1208\":\"aus\"}'");
      expect((await eins("select public.glocke_push_noetig_an() x")).x).toBe(false);
      await q("update public.app_config set value = 'pas du json'");
      expect((await eins("select public.glocke_push_noetig_an() x")).x, "illisible : AUS").toBe(false);
    } finally { await db.exec("rollback"); }
    expect((await eins("select public.glocke_push_noetig_an() x")).x).toBe(false);
  });

  it("④ clé AN : le témoin moins ce que la cloche cache ; clos « nicht_noetig », toujours à la cloche", async () => {
    expect(pose, MIG_F).toBe("ok");
    await schalter({ [NEU]: "an" });
    const r = await prise(async () => ({
      zu: await q(`select id::text, push_gesendet_am is not null gesendet, push_beansprucht_bis, zurueckgezogen_am
        from public.notifications where push_ergebnis = 'nicht_noetig' order by id`),
      zeilen: (await eins("select count(*)::int n from public.notifications where quelle_id like 'gp-%' and zurueckgezogen_am is null")).n,
    }));
    await ohneSchalter(NEU);
    const info = Object.fromEntries((await zeilenVon(HIER.map((j) => j.id))).map((z) => [z.id, z]));
    const soll = HIER.filter((j) => {
      const z = info[j.id];
      return pushJs({ ...z, deadline: z.deadline ? new Date(z.deadline).toISOString() : null }, KONTO_NACH_SUB[j.empfaenger_id].profile);
    });
    expect(r.genommen.map((j) => j.id)).toEqual(soll.map((j) => j.id));
    expect(r.genommen).toEqual(soll);   // colonnes rendues identiques au témoin
    const geschlossen = HIER.filter((j) => !soll.includes(j)).map((j) => j.id).sort();
    expect(r.extra.zu.map((z) => z.id)).toEqual(geschlossen);
    expect(r.extra.zu.every((z) => z.gesendet && z.push_beansprucht_bis === null && z.zurueckgezogen_am === null)).toBe(true);
    expect(r.extra.zeilen, "rien d'effacé ni retiré").toBe((await eins("select count(*)::int n from public.notifications where quelle_id like 'gp-%' and zurueckgezogen_am is null")).n);
    // qui perd quoi
    const weniger = (name) => geschlossen.filter((id) => KONTO_NACH_SUB[HIER.find((j) => j.id === id).empfaenger_id].name === name).length;
    for (const name of ["master", "chefin", "teamleiter", "chefin_fuhrpark", "tl_master", "gf_el"]) expect(weniger(name), name).toBeGreaterThan(0);
    expect(weniger("fuhrpark"), "un autre profil : inchangé").toBe(0);
    expect(weniger("ma"), "salarié : inchangé").toBe(0);
    // konto: (adresse personnelle) : ②' ; kritisch eskalation du tronc part chez la GF et le Teamleiter
    const gen = new Set(r.genommen.map((j) => j.id));
    for (const j of HIER) {
      const z = info[j.id];
      const wer = KONTO_NACH_SUB[j.empfaenger_id].name;
      if (z.an.startsWith("konto:")) expect(gen.has(j.id), "konto " + z.typ + " " + z.prioritaet).toBe(z.typ === "dispo_erwaehnung" || z.prioritaet !== "info" || !!z.deadline || !["nachricht", "dispo_nachricht", "schicht_kritisch", "urlaub_genehmigt"].includes(z.typ));
      // le compte de la GF (chefin + einsatzleiter) : jugé par la Leitung
      if (wer === "gf_el" && z.an === "dispo" && z.typ === "dispo_nachricht") expect(gen.has(j.id)).toBe(false);
      if (wer === "gf_el" && z.an === "dispo:einsatzleiter" && z.prioritaet === "info" && !z.deadline && z.typ === "schicht_kritisch") expect(gen.has(j.id)).toBe(false);
      if (wer === "gf_el" && z.an === "dispo:einsatzleiter" && z.prioritaet === "kritisch") expect(gen.has(j.id)).toBe(true);
      if (wer === "gf_el" && z.an.startsWith("konto:") && z.typ === "dispo_erwaehnung") expect(gen.has(j.id)).toBe(true);
      if (z.an === "dispo" && z.typ === "ln_eskalation" && ["chefin", "teamleiter"].includes(KONTO_NACH_SUB[j.empfaenger_id].name)) expect(gen.has(j.id)).toBe(true);
      if (z.an === "dispo" && z.typ === "schicht_kritisch" && ["master", "chefin", "teamleiter"].includes(KONTO_NACH_SUB[j.empfaenger_id].name)) expect(gen.has(j.id)).toBe(false);
      if (z.an === "dispo:fuhrpark" && wer === "chefin_fuhrpark") expect(gen.has(j.id), "son adresse Fuhrpark : ③").toBe(z.prioritaet !== "info" || !!z.deadline || !["nachricht", "dispo_nachricht", "schicht_kritisch", "urlaub_genehmigt", "dispo_erwaehnung"].includes(z.typ));
    }
  });

  it("⑤ comptage à blanc = la fonction (lecture seule, compte par compte)", async () => {
    // on fait comme si le témoin était parti : chaque ligne prise hier → « gesendet »
    await q("update public.notifications set push_gesendet_am = now(), push_ergebnis = 'gesendet' where id = any($1::uuid[])", [HIER.map((j) => j.id)]);
    const res = await db.exec(ZAEHLEN);
    const tab = res.filter((x) => x.fields && x.fields.some((f) => f.name === "pushes_unter_an")).pop().rows
      .map((x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === "bigint" ? Number(v) : v])));
    const zus = tab.find((x) => x.profil === "ZUSAMMEN");
    const erwartet = await eins(`select count(*)::int heute, count(*) filter (where public.glocke_push_noetig(empfaenger_id, an, typ, prioritaet::text, deadline))::int an
      from public.notifications where push_ergebnis = 'gesendet' and typ is distinct from 'push_probe' and push_gesendet_am >= now() - interval '7 days'`);
    expect(Number(zus.pushes_heute)).toBe(erwartet.heute);
    expect(Number(zus.pushes_unter_an)).toBe(erwartet.an);
    expect(Number(zus.weniger)).toBe(erwartet.heute - erwartet.an);
    const chefin = tab.find((x) => x.profil === "chefin");
    const e2 = await eins(`select count(*)::int heute, count(*) filter (where public.glocke_push_noetig(n.empfaenger_id, n.an, n.typ, n.prioritaet::text, n.deadline))::int an
      from public.notifications n join public.profiles p on p.id = n.empfaenger_id
      where n.push_ergebnis = 'gesendet' and p.drole = 'chefin' and cardinality(coalesce(p.droles, '{}')) = 0`);
    expect([Number(chefin.pushes_heute), Number(chefin.pushes_unter_an)]).toEqual([e2.heute, e2.an]);
    expect(tab.find((x) => x.profil === "chefin +fuhrpark"), "comptes à plusieurs profils nommés à part").toBeTruthy();
    expect(JSON.stringify(tab)).not.toMatch(/@|Arndt|Baum/);   // aucun nom, aucune adresse
    expect(await ex("select 1"), "la transaction du comptage est fermée").toBe("ok");
    // la décomposition de la GF : même total que la fonction, pour les comptes qui portent chefin
    const zr = (await db.exec(ZERLEGEN)).filter((x) => x.fields && x.fields.some((f) => f.name === "weniger")).pop().rows
      .map((x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === "bigint" ? Number(v) : v])));
    const gz = zr.find((x) => x.form === "ZUSAMMEN");
    const e3 = await eins(`select count(*)::int heute, count(*) filter (where public.glocke_push_noetig(n.empfaenger_id, n.an, n.typ, n.prioritaet::text, n.deadline))::int an
      from public.notifications n join public.profiles p on p.id = n.empfaenger_id
      where n.push_ergebnis = 'gesendet' and n.typ is distinct from 'push_probe' and p.role::text <> 'mitarbeiter' and (p.drole = 'chefin' or 'chefin' = any (coalesce(p.droles, '{}')))`);
    expect([gz.pushes_heute, gz.unter_an]).toEqual([e3.heute, e3.an]);
    expect(gz.konten).toBe(3);   // chefin, chefin_fuhrpark, gf_el
    expect(zr.some((x) => x.form === "konto:" && x.kategorie === "*")).toBe(true);
    expect(JSON.stringify(zr)).not.toMatch(/@|[0-9a-f]{8}-[0-9a-f]{4}/);   // ni adresse ni id de compte
  });

  it("⑥ inverse : 55000 sous la clé AN ; puis le corps d'hier à l'octet, fonctions retirées, rejouable", async () => {
    expect(INV, "inverse présent").not.toBe("");
    await schalter({ [NEU]: "an" });
    expect(await ex(INV)).toBe("55000");
    expect(await md5()).toBe(MD5_NEU);
    await ohneSchalter(NEU);
    expect(await ex(INV)).toBe("ok");
    expect(await md5()).toBe(MD5_HIER);
    for (const f of ["glocke_push_noetig_an()", "glocke_noetig_kategorie(text)", "glocke_konto_noetig(text,text,timestamptz)", "glocke_ist_noetig(text,text,text,timestamptz,text)", "glocke_push_noetig(uuid,text,text,text,timestamptz)"]) {
      expect((await eins("select to_regprocedure($1) r", ["public." + f])).r, f).toBeNull();
    }
    expect((await eins("select has_function_privilege('service_role', $1, 'execute') x", [SIG])).x).toBe(true);
    expect((await eins("select has_function_privilege('authenticated', $1, 'execute') x", [SIG])).x).toBe(false);
    expect(await ex(INV), "rejouable").toBe("ok");
    expect(await md5()).toBe(MD5_HIER);
  });

  it("⑥ garde : un corps inconnu en place → 55000, rien d'écrit", async () => {
    await db.exec(`create or replace function public.push_faellige_beanspruchen(p_limit int default 100)
      returns table (id uuid, empfaenger_id uuid, typ text, prioritaet text, titel text, inhalt text, quelle_id text, stand timestamptz, rest uuid[], nur_abo uuid)
      language plpgsql volatile security definer set search_path = '' as $$ begin return; end $$`);
    const vorher = await md5();
    expect(await ex(MIG)).toBe("55000");
    expect(await md5()).toBe(vorher);
    expect((await eins("select to_regprocedure('public.glocke_push_noetig_an()') r")).r).toBeNull();
  });
});
