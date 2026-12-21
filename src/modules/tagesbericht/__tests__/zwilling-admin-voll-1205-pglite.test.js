// ============================================================
//  M40-NZ (05.12) — LOT ADMIN : 20261205102200 l'Admin écrit comme la GF dans le module (clé zwilling:admin_voll_1205, AUS).
//  Monde : la prod (toutes les migrations SAUF 20261205102200), droits de production (_welt.js : rollenrechte-produktion.json),
//  comptes du banc des droits (master = Administrator, chefin = GF, teamleiter, un chefin INACTIF, un Mitarbeiter). DONNÉES
//  INVENTÉES, aucune donnée de paie. Chaque écriture est jouée dans une transaction ANNULÉE ; on mesure AVANT la migration
//  (clé absente puis « an » : la clé n'existe pas encore, rien ne change — ROUGE d'avant), on joue 20261205102200, on mesure
//  APRÈS (clé AUS puis AN).
//   ① tagesbericht_dialog_gf : clé AN, l'Admin devient « GF » du dialogue ; GF, Teamleiter, inactif, Mitarbeiter comme hier
//   ② lire un fil : Admin rolle « admin », darf_schreiben faux (AUS) → « leitung », vrai (AN)
//   ③ écrire une Rückmeldung : Admin 42501 (AUS) → écrit (AN) ; Teamleiter 42501 dans les deux cas
//   ④ GF-Punkte : darf_schliessen de l'Admin faux (AUS) → vrai (AN)
//   ⑤ Zielgespräche : darf_planen de l'Admin faux (AUS) → vrai (AN)
//   ⓐ AUS (clé absente ou autre valeur) : chaque réponse identique à avant la migration
//   ⓑ le fichier : corps de 20261125220000 à l'octet + le seul bloc « lot ADMIN » ; rien d'autre ne change ; ni DELETE ni paie
//   ⓒ inverse : 55000 sous la clé, puis la fonction d'hier à l'octet, zwilling_admin_voll_an retirée, rejouable
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { spielen } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { ohneSupabaseExtension } from "../../../../scripts/lib/migrations-bootstrap.mjs";

const J = (x) => JSON.stringify(x);
const NEU = "20261205102200_zwilling_admin_voll.sql";
const CLE = "zwilling:admin_voll_1205";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies(`supabase/migrations/${NEU}`);
const INV = lies("supabase/rollback/20261205102200_zwilling_admin_voll_inverse.sql");
const ALT = lies("supabase/migrations/20261125220000_tagesbericht_dialog.sql");
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:dialog": "an", "tagesbericht:ziele": "an", "tagesbericht:zielgespraech": "an" };
const KONTEN_BANC = ["master", "chefin", "teamleiter", "inaktiv", "ma"];
const FOTO = `select p.oid::regprocedure::text sig, md5(p.prosrc) k, p.prosecdef d, coalesce(p.proconfig::text, '') c,
  coalesce(p.proacl::text, '') a from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace order by 1`;
