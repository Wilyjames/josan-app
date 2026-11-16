// ============================================================
//  A.mig · 14.11.2026 · train 42 · A20 — 20261113433720 : file:* — le Mitarbeiter ne dépose pas sur un id
//  déjà à un autre ; des claims sans rôle n'écrivent plus. Sous read_from["datei:eigene_mit_rolle"] = "an".
//   ① AUS : tout passe comme aujourd'hui (dépôt sur l'id désigné par l'Antrag d'un autre ; claims sans rôle) ;
//   ② AN : ces deux écritures sont refusées (42501) ; un dépôt neuf libre et une session normale passent ;
//   ③ rejeu : une greffe par corps ; fonctions neuves fermées.
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN, code } from "../m2-s-droits/_welt.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261113433720_a20_file_a1_claims.sql"), "utf8");
const DATEI = JSON.stringify({ name: "scan.pdf", type: "application/pdf", data: "QUJD" });
let db, n = 0;
const schalter = (an) => an
  ? db.query(`insert into public.app_config (key, value) values ('read_from', '{"datei:eigene_mit_rolle":"an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`)
  : db.query("update public.app_config set value = value - 'datei:eigene_mit_rolle' where key = 'read_from'");
async function mit(claims, fn) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims)]);
    await db.exec("set local role authenticated");
    return await fn();
  } finally { await db.exec("rollback"); }
}
const ablegen = (claims, key) => code(mit(claims, () => db.query("insert into public.app_state (key, value, updated_at) values ($1, $2, now())", [key, DATEI])));
const frisch = () => `file:a20neu${++n}`;
const C = {
  ma: { sub: KONTEN.ma.sub, role: "authenticated" },
  chefin: { sub: KONTEN.chefin.sub, role: "authenticated" },
  chefinOhneRolle: { sub: KONTEN.chefin.sub },
  maFremdeRolle: { sub: KONTEN.ma.sub, role: "irgendwas" },
};

beforeAll(async () => {
  db = await weltAufbauen();
  // l'Antrag de Bernd (ma2) désigne file:a1 ; la pièce n'est pas encore déposée
  await db.exec("set session_replication_role = replica");
  await db.query(`insert into public.app_state (key, value, updated_at) values ('state:antraege', $1, now())
    on conflict (key) do update set value = excluded.value`, [JSON.stringify([{ id: "an-1", maId: "bernd-b", name: "Bernd Baum", typ: "AU", fileId: "a1" }])]);
  await db.exec("set session_replication_role = origin");
}, 600000);

describe("A20 · 433720 · file:* eigene, claims mit Rolle", () => {
  it("① AUS : rien ne change", async () => {
    await schalter(false);
    expect(await ablegen(C.ma, "file:a1")).toBe("ok");
    expect(await ablegen(C.chefinOhneRolle, frisch())).toBe("ok");
    expect(await ablegen(C.maFremdeRolle, frisch())).toBe("ok");
  });
  it("② AN : dépôt sur l'id d'un autre et claims sans rôle refusés ; le reste passe", async () => {
    await schalter(true);
    expect(await ablegen(C.ma, "file:a1")).toBe("42501");
    expect(await ablegen(C.chefinOhneRolle, frisch())).toBe("42501");
    expect(await ablegen(C.maFremdeRolle, frisch())).toBe("42501");
    expect(await ablegen(C.ma, frisch())).toBe("ok");
    expect(await ablegen(C.chefin, frisch())).toBe("ok");
    expect(await ablegen(C.chefin, "file:a1")).toBe("ok");   // la Disposition n'est pas jugée par ⓔ
    // une autre clé que file:* n'est pas jugée sur la claim
    const rest = await code(mit(C.chefinOhneRolle, () => db.query("select public.app_state_schreibbar('state:wa') w")));
    expect(rest).toBe("ok");
    await schalter(false);
  });
  it("③ rejeu : une greffe par corps ; fonctions neuves fermées", async () => {
    await db.exec(MIG);
    for (const f of ["public.app_state_schreibbar(text)", "public.app_state_ma_datei(text,boolean,text,text)"]) {
      const d = (await db.query("select pg_get_functiondef($1::regprocedure) d", [f])).rows[0].d;
      expect(d.split("433720 A20").length - 1, f).toBe(1);
    }
    const x = (await db.query(`select bool_or(has_function_privilege(r, f, 'EXECUTE')) e
      from unnest(array['anon','authenticated']) r,
           unnest(array['public.app_state_a20_an()','public.app_state_a20_rolle_fehlt()','public.app_state_a20_datei_belegt(text,text,text)']) f`)).rows[0].e;
    expect(x).toBe(false);
    await schalter(true);
    expect(await ablegen(C.ma, "file:a1")).toBe("42501");
    await schalter(false);
  });
});
