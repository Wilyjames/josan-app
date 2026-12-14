// ============================================================
//  AUTO-TERRAIN (14.12.2026) — 20261214140000_autopilot_terrain, sur l'arbre ENTIER des migrations (PGlite).
//   ① le fichier : additif, RLS, classe, inverse sans effacement, aucune paie lue
//   ② clés AUS (aucune, une seule) : lauf { aus: true }, rien écrit ; lecture et Einspruch 55000
//   ③ A1 : Frist + 24 h, encore offen → l'Absender seul est prévenu, une fois ; trace « erledigt » au journal
//   ④ A2 : Frist + 7 jours, silence 7 jours → annonce + Einspruch 24 h ; Einspruch par la personne prévenue seule
//   ⑤ A2 : sans Einspruch, retirée seule après 24 h (cloches retirées, Verlauf serveur) ; répondue entre-temps → hinfaellig
//   ⑥ plafond 3 cloches / destinataire / jour ; types d'autres fenêtres jamais touchés
//   ⑦ droits : lauf service_role seulement ; anon refusé
//   ⑧ inverse : les 8 fonctions nées ici retirées (g6 N3), journal intact, relance d'origine rendue
//  DONNÉES INVENTÉES (comptes de banc _welt.js) ; aucune personne réelle, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261214140000_autopilot_terrain.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const MIG2_HEUTE = null;
const ohneKomm = (s) => s.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
// L'inverse (garde g6 N3, FUSION 14.12) : aucune donnée effacée ; seuls des « drop function », EXACTEMENT les fonctions nées ici.
const geboren = (sql) => [...ohneKomm(sql).matchAll(/create or replace function public\.(autopilot_terrain_1214_\w+)\(/g)].map((m) => m[1]);
const gedroppt = (sql) => [...ohneKomm(sql).matchAll(/drop function if exists public\.(\w+)\(/g)].map((m) => m[1]);
function inverseStreng(inv, mig) {
  const code = ohneKomm(inv);
  expect(code).not.toMatch(/\b(delete|truncate)\b/i);
  expect(code.match(/\bdrop\s+\w+/gi) || []).toEqual(gedroppt(inv).map(() => "drop function"));   // jamais drop table / index / policy
  expect([...new Set(gedroppt(inv))].sort()).toEqual([...new Set(geboren(mig))].filter((n) => !(mig === MIG2_HEUTE && n === "autopilot_terrain_1214_heute")).sort());
}
const sub = (k) => KONTEN[k].sub;
let W;
let q;

async function als(k, sql, p) {
  await W.exec("begin");
  try {
    if (k === "service") await W.exec("set local role service_role");
    else {
      await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: sub(k), role: "authenticated" })]);
      await W.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
    }
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const lauf = (jetzt) => als("service", "select public.autopilot_terrain_1214_lauf($1::timestamptz) r", [jetzt]);
const BEIDE = { "zwilling:autopilot_1214": "an", "autopilot:terrain_1214": "an" };

/** Une Anforderung posée par `von` à `an`, Frist il y a `alterStd` heures. */
async function anforderung(id, typ, von, an, alterStd) {
  await q(`insert into public.team_anforderung (id, typ, von, erstellt_am, frist) values ($1, $2, $3, now() - make_interval(hours => $4 + 24), now() - make_interval(hours => $4))`,
    [id, typ, sub(von), alterStd]);
  for (const m of an) await q("insert into public.team_anforderung_empfaenger (anforderung_id, profil) values ($1, $2)", [id, sub(m)]);
}
const journal = (ref) => q("select art, stand, empfaenger::text e, grund from public.autopilot_terrain_1214_journal where ref = $1 order by id", [ref]);
const glocken = (prefix) => q("select empfaenger_id::text e, titel from public.notifications where quelle_id like $1 order by created_at", [`${prefix}%`]);

