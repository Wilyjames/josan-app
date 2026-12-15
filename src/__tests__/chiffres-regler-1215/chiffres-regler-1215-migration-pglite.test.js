// ============================================================
//  REPRISE 15.12.2026 — 20261215121500 (hotfix:chiffres_regler_1215) : « Heute automatisch ausgeführt » compte chaque geste UNE fois.
//  Le cas réel (prod 15.12, agrégats) : 4 gestes du moteur + 9 Vorschläge « stufe3 » + 3 Vorschläge « motor_erledigt » dont le
//  geste couvrant est l'un des 4 → l'écran disait 16 ; la valeur en or est 13 (4 + 9). Monde INVENTÉ, mêmes nombres.
//   ① le fichier : additif (aucun DELETE, DROP, TRUNCATE), search_path '' sur chaque security definer, REVOKE ; l'inverse rend
//      les deux corps de 20261214120600 à l'octet ; la migration n'ajoute QU'UNE ligne à chacun ;
//   ② clé AUS (absente, « aus », « ja ») : 16 et je_bereich 16 — les nombres d'aujourd'hui ;
//   ③ clé AN : 13, je_bereich 13 ; un Vorschlag « motor_erledigt » dont le geste n'est pas du moteur reste compté ;
//   ④ droits inchangés : Leitung seule (42501 sinon), fermé à anon.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = "20261215121500_chiffres_regler_autopilot_einmal.sql";
const J = (x) => JSON.stringify(x);
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:vorschlaege_folgen_1202": "an", "zwilling:autopilot_1214": "an" };
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const als = async (k, sql) => {
  await db.exec("begin");
  try {
    if (k === "anon") await db.exec("set local role anon");
    else {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
    }
    const r = (await q(sql))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);

async function geste(nr, aktion, von = "motor") {
  return (await q(`insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, stufe, zustand, erledigt_am, erledigt_von)
    values ($1, $2, 'banc_einmal', 1, $1, 3, 'ausgefuehrt', now(), $3) returning id`, [`banc:einmal:${nr}`, aktion, von]))[0].id;
}
async function vorschlag(nr, grund, aktion = null) {
  await q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stand, automatisch_am, automatisch_grund, automatisch_aktion)
    values ('melden', 'banc_einmal', 1, $1, 'banc:einmal', 'automatisch', now(), $2, $3)`, [`banc_einmal_${nr}`, grund, aktion]);
}
const zahlen = async () => {
  const h = await als("master", "select public.netz_automatik_heute() r");
  if (typeof h === "string") return h;
  return { n: h.automatisch_heute, jb: Object.values(h.je_bereich || {}).reduce((s, b) => s + b.automatisch_heute, 0) };
};

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter(KEYS);
  const ids = [];
  for (const [i, a] of [[1, "starten"], [2, "starten"], [3, "starten"], [4, "schliessen"]]) ids.push(await geste(i, a));
  for (let i = 1; i <= 9; i += 1) await vorschlag(`s${i}`, "stufe3");
  for (let i = 0; i < 3; i += 1) await vorschlag(`m${i}`, "motor_erledigt", ids[i]);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("20261215121500 · hotfix:chiffres_regler_1215 — un geste, un compte", () => {
  it("① additif ; l'inverse rend les corps de 120600 à l'octet ; une seule ligne ajoutée par fonction", () => {
    const code = lies(`supabase/migrations/${MIG}`).split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    const inv = lies(`supabase/rollback/${MIG.replace(".sql", "_inverse.sql")}`).split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    for (const t of [code, inv]) {
      expect(t).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\b/i);
      expect((t.match(/security definer/g) || []).length).toBe((t.match(/set search_path = ''/g) || []).length);
    }
    expect(code).toMatch(/'hotfix_chiffres_regler_1215_an\(\)', 'netz_autopilot_je_bereich\(timestamptz, timestamptz\)', 'netz_autopilot_heute\(timestamptz, timestamptz\)'/);
    const alt = lies("supabase/migrations/20261214120600_autopilot_je_bereich.sql");
    const koerper = (t, f) => { const a = t.indexOf(`create or replace function public.${f}(`); return t.slice(a, t.indexOf("$$;", a)); };
    const zeile = "and not (public.hotfix_chiffres_regler_1215_an() and v.automatisch_grund = 'motor_erledigt' and exists (select 1 from public.netz_motor_aktionen d where d.id = v.automatisch_aktion and not d.simuliert and d.zustand = 'ausgefuehrt' and d.erledigt_von = 'motor'))";
    const rohCode = lies(`supabase/migrations/${MIG}`), rohInv = lies(`supabase/rollback/${MIG.replace(".sql", "_inverse.sql")}`);
    for (const f of ["netz_autopilot_heute", "netz_autopilot_je_bereich"]) {
      expect(koerper(rohInv, f)).toBe(koerper(alt, f));
      const neu = koerper(rohCode, f).split("\n"), vor = koerper(alt, f).split("\n");
      expect(neu.length).toBe(vor.length + 1);
      expect(neu.filter((l) => !vor.includes(l)).map((l) => l.trim()).join(" ")).toContain(zeile);
    }
  });
  it("② clé AUS (absente, « aus », « ja ») : 16 — les nombres d'aujourd'hui", async () => {
    for (const w of [null, "aus", "ja"]) {
      if (w) await schalter({ "hotfix:chiffres_regler_1215": w }); else await ohne("hotfix:chiffres_regler_1215");
      expect(await zahlen(), String(w)).toEqual({ n: 16, jb: 16 });
    }
  });
  it("③ clé AN : 13 (4 gestes + 9 Vorschläge) ; un « motor_erledigt » sans geste du moteur reste compté", async () => {
    await schalter({ "hotfix:chiffres_regler_1215": "an" });
    expect(await zahlen()).toEqual({ n: 13, jb: 13 });
    const mensch = await geste(5, "starten", KONTEN.master.sub);
    await vorschlag("h1", "motor_erledigt", mensch);
    expect(await zahlen()).toEqual({ n: 14, jb: 14 });
    await ohne("hotfix:chiffres_regler_1215");
    expect(await zahlen()).toEqual({ n: 17, jb: 17 });
  });
  it("④ droits inchangés : Leitung seule, fermé à anon et aux comptes", async () => {
    await schalter({ "hotfix:chiffres_regler_1215": "an" });
    expect(await als("ma", "select public.netz_automatik_heute() r")).toBe("42501");
    expect(await als("anon", "select public.hotfix_chiffres_regler_1215_an() r")).toBe("42501");
    expect(await als("ma", "select public.netz_autopilot_heute(now(), now()) r")).toBe("42501");
  });
});
