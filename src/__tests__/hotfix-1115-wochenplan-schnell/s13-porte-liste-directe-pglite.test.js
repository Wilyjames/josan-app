// ============================================================
//  HOTFIX 15.11 · LENTEUR — LA PORTE DES LIGNES LIT UNE LISTE DIRECTEMENT DANS LA TABLE.
//  Migration 20261115100300_lies_zeile_liste_direkt.sql.
//
//  Mesuré en prod (lecture seule) : state:dokumente par la porte = 1,3 à 1,65 s par
//  lecture ; le même texte lu directement = 570 ms, à l'octet.
//
//  LA RÈGLE DU BANC : pour chaque clé et chaque état du monde, la porte APRÈS la
//  migration rend EXACTEMENT les mêmes lignes (key, value, version, da, quelle, grund)
//  que la porte d'AVANT. Monde pglite : toutes les migrations sauf celle-ci.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const HF = "20261115100300_lies_zeile_liste_direkt.sql";
const GF_U = "00000000-0000-4000-8000-0000a1150301";
const t = (x) => JSON.stringify(x);
let db;
const admin = async (s, p) => { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); return (await db.query(s, p)).rows; };
const als = async (sub, s, p) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await db.query(s, p)).rows; } finally { await db.exec("reset role"); }
};
// une liste à la racine (brett, ketten), une liste vide (lehren), un domaine à plusieurs parts (material), des clés sans ligne
const LISTE = "state:brett", LISTE2 = "state:ketten", LEER = "state:lehren", TEILE = "state:material";
const KEYS = [LISTE, LISTE2, LEER, TEILE, "state:gibt_es_nicht", "demo:state:brett", "chat:konv:a_muster_x", "plan:index"];
const DOM = ["brett", "ketten", "lehren", "material"];
const BRETT = () => Array.from({ length: 40 }, (_, i) => ({ id: "n" + String(i).padStart(2, "0"), text: "Notiz " + i, tief: { a: [i, null, "ü"], b: { c: i % 3 === 0 ? null : i } } }));
const tuer = async () => (await als(GF_U, "select key, value, version, da, quelle, grund from public.kv_zeilen_lesen($1)", [KEYS]));
const stand = [];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const liste = migrationsListe();
  expect(liste.includes(HF), `Migration ${HF} fehlt`).toBe(true);
  for (const f of liste) if (f !== HF) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await admin("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await admin("insert into auth.users (id, email) values ($1, 'gf@a1115.test') on conflict do nothing", [GF_U]);
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'gf@a1115.test', 'master', 'master') on conflict (id) do nothing", [GF_U]);
  const setze = (k, v) => admin("insert into public.app_state (key, value, version) values ($1, $2, 3) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, t(v)]);
  await setze(LISTE, BRETT());
  await setze(LISTE2, [{ id: "k2", n: 2 }, { id: "k1", n: 1 }, { id: "k10", n: 10 }]);
  await setze(LEER, []);
  await setze(TEILE, { audit: [{ id: "a-1" }], vorschlagEntscheidungen: { x: { s: 1 } }, qrEinzelKategorien: { S: true }, geloeschteStammdaten: ["g"] });
  for (const d of DOM) {
    await admin("update public.app_config set value = value || jsonb_build_object('schreib_zeile.' || $1::text, 'ein', 'lies_zeile.' || $1::text, 'ein') where key = 'read_from'", [d]);
    await admin("select public.kv_zeilen_rueckfuellen($1, true)", [d]);
    await admin("select public.kv_zeilen_form_rueckfuellen($1)", [d]);
  }
}, 900000);
afterAll(async () => { if (db) await db.close(); });

