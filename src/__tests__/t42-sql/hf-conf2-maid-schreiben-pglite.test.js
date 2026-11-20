// ============================================================
//  HOTFIX 19.11.2026 (M6) — 20261119141500 : le Mitarbeiter ÉCRIT son entrée « <tag>_<maId> » dans
//  state:conf2 et state:conf, sous read_from["ma:homonym_kein_namensrueckfall"] = "an" (clé de 433730 / 433735).
//  Constat prod 13:17Z : sous AN, la clé « <tag>_<maId> » est refusée (42501, « fremder Eintrag … wird nicht
//  verändert ») : la règle 'endet:_{name}' ne compare le suffixe qu'au nom.
//   ① AN SANS 141500 (monde sans le fichier) : sa propre clé maId est REFUSÉE (c'est la faute) ;
//   ② AN AVEC 141500 : sa clé maId acceptée (conf2 et conf) ; la clé maId d'un autre (homonyme ou pas)
//      refusée ; sa clé au nom acceptée ; la clé au nom d'un autre refusée ;
//   ③ AUS AVEC 141500 : comme avant (clé maId refusée, clé au nom acceptée) ;
//   ④ wa et durchfuehrung (Nachzug seul) : même verdict avant et après, AN comme AUS ;
//   ⑤ rejeu : une greffe ; fonction toujours fermée (anon, authenticated).
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const DATEI = "20261119141500_hf_conf2_maid_schreiben.sql";
const MIG = () => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", DATEI), "utf8");   // lu au moment du test : sans le fichier, ② ③ ⑤ sont rouges
const ANNA2 = { sub: "00000000-0000-4000-8000-000011110042", maId: "anna-b", name: "Anna Arndt" };   // l'homonyme de KONTEN.ma
const ALT = { "09.11-15.11.26_Bernd Baum": { schichten: { "b0:t0:p0": "ok" } } };
const TAG = (() => { const z = (n) => String(n).padStart(2, "0"), m = new Date(); m.setHours(12, 0, 0, 0); m.setDate(m.getDate() - ((m.getDay() + 6) % 7) + 7); const s = new Date(m); s.setDate(m.getDate() + 6); return `${z(m.getDate())}.${z(m.getMonth() + 1)}-${z(s.getDate())}.${z(s.getMonth() + 1)}.${String(s.getFullYear()).slice(2)}`; })();   // 20.11 · bombe de date : la semaine PROCHAINE, jamais « vorbei » (la garde PS-01 juge la Schicht passée)
const FUNK = "public.app_state_ma_schluessel_eigen(text,text,text,text,jsonb)";
let db;

