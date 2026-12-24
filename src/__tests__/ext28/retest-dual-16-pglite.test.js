// ============================================================
//  S1 (29.10.2026, K3-STORAGE, #36 6489932017) — LE RETEST `dual` CONTRE
//  PGLITE : scripts/w4-storage/retest-dual.mjs, 16 rôles, sur les VRAIES
//  policies (app_state, bucket kv-dateien, kv_dateien_stand, B1) et une
//  doublure Storage. Ce que le Deploy-Agent lancera sur Staging doit être
//  VERT ici d'abord, et rougir dès qu'un droit ou une parité se casse.
//   ① dual : pour les 16 rôles, KV = Objekt = Hash après chaque écriture
//      acceptée ; une écriture refusée au KV est refusée au bucket ; DELETE
//      non pour tous ; lecture par l'enveloppe = valeur écrite ; le retour
//      (kv) relit la même valeur sans un seul appel Storage ; la clé finit
//      à null par le chemin de l'application et le stand le dit.
//   ② kv (le retour, ou avant le schalter) : rien n'atteint le bucket.
//   ③ mutations : un bucket qui accepte ce que le KV refuse, un objet qui ne
//      porte pas l'empreinte du KV, un DELETE qui passe → ROUGE.
//   ④ kontenLesen : un compte par rôle depuis .env.staging.users, jamais
//      le mot de passe dans le rapport.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ALLE_PROFILE } from "../../lib/roles.js";
import { retest, retestRolle, kontenLesen, schluessel, ROLLEN, sha256, ERLAUBTE_REFS, refErlaubt } from "../../../scripts/w4-storage/retest-dual.mjs";

const BUCKET_MIG = "20261027030000_dateien_storage_bucket.sql";
const B1_MIG = "20261030360100_r355_dateien_bucket_ma_schreibregel.sql";
const U = (i) => `00000000-0000-4000-8000-0000000e29${String(i).padStart(2, "0")}`;
const KONTO = Object.fromEntries(ROLLEN.map((d, i) => [d, U(i)]));

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = (e) => { const f = new Error(String(e && e.message || e)); f.status = /permission denied|policy|violates row-level/i.test(f.message) ? 42501 : 500; return f; };

// Le contenu des objets (storage.objects n'a pas de colonne de contenu).
const inhalt = new Map();
// La doublure du CDN (#36 6490580620, cache-sonde.mjs sur Staging) : une lecture
// SANS cacheNonce garde ce qu'elle a servi la première fois sous ce nom, même
// après une réécriture ; avec cacheNonce, elle va à l'origine.
const cdn = new Map();
const md5 = (s) => createHash("md5").update(s, "utf8").digest("hex");

