// AUDIT-DOKUMENTE (repris par doku-d123 pour D-4) (LAUF 4, prod a1f95e4a4) — banc de CONSTAT, attendu ROUGE tant que non corrigé.
// Le bucket kv-dateien et la ligne KV file:* : qui lit / écrase la pièce d'un AUTRE ?
// Données inventées. PGlite + toutes les migrations + doublure storage posée AVANT
// les migrations (ordre de prod : la policy naît avec 20261027030000, B1 la resserre).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ALLE_PROFILE } from "../../lib/roles.js";

const U = (i) => `00000000-0000-4000-8000-0000000ad${String(i).padStart(3, "0")}`;
const MA1 = U(901), MA2 = U(902);
const KONTO = Object.fromEntries(ALLE_PROFILE.map((d, i) => [d, U(i)]));
const WERT = JSON.stringify({ name: "x.pdf", type: "application/pdf", data: "data:application/pdf;base64,eA==" });
const BOESE = JSON.stringify({ name: "x.pdf", type: "application/pdf", data: "data:application/pdf;base64,Qk9FU0U=" });

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
async function probe(fn) { await db.exec("begin"); try { try { return await fn(); } catch { return -1; } } finally { await db.exec("rollback"); } }
const liest = (sub, key) => probe(() => als(sub, async () => (await q("select name from storage.objects where bucket_id='kv-dateien' and name=$1", [key])).length));
const liestKv = (sub, key) => probe(() => als(sub, async () => (await q("select key from public.app_state where key=$1", [key])).length));
const ueberschreibt = (sub, key) => probe(() => als(sub, async () => (await q("update storage.objects set metadata='{\"boese\":1}' where bucket_id='kv-dateien' and name=$1 returning name", [key])).length));
const ueberschreibtKv = (sub, key) => probe(() => als(sub, async () => (await q("update public.app_state set value=$2, version=version+1 where key=$1 returning key", [key, BOESE])).length));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  await db.exec(`
    create schema if not exists storage;
    create table storage.buckets (id text primary key, name text not null, public boolean default false, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id), name text not null, owner uuid, metadata jsonb, unique (bucket_id, name));
    alter table storage.objects enable row level security;`);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec("grant usage on schema storage to authenticated, anon; grant select, insert, update, delete on storage.objects to authenticated;");
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Probe','ma-1'),('Bert Probe','ma-2')");
  for (const [sub, ref, n] of [[MA1, "ma-1", "Anna Probe"], [MA2, "ma-2", "Bert Probe"]]) {
    await q("insert into auth.users (id,email) values ($1,$2)", [sub, ref + "@audit.test"]);
    await q("insert into public.profiles (id,email,role,mitarbeiter_id,name) values ($1,$2,'mitarbeiter',$3,$4)", [sub, ref + "@audit.test", ref, n]);
  }
  for (const d of ALLE_PROFILE) {
    await q("insert into auth.users (id,email) values ($1,$2)", [KONTO[d], d + "@audit.test"]);
    await q("insert into public.profiles (id,email,role,drole,name) values ($1,$2,'dispo',$3,$3)", [KONTO[d], d + "@audit.test", d]);
  }
  const z = {
    "state:lohn": [{ id: "l2", maId: "ma-2", name: "Bert Probe", fileId: "aud-lohn-ma2" }],
    "state:antraege": [{ id: "an2", maId: "ma-2", name: "Bert Probe", typ: "krank", von: "2026-11-02", fileId: "aud-au-ma2" }],
  };
  for (const [k, v] of Object.entries(z)) await q("insert into public.app_state (key,value,version) values ($1,$2,1) on conflict (key) do update set value=excluded.value", [k, JSON.stringify(v)]);
  for (const k of ["file:aud-lohn-ma2", "file:aud-au-ma2", "file:aud-buero"]) {
    await q("insert into public.app_state (key,value,version) values ($1,$2,1)", [k, WERT]);
    await q("insert into storage.objects (bucket_id,name) values ('kv-dateien',$1)", [k]);
  }
  // une pièce du MA-2 qu'il a déposée lui-même (il en devient l'auteur par la garde)
  await als(MA2, () => q("insert into public.app_state (key,value,version) values ('file:aud-eigen-ma2',$1,1)", [WERT]));
  await q("insert into storage.objects (bucket_id,name) values ('kv-dateien','file:aud-eigen-ma2')");
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("A1 · le MA ne touche pas la pièce d'un autre MA", () => {
  it("décor : MA-2 est bien l'auteur de sa pièce, et la lit", async () => {
    expect(await liest(MA2, "file:aud-eigen-ma2")).toBe(1);
  });
  for (const k of ["file:aud-lohn-ma2", "file:aud-au-ma2", "file:aud-eigen-ma2"]) {
    it(`MA-1 ne lit pas ${k} (objet et KV)`, async () => {
      expect(await liest(MA1, k)).toBe(0);
      expect(await liestKv(MA1, k)).toBe(0);
    });
    it(`MA-1 n'écrase pas ${k} (objet et KV)`, async () => {
      expect(await ueberschreibt(MA1, k)).toBe(0);
      expect(await ueberschreibtKv(MA1, k)).toBe(0);
    });
  }
});

