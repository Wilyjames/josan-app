// ============================================================
//  A.mig · 14.11.2026 · train 42 · A21 — 20261113433740 : chat d'équipe, id préfixé par l'id du compte et
//  limite de débit (edge_drossel_zaehlen, domaine 'teamchat'), sous read_from["chat:teamchat_id_drossel"] = "an".
//   ① AUS : un id libre (« g_… ») passe ; un membre occupe l'id qu'un autre va envoyer (comme aujourd'hui) ;
//   ② AN : id sans le préfixe → 42501 ; id préfixé passe ; au-delà de N envois/minute → 42501 ; le renvoi du
//      même message n'est pas compté ;
//   ③ rejeu : une greffe, un déclencheur ; garde fermée ; edge_drossel_zaehlen reste service_role seul.
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN, als, code } from "../m2-s-droits/_welt.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261113433740_a21_teamchat_id_und_drossel.sql"), "utf8");
let db, g, z = 0;
const setzen = (k, w) => (w == null
  ? db.query("update public.app_config set value = value - $1 where key = 'read_from'", [k])
  : db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object($1::text, $2::text)", [k, w]));
const senden = (wer, id) => code(als(db, wer, () => db.query("select public.team_gruppe_senden($1::uuid, $2, $3)", [g, id, "Treffpunkt 7 Uhr"])));
const eigen = (wer) => `${KONTEN[wer].sub}_t${++z}`;

beforeAll(async () => {
  db = await weltAufbauen();
  g = (await db.query("insert into public.team_gruppen (name, typ, erstellt_von) values ('Kolonne Nord', 'allgemein', $1) returning id", [KONTEN.ma.sub])).rows[0].id;
  for (const w of ["ma", "ma2"]) await db.query("insert into public.team_gruppen_mitglieder (gruppe, profil, verwalter) values ($1, $2, $3)", [g, KONTEN[w].sub, w === "ma"]);
}, 600000);

describe("A21 · 433740 · Team-Chat Id-Präfix und Drossel", () => {
  it("① AUS : rien ne change (id libre ; id occupé d'avance par un autre)", async () => {
    await setzen("chat:teamchat_id_drossel", null);
    expect(await senden("ma", "g_frei_0001")).toBe("ok");
    expect(await senden("ma2", "g_vorweg_0002")).toBe("ok");   // ma2 occupe l'id que ma voulait
    expect(await senden("ma", "g_vorweg_0002")).toBe("42501");
  });

  it("② AN : préfixe exigé ; limite N par minute ; renvoi non compté", async () => {
    await setzen("chat:teamchat_id_drossel", "an"); await setzen("chat:teamchat_drossel_max", "3");
    await db.exec("delete from public.edge_drossel where bereich = 'teamchat'");   // banc : fenêtre propre
    expect(await senden("ma", "g_frei_0003")).toBe("42501");
    expect(await senden("ma", `${KONTEN.ma2.sub}_fremd1`)).toBe("42501");
    const erst = eigen("ma");
    expect(await senden("ma", erst)).toBe("ok");
    expect(await senden("ma", erst)).toBe("ok");                // même message : pas de ligne, pas compté
    expect(await senden("ma", eigen("ma"))).toBe("ok");
    expect(await senden("ma", eigen("ma"))).toBe("ok");
    expect(await senden("ma", eigen("ma"))).toBe("42501");      // 4e envoi dans la minute
    expect(await senden("ma2", eigen("ma2"))).toBe("ok");       // l'autre compte a sa propre fenêtre
    await setzen("chat:teamchat_drossel_max", null); await setzen("chat:teamchat_id_drossel", null);
  });

  it("③ rejeu : une greffe, un déclencheur ; droits", async () => {
    await db.exec(MIG);
    const d = (await db.query("select pg_get_functiondef('public.edge_drossel_zaehlen(uuid,text,integer,integer)'::regprocedure) d")).rows[0].d;
    expect(d.split("433740 A21").length - 1).toBe(1);
    const t = (await db.query("select count(*)::int n from pg_trigger where tgrelid = 'public.team_gruppen_nachrichten'::regclass and tgname = 'trg_15_a21_teamchat_garde'")).rows[0].n;
    expect(t).toBe(1);
    const x = (await db.query(`select bool_or(has_function_privilege(r, f, 'EXECUTE')) e from unnest(array['anon','authenticated']) r,
      unnest(array['public.team_gruppe_a21_garde()','public.edge_drossel_zaehlen(uuid,text,integer,integer)']) f`)).rows[0].e;
    expect(x).toBe(false);
    expect((await db.query("select has_function_privilege('service_role', 'public.edge_drossel_zaehlen(uuid,text,integer,integer)', 'EXECUTE') e")).rows[0].e).toBe(true);
  });
});