const schalter = (wert) => wert
  ? db.query(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object('ma:homonym_kein_namensrueckfall', $1::text))
      on conflict (key) do update set value = public.app_config.value || excluded.value`, [wert])
  : db.query("update public.app_config set value = value - 'ma:homonym_kein_namensrueckfall' where key = 'read_from'");

/** Le compte `sub` ajoute UNE entrée `schluessel` à la carte `key`, par la porte du client (kvEigen →
 *  app_state_eigen_schreiben, part « ma » : projecteur) : sa part lue + l'entrée neuve, à la version lue.
 *  Rend "ok", ou le code + le motif du refus (trg_15 / app_state_ma_pruefen). Transaction annulée. */
async function schreiben(sub, key, schluessel) {
  await db.exec("begin");
  try {
    if (key === "state:conf") {   // la v1 « semaine entière » n'est admise que sur une semaine toute « bestaetigt » dans conf2 (PS-01, trg_15y_conf_v1) : on la pose en base
      await db.exec("set local session_replication_role = replica");
      await db.query("update public.app_state set value = (value::jsonb || $1::jsonb)::text where key = 'state:conf2'",
        [JSON.stringify({ [schluessel]: { schichten: { "b1:t2:p0": { st: "bestaetigt", ts: Date.now() } } } })]);
      await db.exec("set local session_replication_role = origin");
    }
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const t = (await db.query("select public.app_state_eigen_lesen($1) r", [key])).rows[0].r;
    const teil = t && t.value ? JSON.parse(t.value) : {};
    const wert = { ...teil, [schluessel]: { schichten: { "b1:t2:p0": "ok" }, ts: 1 } };
    const r = (await db.query("select public.app_state_eigen_schreiben($1, $2, $3) r", [key, JSON.stringify(wert), t ? t.version : null])).rows[0].r;
    await db.exec("reset role");   // la valeur entière, vue du superutilisateur : l'entrée est-elle écrite ?
    const nachher = JSON.parse((await db.query("select value from public.app_state where key = $1", [key])).rows[0]?.value || "{}");
    if (r && r.unveraendert) return "unverändert";
    return Object.keys(normKarte(nachher)).includes(norm(schluessel)) ? "ok" : `fehlt: ${JSON.stringify(r)}`;
  } catch (e) {
    return `${e.code}: ${e.message}`;
  } finally { await db.exec("rollback"); }
}
// la clé telle que la garde la juge (app_state_ma_karte_norm : le suffixe en namensSchluessel)
const norm = (k) => (k.includes("_") ? k.slice(0, k.indexOf("_") + 1) + k.slice(k.indexOf("_") + 1).replace(/\s+/g, " ").trim().toLowerCase() : k);
const normKarte = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [norm(k), v]));
const ok = (x) => expect(x).toBe("ok");
const nein = (x) => { expect(x).toMatch(/^42501: /); expect(x).toMatch(/nicht verändert|Nachzug/); };

const anna = KONTEN.ma;     // anna-a, « Anna Arndt »
const bernd = KONTEN.ma2;   // bernd-b, « Bernd Baum »

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [DATEI] });   // monde SANS 141500 : ① mesure la faute
  const mail = `${ANNA2.maId}@m2droits.test`;   // adresse inventée, posée comme _welt.js
  await db.query("insert into auth.users (id, email) values ($1, $2)", [ANNA2.sub, mail]);
  await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, 'mitarbeiter', null, $3, $4, true)",
    [ANNA2.sub, mail, ANNA2.maId, ANNA2.name]);
  await db.exec("set session_replication_role = replica");
  await db.query(`insert into public.app_state (key, value, updated_at) values ('app:stammdaten', $1, now())
    on conflict (key) do update set value = excluded.value`,
    [JSON.stringify({ mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "anna-b", name: "Anna Arndt" }, { id: "bernd-b", name: "Bernd Baum" }] })]);
  for (const k of ["state:conf2", "state:conf", "state:wa", "state:durchfuehrung"]) {
    await db.query(`insert into public.app_state (key, value, updated_at) values ($1, $2, now())
      on conflict (key) do update set value = excluded.value`, [k, JSON.stringify(ALT)]);
  }
  await db.exec("set session_replication_role = origin");
  // le monde porte les règles de production pour ces quatre cartes (lues en staging le 19.11)
  const r = Object.fromEntries((await db.query(`select muster, regel from public.app_state_ma_schreibregel
    where muster in ('state:conf2','state:conf','state:wa','state:durchfuehrung')`)).rows.map((x) => [x.muster, typeof x.regel === "string" ? JSON.parse(x.regel) : x.regel]));
  expect(r["state:conf2"]).toEqual({ form: "karte", norm: true, schluessel: "endet:_{name}" });
  expect(r["state:conf"]).toEqual({ form: "karte", norm: true, schluessel: "endet:_{name}" });
  expect(r["state:wa"]).toEqual({ form: "karte", norm: true });
  expect(r["state:durchfuehrung"]).toEqual({ form: "karte", norm: true });
}, 600000);

describe("HF 19.11 · 141500 · conf2/conf : écrire « <tag>_<maId> » sous AN", () => {
  let vorher;
  it("① AN sans 141500 : sa propre clé maId est refusée (la faute de prod)", async () => {
    await schalter("an");
    const x = await schreiben(anna.sub, "state:conf2", `${TAG}_anna-a`);
    nein(x);
    expect(x).toContain(`fremder Eintrag ${TAG}_anna-a wird nicht verändert`);
    nein(await schreiben(anna.sub, "state:conf", `${TAG}_anna-a`));
    ok(await schreiben(anna.sub, "state:conf2", `${TAG}_Anna Arndt`));
    vorher = {};
    for (const k of ["state:wa", "state:durchfuehrung"]) for (const s of [`${TAG}_anna-a`, `${TAG}_Anna Arndt`]) {
      vorher[`${k}|${s}|an`] = await schreiben(anna.sub, k, s);
    }
    await schalter(null);
    for (const k of ["state:wa", "state:durchfuehrung"]) for (const s of [`${TAG}_anna-a`, `${TAG}_Anna Arndt`]) {
      vorher[`${k}|${s}|aus`] = await schreiben(anna.sub, k, s);
    }
  });

  it("② AN avec 141500 : clé maId à soi acceptée ; maId d'un autre refusée ; clé au nom à soi acceptée", async () => {
    await db.exec(MIG());
    await schalter("an");
    for (const k of ["state:conf2", "state:conf"]) {
      ok(await schreiben(anna.sub, k, `${TAG}_anna-a`));
      ok(await schreiben(ANNA2.sub, k, `${TAG}_anna-b`));
      ok(await schreiben(bernd.sub, k, `${TAG}_bernd-b`));
      nein(await schreiben(anna.sub, k, `${TAG}_anna-b`));     // l'homonyme
      nein(await schreiben(ANNA2.sub, k, `${TAG}_anna-a`));    // l'homonyme, dans l'autre sens
      nein(await schreiben(anna.sub, k, `${TAG}_bernd-b`));    // un collègue
      nein(await schreiben(bernd.sub, k, `${TAG}_anna-a`));
      ok(await schreiben(anna.sub, k, `${TAG}_Anna Arndt`));   // l'ancien chemin, par le nom
      ok(await schreiben(bernd.sub, k, `${TAG}_bernd baum`));
      nein(await schreiben(anna.sub, k, `${TAG}_Bernd Baum`)); // le nom d'un autre
      nein(await schreiben(anna.sub, k, "_anna-a"));            // sans tag
      nein(await schreiben(anna.sub, k, `${TAG}_anna-a-x`));    // suffixe voisin
    }
  });

  it("③ AUS (clé absente, ou « aus ») avec 141500 : comme avant", async () => {
    await db.exec(MIG());
    for (const w of [null, "aus"]) {
      await schalter(w);
      for (const k of ["state:conf2", "state:conf"]) {
        nein(await schreiben(anna.sub, k, `${TAG}_anna-a`));
        nein(await schreiben(bernd.sub, k, `${TAG}_bernd-b`));
        ok(await schreiben(anna.sub, k, `${TAG}_Anna Arndt`));
        ok(await schreiben(bernd.sub, k, `${TAG}_Bernd Baum`));
        nein(await schreiben(anna.sub, k, `${TAG}_Bernd Baum`));
      }
    }
    await schalter(null);
  });

  it("④ wa et durchfuehrung (Nachzug seul) : même verdict avant et après 141500, AN comme AUS", async () => {
    await db.exec(MIG());
    const nachher = {};
    for (const w of ["an", null]) {
      await schalter(w);
      for (const k of ["state:wa", "state:durchfuehrung"]) for (const s of [`${TAG}_anna-a`, `${TAG}_Anna Arndt`]) {
        nachher[`${k}|${s}|${w ? "an" : "aus"}`] = await schreiben(anna.sub, k, s);
      }
    }
    await schalter(null);
    expect(nachher).toEqual(vorher);
    for (const v of Object.values(nachher)) nein(v);   // une entrée NEUVE n'y passe pas, ni par le nom ni par la maId
  });

  it("⑤ rejeu : une greffe ; fonction fermée", async () => {
    await db.exec(MIG()); await db.exec(MIG());
    const d = (await db.query(`select pg_get_functiondef('${FUNK}'::regprocedure) d`)).rows[0].d;
    expect(d.split("141500 HF-CONF2").length - 1).toBe(1);
    const x = (await db.query(`select bool_or(has_function_privilege(r, '${FUNK}', 'EXECUTE')) e
      from unnest(array['anon','authenticated']) r`)).rows[0].e;
    expect(x).toBe(false);
  });
});