describe("A2 · rôles bureau SANS droit paie/santé : ni lire ni écraser la fiche de paie / l'AU d'un MA", () => {
  const OHNE = ["fuhrpark", "kraftstoff", "unterkunft", "fahrgemeinschaft", "material", "statistiker", "lnb", "projektmanager"];
  for (const d of OHNE) {
    it(`${d} : fiche de paie de MA-2 ni lue ni écrasée`, async () => {
      if (!KONTO[d]) return;
      const r = { lesen: await liest(KONTO[d], "file:aud-lohn-ma2"), aendern: await ueberschreibt(KONTO[d], "file:aud-lohn-ma2"), aendernKv: await ueberschreibtKv(KONTO[d], "file:aud-lohn-ma2") };
      expect(r).toEqual({ lesen: 0, aendern: 0, aendernKv: 0 });
    });
    it(`${d} : AU de MA-2 ni lue ni écrasée`, async () => {
      if (!KONTO[d]) return;
      const r = { lesen: await liest(KONTO[d], "file:aud-au-ma2"), aendern: await ueberschreibt(KONTO[d], "file:aud-au-ma2"), aendernKv: await ueberschreibtKv(KONTO[d], "file:aud-au-ma2") };
      expect(r).toEqual({ lesen: 0, aendern: 0, aendernKv: 0 });
    });
  }
});

describe("A0 · témoins positifs (le banc n'est pas trivial)", () => {
  it("policies posées ; lohn lit la fiche de paie ; MA-2 lit sa fiche et son AU", async () => {
    expect((await q("select count(*)::int n from pg_policies where tablename='objects' and policyname like 'kv_dateien%'"))[0].n).toBe(3);
    expect(await liest(KONTO.lohn, "file:aud-lohn-ma2")).toBe(1);
    expect(await liest(MA2, "file:aud-lohn-ma2")).toBe(1);
    expect(await liest(MA2, "file:aud-au-ma2")).toBe(1);
  });
});

describe("A3 · une pièce EFFACÉE (Art. 17 : value null) reste celle de son auteur", () => {
  it("MA-1 ne réécrit pas l'objet ni la ligne d'une pièce effacée de MA-2", async () => {
    const r = await probe(async () => {
      await q("update public.app_state set value = null where key = 'file:aud-eigen-ma2'");
      return {
        objekt: await als(MA1, async () => (await q("update storage.objects set metadata='{\"boese\":1}' where bucket_id='kv-dateien' and name='file:aud-eigen-ma2' returning name")).length).catch(() => -1),
        kv: await als(MA1, async () => (await q("update public.app_state set value=$1 where key='file:aud-eigen-ma2' returning key", [BOESE])).length).catch(() => -1),
      };
    });
    expect(r).toEqual({ objekt: 0, kv: 0 });
  });
  it("fiche de paie effacée de MA-2 : MA-1 ne la réécrit pas", async () => {
    const r = await probe(async () => {
      await q("update public.app_state set value = null where key = 'file:aud-lohn-ma2'");
      return {
        objekt: await als(MA1, async () => (await q("update storage.objects set metadata='{\"boese\":1}' where bucket_id='kv-dateien' and name='file:aud-lohn-ma2' returning name")).length).catch(() => -1),
        kv: await als(MA1, async () => (await q("update public.app_state set value=$1 where key='file:aud-lohn-ma2' returning key", [BOESE])).length).catch(() => -1),
      };
    });
    expect(r).toEqual({ objekt: 0, kv: 0 });
  });
});

describe("A4 · QM « sieht alles, nur lesend » : n'écrase ni pièce ni LN au serveur", () => {
  it("qm : ni objet ni ligne file:* d'autrui, ni state:ln, ni state:anschlaege", async () => {
    await q("insert into public.app_state (key,value,version) values ('state:ln','{}',1),('state:anschlaege','[]',1) on conflict (key) do nothing");
    const r = {
      dateiObjekt: await ueberschreibt(KONTO.qm, "file:aud-buero"),
      // doku-d123 D-4 : la garde KV refuse par 42501 (probe -> -1) ; « pas réécrit » = 0.
      dateiKv: Math.max(0, await ueberschreibtKv(KONTO.qm, "file:aud-buero")),
      ln: await probe(() => als(KONTO.qm, async () => (await q("update public.app_state set value='{\"x\":1}', version=version+1 where key='state:ln' returning key")).length)),
      brett: await probe(() => als(KONTO.qm, async () => (await q("update public.app_state set value='[1]', version=version+1 where key='state:anschlaege' returning key")).length)),
    };
    expect(r).toEqual({ dateiObjekt: 0, dateiKv: 0, ln: 0, brett: 0 });
  });
});

