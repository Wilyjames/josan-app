// ============================================================
//  A.mig · 14.11.2026 · train 42 · A22 bis — 20261113433735 : cartes « <tag>_<maId> », sous
//  read_from["ma:homonym_kein_namensrueckfall"] = "an" (clé de 433730). Condition M4 (13:10Z) : banc à DEUX
//  homonymes, ROUGE sans 433735.
//   ① AN SANS 433735 (monde sans le fichier) : les deux homonymes ont une part VIDE, même avec leurs entrées
//      « <tag>_<maId> » (c'est le trou) ;
//   ② AN AVEC 433735 : chacun ne voit QUE ses « <tag>_<maId> » ; l'ancienne entrée au nom partagé reste fermée
//      aux deux ; un collègue au nom unique garde ses entrées au nom et ne voit rien des maId des autres ;
//   ③ AUS : rien ne change (entrées au nom rendues comme aujourd'hui ; « <tag>_<maId> » rendue à personne) ;
//   ④ rejeu : une greffe ; fonction toujours fermée (anon, authenticated).
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const DATEI = "20261113433735_a22_wkarte_maid_schluessel.sql";
const MIG = () => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", DATEI), "utf8");   // lu au moment du test : sans le fichier, ② ③ ④ sont rouges
const ANNA2 = { sub: "00000000-0000-4000-8000-000011110042", maId: "anna-b", name: "Anna Arndt" };
const CONF = {
  "16.11-22.11.26_anna-a": { schichten: { "b0:t1:p0": "ok" } },
  "16.11-22.11.26_anna-b": { schichten: { "b1:t2:p0": "ok" } },
  "09.11-15.11.26_Anna Arndt": { schichten: { "b0:t0:p0": "alt" } },
  "16.11-22.11.26_Bernd Baum": { schichten: {} },
};
let db;
const schalter = (an) => an
  ? db.query(`insert into public.app_config (key, value) values ('read_from', '{"ma:homonym_kein_namensrueckfall":"an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`)
  : db.query("update public.app_config set value = value - 'ma:homonym_kein_namensrueckfall' where key = 'read_from'");
async function teil(sub) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: "authenticated" })]);
    const v = (await db.query("select public.app_state_ma_projektion('wkarte', 'state:conf', $1::jsonb) p", [JSON.stringify(CONF)])).rows[0].p;
    return Object.keys((typeof v === "string" ? JSON.parse(v) : v) || {}).sort();
  } finally { await db.exec("rollback"); }
}
const anna = () => teil(KONTEN.ma.sub);
const anna2 = () => teil(ANNA2.sub);
const bernd = () => teil(KONTEN.ma2.sub);

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [DATEI, "20261129960100_hf_b6bis_wkarte_maid_schluessel.sql"] });   // monde SANS 433735 : ① mesure le trou   // M9 B6bis (29.11) : sans 960100 non plus, qui repose la définition ENTIÈRE (433735 compris) (hier : DATEI seul, rien après ne redéfinissait la fonction)
  await db.query("insert into auth.users (id, email) values ($1, 'anna2@m2droits.test')", [ANNA2.sub]);
  await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, 'anna2@m2droits.test', 'mitarbeiter', null, $2, $3, true)",
    [ANNA2.sub, ANNA2.maId, ANNA2.name]);
  await db.query("insert into public.mitarbeiter (name) values ('Anna Arndt'), ('Anna Arndt'), ('Bernd Baum')");   // deux fiches au même nom
  await db.exec("set session_replication_role = replica");
  await db.query(`insert into public.app_state (key, value, updated_at) values ('app:stammdaten', $1, now())
    on conflict (key) do update set value = excluded.value`,
    [JSON.stringify({ mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "anna-b", name: "Anna Arndt" }, { id: "bernd-b", name: "Bernd Baum" }] })]);
  await db.exec("set session_replication_role = origin");
}, 600000);

describe("A22 bis · 433735 · « <tag>_<maId> » pour deux homonymes", () => {
  it("① AN sans 433735 : part vide pour les deux homonymes (le trou)", async () => {
    await schalter(true);
    expect(await anna()).toEqual([]);
    expect(await anna2()).toEqual([]);
    await schalter(false);
  });
  it("② AN avec 433735 : chacun ses « <tag>_<maId> » ; l'entrée au nom partagé fermée ; le collègue unique inchangé", async () => {
    await db.exec(MIG());
    await schalter(true);
    expect(await anna()).toEqual(["16.11-22.11.26_anna-a"]);
    expect(await anna2()).toEqual(["16.11-22.11.26_anna-b"]);
    expect(await bernd()).toEqual(["16.11-22.11.26_Bernd Baum"]);
    await schalter(false);
  });
  it("③ AUS : comme aujourd'hui (au nom, pas à la maId)", async () => {
    await db.exec(MIG());
    await schalter(false);
    expect(await anna()).toEqual(["09.11-15.11.26_Anna Arndt"]);
    expect(await anna2()).toEqual(["09.11-15.11.26_Anna Arndt"]);
    expect(await bernd()).toEqual(["16.11-22.11.26_Bernd Baum"]);
  });
  it("④ rejeu : une greffe ; fonction fermée", async () => {
    await db.exec(MIG()); await db.exec(MIG());
    const d = (await db.query("select pg_get_functiondef('public.app_state_ma_wkarte_sicht(text,jsonb,text,text,boolean)'::regprocedure) d")).rows[0].d;
    expect(d.split("433735 A22").length - 1).toBe(1);
    expect(d.split("433730 A22").length - 1).toBe(1);
    const x = (await db.query(`select bool_or(has_function_privilege(r, 'public.app_state_ma_wkarte_sicht(text,jsonb,text,text,boolean)', 'EXECUTE')) e
      from unnest(array['anon','authenticated']) r`)).rows[0].e;
    expect(x).toBe(false);
  });
});
