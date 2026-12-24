// K7 · S1 — les deux dépôts de fichiers (kv-dateien, tagesbericht-anhang) : lire, écraser, effacer ou créer le fichier d'un AUTRE.
// Le banc n'a pas le schéma storage de Supabase : on le pose en petit et on rejoue les DEUX blocs de politiques des migrations.
//   BANK_TMP=<dossier> node scripts/k7-s1/depots.mjs <cles.tsv>
import fs from "node:fs";
import { bankS1 } from "./bank-s1.mjs";
const B = await bankS1(process.argv[2]), { db, q, andere, fremd, als, rollen } = B;
await db.exec(`create schema if not exists storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner uuid, owner_id text, metadata jsonb, created_at timestamptz default now(), unique (bucket_id, name));
  alter table storage.objects enable row level security;
  grant usage on schema storage to authenticated; grant select, insert, update, delete on storage.objects to authenticated;`);
for (const [datei, marke] of [["20261027030000_dateien_storage_bucket.sql", "kv_dateien_lesen"], ["20261127120000_tagesbericht_anhang.sql", "tagesbericht_anhang_lesen"]]) {
  const sql = fs.readFileSync(new URL("../../supabase/migrations/" + datei, import.meta.url), "utf8");
  await db.exec(sql.match(/do \$\$[\s\S]*?end \$\$;/g).find((b) => b.includes("create policy " + marke)));
}
await db.query("select public.konto_gueltig_sperre_nachziehen()");
console.log("politiques", (await q("select policyname n from pg_policies where schemaname='storage'")).map((r) => r.n).join(" "));
const l = (o) => JSON.stringify(o);
await db.exec("set session_replication_role = replica");
const legen = async (key, val) => db.query("insert into public.app_state (key, value, version) values ($1,$2,1) on conflict (key) do update set value = excluded.value", [key, val]);
const anfuegen = async (key, eintrag, obj) => { const r = (await q("select value from public.app_state where key=$1", [key]))[0]; let j = r ? JSON.parse(r.value) : (obj ? {} : []); if (obj) j[obj] = eintrag; else j.push(eintrag); await legen(key, l(j)); };
const dateien = { "lié à son Leistungsnachweis": "file:k7-ln", "lié à sa qualification": "file:k7-quali", "lié à sa demande": "file:k7-antrag", "lié à rien": "file:k7-frei" };
await anfuegen("state:ln", { fileId: "k7-ln", wer: andere.name }, "k7");
await anfuegen("state:qualis", { id: "k7q", fileId: "k7-quali", maId: andere.id });
await anfuegen("state:antraege", { id: "k7a", fileId: "k7-antrag", name: andere.name, maId: andere.id, typ: "krank" });
const vw = JSON.parse((await q("select value from public.app_state where key='state:verwaltung'"))[0]?.value || "{}");
vw.dokumentTypen = [...(vw.dokumentTypen || []), { id: "k7med", kategorie: "medizinisch", name: "k7" }]; vw.maDokumente = [...(vw.maDokumente || []), { id: "k7d", maId: andere.id, typId: "k7med", fileId: "k7-med" }]; await legen("state:verwaltung", l(vw));
await anfuegen("state:lohn", { id: "k7l", maId: andere.id, fileId: "k7-paie" });
const pa = JSON.parse((await q("select value from public.app_state where key='state:personalakte'"))[0]?.value || "{}"); pa.dokumente = { ...(pa.dokumente || {}), k7d: { dateiId: "k7-med" } }; await legen("state:personalakte", l(pa));
dateien["dossier: pièce médicale"] = "file:k7-med"; dateien["bulletin de paie"] = "file:k7-paie";
dateien["sa photo de compte"] = "foto:d:" + fremd.email; dateien["sa photo de fiche"] = "foto:" + andere.id;
for (const k of Object.values(dateien)) { await legen(k, l("data:application/pdf;base64,AAAA"));
  await db.query("insert into public.app_state_ma_dateiautor (key, profil) values ($1,$2) on conflict (key) do update set profil = excluded.profil", [k, fremd.id]);
  await db.query("insert into storage.objects (bucket_id, name, owner, owner_id) values ('kv-dateien',$1,$2,$3)", [k, fremd.id, fremd.id]); }
// une pièce jointe de Tagesbericht d'une autre personne
const cs = await q("select column_name n, data_type t, is_nullable z, column_default d from information_schema.columns where table_schema='public' and table_name='tagesbericht_anhaenge'");
for (const k of await q("select conname n from pg_constraint where conrelid='public.tagesbericht_anhaenge'::regclass and contype='c'")) await db.exec(`alter table public.tagesbericht_anhaenge drop constraint "${k.n}"`);
const pfad = fremd.id + "/k7.pdf";
const wert = (c) => c.n === "profil_id" ? `'${fremd.id}'` : c.n === "pfad" ? `'${pfad}'` : c.n === "archiviert_am" ? "null" : /uuid/.test(c.t) ? "gen_random_uuid()" : /timestamp/.test(c.t) ? "now()" : c.t === "date" ? "current_date" : /int|numeric/.test(c.t) ? "1" : /json/.test(c.t) ? "'{}'" : c.t === "boolean" ? "false" : "'k7'";
const s = cs.filter((c) => ["profil_id", "pfad", "hochgeladen_am", "archiviert_am"].includes(c.n) || (c.z === "NO" && !c.d));
await db.exec(`insert into public.tagesbericht_anhaenge (${s.map((c) => c.n).join(",")}) values (${s.map(wert).join(",")})`);
await db.query("insert into storage.objects (bucket_id, name, owner, owner_id) values ('tagesbericht-anhang',$1,$2,$3)", [pfad, fremd.id, fremd.id]);
await db.exec("set session_replication_role = origin");
dateien["pièce jointe de son Tagesbericht"] = pfad;
for (const [was, name] of Object.entries(dateien)) {
  const eimer = name === pfad ? "tagesbericht-anhang" : "kv-dateien", zeile = {};
  for (const [rolle, p, aktiv] of rollen) {
    const e = {}, wo = `bucket_id='${eimer}' and name='${name}'`;
    for (const [k, sql] of Object.entries({ lire: `select 1 from storage.objects where ${wo}`, écraser: `update storage.objects set metadata='{}' where ${wo}`, effacer: `delete from storage.objects where ${wo}`,
      "poser par-dessus": `insert into storage.objects (bucket_id,name) values ('${eimer}','${name}') on conflict (bucket_id,name) do update set metadata='{}'` })) {
      await db.exec("begin");
      try { await als(p, aktiv); const r = await db.query(sql); e[k] = k === "lire" ? r.rows.length : (r.affectedRows || 0); } catch (err) { e[k] = err.code; }
      await db.exec("rollback");
    }
    zeile[rolle] = e;
  }
  console.log("@@", was, l(zeile));
}
await db.close(); process.exit(0);
