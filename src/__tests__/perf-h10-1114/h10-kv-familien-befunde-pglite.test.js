// ============================================================
//  H10 · TRAIN 42 — LES FAMILLES DE CLÉS app_state SONT RELEVÉES, JAMAIS
//  SUPPRIMÉES. Banc du contrat que la migration 20261113433760 doit remplir.
//
//  POURQUOI CE BANC EXISTE AVANT LA MIGRATION : il est ROUGE tant que 433760
//  n'est pas écrite (⓪ le dit en clair). C'est voulu : il fixe le contrat.
//
//  CE QUE LES CHIFFRES DU KIT ONT MONTRÉ (prod, 14.11 16:57Z) :
//   · app_state = 71 Mo pour 459 lignes, dont 216 Ko de données et 192 Ko
//     d'index : tout le volume est du TOAST, 155 Ko par ligne en moyenne ;
//   · la famille state:eventlog (147 clés, 41 Mo) a DÉJÀ sa règle (150310) ;
//   · sans aucune règle : state:dokumente (7,1 Mo en 1 clé),
//     backup:woche-ersetzen (8 clés, 1,5 Mo), 73 clés file: + 14 foto: (50 Mo).
//
//  POURQUOI UNE TABLE À PART, ET PAS archiv.aufbewahrung_register :
//   aufbewahrung_inventar() (150300, cron le 3 du mois) finit par
//     update … set vorhanden = false where vorhanden and not (objekt = any (v_gesehen))
//   — elle marque absent TOUT ce qu'elle n'a pas vu dans SON passage. Des lignes
//   posées par un second inventaire dans la même table seraient donc basculées à
//   « absent » au premier passage du cron. ⑦ garde exactement ça.
//   Précédent suivi : 150320 s'est aussi donné sa propre table (speicher_befunde).
//
//  RÈGLE DU LOT, tenue par ⑥ ⑧ ⑨ ⑩ : 0 DELETE, 0 purge, on marque. Aucune
//  écriture dans app_state. Ni anon ni authenticated.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const DATEI = "20261113433760_h10_kv_familien_befunde.sql";
const PFAD = path.join(MIG, DATEI);
const DA = fs.existsSync(PFAD);

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const kvSetzen = (k, v) => q(
  "insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, v]);
const kvAbdruck = async () => eins(
  "select count(*)::int n, coalesce(md5(string_agg(key || '=' || coalesce(value, '∅'), '|' order by key)), '∅') h from public.app_state");
const tabAbdruck = async () => eins(
  "select count(*)::int n, coalesce(md5(string_agg(familie || '|' || cles || '|' || octets || '|' || entscheidung || '|' || coalesce(notiz, '∅') || '|' || vorhanden, '§' order by familie)), '∅') h from archiv.kv_familien_befunde");

async function alsRolle(rolle, sql) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: "00000000-0000-4000-8000-0000000h1001", role: rolle })]);
    await db.exec(`set local role ${rolle}`);
    await db.query(sql);
    await db.exec("rollback");
    return null;                       // passé : c'est un défaut
  } catch (e) {
    try { await db.exec("rollback"); } catch { /* déjà défaite */ }
    return String(e && e.message ? e.message : e);
  }
}