describe("A5 · écraser la pièce d'un AUTRE écran (preuve : scan de LN, PDF bureau) — mesure par rôle", () => {
  it("relevé : qui écrase file:aud-ln-scan (désigné par state:ln) et file:aud-buero", async () => {
    await q("insert into public.app_state (key,value,version) values ('state:ln',$1,1) on conflict (key) do update set value=excluded.value", [JSON.stringify({ "02.11-08.11.26|0|1": { st: "geprueft", fileId: "aud-ln-scan", wer: "Bert Probe" } })]);
    await q("insert into public.app_state (key,value,version) values ('file:aud-ln-scan',$1,1) on conflict do nothing", [WERT]);
    await q("insert into storage.objects (bucket_id,name) values ('kv-dateien','file:aud-ln-scan') on conflict do nothing");
    const M = {};
    for (const d of ALLE_PROFILE) M[d] = { ln: await ueberschreibt(KONTO[d], "file:aud-ln-scan"), buero: await ueberschreibt(KONTO[d], "file:aud-buero") };
    M.MA1 = { ln: await ueberschreibt(MA1, "file:aud-ln-scan"), buero: await ueberschreibt(MA1, "file:aud-buero") };
    console.log("A5", JSON.stringify(M));
    // Attendu (esprit Wortlaut : une preuve vérifiée ne change plus) : seuls les rôles qui gèrent le LN réécrivent le scan.
    const LN_ROLLEN = ["master", "chefin", "lnb"];
    const fremd = Object.entries(M).filter(([d, r]) => r.ln === 1 && !LN_ROLLEN.includes(d)).map(([d]) => d);
    expect(fremd).toEqual([]);
  });
});

describe("D-4 (doku-d123) · témoins : ce qui doit encore passer", () => {
  const neu = async (sub, key) => probe(() => als(sub, async () => {
    await q("insert into public.app_state (key,value,version) values ($1,$2,1)", [key, WERT]);
    await q("insert into storage.objects (bucket_id,name) values ('kv-dateien',$1)", [key]);
    return {
      kv: (await q("update public.app_state set value=$2, version=version+1 where key=$1 returning key", [key, BOESE])).length,
      objekt: (await q("update storage.objects set metadata='{\"neu\":1}' where bucket_id='kv-dateien' and name=$1 returning name", [key])).length,
    };
  }));
  it("un profil bureau dépose une pièce neuve puis la réécrit (il en est l'auteur)", async () => {
    expect(await neu(KONTO.fuhrpark, "file:d4-fuhrpark-neu")).toEqual({ kv: 1, objekt: 1 });
  });
  it("Vollzugriff (chefin) réécrit la pièce d'autrui (objet et KV)", async () => {
    expect({ objekt: await ueberschreibt(KONTO.chefin, "file:aud-buero"), kv: await ueberschreibtKv(KONTO.chefin, "file:aud-buero") }).toEqual({ objekt: 1, kv: 1 });
  });
  // VERDICT C 20261106T212636Z : vider est jugé (porte nommée), remplir une clé vidée aussi.
  const leeren = (sub, key) => probe(() => als(sub, async () => ({
    kv: (await q("update public.app_state set value=null, version=version+1 where key=$1 returning key", [key])).length,
    objekt: (await q("update storage.objects set metadata='{\"leer\":1}' where bucket_id='kv-dateien' and name=$1 returning name", [key])).length,
  })).catch(() => ({ kv: -1, objekt: -1 })));
  it("porte nommée schreiben.verwaltung (verwaltung) : vider la pièce d'autrui, puis le miroir du bucket", async () => {
    expect(await leeren(KONTO.verwaltung, "file:aud-buero")).toEqual({ kv: 1, objekt: 1 });
  });
  it("porte nommée lohn.write (lohn) : vider une Lohnabrechnung ; mais pas une pièce hors paie", async () => {
    expect(await leeren(KONTO.lohn, "file:aud-lohn-ma2")).toEqual({ kv: 1, objekt: 1 });
    expect((await leeren(KONTO.lohn, "file:aud-buero")).kv).toBeLessThan(1);
  });
  it("sans porte (fuhrpark) : vider la pièce d'autrui est refusé", async () => {
    expect((await leeren(KONTO.fuhrpark, "file:aud-buero")).kv).toBeLessThan(1);
  });
  it("clé vidée : ni fuhrpark ni verwaltung n'y remettent une valeur (objet et KV) ; Vollzugriff oui", async () => {
    const r = {};
    for (const d of ["fuhrpark", "verwaltung", "chefin"]) {
      r[d] = await probe(async () => {
        await q("update public.app_state set value=null where key='file:aud-buero'");
        const objekt = await als(KONTO[d], async () => (await q("update storage.objects set metadata='{\"boese\":1}' where bucket_id='kv-dateien' and name='file:aud-buero' returning name")).length);
        await db.exec("savepoint s");
        let kv;
        try { kv = await als(KONTO[d], async () => (await q("update public.app_state set value=$1, version=version+1 where key='file:aud-buero' returning key", [BOESE])).length); }
        catch { kv = 0; await db.exec("rollback to savepoint s"); }
        return { objekt, kv };
      });
    }
    // verwaltung peut vider (porte), donc écrire l'objet d'une ligne vidée (miroir) ; jamais la ligne KV.
    expect(r).toEqual({ fuhrpark: { objekt: 0, kv: 0 }, verwaltung: { objekt: 1, kv: 0 }, chefin: { objekt: 1, kv: 1 } });
  });
  it("renvoyer la MÊME valeur (reprise d'un envoi) passe pour un non-auteur", async () => {
    expect(await probe(() => als(KONTO.fuhrpark, async () => (await q("update public.app_state set value=$1, version=version+1 where key='file:aud-buero' returning key", [WERT])).length))).toBe(1);
  });
  it("le non-auteur ne réécrit pas la pièce neuve d'un AUTRE profil bureau (objet et KV)", async () => {
    await db.exec("begin");
    try {
      await als(KONTO.material, async () => {
        await q("insert into public.app_state (key,value,version) values ('file:d4-material',$1,1)", [WERT]);
        await q("insert into storage.objects (bucket_id,name) values ('kv-dateien','file:d4-material')");
      });
      const da = (await q("select count(*)::int n from public.app_state_ma_dateiautor where key='file:d4-material'"))[0].n;
      const objekt = await als(KONTO.fuhrpark, async () => (await q("update storage.objects set metadata='{\"boese\":1}' where bucket_id='kv-dateien' and name='file:d4-material' returning name")).length);
      await db.exec("savepoint s");
      let kv;
      try { kv = await als(KONTO.fuhrpark, async () => (await q("update public.app_state set value=$1, version=version+1 where key='file:d4-material' returning key", [BOESE])).length); }
      catch { kv = 0; await db.exec("rollback to savepoint s"); }
      expect({ da, objekt, kv }).toEqual({ da: 1, objekt: 0, kv: 0 });
    } finally { await db.exec("rollback"); }
  });
});

