// ============================================================
//  fix32a · 11.11.2026 — 20261111302000 (non posée) : la fonction neuve
//  papierkorb_endgueltig_archivieren ne répète plus le nom de rôle
//  'administrator' ; sa garde est celle de papierkorb_leeren (appelée en
//  premier). PREUVE avant/après, PAR PROFIL (les 16 rôles du serveur) :
//  la définition d'avant (sa garde, citée ci-dessous mot pour mot) et celle
//  du dépôt répondent la même chose — ligne présente, ligne absente — et un
//  refus n'archive rien. Seul l'administrateur passe.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { r32Base } from "../w4/_r32.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const SQL = readFileSync("supabase/migrations/20261111302000_papierkorb_endgueltig_archiviert.sql", "utf8");
const FN = SQL.slice(SQL.indexOf("create or replace function public.papierkorb_endgueltig_archivieren"));
const NEU = FN.slice(0, FN.indexOf("$$;") + 3);
const GARDE_NEU = NEU.slice(NEU.indexOf("begin\n") + 6, NEU.indexOf("  select coalesce(nullif(btrim(m.name)"));
// la garde d'avant (6a865cb45e, l. 86-93), mot pour mot
const GARDE_ALT = `  if not ('administrator' = any (coalesce(public.aktuelle_rollen(), '{}'::text[]))) then
    raise exception 'Papierkorb: endgültig leeren nur durch den Administrator' using errcode = '42501';
  end if;
  select * into p from public.papierkorb where id = p_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'gefunden', false, 'archiviert', false, 'protokolliert', true);
  end if;
  perform public.papierkorb_leeren(p_id);
`;
const ALT = NEU.replace(GARDE_NEU, GARDE_ALT);

const ROLLEN = Object.keys(ROLLE_ZU_DROLE);
const uid = (i) => `00000000-0000-4000-8000-0000000f32${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const FEHLT = "00000000-0000-4000-8000-00000000dead";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function versuch(rolle, id) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
    await db.exec("set local role authenticated; savepoint s");
    let antwort;
    try { antwort = (await db.query("select public.papierkorb_endgueltig_archivieren($1) r", [id])).rows[0].r; }
    catch (e) { await db.exec("rollback to savepoint s"); antwort = "refus " + e.code; }
    await db.exec("reset role");
    const korb = (await db.query("select count(*)::int n from public.papierkorb")).rows[0].n;
    const archiv = (await db.query("select count(*)::int n from public.papierkorb_verfallen where art = 'endgueltig'")).rows[0].n;
    return { antwort, korb, archiv };
  } finally { await db.exec("rollback"); }
}
async function messen() {
  const id = (await q("select id from public.papierkorb limit 1"))[0].id;
  const m = {};
  for (const r of ROLLEN) m[r] = { da: await versuch(r, id), fehlt: await versuch(r, FEHLT) };
  return m;
}

const mess = {};
beforeAll(async () => {
  db = await r32Base();
  for (const [i, r] of ROLLEN.entries()) {
    await q("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.f32a@test`]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3) on conflict (id) do nothing", [uid(i), `${r}.f32a@test`, ROLLE_ZU_DROLE[r]]);
  }
  await q(`insert into public.papierkorb (domaene, schluessel, eintrag_id, daten, daten_text, entfernt_am, rolle, grund, quelle)
           values ('dokumente', 'state:dokumente', 'e1', '{"id":"e1"}'::jsonb, '{"id":"e1"}', now(), 'administrator', 'Bank fix32a', 'loeschgeste')`);
  mess.nachher = await messen();
  await db.exec(ALT);
  mess.vorher = await messen();
  await db.exec(NEU);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("fix32a · papierkorb_endgueltig_archivieren : même garde, sans nom de rôle", () => {
  it("le texte neuf ne nomme plus le rôle ; l'ancien le nommait (la preuve compare bien deux gardes)", () => {
    expect(NEU).not.toMatch(/'administrator'/);
    expect(ALT).toMatch(/'administrator' = any/);
    expect(NEU).toContain("perform public.papierkorb_leeren(p_id);");
  });
  it("AVANT = APRÈS pour chacun des rôles, ligne présente et ligne absente", () => {
    expect(ROLLEN.length).toBeGreaterThanOrEqual(16);
    expect(mess.nachher).toEqual(mess.vorher);
  });
  it("seul l'administrateur archive ; tout autre est refusé (42501) et rien ne bouge", () => {
    for (const r of ROLLEN) {
      const { da, fehlt } = mess.nachher[r];
      if (r === "administrator") {
        expect(da).toEqual({ antwort: { ok: true, gefunden: true, archiviert: true, protokolliert: true }, korb: 0, archiv: 1 });
        expect(fehlt.antwort).toEqual({ ok: false, gefunden: false, archiviert: false, protokolliert: true });
      } else {
        expect(da, r).toEqual({ antwort: "refus 42501", korb: 1, archiv: 0 });
        expect(fehlt, r).toEqual({ antwort: "refus 42501", korb: 1, archiv: 0 });
      }
    }
  });
});