/** La welt d'un rôle : la même forme que weltSupabase du script, sur PGlite. */
let token = 0;
const cdnUrl = new Map();                                  // url signée (son jeton) → texte : le CDN de Staging (§6.3)
function weltFuer(rolle, { bucketKaputt = false, objektFalsch = false, loeschenErlaubt = false, alterLesepfad = false, cdnJeToken = false } = {}) {
  const sub = KONTO[rolle];
  const zaehler = { upload: 0, sign: 0, holen: 0 };
  const speicher = {
    async get(key) {
      const r = await als(sub, () => q("select value, version from public.app_state where key = $1", [key]));
      return r.length ? { value: r[0].value, version: r[0].version, da: true } : null;
    },
    async getViele(keys) {
      const r = await als(sub, () => q("select key, value, version from public.app_state where key = any($1)", [keys]));
      const a = {}; for (const z of r) a[z.key] = { value: z.value, version: z.version, da: true }; return a;
    },
    async set(key, value, erwartung) {
      try {
        if (erwartung && erwartung.da && erwartung.v != null) {
          const r = await als(sub, () => q("update public.app_state set value = $2, version = $3, updated_at = now() where key = $1 and version = $4 returning version", [key, value, erwartung.v + 1, erwartung.v]));
          if (!r.length) { const f = new Error("Kollision oder nurLesen: " + key); f.status = 42501; throw f; }
          return { version: r[0].version };
        }
        const r = await als(sub, () => q("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now()) returning version", [key, value]));
        return { version: r[0].version };
      } catch (e) { throw e.status ? e : fehler(e); }
    },
  };
  const objektSchreiben = async (name, text) => {
    try {
      const da = await q("select 1 from storage.objects where bucket_id = 'kv-dateien' and name = $1", [name]);
      const r = da.length
        ? await als(sub, () => q("update storage.objects set metadata = '{\"n\":1}' where bucket_id = 'kv-dateien' and name = $1 returning name", [name]))
        : await als(sub, () => q("insert into storage.objects (bucket_id, name) values ('kv-dateien', $1) returning name", [name]));
      if (!r.length) return "refus";
      inhalt.set(name, objektFalsch ? text + " " : text);
      return "ja";
    } catch { return "refus"; }
  };
  const bucket = {
    async upload(name, blob) {
      zaehler.upload += 1;
      if (bucketKaputt) return { error: new Error("503") };
      const r = await objektSchreiben(name, await blob.text());
      return { error: r === "ja" ? null : new Error("new row violates row-level security policy") };
    },
    async createSignedUrls(names) {
      zaehler.sign += 1;
      const sichtbar = new Set((await als(sub, () => q("select name from storage.objects where bucket_id = 'kv-dateien' and name = any($1)", [names]))).map((z) => z.name));
      if (bucketKaputt && cdnJeToken) return { data: null, error: new Error("503") };
      return { data: names.map((p) => ({ path: p, signedUrl: sichtbar.has(p) ? "https://s/" + encodeURIComponent(p) + (cdnJeToken ? "?token=" + (++token) : "") : null })), error: null };
    },
  };
  return {
    speicher, bucket, zaehler,
    stand: async (keys) => {
      const r = await als(sub, () => q("select key, version, sha256 from public.kv_dateien_stand where key = any($1)", [keys]));
      const a = {}; for (const z of r) a[z.key] = { version: z.version, sha256: z.sha256 || null }; return a;
    },
    holen: async (url) => {
      zaehler.holen += 1;
      const p = decodeURIComponent(url.slice(10).replace(/\?.*$/, ""));
      if (cdnJeToken) {                                    // le CDN garde sous l'URL signée ; un jeton neuf va à l'origine
        if (!cdnUrl.has(url)) { if (!inhalt.has(p)) return null; cdnUrl.set(url, inhalt.get(p)); }
        return cdnUrl.get(url);
      }
      return inhalt.has(p) ? inhalt.get(p) : null;
    },
    objektLesen: async (name, sha) => {
      const r = await als(sub, () => q("select name from storage.objects where bucket_id = 'kv-dateien' and name = $1", [name]));
      if (!r.length || !inhalt.has(name)) return null;
      if (alterLesepfad || !sha) {                       // l'ancien chemin : `download` sans cacheNonce → le CDN
        if (!cdn.has(name)) cdn.set(name, inhalt.get(name));
        return cdn.get(name);
      }
      return inhalt.get(name);                            // cacheNonce : l'origine
    },
    objektUrsprung: async (name) => {
      const r = await als(sub, () => q("select name from storage.objects where bucket_id = 'kv-dateien' and name = $1", [name]));
      return r.length && inhalt.has(name) ? md5(inhalt.get(name)) : null;
    },
    objektSchreiben,
    objektLoeschen: async (name) => {
      if (loeschenErlaubt) { await q("delete from storage.objects where bucket_id = 'kv-dateien' and name = $1", [name]); inhalt.delete(name); return "ja"; }
      const r = await als(sub, () => q("delete from storage.objects where bucket_id = 'kv-dateien' and name = $1 returning name", [name]));
      if (r.length) inhalt.delete(name);
      return r.length ? "ja" : "nein";
    },
  };
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec(`
    create schema if not exists storage;
    create table storage.buckets (id text primary key, name text not null, public boolean default false,
      file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id),
      name text not null, owner uuid, metadata jsonb, unique (bucket_id, name));
    alter table storage.objects enable row level security;
    grant usage on schema storage to authenticated, anon, service_role;
    grant select, insert, update, delete on storage.objects to authenticated;
    grant all on storage.objects, storage.buckets to service_role;
  `);
  await spielen(db, BUCKET_MIG);
  expect(migrationsListe()).toContain(B1_MIG);
  await spielen(db, B1_MIG);            // B1 après le bucket : la fonction d'avant serait revenue (voir dateien-rechte-16-pglite)

  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1')");
  await q("insert into auth.users (id, email) values ($1, $2)", [KONTO.mitarbeiter, "mitarbeiter@e29.test"]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'ma-1', 'Anna Muster')", [KONTO.mitarbeiter, "mitarbeiter@e29.test"]);
  for (const d of ALLE_PROFILE) {
    await q("insert into auth.users (id, email) values ($1, $2)", [KONTO[d], d + "@e29.test"]);
    await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'dispo', $3, $3)", [KONTO[d], d + "@e29.test", d]);
  }
}, 120_000);