const SRC = "select prosrc s from pg_proc where oid = 'public.tagesbericht_dialog_gf(uuid)'::regprocedure";
const corps = (text) => {
  const i = text.indexOf("create or replace function public.tagesbericht_dialog_gf(p_uid uuid)");
  const a = text.indexOf("\nas $$", i) + "\nas $$".length;
  return text.slice(a, text.indexOf("$$;", a));
};

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const eins = async (s, p) => (await q(s, p))[0];
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
/** Un appel en compte authentifié, dans une transaction ANNULÉE : la réponse, ou « code message ». */
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    return (await q(sql, p))[0].r;
  } catch (e) { return `${e.code} ${e.message}`; } finally { await db.exec("rollback"); }
};
const ohneZeit = (x) => JSON.parse(J(x), (k, v) => (["heute", "erstellt_am", "geaendert_am"].includes(k) ? "<zeit>" : v));
const messen = async () => {
  const gf = {};
  for (const k of KONTEN_BANC) gf[k] = (await eins("select public.tagesbericht_dialog_gf($1) r", [KONTEN[k].sub])).r;
  const ziel = KONTEN.einsatzleiter.sub;   // le fil d'un autre compte bureau actif (ni l'Admin, ni la GF, ni le Teamleiter)
  const heute = (await eins("select public.tagesbericht_heute()::text h")).h;   // lu avant le rôle authenticated (fonction service_role)
  const lesen = async (k) => {
    const r = await als(k, "select public.tagesbericht_dialog_lesen($1, $2::date - 7, $2::date) r", [ziel, heute]);
    return typeof r === "object" ? { rolle: r.rolle, darf_schreiben: r.darf_schreiben } : r;
  };
  const schreiben = async (k) => {
    const r = await als(k, `select public.tagesbericht_rueckmeldung_schreiben($1, $2::date, null, 'Banc Admin voll', null, null, 'banc-admin-voll-1', false) r`, [ziel, heute]);
    return typeof r === "object" ? { art: r.art, eigen: r.eigen } : r;
  };
  const offen = async (k) => { const r = await als(k, "select public.tagesbericht_gf_punkte_offen() r"); return typeof r === "object" ? r.darf_schliessen : r; };
  const planen = async (k) => { const r = await als(k, "select public.tagesbericht_zielgespraeche_uebersicht() r"); return typeof r === "object" ? r.darf_planen : r; };
  // les cloches de la GF : l'Einsatzleiter pose un point « Braucht GF » dringend (transaction ANNULÉE) ; qui les reçoit ?
  const glocken = async () => {
    const wer = Object.fromEntries(Object.entries(KONTEN).filter(([, v]) => v.sub).map(([k, v]) => [v.sub, k]));
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: ziel, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      await q("select public.tagesbericht_gf_punkt_setzen($1::date, null, true, 'Banc Admin voll', 'banc-admin-voll-punkt') r", [heute]);
      await db.exec("reset role");
      const n = await q("select n.empfaenger_id e, split_part(n.quelle_id, ':', 2) art from public.notifications n where n.quelle_id like 'tb:gf%'");
      const r = {};
      for (const x of n) (r[x.art] ||= new Set()).add(wer[x.e] || "inconnu");
      return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, [...v].sort()]));
    } catch (e) { return `${e.code} ${e.message}`; } finally { await db.exec("rollback"); }
  };
  const m = { gf, lesen: {}, schreiben: {}, offen: {}, planen: {}, glocken: await glocken() };
  for (const k of ["master", "chefin", "teamleiter"]) {
    m.lesen[k] = await lesen(k); m.schreiben[k] = await schreiben(k); m.offen[k] = await offen(k); m.planen[k] = await planen(k);
  }
  return ohneZeit(m);
};

const M = {};
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [NEU] });
  await schalter(KEYS);
  M.foto0 = await q(FOTO);
  M.src0 = (await eins(SRC)).s;
  M.vorAus = await messen();
  await schalter({ [CLE]: "an" }); M.vorAn = await messen(); await ohne(CLE);
  await spielen(db, NEU);
  M.foto1 = await q(FOTO);
  M.src1 = (await eins(SRC)).s;
  M.aus = await messen();
  for (const w of ["aus", "AN", "true"]) { await schalter({ [CLE]: w }); M[`aus_${w}`] = await messen(); }
  await schalter({ [CLE]: "an" }); M.an = await messen(); await ohne(CLE);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("le décor", () => {
  it("master porte « administrator », chefin non ; les deux ont sonder.vollzugriff ; le Teamleiter non", async () => {
    const r = async (k) => eins("select coalesce(public.rollen_von($1), '{}'::text[]) r, coalesce(public.hat_recht_fuer($1, 'sonder.vollzugriff'), false) v", [KONTEN[k].sub]);
    expect((await r("master")).r).toContain("administrator");
    expect((await r("chefin")).r).not.toContain("administrator");
    expect((await r("master")).v).toBe(true);
    expect((await r("chefin")).v).toBe(true);
    expect((await r("teamleiter")).v).toBe(false);
  });
  it("ROUGE d'avant : sans 20261205102200, la clé « an » ne change rien — l'Admin lit seulement", () => {
    expect(M.vorAn).toEqual(M.vorAus);
    expect(M.vorAus.gf.master).toBe(false);
    expect(M.vorAus.lesen.master).toEqual({ rolle: "admin", darf_schreiben: false });
    expect(M.vorAus.schreiben.master).toMatch(/^42501 .*die Administration liest Rückmeldungen nur/);
  });
});

