// ============================================================
//  EXT-28 · D2 (K3-D2, 29.10.2026, #20 6491415913) — UN DOCUMENT ET SA CHAÎNE
//  PAR LA TABLE, DERRIÈRE read_from["kvs:dokumente"] (Standard kv).
//  Migration 20261031021000_ext28_d2_dokument_schalter.sql.
//
//   ① Standard kv : sans interrupteur, la fiche vient du KV, même quand le
//     miroir est allumé et qu'une ligne du miroir est restée en arrière
//     (sur 20261031010100 : la ligne périmée se servait → rouge).
//   ② tables : la ligne du miroir ; repli sur le KV si une erreur de miroir
//     est notée depuis la quittance, si le miroir est éteint, si la fiche y
//     manque (sur 010100 : la ligne périmée malgré l'erreur → rouge).
//   ③ dual : le KV fait foi, l'écart se note UNE fois (kv_lese_abweichungen,
//     sans valeur) ; aucune note quand tout est égal.
//   ④ 16 rôles × chaque fiche × kv | dual | tables = ce que chaque compte lit
//     aujourd'hui (KV sous sa RLS, sinon sa part) ; la part jamais au miroir.
//   ⑤ dokument_kette_lesen : 16 rôles × chaque racine × 3 modes = la chaîne
//     que objekt.js#versionsKette tire de la lecture d'aujourd'hui.
//   ⑥ bords et Rückweg : demo, anon, rien n'est écrit au KV, l'interrupteur
//     retiré → kv.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ALLE_PROFILE } from "../../lib/roles.js";
import { versionsKette } from "../../lib/dokument/objekt.js";

const NEU = "20261031021000_ext28_d2_dokument_schalter.sql";
const ROLLEN = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "qm", "mitarbeiter"];
const U = (i) => `00000000-0000-4000-8000-0000000d21${String(i).padStart(2, "0")}`;
const KONTO = Object.fromEntries(ROLLEN.map((d, i) => [d, U(i)]));
const MODI = ["kv", "dual", "tables"];

const fiche = (id, extra = {}) => ({
  id, wurzel: id, vorgaenger: null, version: 1, modellVersion: 1, vorlage: "LNW-FWD", vorlageVersion: "1",
  akte: null, baustelle: "2026-10-26|0", sids: [], zeitraum: { von: "2026-10-26", bis: "2026-10-26", woche: "2026-W44" },
  felder: { anr: { wert: "A-1" } }, tabellen: null, zuErgaenzen: [], zustand: "Entwurf",
  erstelltAm: "2026-10-26T08:00:00Z", erstelltVon: "Probe", geaendertAm: "2026-10-26T08:00:00Z",
  ausgabe: null, rueckgabe: null, verlauf: [], ...extra,
});
const DOKS = [
  fiche("dok-k-a"),
  fiche("dok-k-a2", { wurzel: "dok-k-a", vorgaenger: "dok-k-a", version: 2, zustand: "unterschrieben",
    unterschriften: [{ zone: "z1", name: "Probe", bild: "data:image/png;base64,iVBORw0KGgo=" }] }),
  fiche("dok-k-b", { felder: { anr: { wert: "A-3" }, lnNr: { wert: "7" } } }),
  fiche("dok-k-c", { wurzel: "" }),                                   // (wurzel || id) = id, comme le client
];
const DEMO_DOKS = [fiche("dok-k-demo")];
const IDS = [...DOKS.map((d) => d.id), "dok-k-gibts-nicht"];
const WURZELN = ["dok-k-a", "dok-k-b", "dok-k-c", "dok-k-a2", "dok-k-gibts-nicht"];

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
const lesen = (sub, id, demo = false) => als(sub, async () =>
  (await q("select public.dokument_lesen($1, $2) r", [id, demo]))[0].r);
const ketteLesen = (sub, w, demo = false) => als(sub, async () =>
  (await q("select public.dokument_kette_lesen($1, $2) r", [w, demo]))[0].r);