describe("S1 · retest-dual contre PGlite, 16 rôles", () => {
  let bericht;
  it("① dual : KV = Objekt = Hash, droits égaux des deux côtés, DELETE non, lecture et retour — vert pour les 16", async () => {
    bericht = await retest({ weltFuer: (r) => weltFuer(r), modus: "dual", lauf: "b1" });
    expect(bericht.rollen.map((r) => r.rolle)).toEqual(ROLLEN);
    for (const r of bericht.rollen) expect(r.befunde, r.rolle).toEqual([]);
    expect(bericht.gruen).toBe(true);
    const z = bericht.zusammenfassung;
    expect(z).toMatchObject({ rollen: 16, gruen: 16, paritaetVerletzt: 0, loeschenMoeglich: 0, rueckwegAbweichend: 0 });
    // le KV et le bucket ne disent pas la même chose pour rien : des rôles écrivent, d'autres non
    expect(z.schreibendeRollen).toBeGreaterThan(0);
    expect(z.schreibendeRollen + z.verweigerteRollen).toBe(16);
    for (const r of bericht.rollen.filter((x) => x.kv.schreiben1 === "ja")) {
      expect(r).toMatchObject({ objekt: { schreiben1: "da", schreiben2: "da" }, ursprung: { schreiben1: "gleich", schreiben2: "gleich" },
        paritaet: { schreiben1: true, schreiben2: true },
        lesen: "gleich", lesenViele: "gleich", loeschenObjekt: "nein", rueckweg: { gleich: true, storageAufrufe: 0, bucketAufrufe: 0 }, abschluss: "null" });
      expect(r.status.abgelegt).toBe(2);      // deux dépôts par l'enveloppe, en dual
    }
    for (const r of bericht.rollen.filter((x) => x.kv.schreiben1 !== "ja")) {
      expect(r.kv.schreiben1, r.rolle).toBe("refus");
      expect(r.objekt.schreiben1, r.rolle).toBe("refus");
      expect(r.paritaet.schreiben1, r.rolle).toBe(true);
    }
    // rien ne s'imprime qui ne doive pas : ni valeur, ni e-mail, ni clé en clair
    const text = JSON.stringify(bericht);
    expect(text).not.toMatch(/retest-dual [a-z]+ [12]/);
    expect(text).not.toMatch(/@e29\.test/);
    expect(text).not.toMatch(/file:retest-dual-/);
  }, 120_000);

  it("B1 : le mitarbeiter écrit SA nouvelle clé file: et le bucket suit ; la clé d'un autre compte lui est refusée des deux côtés", async () => {
    const ma = bericht.rollen.find((r) => r.rolle === "mitarbeiter");
    expect(ma.kv.schreiben1).toBe("ja");
    expect(ma.objekt.schreiben2).toBe("da");
    // une clé de qm AVEC contenu (--behalten) : pas la sienne → KV non (trg_15), bucket non (kv_dateien_ma_urteil).
    // (Une ligne remise à null compte comme « neue Datei » : le MA peut la recréer, des deux côtés pareil.)
    const qm = await retestRolle("qm", weltFuer("qm"), { modus: "dual", lauf: "b2", behalten: true });
    expect(qm.gruen).toBe(true);
    const key = schluessel("file", "qm", "b2");
    const w = weltFuer("mitarbeiter");
    let kv = "ja"; try { const z = await w.speicher.get(key, true); await w.speicher.set(key, "\"x\"", z ? { da: true, v: z.version } : { da: false }); } catch { kv = "refus"; }
    const obj = await w.objektSchreiben(key, "x");
    expect([kv, obj]).toEqual(["refus", "refus"]);
  });

  it("② kv : même passage, aucun appel au bucket, pas d'objet déposé ; le stand suit le KV", async () => {
    const vorher = inhalt.size;
    const b = await retest({ weltFuer: (r) => weltFuer(r), modus: "kv", lauf: "kv" });
    expect(b.gruen).toBe(true);
    for (const r of b.rollen.filter((x) => x.kv.schreiben1 === "ja")) {
      expect(r.objekt.schreiben1).toBe("fehlt");
      expect(r.paritaet.schreiben1).toBe(true);        // en kv : KV = stand suffit
      expect(r.status.abgelegt).toBe(0);
    }
    expect(inhalt.size).toBe(vorher);
    expect(b.zusammenfassung.rueckwegAbweichend).toBe(0);
  }, 120_000);

  it("③ mutations : bucket en panne → objet manquant, rouge ; objet sans l'empreinte du KV → rouge ; DELETE qui passe → rouge", async () => {
    const panne = await retestRolle("master", weltFuer("master", { bucketKaputt: true }), { modus: "dual", lauf: "m1" });
    expect(panne.gruen).toBe(false);
    expect(panne.objekt.schreiben1).toBe("fehlt");
    expect(panne.befunde.join(" ")).toMatch(/nicht gleich/);

    const falsch = await retestRolle("master", weltFuer("master", { objektFalsch: true }), { modus: "dual", lauf: "m2" });
    expect(falsch.gruen).toBe(false);
    expect(falsch.paritaet.schreiben1).toBe(false);

    const del = await retestRolle("master", weltFuer("master", { loeschenErlaubt: true }), { modus: "dual", lauf: "m3" });
    expect(del.gruen).toBe(false);
    expect(del.loeschenObjekt).toBe("JA");
  }, 60_000);

  it("③ l'ancien chemin de lecture (download sans cacheNonce, le CDN) : schreiben2 relit l'objet d'avant → rouge ; le chemin d'origine : vert", async () => {
    // Le Befund du Deploy-Agent (#36 6490567720) : KV et stand ont la nouvelle empreinte, l'objet relu porte l'ancienne.
    const alt = await retestRolle("master", weltFuer("master", { alterLesepfad: true }), { modus: "dual", lauf: "cdn1" });
    expect(alt.paritaet.schreiben1).toBe(true);              // première lecture : le CDN n'a rien
    expect(alt.paritaet.schreiben2).toBe(false);             // réécriture : l'ancien objet
    expect(alt.ursprung.schreiben2).toBe("gleich");          // l'origine, elle, est juste
    expect(alt.gruen).toBe(false);
    const neu = await retestRolle("master", weltFuer("master"), { modus: "dual", lauf: "cdn2" });
    expect(neu).toMatchObject({ paritaet: { schreiben1: true, schreiben2: true }, ursprung: { schreiben1: "gleich", schreiben2: "gleich" }, gruen: true });
  });

  it("③ mutation : un bucket qui accepte ce que le KV refuse → rouge (parité des droits)", async () => {
    const w = weltFuer("qm");
    const verweigert = { ...w, speicher: { ...w.speicher, set: async () => { const f = new Error("permission denied"); f.status = 42501; throw f; } },
      objektSchreiben: async () => "ja" };
    const r = await retestRolle("qm", verweigert, { modus: "dual", lauf: "m4" });
    expect(r.kv.schreiben1).toBe("refus");
    expect(r.objekt.schreiben1).toBe("JA (obwohl KV nein)");
    expect(r.gruen).toBe(false);
    expect(r.befunde.join(" ")).toMatch(/Bucket nimmt an/);
    // et le même refus des deux côtés est VERT : la parité des droits, pas le succès
    const beide = { ...verweigert, objektSchreiben: async () => "refus" };
    const g = await retestRolle("qm", beide, { modus: "dual", lauf: "m5" });
    expect(g).toMatchObject({ kv: { schreiben1: "refus" }, objekt: { schreiben1: "refus" }, paritaet: { schreiben1: true }, gruen: true });
  });

  it("⑤ storage (S2 §6.2 Schritt 5) : CDN par jeton ; lecture par le bucket, un second poste lit le nouveau contenu — vert pour les 16", async () => {
    const b = await retest({ weltFuer: (r) => weltFuer(r, { cdnJeToken: true }), modus: "storage", lauf: "st1" });
    for (const r of b.rollen) expect(r.befunde, r.rolle).toEqual([]);
    expect(b.gruen).toBe(true);
    const schreibende = b.rollen.filter((x) => x.kv.schreiben1 === "ja");
    expect(schreibende.length).toBeGreaterThan(0);
    for (const r of schreibende) {
      expect(r.fremd, r.rolle).toEqual({ schreiben1: "gleich", schreiben2: "gleich" });
      expect(r.status.ausKv, r.rolle).toBe(0);
      expect(r.stumm, r.rolle).toBe("aus der Basis");
      expect(r.fremdStatus, r.rolle).toMatchObject({ ausKv: 0, ausBucket: 2, signierRunden: 2 });   // l'empreinte a changé → une signature neuve
      expect(r.rueckweg, r.rolle).toMatchObject({ gleich: true, storageAufrufe: 0, bucketAufrufe: 0 });
    }
  }, 120_000);

  it("⑤ mutations storage : le chemin de lecture de 3.5.5 (URL reprise du cache) → le second poste retombe au KV → rouge ; bucket en panne → rouge", async () => {
    const { execFileSync } = await import("node:child_process");
    const os = await import("node:os");
    const path = await import("node:path");
    const { pathToFileURL } = await import("node:url");
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ext28-retest-355-"));
    const f = path.join(dir, "dateienSpeicher-355.js");
    fs.writeFileSync(f, execFileSync("git", ["show", "de20c45fb:src/lib/dateienSpeicher.js"], { encoding: "utf8" }));
    const alt = await import(pathToFileURL(f).href);
    const r355 = await retestRolle("master", weltFuer("master", { cdnJeToken: true }), { modus: "storage", lauf: "st355", anbinden: alt.dateienAnbinden });
    expect(r355.befunde.join(" | ")).toMatch(/zweites Gerät : nicht aus dem Bucket/);
    expect(r355.fremd).toEqual({ schreiben1: "gleich", schreiben2: "gleich" });       // jamais de contenu faux : l'empreinte renvoie au KV
    expect(r355.fremdStatus.ausKv).toBe(1);
    const kaputt = await retestRolle("master", weltFuer("master", { cdnJeToken: true, bucketKaputt: true }), { modus: "storage", lauf: "st503" });
    expect(kaputt.befunde.join(" | ")).toMatch(/nicht aus dem Bucket|Objekt/);
    expect(kaputt.gruen).toBe(false);
    expect(r355.befunde.join(" | ")).toMatch(/Speicher stumm : wartet/);   // l'ancien code attend sans fin
  }, 120_000);

  it("④ kontenLesen : un compte par rôle, étiquette rôle/sous-rôle ou rôle seul ; commentaires ignorés", () => {
    const k = kontenLesen([
      "# e-mail  rôle/sous-rôle  mot de passe",
      "a@x.test   disposition/master   geheim1",
      "b@x.test   disposition/master   geheim2",       // le second master est ignoré
      "c@x.test   mitarbeiter          geheim3",
      "d@x.test   disposition/qm       geheim4",
      "e@x.test   unbekannt/rolle      geheim5",
      "kaputt",
    ].join("\n"));
    expect(Object.keys(k).sort()).toEqual(["master", "mitarbeiter", "qm"]);
    expect(k.master).toEqual({ email: "a@x.test", passwort: "geheim1" });
  });

  it("le script n'admet que Staging (Erlaubnisliste, #36 6490356555) et n'imprime jamais de secret", () => {
    expect(ERLAUBTE_REFS).toEqual(["sbiwnyrmfroabvnbjslj"]);
    expect(refErlaubt("sbiwnyrmfroabvnbjslj")).toBe(true);
    expect(refErlaubt("uvtruhrykxkvjutbzkup")).toBe(false);      // la production
    expect(refErlaubt("")).toBe(false);
    expect(refErlaubt("autre")).toBe(false);
    const src = fs.readFileSync("scripts/w4-storage/retest-dual.mjs", "utf8");
    expect(src).toMatch(/if \(!refErlaubt\(ref\)\) \{ console\.error\(".*?"\); process\.exit\(2\); \}/);
    expect(src).not.toMatch(/uvtruhrykxkvjutbzkup/);                 // la ref de production n'est même plus nommée
    expect(src).toMatch(/process\.env\.SUPABASE_ANON_KEY/);
    expect(src).not.toMatch(/console\.log\([^)]*(passwort|anonKey|email)/i);
    expect(sha256("x")).toHaveLength(64);
  });
});