describe("clé AN : l'Admin écrit comme la GF", () => {
  it("① tagesbericht_dialog_gf : Admin vrai ; GF vrai ; Teamleiter, inactif, Mitarbeiter faux (comme hier)", () => {
    expect(M.an.gf).toEqual({ master: true, chefin: true, teamleiter: false, inaktiv: false, ma: false });
    expect(M.aus.gf).toEqual({ master: false, chefin: true, teamleiter: false, inaktiv: false, ma: false });
  });
  it("② lire le fil d'un autre : l'Admin est « leitung » et peut écrire, comme la GF", () => {
    expect(M.an.lesen.master).toEqual({ rolle: "leitung", darf_schreiben: true });
    expect(M.an.lesen.master).toEqual(M.an.lesen.chefin);
  });
  it("③ écrire une Rückmeldung : l'Admin écrit (rueckmeldung) ; le Teamleiter reste refusé 42501", () => {
    expect(M.an.schreiben.master).toEqual({ art: "rueckmeldung", eigen: true });
    expect(M.an.schreiben.master).toEqual(M.an.schreiben.chefin);
    expect(M.an.schreiben.teamleiter).toMatch(/^42501 /);
    expect(M.an.schreiben.teamleiter).toBe(M.aus.schreiben.teamleiter);
  });
  it("④ GF-Punkte : darf_schliessen vrai pour l'Admin ; ⑤ Zielgespräche : darf_planen vrai pour l'Admin", () => {
    expect(M.an.offen.master).toBe(true);
    expect(M.an.planen.master).toBe(true);
    expect({ o: M.an.offen.chefin, p: M.an.planen.chefin }).toEqual({ o: true, p: true });
  });
  it("la GF et le Teamleiter : réponses identiques clé AN et AUS (seul l'Admin change)", () => {
    for (const k of ["chefin", "teamleiter"]) {
      for (const f of ["lesen", "schreiben", "offen", "planen"]) expect(M.an[f][k], `${f}/${k}`).toEqual(M.aus[f][k]);
    }
  });
});

describe("les cloches de la GF (décision M3 13:04Z : accepté sous AN, « GF + Admin complet »)", () => {
  it("clé AN : « Braucht GF » (tb:gf) et « Dringend » (tb:gfd) vont à la GF ET à l'Admin, à AUCUN autre rôle ni compte inactif", () => {
    expect(M.an.glocken).toEqual({ gf: ["chefin", "master"], gfd: ["chefin", "master"] });
  });
  it("clé AUS : la GF seule, comme avant la migration (jamais l'Admin)", () => {
    expect(M.aus.glocken).toEqual({ gf: ["chefin"], gfd: ["chefin"] });
    expect(M.vorAus.glocken).toEqual(M.aus.glocken);
  });
});

describe("ⓐ AUS : la fonction d'hier", () => {
  it("clé AUS (décision M3 13:04Z, sans clé client) : la réponse du serveur à l'Admin est celle d'hier — l'écran reste « Nur lesen »", () => {
    // AdminLeseQuelle (NurLesen.jsx) montre « Nur lesen » si gf_punkte_offen.darf_schliessen === false ; DialogTagRahmen si rolle === "admin"
    expect(M.aus.offen.master).toBe(false);
    expect(M.aus.lesen.master).toEqual({ rolle: "admin", darf_schreiben: false });
    expect(M.aus.schreiben.master).toMatch(/^42501 .*die Administration liest Rückmeldungen nur/);
    expect(M.aus.planen.master).toBe(false);
    for (const f of ["offen", "lesen", "schreiben", "planen"]) expect(M.aus[f].master, f).toEqual(M.vorAus[f].master);
  });
  it("clé absente, « aus », « AN », « true » : chaque réponse identique à avant la migration", () => {
    expect(M.aus).toEqual(M.vorAus);
    for (const w of ["aus", "AN", "true"]) expect(M[`aus_${w}`], w).toEqual(M.vorAus);
  });
});