beforeAll(async () => {
  W = await weltAufbauen();
  q = async (sql, p) => (await W.query(sql, p)).rows;
  // les comptes de banc sont-ils des comptes de test ? team_dispo_konto les refuserait : on vérifie la prémisse
  const ok = (await q("select public.team_dispo_konto($1) d, public.team_ma_konto($2) m", [sub("einsatzleiter"), sub("ma")]))[0];
  expect(ok).toEqual({ d: true, m: true });
  // le réglage unique d'AUTO (Selbstständigkeit) : terrain au niveau 4 = le retrait A2 agit seul (avec son Einspruch)
  await q("insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) values ('terrain', 4, 950, 'Banc AUTO-TERRAIN')");
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif, RLS, classe, inverse sans effacement, aucune paie lue", async () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\b(drop|truncate)\b/i);
    expect(code).not.toMatch(/lohn|lohnsaetze|kvs:|state:ist|abwesenheit|vorschuss/i);
    expect(code).toContain("alter table public.autopilot_terrain_1214_journal enable row level security");
    inverseStreng(INV, MIG);
    expect(geboren(MIG)).toHaveLength(8);
    const k = await q("select klasse from public.tabellen_klassen where tabelle = 'autopilot_terrain_1214_journal'");
    expect(k).toEqual([{ klasse: "system" }]);
    const sd = await q(`select proname, prosecdef, proconfig from pg_proc where proname like 'autopilot_terrain_1214_%' order by 1`);
    expect(sd.length).toBe(15);
    for (const f of sd) { expect(f.prosecdef).toBe(true); expect(f.proconfig).toEqual(['search_path=""']); }
  });
});

describe("② clés AUS", () => {
  it("aucune clé, ou une seule : lauf { aus: true } et rien écrit ; lecture et Einspruch 55000", async () => {
    await anforderung("banc-a1-aus", "checkliste", "einsatzleiter", ["ma"], 30);
    for (const o of [{}, { "autopilot:terrain_1214": "an" }, { "zwilling:autopilot_1214": "an" }]) {
      await ohne("autopilot:terrain_1214"); await ohne("zwilling:autopilot_1214");
      if (Object.keys(o).length) await schalter(o);
      expect(await lauf(new Date().toISOString())).toEqual({ aus: true });
      expect(await als("einsatzleiter", "select public.autopilot_terrain_1214_heute() r")).toBe("55000");
      expect(await als("einsatzleiter", "select public.autopilot_terrain_1214_einspruch(1) r")).toBe("55000");
    }
    expect(await q("select count(*)::int n from public.autopilot_terrain_1214_journal")).toEqual([{ n: 0 }]);
    expect(await glocken("auto-terrain:")).toEqual([]);
  });
});

describe("③ A1 — l'Absender prévenu une fois", () => {
  it("Frist + 24 h, offen → une cloche à l'Absender seul, trace erledigt ; rejeu sans double", async () => {
    await schalter(BEIDE);
    await anforderung("banc-a1-jung", "checkliste", "einsatzleiter", ["ma"], 5);   // Frist seulement 5 h passée : rien
    const r = await lauf(new Date().toISOString());
    expect(r.aus).toBe(false);
    expect(await journal("banc-a1-aus")).toEqual([{ art: "anforderung_absender", stand: "erledigt", e: sub("einsatzleiter"),
      grund: "Frist seit über 24 Std. vorbei, 1 Empfänger offen — die Disposition, die angefordert hat, wurde informiert" }]);
    expect(await journal("banc-a1-jung")).toEqual([]);
    const g = await glocken("auto-terrain:anf-absender:banc-a1-aus");
    expect(g).toEqual([{ e: sub("einsatzleiter"), titel: "Automatisch: Anforderung noch offen" }]);
    await lauf(new Date().toISOString());
    expect((await glocken("auto-terrain:anf-absender:banc-a1-aus")).length).toBe(1);
    expect(await als("einsatzleiter", "select public.autopilot_terrain_1214_heute() r")).toMatchObject({ heute_automatisch: 1, wartet: [] });
    expect(await als("ma", "select public.autopilot_terrain_1214_heute() r")).toEqual({ heute_automatisch: 0, wartet: [] });
  });
});