// les états du monde, joués une fois AVANT puis une fois APRÈS la migration
const ZUSTAENDE = [
  ["monde de départ", async () => {}],
  ["l'ordre de la liste change dans le bloc", async () => { const b = BRETT().reverse(); b.splice(5, 0, { id: "neu", text: "dazwischen" }); await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [t(b), LISTE]); }],
  ["une ligne trafiquée sous la forme (abweichung)", async () => { await admin("update public.kv_zeilen set daten = daten || '{\"x\":1}'::jsonb where schluessel = $1 and eintrag_id = 'k1'", [LISTE2]); }],
  ["la forme en retard d'une version (form)", async () => { await admin("update public.kv_zeilen_form set kv_version = kv_version - 1 where schluessel = $1", [LEER]); }],
  ["le domaine éteint (aus)", async () => { await admin("update public.app_config set value = value - 'lies_zeile.brett' where key = 'read_from'"); }],
];

describe("hotfix 15.11 · lenteur : la porte des lignes lit une liste directement, même réponse", () => {
  it("① AVANT la migration : la porte sert les listes en lignes (le banc mesure bien quelque chose)", async () => {
    for (const [nom, tun] of ZUSTAENDE) { await tun(); stand.push({ nom, zeilen: await tuer() }); }
    const z0 = stand[0].zeilen; const von = (k) => z0.find((z) => z.key === k);
    expect(von(LISTE).quelle).toBe("zeilen"); expect(JSON.parse(von(LISTE).value)).toEqual(BRETT());
    expect(von(LISTE2).quelle).toBe("zeilen"); expect(von(LEER).value).toBe("[]"); expect(von(TEILE).quelle).toBe("zeilen");
    const hs = await admin("select schluessel, form ->> 'h' h from public.kv_zeilen_form where schluessel = any($1)", [[LISTE, LISTE2, LEER]]);
    expect(hs).toHaveLength(3); for (const h of hs) expect(h.h, h.schluessel + " : empreinte v2, donc chemin direct après la migration").toMatch(/^2:/);
    expect(stand[2].zeilen.find((z) => z.key === LISTE2).grund).toBe("abweichung");
    expect(stand[3].zeilen.find((z) => z.key === LEER).grund).toBe("form");
    expect(stand[4].zeilen.find((z) => z.key === LISTE).grund).toBe("aus");
  });

  it("② APRÈS la migration : chaque état du monde rend les mêmes lignes, à l'octet", async () => {
    // retour au monde de départ, puis la migration, puis les mêmes états dans le même ordre
    await admin("update public.app_config set value = value || '{\"lies_zeile.brett\":\"ein\"}'::jsonb where key = 'read_from'");
    await admin("update public.kv_zeilen_form set kv_version = kv_version + 1 where schluessel = $1", [LEER]);
    await admin("update public.kv_zeilen set daten = daten - 'x' where schluessel = $1 and eintrag_id = 'k1'", [LISTE2]);
    await spielen(db, HF);
    const nach = await tuer();
    // le monde de départ a déjà reçu l'état 2 (ordre changé) : on compare à l'état « ordre changé » d'avant
    expect(nach).toEqual(stand[1].zeilen);
    for (const i of [2, 3, 4]) { await ZUSTAENDE[i][1](); expect(await tuer(), ZUSTAENDE[i][0]).toEqual(stand[i].zeilen); }
  });

  it("③ la migration ne touche qu'à kv_zeilen_lesen : ni DELETE, ni table, ni colonne ; droits inchangés", async () => {
    const sql = fs.readFileSync(path.join(MIG, HF), "utf8").replace(/--.*$/gm, "");
    expect(/\bdelete\b|\bdrop\b|\btruncate\b|\balter table\b|\bcreate table\b|\binsert\b/i.test(sql)).toBe(false);
    expect(sql.match(/create or replace function public\.(\w+)/g)).toEqual(["create or replace function public.kv_zeilen_lesen"]);
    const acl = (await admin("select has_function_privilege('anon', 'public.kv_zeilen_lesen(text[])', 'execute') a, has_function_privilege('authenticated', 'public.kv_zeilen_lesen(text[])', 'execute') b"))[0];
    expect(acl).toEqual({ a: false, b: true });
  });

  it("④ plus de 60 clés : même refus qu'avant", async () => {
    await expect(als(GF_U, "select * from public.kv_zeilen_lesen($1)", [Array.from({ length: 61 }, (_, i) => "state:x" + i)])).rejects.toThrow(/zu viele Schluessel/);
  });
});
