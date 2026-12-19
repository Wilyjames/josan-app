// ============================================================
//  P059-1 · 428900 (stammdaten.loehne_entfernen_lohn) NEBEN 428800
//  (stammdaten.adresse_nur_recht, Zweig m2/zero-gf-c-12-recht-1111 @41516b9583 ;
//  Kopie unter fixtures/, NICHT in supabase/migrations).
//
//  428800 pfropft app_state_feld_halt (Motive « from unnest(case when v_ohne_plan »,
//  « where g.grundschluessel = p_gk ») ; 428900 pfropft app_state_feldprojektion_garde
//  und app_state_ma_r32_feld. In BEIDEN Reihenfolgen : beide Marken da (je 1 Mal),
//  428900 enthält keines der Motive von 428800, und beide Verhalten halten :
//   · 428900 EIN : lohn entfernt `loehne`, ändert keinen Satz ;
//   · 428800 EIN : der Verwaltung ohne baustellen.adresse_bearbeiten öffnet der
//     Bereich die Gruppe baustellen_adresse nicht mehr (AUS : wie vorher).
//  Alles ERFUNDEN.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, als, code, KONTEN } from "../team-t2k/_welt.js";

const M900 = "20261111428900_m2_loehne_entfernen_durch_lohn.sql";
const SQL900 = fs.readFileSync(path.resolve(__dirname, "../../../supabase/migrations", M900), "utf8");
const SQL800 = fs.readFileSync(path.resolve(__dirname, "fixtures/20261111428800_m2_baustellen_adresse_nur_recht.sql"), "utf8");
const KEY = "app:stammdaten";
const LOEHNE = { "m8-a": { std: 17 } };
const BLOB = { mitarbeiter: [{ id: "m8-a", name: "M8 Person A" }], pausenregel: [{ h: 6, min: 30 }], loehne: LOEHNE };
const ohne = (o, k) => { const x = { ...o }; delete x[k]; return x; };

async function welt(reihe) {
  const db = reihe === "800→900" ? await weltAufbauen({ ohne: [M900] }) : await weltAufbauen();
  if (reihe === "800→900") { await db.exec(SQL800); await db.exec(SQL900); } else await db.exec(SQL800);
  await db.query("update public.profiles set drole = 'lohn' where id = $1", [KONTEN.probe.sub]);
  await db.query("update public.profiles set drole = 'verwaltung', aktiv = true where id = $1", [KONTEN.alt.sub]);
  await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  return db;
}
const schalten = (db, k, w) => w == null
  ? db.query("update public.app_config set value = value - $1 where key = 'read_from'", [k])
  : db.query("update public.app_config set value = jsonb_set(value, array[$1], to_jsonb($2::text), true) where key = 'read_from'", [k, w]);
const def = async (db, fn) => (await db.query("select pg_get_functiondef($1::regprocedure) as d", [fn])).rows[0].d;
const zaehlen = (s, m) => s.split(m).length - 1;

describe.each(["900→800", "800→900"])("Reihenfolge %s", (reihe) => {
  let db;
  beforeAll(async () => { db = await welt(reihe); }, 300000);

  it("beide Marken je 1 Mal ; 428900 berührt die Motive von 428800 nicht", async () => {
    const halt = await def(db, "public.app_state_feld_halt(text)");
    expect(zaehlen(halt, "/* 428800 adresse_nur_recht */")).toBe(1);
    expect(zaehlen(halt, "/* 428800 ganz */")).toBe(1);
    expect(zaehlen(halt, "428900")).toBe(0);
    for (const fn of ["public.app_state_feldprojektion_garde()", "public.app_state_ma_r32_feld(text, jsonb, jsonb)"]) {
      const d = await def(db, fn);
      expect(zaehlen(d, "/* 428900 loehne_entfernen_lohn */"), fn).toBe(1);
      expect(zaehlen(d, "428800"), fn).toBe(0);
    }
    const code900 = SQL900.split("\n").filter((l) => !l.trimStart().startsWith("--")).join("\n");   // en-tête (commentaires) exclu
    for (const m of ["from unnest(case when v_ohne_plan", "where g.grundschluessel = p_gk"]) expect(code900.includes(m), m).toBe(false);
  });

  it("beide Migrationen noch einmal (beide Reihenfolgen) : nichts doppelt", async () => {
    const vor = await Promise.all(["public.app_state_feld_halt(text)", "public.app_state_feldprojektion_garde()",
      "public.app_state_ma_r32_feld(text, jsonb, jsonb)"].map((f) => def(db, f)));
    await db.exec(SQL900); await db.exec(SQL800); await db.exec(SQL900);
    const nach = await Promise.all(["public.app_state_feld_halt(text)", "public.app_state_feldprojektion_garde()",
      "public.app_state_ma_r32_feld(text, jsonb, jsonb)"].map((f) => def(db, f)));
    expect(nach).toEqual(vor);
  });

  it.each([[null, null], ["ein", null], [null, "ein"], ["ein", "ein"]])(
    "loehne_entfernen_lohn=%s, adresse_nur_recht=%s : beide Verhalten halten", async (w900, w800) => {
      await schalten(db, "stammdaten.loehne_entfernen_lohn", w900);
      await schalten(db, "stammdaten.adresse_nur_recht", w800);
      // 428900 : lohn entfernt `loehne` nur unter EIN ; einen Satz ändern nie
      await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [KEY, JSON.stringify(BLOB)]);
      const ver = async () => (await db.query("select version from public.app_state where key = $1", [KEY])).rows[0].version;
      const schreiben = async (wer, w) => { const v = await ver(); return code(als(db, wer, () => db.query(
        "select public.app_state_eigen_schreiben($1::text, $2::text, $3::bigint)", [KEY, JSON.stringify(w), v]))); };
      expect(await schreiben("probe", { ...BLOB, loehne: { "m8-a": { std: 99 } } })).toBe("42501");
      expect(await schreiben("probe", ohne(BLOB, "loehne"))).toBe(w900 ? "ok" : "42501");
      // 428800 : Verwaltung ohne das Adressrecht
      await db.query("delete from public.role_permissions where permission = 'baustellen.adresse_bearbeiten' and rolle = 'verwaltung'::public.rolle");
      // app_state_feld_halt n'est pas exécutable par authenticated : claims de la session, rôle propriétaire
      await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.alt.sub, role: "authenticated" })]);
      let halt;
      try { halt = (await db.query("select public.app_state_feld_halt($1) as h", [KEY])).rows[0].h; }
      finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
      await db.query("insert into public.role_permissions (rolle, permission) values ('verwaltung'::public.rolle, 'baustellen.adresse_bearbeiten') on conflict do nothing");
      expect(halt).toContain("stamm");
      if (w800) expect(halt).not.toContain("baustellen_adresse");
      else expect(halt).toContain("baustellen_adresse");
    });
});