beforeAll(async () => {
  db = await PGlite.create({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  if (DA) await spielen(db, DATEI);            // une SECONDE fois : rejouable
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  // Les familles vues en prod, en miniature (valeurs inventées, tailles réduites).
  await kvSetzen("state:dokumente", JSON.stringify({ d: "x".repeat(400) }));
  await kvSetzen("backup:woche-ersetzen_kw41", JSON.stringify({ b: 1 }));
  await kvSetzen("backup:woche-ersetzen_kw42", JSON.stringify({ b: 2 }));
  await kvSetzen("file:aaaaaaa", "AAAA");
  await kvSetzen("file:bbbbbbb", "AAAA");
  await kvSetzen("foto:ccccccc", "BBBB");
  await kvSetzen("state:msgs", JSON.stringify([{ t: "y".repeat(200) }]));
}, 180000);

afterAll(async () => { if (db) await db.close(); });

describe("H10 · familles de clés app_state : relevées, jamais supprimées (433760)", () => {
  it("⓪ la migration 433760 est posée (sans elle, tout ce banc est rouge — c'est le contrat)", () => {
    expect(DA, `supabase/migrations/${DATEI} manquante : A.mig doit l'écrire ; ce banc dit ce qu'elle doit faire`).toBe(true);
  });

  it("① la table archiv.kv_familien_befunde existe, RLS activée, hors de portée d'anon et d'authenticated", async () => {
    const t = await eins("select relrowsecurity from pg_class where oid = 'archiv.kv_familien_befunde'::regclass");
    expect(t && t.relrowsecurity).toBe(true);
    for (const r of ["anon", "authenticated"]) {
      expect(await alsRolle(r, "select count(*) from archiv.kv_familien_befunde"), `${r} lit la table`).toBeTruthy();
      expect(await alsRolle(r, "select public.kv_familien_befund_markieren(false)"), `${r} exécute la fonction`).toBeTruthy();
    }
  });

  it("② à blanc (défaut) : rien n'est écrit, et les comptes sont rendus", async () => {
    const avant = await tabAbdruck();
    const r = await eins("select public.kv_familien_befund_markieren() as j");
    const apres = await tabAbdruck();
    expect(apres).toEqual(avant);
    expect(r.j).toBeTruthy();
    expect(Number(r.j.familien ?? r.j.anzahl ?? -1)).toBeGreaterThan(0);
  });

  it("③ appliqué : chaque famille est relevée avec ses clés et ses octets", async () => {
    await q("select public.kv_familien_befund_markieren(true)");
    const f = await eins("select cles, octets from archiv.kv_familien_befunde where familie = 'backup:woche-ersetzen'");
    expect(f, "la famille backup:woche-ersetzen (2 clés inventées) n'est pas relevée").toBeTruthy();
    expect(Number(f.cles)).toBe(2);
    expect(Number(f.octets)).toBeGreaterThan(0);
    const d = await eins("select cles, regel, entscheidung from archiv.kv_familien_befunde where familie = 'state:dokumente'");
    expect(Number(d.cles)).toBe(1);
    expect(d.regel).toBe("keine");          // sans règle : c'est le constat du kit
    expect(d.entscheidung).toBe("offen");   // l'inventaire ne décide jamais
  });

  it("④ rejoué à l'identique : aucun doublon, erstmals_gesehen inchangée", async () => {
    const t0 = await eins("select count(*)::int n, min(erstmals_gesehen) m from archiv.kv_familien_befunde");
    await q("select public.kv_familien_befund_markieren(true)");
    const t1 = await eins("select count(*)::int n, min(erstmals_gesehen) m from archiv.kv_familien_befunde");
    expect(t1.n).toBe(t0.n);
    expect(String(t1.m)).toBe(String(t0.m));
  });

  it("⑤ une décision posée à la main survit à un nouveau passage", async () => {
    await q("update archiv.kv_familien_befunde set entscheidung = 'behalten', notiz = 'décidé à la main' where familie = 'state:dokumente'");
    await q("select public.kv_familien_befund_markieren(true)");
    const d = await eins("select entscheidung, notiz from archiv.kv_familien_befunde where familie = 'state:dokumente'");
    expect(d.entscheidung).toBe("behalten");
    expect(d.notiz).toBe("décidé à la main");
  });

  it("⑥ une famille disparue est marquée absente, jamais effacée", async () => {
    await q("delete from public.app_state where key like 'backup:woche-ersetzen%'");
    const avant = await eins("select count(*)::int n from archiv.kv_familien_befunde");
    await q("select public.kv_familien_befund_markieren(true)");
    const apres = await eins("select count(*)::int n from archiv.kv_familien_befunde");
    expect(apres.n).toBe(avant.n);                 // rien n'a été retiré du registre
    const f = await eins("select vorhanden, cles from archiv.kv_familien_befunde where familie = 'backup:woche-ersetzen'");
    expect(f.vorhanden).toBe(false);
  });

  it("⑦ le cron de 150300 ne bascule PAS ces lignes à « absent » (la raison de la table à part)", async () => {
    await kvSetzen("backup:woche-ersetzen_kw43", JSON.stringify({ b: 3 }));
    await q("select public.kv_familien_befund_markieren(true)");
    const avant = await tabAbdruck();
    await q("select public.aufbewahrung_inventar()");   // exactement ce que fait le cron du 3 du mois
    const apres = await tabAbdruck();
    expect(apres, "aufbewahrung_inventar() a touché les familles de H10 : les deux inventaires se marchent sur les pieds").toEqual(avant);
    const n = await eins("select count(*)::int n from archiv.kv_familien_befunde where vorhanden");
    expect(Number(n.n)).toBeGreaterThan(0);
  });

  it("⑧ ni à blanc ni appliqué la fonction n'écrit dans app_state", async () => {
    const avant = await kvAbdruck();
    await q("select public.kv_familien_befund_markieren(false)");
    await q("select public.kv_familien_befund_markieren(true)");
    const apres = await kvAbdruck();
    expect(apres).toEqual(avant);
  });

  it("⑨ le fichier de migration ne supprime rien", () => {
    expect(DA, `supabase/migrations/${DATEI} manquante`).toBe(true);
    const s = fs.readFileSync(PFAD, "utf8");
    const nu = s.split("\n").filter((l) => !/^\s*--/.test(l)).join("\n").toLowerCase();
    for (const mot of ["delete from", "truncate", "drop table", "drop index", "drop schema"]) {
      expect(nu.includes(mot), `la migration contient « ${mot} » : interdit (0 DELETE, on marque)`).toBe(false);
    }
    expect(/alter\s+table[\s\S]{0,120}?drop\s+/.test(nu), "la migration retire une colonne ou une contrainte").toBe(false);
  });

  it("⑪ service_role est le SEUL rôle autorisé à exécuter (décision M4 17:32Z, comme 150300/150310/150320)", async () => {
    // Mesuré avant d'être écrit : sans « grant execute … to service_role », l'ACL vaut
    // {postgres=X/postgres} et service_role reçoit « permission denied for function ». Les droits
    // par défaut ne la rattrapent pas : dans tout le dépôt, les « alter default privileges » sur les
    // fonctions ne font que RÉVOQUER. ① garde la porte fermée (anon, authenticated) ; ⑪ garde l'ouverte.
    const d = await eins(`select coalesce(proacl::text, '(défaut)') as acl
                            from pg_proc where oid = 'public.kv_familien_befund_markieren(boolean)'::regprocedure`);
    expect(d, "la fonction n'existe pas").toBeTruthy();
    expect(/\bservice_role=X/.test(d.acl),
      `service_role n'a pas EXECUTE (ACL ${d.acl}) : les droits par défaut ne le donnent pas, il faut le grant gardé`).toBe(true);
    for (const r of ["anon", "authenticated"]) {
      expect(new RegExp("\\b" + r + "=").test(d.acl), `${r} figure dans l'ACL : ${d.acl}`).toBe(false);
    }
    expect(/(^|[,{])=[a-zA-Z]/.test(d.acl), `PUBLIC figure dans l'ACL : ${d.acl}`).toBe(false);
    expect(await alsRolle("service_role", "select public.kv_familien_befund_markieren(false)"),
      "service_role ne peut pas exécuter la fonction").toBeNull();
  });

  it("⑩ la migration n'ouvre rien à anon ni authenticated", () => {
    expect(DA, `supabase/migrations/${DATEI} manquante`).toBe(true);
    const s = fs.readFileSync(PFAD, "utf8");
    const nu = s.split("\n").filter((l) => !/^\s*--/.test(l)).join("\n").toLowerCase();
    expect(/grant[\s\S]{0,200}?\b(anon|authenticated)\b/.test(nu), "un GRANT touche anon ou authenticated").toBe(false);
  });
});
