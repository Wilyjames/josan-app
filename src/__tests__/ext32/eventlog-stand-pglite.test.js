// ============================================================
//  EXT-32 · 28.10.2026 — Audit 26.10 P15 (a) : trg_39_eventlog_stand (20261030390100).
//   ① 16 rôles : chaque rôle que la RLS laisse écrire une tranche vive (la
//     migration ne pose aucune policy : le manifeste n'ajoute que fonction et
//     triggers) voit, après son écriture, le compteur avec server:true et le
//     compte EXACT des tranches vives ;
//   ② le compte : tranche du jour + tranches de jours, valeur nulle = 0,
//     suppression d'une tranche recomptée ; une autre clé ne bouge pas le compteur ;
//   ③ la fonction n'est exécutable par personne ; rejouable.
//  ROUGE SANS LA MIGRATION (EXT32_STAND_OHNE=1). DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261030390100_ext32_eventlog_stand_server.sql";
const OHNE = process.env.EXT32_STAND_OHNE === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000e33${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const eintraege = (n, p) => JSON.stringify(Array.from({ length: n }, (_, i) => ({ id: `${p}${i}`, ts: "2026-10-28T10:00:00.000Z", aktion: "t" })));

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const stand = async () => { const r = await q("select value, version from public.app_state where key = 'state:eventlog_stand'"); return r.length ? { ...JSON.parse(r[0].value), version: Number(r[0].version) } : null; };
const setze = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, v]);

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.ext32s@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.ext32s@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  // 28.10.2026 (Gegenprobe EXT-50, r31 409) : à la pose, AVANT tout acte, le compteur existe déjà avec
  // le marqueur — sinon le premier client l'écrivait par-dessus la ligne du trigger (insert → 409).
  if (!OHNE) expect(await stand()).toMatchObject({ anzahl: 0, server: true });
  await setze("state:eventlog", eintraege(2, "h"));
  await setze("state:eventlog_tag_2026-10-27", eintraege(3, "g"));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("EXT-32 P15 (a) — le compteur tenu au serveur", () => {
  it("① 16 rôles : même droit d'écrire la tranche ; après l'écriture, compteur exact et server:true", async () => {
    const schreiber = [];
    for (const r of ROLLEN) {
      const vorher = await q("select value from public.app_state where key = 'state:eventlog'");
      let ok = true;
      try {
        await als(r, () => q("update public.app_state set value = $1, version = version + 1 where key = 'state:eventlog' returning key", [eintraege(4, r)]))
          .then((z) => { if (!z.length) ok = false; });
      } catch { ok = false; }
      if (!ok) { await setze("state:eventlog", vorher[0].value); continue; }
      schreiber.push(r);
      const s = await stand();
      expect(s, r).toMatchObject({ anzahl: 4 + 3, server: true });
    }
    // Le banc doit éprouver l'écriture : au moins un rôle écrit la tranche (le journal est écrit par tous les actes).
    expect(schreiber.length, "aucun rôle n'écrit state:eventlog").toBeGreaterThan(0);
  });
  it("② tranches du jour + jours ; null = 0 ; suppression recomptée ; autre clé sans effet", async () => {
    await setze("state:eventlog", eintraege(5, "x"));
    await setze("state:eventlog_tag_2026-10-26", eintraege(1, "y"));
    expect((await stand()).anzahl).toBe(5 + 3 + 1);
    await setze("state:eventlog_tag_2026-10-26", null);
    expect((await stand()).anzahl).toBe(5 + 3);
    await q("delete from public.app_state where key = 'state:eventlog_tag_2026-10-27'");
    expect((await stand()).anzahl).toBe(5);
    const v = (await stand()).version;
    await setze("state:eventlog_archiv", eintraege(9, "z"));
    expect((await stand()).version).toBe(v);
  });
  // 28.10.2026 (sim5 app-state-key-pattern-idx : valeurs non JSON sous state:eventlog_tag_*) : le compteur ne
  // doit JAMAIS faire échouer l'écriture d'une tranche. Une valeur illisible compte 0, l'écriture passe.
  it("④ une tranche illisible (non JSON) : l'écriture passe, elle compte 0", async () => {
    await setze("state:eventlog", eintraege(2, "w"));
    await setze("state:eventlog_tag_2026-01-01-kaputt", "kein json");
    expect((await q("select value from public.app_state where key = 'state:eventlog_tag_2026-01-01-kaputt'"))[0].value).toBe("kein json");
    expect(await stand()).toMatchObject({ anzahl: 2, server: true });
    await q("delete from public.app_state where key = 'state:eventlog_tag_2026-01-01-kaputt'");
  });
  it("③ fonctions non exécutables ; rejouable", async () => {
    for (const r of ["anon", "authenticated"])
      for (const f of ["eventlog_stand_nachfuehren()", "eventlog_stand_setzen()"])
        expect((await q("select has_function_privilege($1, $2, 'execute') d", [r, "public." + f]))[0].d, `${r} ${f}`).toBe(false);
    await db.exec(__anwenden(() => readFileSync(`supabase/migrations/${MIGRATION}`, "utf8")));
    // 28.10.2026 : triggers PAR INSTRUCTION (insert, update, delete — une insertion en masse ne recompte plus N fois) : 2 → 3.
    expect((await q("select tgname from pg_trigger where tgname like 'trg_39_eventlog_stand%' order by 1")).map((r) => r.tgname))
      .toEqual(["trg_39_eventlog_stand_neu", "trg_39_eventlog_stand_upd", "trg_39_eventlog_stand_weg"]);
  });
});