describe("④⑤ A2 — nicht mehr verfolgen, Einspruch 24 Std.", () => {
  it("annonce, Einspruch par la personne prévenue seule, puis retrait seul après 24 h", async () => {
    await anforderung("banc-a2-tot", "aushang_lesebestaetigung", "chefin", ["ma", "ma2"], 8 * 24);
    await anforderung("banc-a2-halt", "verfuegbarkeit_abfragen", "chefin", ["ma"], 8 * 24);
    await anforderung("banc-a2-antw", "checkliste", "teamleiter", ["ma"], 8 * 24);
    const jetzt = new Date();
    await lauf(jetzt.toISOString());
    for (const id of ["banc-a2-tot", "banc-a2-halt", "banc-a2-antw"]) {
      expect((await journal(id)).map((j) => [j.art, j.stand])).toContainEqual(["anforderung_schliessen", "einspruch"]);
    }
    const wartet = (await als("chefin", "select public.autopilot_terrain_1214_heute() r")).wartet;
    expect(wartet.map((w) => w.ref).sort()).toEqual(["banc-a2-halt", "banc-a2-tot"]);
    const halt = wartet.find((w) => w.ref === "banc-a2-halt").id;
    expect(await als("teamleiter", "select public.autopilot_terrain_1214_einspruch($1) r", [halt])).toBe(false);   // pas la sienne
    expect(await als("chefin", "select public.autopilot_terrain_1214_einspruch($1) r", [halt])).toBe(true);
    // une réponse arrive pendant le délai
    await q("update public.team_anforderung_empfaenger set status = 'erledigt', beantwortet_am = now() where anforderung_id = 'banc-a2-antw'");
    // pas encore 24 h : rien de retiré
    await lauf(new Date(jetzt.getTime() + 23 * 3600e3).toISOString());
    expect(await q("select count(*)::int n from public.team_anforderung where id like 'banc-a2-%' and zurueckgezogen_am is not null")).toEqual([{ n: 0 }]);
    await lauf(new Date(jetzt.getTime() + 25 * 3600e3).toISOString());
    const z = await q("select id, zurueckgezogen_am is not null z from public.team_anforderung where id like 'banc-a2-%' order by id");
    expect(z).toEqual([{ id: "banc-a2-antw", z: false }, { id: "banc-a2-halt", z: false }, { id: "banc-a2-tot", z: true }]);
    expect((await journal("banc-a2-tot")).find((j) => j.art === "anforderung_schliessen").stand).toBe("erledigt");
    expect((await journal("banc-a2-halt")).find((j) => j.art === "anforderung_schliessen").stand).toBe("zurueckgenommen");
    expect((await journal("banc-a2-antw")).find((j) => j.art === "anforderung_schliessen").stand).toBe("hinfaellig");
    expect(await q("select profil, aktion from public.team_anforderung_verlauf where anforderung_id = 'banc-a2-tot'")).toEqual([{ profil: null, aktion: "zurueckgezogen" }]);
    expect(await q("select count(*)::int n from public.notifications where typ = 'team_anforderung' and ziel ->> 'anforderung' = 'banc-a2-tot' and zurueckgezogen_am is null")).toEqual([{ n: 0 }]);
  });
});

describe("⑥ plafonds et frontières", () => {
  it("3 cloches par destinataire et par jour ; le reste au lauf suivant ; types d'autres fenêtres intouchés", async () => {
    for (let i = 1; i <= 5; i += 1) await anforderung(`banc-cap-${i}`, "checkliste", "master", ["ma"], 30);
    for (const t of ["schicht_bestaetigen", "wochenplan_senden", "ln_anfordern", "tankbeleg_anfordern"]) await anforderung(`banc-fremd-${t}`, t, "master", ["ma"], 9 * 24);
    const r = await lauf(new Date().toISOString());
    expect(r.gekappt).toBeGreaterThan(0);
    expect((await q("select count(*)::int n from public.autopilot_terrain_1214_journal where empfaenger = $1", [sub("master")]))[0].n).toBe(3);
    expect(await q("select count(*)::int n from public.autopilot_terrain_1214_journal where ref like 'banc-fremd-%'")).toEqual([{ n: 0 }]);
  });
});

describe("⑦ droits", () => {
  it("lauf : service_role seulement ; anon refusé partout", async () => {
    expect(await als("master", "select public.autopilot_terrain_1214_lauf() r")).toBe("42501");
    expect(await als("ma", "select public.autopilot_terrain_1214_lauf() r")).toBe("42501");
    expect(await als("anon", "select public.autopilot_terrain_1214_heute() r")).toBe("42501");
    expect(await als("master", "select count(*) r from public.autopilot_terrain_1214_journal")).toBe("42501");
  });
});

describe("⑧ inverse", () => {
  it("inverse posé : les fonctions nées ici retirées, journal intact, relance d'origine rendue (et elle tourne)", async () => {
    const vor = (await q("select count(*)::int n from public.autopilot_terrain_1214_journal"))[0].n;
    await W.exec(INV);
    expect(await q("select proname from pg_proc where proname = any($1::text[])", [geboren(MIG)])).toEqual([]);
    expect((await q("select count(*)::int n from public.autopilot_terrain_1214_journal"))[0].n).toBe(vor);
    const src = (await q("select prosrc from pg_proc where proname = 'team_anforderung_auto_erinnern'"))[0].prosrc;
    expect(src).not.toMatch(/autopilot_terrain/);
    await anforderung("banc-inv", "checkliste", "einsatzleiter", ["ma"], 30);
    expect(await als("service", "select public.team_anforderung_auto_erinnern() r")).toEqual(expect.any(Number));
  });
});