async function modus(m) {
  if (m == null) { await q("delete from public.app_config where key = 'read_from'"); return; }
  await q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object('kvs:dokumente', $1::text))
           on conflict (key) do update set value = excluded.value`, [m]);
}
const spiegel = (an) => q(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify({ dokumente: an ? "an" : "aus" })]);

// Ce que ce compte lit AUJOURD'HUI : la ligne KV sous sa RLS, sinon sa part.
async function heuteListe(sub, key = "state:dokumente") {
  return als(sub, async () => {
    const z = await q("select value, version from public.app_state where key = $1", [key]);
    if (z.length) return { liste: JSON.parse(z[0].value), version: Number(z[0].version) };
    const e = (await q("select public.app_state_eigen_lesen($1) e", [key]))[0].e;
    return e ? { liste: JSON.parse(e.value), version: Number(e.version) } : { liste: null, version: null };
  });
}
async function heute(sub, id, key) {
  const { liste, version } = await heuteListe(sub, key);
  if (!Array.isArray(liste)) return { da: false };
  const d = liste.find((x) => x && x.id === id);
  return d ? { da: true, dokument: d, version } : { da: false };
}
const kern = (r) => (r && r.da ? { da: true, dokument: r.dokument, version: Number(r.version) } : { da: false });
const ids = (kette) => versionsKette(kette || [], kette && kette[0] ? (kette[0].wurzel || kette[0].id) : "").map((d) => d.id);
async function heuteKette(sub, w) {
  const { liste } = await heuteListe(sub);
  return versionsKette(Array.isArray(liste) ? liste : [], w).map((d) => d.id);
}
const abweichungen = async () => (await q("select schluessel, kv_version, art from public.kv_lese_abweichungen where domaene = 'dokumente' order by id"));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1')");
  await q("insert into auth.users (id, email) values ($1, 'ma@d21.test')", [KONTO.mitarbeiter]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@d21.test', 'mitarbeiter', 'ma-1', 'Anna Muster')",
    [KONTO.mitarbeiter]);
  for (const d of ALLE_PROFILE) {
    await q("insert into auth.users (id, email) values ($1, $2)", [KONTO[d], d + "@d21.test"]);
    await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'dispo', $3, $3)", [KONTO[d], d + "@d21.test", d]);
  }
  await spiegel(true);
  await q("insert into public.app_state (key, value, version) values ('state:dokumente', $1, 7), ('demo:state:dokumente', $2, 3)",
    [JSON.stringify(DOKS), JSON.stringify(DEMO_DOKS)]);
  await q("select public.kv_spiegel_angleichen('dokumente', true)");
  await q("update public.kv_lese_quellen set quittiert_am = now() where domaene = 'dokumente'");
}, 600000);
afterAll(async () => { if (db) await db.close(); });

// Une ligne du miroir restée en arrière (ce que laisse une exception attrapée par kvs_dokumente).
async function mitVeraltetemSpiegel(fn, { fehler = false } = {}) {
  await db.exec("begin");
  try {
    await q(`update public.ausgangsdokumente set daten = jsonb_set(daten, '{zustand}', '"VERALTET"') where id = 'dok-k-a2'`);
    if (fehler) {
      await q(`insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
               values ('dokumente', 'state:dokumente', 7, left(md5('dok-k-a2'), 12), 'XX000', 'probe')`);
    }
    return await fn();
  } finally { await db.exec("rollback"); }
}

describe("EXT-28 D2 · ① Standard kv", () => {
  it("la migration est là et rejouable", async () => {
    expect(migrationsListe()).toContain(NEU);
    await spielen(db, NEU);
    expect((await q("select count(*)::int n from public.ausgangsdokumente where id like 'dok-k-%'"))[0].n).toBe(4);
    expect(await q("select 1 from public.kv_spiegel_fehler where domaene = 'dokumente'")).toEqual([]);
  });

  it("sans interrupteur, miroir allumé et périmé : la fiche du KV, quelle kv", async () => {
    await modus(null);
    await mitVeraltetemSpiegel(async () => {
      const r = await lesen(KONTO.master, "dok-k-a2");
      expect(r.quelle).toBe("kv");
      expect(r.dokument).toEqual(DOKS[1]);
      const k = await ketteLesen(KONTO.master, "dok-k-a");
      expect(k.quelle).toBe("kv");
      expect(k.kette).toEqual([DOKS[0], DOKS[1]]);
    });
  });
});

describe("EXT-28 D2 · ② tables", () => {
  it("miroir sain : la ligne du miroir, égale au KV", async () => {
    await modus("tables");
    for (const id of DOKS.map((d) => d.id)) {
      const r = await lesen(KONTO.master, id);
      expect(r.quelle, id).toBe("spiegel");
      expect(kern(r)).toEqual(await heute(KONTO.master, id));
    }
    const k = await ketteLesen(KONTO.master, "dok-k-a");
    expect(k.quelle).toBe("spiegel");
    expect(ids(k.kette)).toEqual(["dok-k-a", "dok-k-a2"]);
  });

  it("erreur de miroir depuis la quittance : repli sur le KV, jamais la ligne périmée", async () => {
    await modus("tables");
    await mitVeraltetemSpiegel(async () => {
      const r = await lesen(KONTO.master, "dok-k-a2");
      expect(r).toMatchObject({ quelle: "kv", abweichung: "spiegel_fehler" });
      expect(r.dokument).toEqual(DOKS[1]);
      const k = await ketteLesen(KONTO.master, "dok-k-a");
      expect(k).toMatchObject({ quelle: "kv", abweichung: "spiegel_fehler" });
      expect(k.kette).toEqual([DOKS[0], DOKS[1]]);
    }, { fehler: true });
  });

  it("une erreur AVANT la quittance ne bloque pas ; miroir éteint ou fiche absente → KV", async () => {
    await modus("tables");
    await db.exec("begin");
    try {
      await q(`insert into public.kv_spiegel_fehler (am, domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
               values (now() - interval '1 day', 'dokumente', 'state:dokumente', 6, 'x', 'XX000', 'alt')`);
      expect((await lesen(KONTO.master, "dok-k-b")).quelle).toBe("spiegel");
      await q("delete from public.ausgangsdokumente where id = 'dok-k-b'");
      expect(await lesen(KONTO.master, "dok-k-b")).toMatchObject({ da: true, quelle: "kv", abweichung: "fehlt", dokument: DOKS[2] });
      await spiegel(false);
      expect(await lesen(KONTO.master, "dok-k-a")).toMatchObject({ quelle: "kv", abweichung: "spiegel_aus", dokument: DOKS[0] });
      expect(await ketteLesen(KONTO.master, "dok-k-a")).toMatchObject({ quelle: "kv", abweichung: "spiegel_aus" });
    } finally { await db.exec("rollback"); }
  });
});

describe("EXT-28 D2 · ②bis tables, chaîne absente du miroir (PRÜFER-4 D2-K1, #36)", () => {
  it("sans erreur notée : la chaîne vient du KV, jamais une chaîne vide affirmée par le miroir", async () => {
    await modus("tables");
    await db.exec("begin");
    try {
      await q("delete from public.ausgangsdokumente where id in ('dok-k-a', 'dok-k-a2')");
      expect(await q("select 1 from public.kv_spiegel_fehler where domaene = 'dokumente'")).toEqual([]);
      for (const d of ROLLEN) {
        const k = await ketteLesen(KONTO[d], "dok-k-a");
        const soll = await heuteKette(KONTO[d], "dok-k-a");
        expect(versionsKette(k.kette || [], "dok-k-a").map((x) => x.id), d).toEqual(soll);
        expect(k.da, d).toBe(soll.length > 0);
      }
      expect(await ketteLesen(KONTO.master, "dok-k-a")).toMatchObject({ da: true, quelle: "kv", abweichung: "fehlt" });
      expect(await ketteLesen(KONTO.master, "dok-k-gibts-nicht")).toMatchObject({ da: false, quelle: "kv" });
    } finally { await db.exec("rollback"); }
  });
});

describe("EXT-28 D2 · ③ dual", () => {
  it("tout égal : le KV, abweichung keine, aucune note", async () => {
    await modus("dual");
    const vor = await abweichungen();
    for (const id of IDS) expect((await lesen(KONTO.master, id)).abweichung, id).toBe("keine");
    for (const w of WURZELN) expect((await ketteLesen(KONTO.master, w)).abweichung, w).toBe("keine");
    expect(await abweichungen()).toEqual(vor);
  });

  it("miroir périmé : le KV fait foi, l'écart se note une fois, sans valeur", async () => {
    await modus("dual");
    await mitVeraltetemSpiegel(async () => {
      const r = await lesen(KONTO.master, "dok-k-a2");
      expect(r).toMatchObject({ quelle: "kv", abweichung: "spiegel" });
      expect(r.dokument).toEqual(DOKS[1]);
      await lesen(KONTO.chefin, "dok-k-a2");
      const k = await ketteLesen(KONTO.master, "dok-k-a");
      expect(k).toMatchObject({ quelle: "kv", abweichung: "spiegel" });
      expect(k.kette).toEqual([DOKS[0], DOKS[1]]);
      expect(await abweichungen()).toEqual([
        { schluessel: "state:dokumente#dok-k-a2", kv_version: 7, art: "spiegel" },
        { schluessel: "state:dokumente#kette:dok-k-a", kv_version: 7, art: "spiegel" },
      ]);
    });
  });
});

describe("EXT-28 D2 · ④ 16 rôles × fiches × modes", () => {
  for (const m of MODI) {
    for (const d of ROLLEN) {
      it(`${m} · ${d} : chaque fiche comme sa lecture KV / sa part`, async () => {
        await modus(m);
        const eigen = (await als(KONTO[d], async () => q("select 1 from public.app_state where key = 'state:dokumente'"))).length === 0;
        for (const id of IDS) {
          const r = await lesen(KONTO[d], id);
          expect(kern(r), `${m} ${d} ${id}`).toEqual(await heute(KONTO[d], id));
          if (eigen) expect(["eigen", "verweigert"], `${m} ${d} ${id}`).toContain(r.quelle);
        }
      });
    }
  }

  it("la matrice n'est pas vide : la disposition lit au miroir, version comprise", async () => {
    await modus("tables");
    expect(await lesen(KONTO.master, "dok-k-a2")).toMatchObject({ da: true, version: 7, quelle: "spiegel" });
    expect((await lesen(KONTO.master, "dok-k-a2")).dokument).toEqual(DOKS[1]);   // non tronquée : la signature reste
  });
});

describe("EXT-28 D2 · ⑤ dokument_kette_lesen", () => {
  for (const m of MODI) {
    for (const d of ROLLEN) {
      it(`${m} · ${d} : chaque racine comme versionsKette de sa lecture`, async () => {
        await modus(m);
        for (const w of WURZELN) {
          const r = await ketteLesen(KONTO[d], w);
          const soll = await heuteKette(KONTO[d], w);
          expect(versionsKette(r.kette || [], w).map((x) => x.id), `${m} ${d} ${w}`).toEqual(soll);
          expect(r.da, `${m} ${d} ${w}`).toBe(soll.length > 0);
        }
      });
    }
  }
});

describe("EXT-28 D2 · ⑥ bords et Rückweg", () => {
  it("demo: toujours le KV ; id vide → da false", async () => {
    await modus("tables");
    expect(await lesen(KONTO.master, "dok-k-demo", true)).toMatchObject({ da: true, quelle: "kv", dokument: DEMO_DOKS[0], version: 3 });
    expect((await lesen(KONTO.master, "dok-k-demo")).da).toBe(false);
    expect(await ketteLesen(KONTO.master, "dok-k-demo", true)).toMatchObject({ da: true, quelle: "kv" });
    expect((await lesen(KONTO.master, "")).quelle).toBe("ohne_id");
    expect((await ketteLesen(KONTO.master, " ")).quelle).toBe("ohne_id");
  });

  it("anon : refusé pour les deux portes", async () => {
    for (const f of ["dokument_lesen", "dokument_kette_lesen"]) {
      await db.exec("set role anon");
      let e = null;
      try { await q(`select public.${f}('dok-k-a')`); } catch (x) { e = String(x.message); } finally { await db.exec("reset role"); }
      expect(e, f).toMatch(/permission denied/);
    }
  });

  it("rien n'est écrit au KV ni au miroir, quel que soit le mode ; kv et tables ne notent rien", async () => {
    const etat = async () => ({
      kv: (await q("select version, md5(value) h from public.app_state where key = 'state:dokumente'"))[0],
      sp: (await q("select md5(string_agg(id || daten::text, ',' order by id)) h from public.ausgangsdokumente"))[0].h,
    });
    const vor = await etat();
    const notizen = await abweichungen();
    for (const m of ["kv", "tables"]) {
      await modus(m);
      for (const d of ROLLEN) { await lesen(KONTO[d], "dok-k-a"); await ketteLesen(KONTO[d], "dok-k-a"); }
    }
    expect(await abweichungen()).toEqual(notizen);
    await modus("dual");
    for (const d of ROLLEN) await lesen(KONTO[d], "dok-k-a");
    expect(await etat()).toEqual(vor);
  });

  it("Rückweg : l'interrupteur retiré (ou inconnu) → kv", async () => {
    for (const m of [null, "storage", "irgendwas"]) {
      await modus(m);
      expect((await lesen(KONTO.master, "dok-k-a")).quelle, String(m)).toBe("kv");
      expect((await ketteLesen(KONTO.master, "dok-k-a")).quelle, String(m)).toBe("kv");
    }
  });

  it("aucun droit ne change : role_permissions et policies d'app_state comme avant la migration", async () => {
    const rp = async () => (await q("select count(*)::int n, md5(string_agg(rolle || ':' || permission, ',' order by rolle, permission)) h from public.role_permissions"))[0];
    const pol = async () => (await q("select md5(string_agg(policyname || qual, ',' order by policyname)) h from pg_policies where tablename in ('app_state', 'ausgangsdokumente')"))[0];
    const a = [await rp(), await pol()];
    await spielen(db, NEU);
    expect([await rp(), await pol()]).toEqual(a);
  });
});