describe("ⓑ le fichier 20261205102200", () => {
  it("le corps posé = le corps de 20261125220000 à l'octet (sans son « ; » final) + le seul bloc « lot ADMIN »", () => {
    expect(M.src0).toBe(corps(ALT));
    const base = M.src0.replace(/;\n$/, "\n");
    expect(base).not.toBe(M.src0);
    const rest = M.src1.slice(base.length - 1);
    expect(M.src1.startsWith(base.slice(0, -1))).toBe(true);
    expect(rest).toMatch(/^\n {4}-- lot ADMIN \(zwilling:admin_voll_1205/);
    expect(rest).toContain("or (public.zwilling_admin_voll_an()");
    expect(rest).not.toContain("administrator");
  });
  it("seules tagesbericht_dialog_gf (redéfinie) et zwilling_admin_voll_an (neuve) changent ; droits réémis à l'identique", () => {
    const k0 = new Map(M.foto0.map((r) => [r.sig, r])); const k1 = new Map(M.foto1.map((r) => [r.sig, r]));
    expect([...k1.keys()].filter((s) => !k0.has(s))).toEqual(["zwilling_admin_voll_an()"]);
    expect([...k0.keys()].filter((s) => !k1.has(s))).toEqual([]);
    expect(M.foto0.filter((r) => J(r) !== J(k1.get(r.sig))).map((r) => r.sig)).toEqual(["tagesbericht_dialog_gf(uuid)"]);
    const z0 = k0.get("tagesbericht_dialog_gf(uuid)"); const z1 = k1.get("tagesbericht_dialog_gf(uuid)");
    expect({ d: z1.d, c: z1.c, a: z1.a }).toEqual({ d: z0.d, c: z0.c, a: z0.a });
    expect(k1.get("zwilling_admin_voll_an()")).toMatchObject({ d: true, c: z0.c });
    expect(k1.get("zwilling_admin_voll_an()").a).not.toMatch(/authenticated=|anon=/);
  });
  it("aucune écriture de données, aucun DELETE, aucune table de paie nommée", () => {
    const code = MIG.replace(/\$\$[\s\S]*?\$\$/g, "").split("\n").filter((l) => !l.trimStart().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete|truncate|drop table|insert into|update public)\b/i);
    expect(MIG.split("\n").filter((l) => !l.trimStart().startsWith("--")).join("\n")).not.toMatch(/\b(lohn|loehne|stundenzettel|zeitbefund|urlaub_|abrechnung)/i);
  });
});

describe("ⓒ inverse", () => {
  it("55000 sous la clé AN ; clé AUS : tagesbericht_dialog_gf d'hier à l'octet, zwilling_admin_voll_an retirée ; rejouable", async () => {
    await schalter({ [CLE]: "an" });
    let code = null;
    try { await db.exec(ohneSupabaseExtension(INV)); } catch (e) { code = e.code; }
    expect(code).toBe("55000");
    expect(await q(FOTO)).toEqual(M.foto1);
    await ohne(CLE);
    await db.exec(ohneSupabaseExtension(INV));
    expect(await q(FOTO)).toEqual(M.foto0);
    expect((await eins(SRC)).s).toBe(M.src0);
    await db.exec(ohneSupabaseExtension(INV));
    expect(await q(FOTO)).toEqual(M.foto0);
    expect(await messen()).toEqual(M.vorAus);
  });
});