// Bloc A6 de C.aud-doku (coord/audit-dokumente, après le VERDICT 20261106T212636Z), repris ; seuls les gestes passent sous savepoint (artefact 42501, cf. VERDICT C sur A4).
describe("A6 · relecture D-4 : vider puis réécrire (deux gestes) ne contourne pas la garde", () => {
  for (const d of ["fuhrpark", "qm", "statistiker"]) {
    it(`${d} : null puis valeur fausse sur le scan LN geprüft d'autrui → refusé, et le vider seul aussi`, async () => {
      await q("insert into public.app_state (key,value,version) values ('file:aud-ln-scan2',$1,1) on conflict do nothing", [WERT]);
      await q("insert into storage.objects (bucket_id,name) values ('kv-dateien','file:aud-ln-scan2') on conflict do nothing");
      const r = await probe(() => als(KONTO[d], async () => {
        let leer, neu, obj;   // F22b : valeurs initiales jamais lues
        // doku-d123 : chaque geste sous un savepoint (un refus 42501 n'avorte plus la suite) ;
        // « neu » est joué sur la ligne VIDÉE (la vidange est forcée hors session, puis rétablie).
        const geste = async (sql, p) => { await db.exec("savepoint g"); try { const n = (await q(sql, p)).length; await db.exec("release savepoint g"); return n; } catch { await db.exec("rollback to savepoint g"); return 0; } };
        leer = await geste("update public.app_state set value=null, version=version+1 where key='file:aud-ln-scan2' returning key");
        const claims = (await q("select current_setting('request.jwt.claims', true) c"))[0].c;
        await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)");
        await q("update public.app_state set value=null where key='file:aud-ln-scan2'");
        await q("select set_config('request.jwt.claims', $1, false)", [claims]); await db.exec("set role authenticated");
        neu = await geste("update public.app_state set value=$1, version=version+1 where key='file:aud-ln-scan2' returning key", [BOESE]);
        obj = await geste("update storage.objects set metadata='{\"boese\":1}' where bucket_id='kv-dateien' and name='file:aud-ln-scan2' returning name");
        return { leer, neu, obj };
      }));
      expect(r).toEqual({ leer: 0, neu: 0, obj: 0 });
    });
  }
});
