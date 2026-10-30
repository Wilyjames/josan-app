// ============================================================
//  K3-DOK-KETTE · R3 (Leitstand-3, #36) — `dokument_kette_lesen` REND LA
//  CHAÎNE ENTIÈRE APRÈS LE PASSAGE D'AUSLAGERUNG, DANS LES TROIS MODES.
//  Migration 20261031124001_k3_dokument_kette_archiv.sql.
//
//  LE FAIT QUE CE BANC TIENT, et il est MESURÉ, pas supposé (bévue D,
//  #43 6534642391) : après le passage de DOK-SCHLANK A, la chaîne `a` de 5
//  versions se lit à **1** par cette porte — en `kv` COMME en `tables`. Les 4
//  autres sont dans `dokumente_versionen`, que la porte ne lisait pas. Le
//  miroir `ausgangsdokumente` suit la clé (8 → 2), donc `tables` ne sauve
//  rien ; et D2 se TAIT (`abweichung: null`), parce que les deux sources sont
//  d'accord — et toutes les deux incomplètes.
//
//   ① LE ROUGE, MESURÉ : sur la base (toutes les migrations SAUF la mienne)
//      la porte rend 1 version sur 5 dans les trois modes, et la fonction
//      d'archive n'existe pas. Sur le kopf : 5 partout.
//   ② la chaîne d'après le passage est la liste d'AVANT, id pour id, en
//      `kv`, `dual` et `tables` ;
//   ③ D2 mesure exactement ce qu'il mesurait : un écart RÉEL est toujours
//      noté, l'archive ne le masque pas et n'en invente pas ;
//   ④ LA CONTRE-ÉPREUVE DES DROITS : `anon` refusé aux deux portes ;
//      l'archive reste invisible sans `dateien.select` ; et la moitié archive
//      porte le droit du KV — sur une clé dont le droit dit NON, elle rend
//      une chaîne vide ;
//   ⑤ une ligne d'archive illisible (`\u0000`) est sautée et COMPTÉE, comme
//      dans le DELTA (6534568180) : la chaîne ne meurt pas ;
//   ⑥ un id présent dans la clé ET dans l'archive ne revient qu'UNE fois ;
//   ⑦ lire ne déplace rien : ni la clé, ni le miroir, ni l'archive ;
//   ⑧ aucun droit existant n'a changé : base et kopf sont la MÊME liste.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MEINE = "20261031124001";
const KEY = "state:dokumente";
const ADMIN = "00000000-0000-4000-8000-0000d0ca0001";
const MA = "00000000-0000-4000-8000-0000d0ca0002";
const MODI = ["kv", "dual", "tables"];

let kopf, basis;
const q = async (db, sql, p) => (await db.query(sql, p)).rows;
const eins = async (db, sql, p) => (await q(db, sql, p))[0];

/** Le même geste qu'un navigateur : claims `authenticated`, rôle de table. */
async function als(db, sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

// ------------------------------------------------------------
//  LE MONDE : la forme de la mesure de D. `a` : 5 versions nues → 4 partent.
//  `b` : 3 nues → 2 partent. Après le passage il reste UNE fiche par chaîne.
// ------------------------------------------------------------
const fiche = (id, extra = {}) => ({
  id, wurzel: extra.wurzel || id, vorgaenger: null, version: 1, modellVersion: 1,
  vorlage: "JOS-QM-CL-BAU-001", vorlageVersion: "3", akte: "A-1", zustand: "Entwurf",
  felder: { a: { wert: "x" } }, tabellen: null, zuErgaenzen: null, verlauf: [], ...extra,
});
const kette = (w, n) => Array.from({ length: n }, (_, i) => fiche(`${w}-v${i + 1}`, {
  wurzel: w, vorgaenger: i ? `${w}-v${i}` : null, version: i + 1,
}));
const WELT = [...kette("a", 5), ...kette("b", 3)];
const SOLL_A = kette("a", 5).map((d) => d.id);   // la liste d'AVANT le passage

async function aufbauen(dateien) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of dateien) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q(db, "insert into auth.users (id, email) values ($1, 'admin@k3kette.test'), ($2, 'ma@k3kette.test')", [ADMIN, MA]);
  await q(db, "insert into public.profiles (id, email, role, drole, rolle) values ($1, 'admin@k3kette.test', 'disposition', 'administrator', 'administrator')", [ADMIN]);
  await q(db, "insert into public.profiles (id, email, role, drole, rolle) values ($1, 'ma@k3kette.test', 'mitarbeiter', 'mitarbeiter', 'mitarbeiter')", [MA]);
  // Le miroir ALLUMÉ et à jour : c'est l'état dans lequel `tables` a un sens.
  await q(db, `insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb)
               on conflict (key) do update set value = excluded.value`);
  await q(db, "insert into public.app_state (key, value, version) values ($1, $2, 1)", [KEY, JSON.stringify(WELT)]);
  await q(db, "select public.kv_spiegel_angleichen('dokumente', true)");
  await q(db, "update public.kv_lese_quellen set quittiert_am = now() where domaene = 'dokumente'");
  return db;
}

const modus = async (db, m) => (m == null
  ? q(db, "delete from public.app_config where key = 'read_from'")
  : q(db, `insert into public.app_config (key, value) values ('read_from', jsonb_build_object('kvs:dokumente', $1::text))
           on conflict (key) do update set value = excluded.value`, [m]));
const ketteLesen = async (db, w = "a", demo = false) =>
  (await eins(db, "select public.dokument_kette_lesen($1, $2) r", [w, demo])).r;
const ids = (r) => (r.kette || []).map((d) => d.id).sort();
const zahlen = async (db) => ({
  kv: JSON.parse((await eins(db, "select value from public.app_state where key = $1", [KEY])).value).length,
  spiegel: Number((await eins(db, "select count(*)::int n from public.ausgangsdokumente")).n),
  archiv: Number((await eins(db, "select count(*)::int n from public.dokumente_versionen")).n),
});
const notizen = async (db) => q(db, "select schluessel, kv_version, art from public.kv_lese_abweichungen where domaene = 'dokumente' order by schluessel, art");

beforeAll(async () => {
  const alle = migrationsListe();
  const vorher = alle.filter((f) => !f.startsWith(MEINE));
  expect(alle.length - vorher.length, "genau EINE Migration von mir").toBe(1);
  [kopf, basis] = await Promise.all([aufbauen(alle), aufbauen(vorher)]);
  // LE PASSAGE, sur les deux bases : c'est APRÈS lui que la question se pose.
  for (const db of [kopf, basis]) {
    const r = (await eins(db, `select public.dokumente_vorversionen_auslagern($1,
      (select version from public.app_state where key = $1), null, 'bank-kette') as r`, [KEY])).r;
    expect(r.ok, "le passage doit réussir").toBe(true);
    expect(Number(r.ausgelagert)).toBe(6);
    expect(Number(r.geblieben)).toBe(2);
  }
}, 600000);
afterAll(async () => { if (kopf) await kopf.close(); if (basis) await basis.close(); });

describe("① LE ROUGE, MESURÉ : la base perd 4 des 5 versions, dans les TROIS modes", () => {
  it("après le passage, la clé et le miroir suivent tous deux la clé — 8 → 2, archive 6", async () => {
    expect(await zahlen(basis)).toEqual({ kv: 2, spiegel: 2, archiv: 6 });
    expect(await zahlen(kopf)).toEqual({ kv: 2, spiegel: 2, archiv: 6 });
  });

  it("la fonction d'archive n'existe pas sur la base, et elle est là sur le kopf", async () => {
    const da = async (db) => (await q(db, `select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                                            where n.nspname = 'public' and p.proname = 'dokument_kette_archiv'`)).length;
    expect(await da(basis), "BASE").toBe(0);
    expect(await da(kopf), "KOPF").toBe(1);
    await expect(q(basis, `select public.dokument_kette_archiv($1, 'a')`, [KEY])).rejects.toThrow();
  });

  it("BASE : 1 version sur 5, et D2 ne dit RIEN (abweichung null) — c'est toute la bévue", async () => {
    for (const m of MODI) {
      await modus(basis, m);
      const r = await ketteLesen(basis);
      expect(r.kette.length, `BASE ${m}`).toBe(1);
      expect(r.kette[0].id, `BASE ${m}`).toBe("a-v5");       // la version qui fait foi, seule
      expect(r.im_archiv, `BASE ${m} : la clé n'existe pas avant ma migration`).toBeUndefined();
    }
    await modus(basis, "kv");
    expect((await ketteLesen(basis)).abweichung, "ni kv ni tables ne notent un écart : il n'y en a pas").toBe(null);
    await modus(basis, "tables");
    expect((await ketteLesen(basis)).abweichung).toBe(null);
  });

  it("KOPF : les 5, dans les trois modes, avec le nombre tiré de l'archive", async () => {
    for (const m of MODI) {
      await modus(kopf, m);
      const r = await ketteLesen(kopf);
      expect(r.kette.length, `KOPF ${m}`).toBe(5);
      expect(Number(r.im_archiv), `KOPF ${m}`).toBe(4);
      expect(r.da, `KOPF ${m}`).toBe(true);
    }
  });
});

describe("② la chaîne d'après le passage est la liste d'AVANT, id pour id", () => {
  for (const m of MODI) {
    it(`${m} : les 5 ids de la chaîne \`a\`, et les 3 de \`b\``, async () => {
      await modus(kopf, m);
      expect(ids(await ketteLesen(kopf, "a"))).toEqual([...SOLL_A].sort());
      expect(ids(await ketteLesen(kopf, "b"))).toEqual(kette("b", 3).map((d) => d.id).sort());
      // la version de la clé reste celle de la clé — l'archive n'y touche pas
      expect(Number((await ketteLesen(kopf, "a")).version))
        .toBe(Number((await eins(kopf, "select version from public.app_state where key = $1", [KEY])).version));
    });
  }

  it("une racine inconnue reste vide, et `quelle` garde ses valeurs d'avant", async () => {
    await modus(kopf, "kv");
    const leer = await ketteLesen(kopf, "gibt-es-nicht");
    expect(leer.da).toBe(false);
    expect(leer.kette).toEqual([]);
    expect(leer.quelle).toBe("kv");
    expect((await ketteLesen(kopf, " ")).quelle).toBe("ohne_id");
    await modus(kopf, "tables");
    expect((await ketteLesen(kopf, "a")).quelle, "les bancs ext28 lisent ces mots-là").toBe("spiegel");
    await modus(kopf, null);
    expect((await ketteLesen(kopf, "a")).quelle, "interrupteur retiré → kv").toBe("kv");
  });
});

describe("③ D2 mesure exactement ce qu'il mesurait", () => {
  it("tout est d'accord → `keine`, et aucune note n'est écrite", async () => {
    await modus(kopf, "dual");
    const vor = await notizen(kopf);
    const r = await ketteLesen(kopf, "a");
    expect(r.abweichung).toBe("keine");
    expect(r.kette.length, "et la chaîne est quand même entière").toBe(5);
    expect(await notizen(kopf)).toEqual(vor);
  });

  it("un écart RÉEL est toujours noté — l'archive ne le masque pas", async () => {
    await modus(kopf, "dual");
    await q(kopf, "delete from public.ausgangsdokumente where id = 'a-v5'");
    const r = await ketteLesen(kopf, "a");
    expect(r.abweichung, "le miroir a perdu la fiche que la clé porte").toBe("spiegel");
    expect(r.kette.length, "et la chaîne reste entière malgré l'écart").toBe(5);
    expect((await notizen(kopf)).some((n) => n.schluessel === KEY + "#kette:a")).toBe(true);
    // en `tables`, un miroir vide pour cette racine retombe sur le KV : `fehlt`
    await modus(kopf, "tables");
    const t = await ketteLesen(kopf, "a");
    expect(t.quelle).toBe("kv");
    expect(t.abweichung).toBe("fehlt");
    expect(t.kette.length).toBe(5);
    await q(kopf, "select public.kv_spiegel_angleichen('dokumente', true)");
    await q(kopf, "delete from public.kv_lese_abweichungen where domaene = 'dokumente'");
  });
});

describe("④ LA CONTRE-ÉPREUVE DES DROITS : rien n'est relâché", () => {
  it("`anon` est refusé aux DEUX portes", async () => {
    for (const f of ["dokument_kette_lesen('a')", `dokument_kette_archiv('${KEY}', 'a')`]) {
      await kopf.exec("set role anon");
      let e = null;
      try { await q(kopf, `select public.${f}`); } catch (x) { e = String(x.message); } finally { await kopf.exec("reset role"); }
      expect(e, f).toMatch(/permission denied/);
    }
  });

  it("l'archive reste invisible d'un compte sans `dateien.select` — la matrice de A n'a pas bougé", async () => {
    await als(kopf, MA, async () => {
      expect((await q(kopf, "select 1 from public.dokumente_versionen")).length, "MA").toBe(0);
    });
    await als(kopf, ADMIN, async () => {
      expect((await q(kopf, "select 1 from public.dokumente_versionen")).length, "ADMIN").toBeGreaterThan(0);
    });
    const pol = async (db) => q(db, "select policyname, qual, with_check from pg_policies where tablename = 'dokumente_versionen' order by policyname");
    expect(await pol(kopf), "la migration ne touche aucune policy de l'archive").toEqual(await pol(basis));
  });

  it("LA MOITIÉ ARCHIVE PORTE LE DROIT DU KV : sur une clé dont le droit dit NON, elle rend une chaîne VIDE", async () => {
    // `state:dokumente` est lisible de tout compte connecté (`app_state_lesbar`
    // : `else true`), donc la garde ne se MESURE pas sur elle. On la mesure sur
    // une clé dont le droit peut refuser : `state:lohnsaetze` exige
    // `lohnsatz.select`, qu'un Mitarbeiter n'a pas. La ligne est posée à la
    // main — l'archive ne porte en vrai que les deux clés des documents ; ce
    // qui est mesuré ici, c'est LA GARDE, pas un état de Prod.
    await q(kopf, `insert into public.dokumente_versionen (key, id, wurzel, version, daten_text)
                   values ('state:lohnsaetze', 'probe-recht-v1', 'probe-recht', 1, '{"id":"probe-recht-v1","wurzel":"probe-recht"}')`);
    const helfer = (sub) => als(kopf, sub, async () =>
      (await eins(kopf, "select public.dokument_kette_archiv('state:lohnsaetze', 'probe-recht') r")).r);
    const ma = await helfer(MA);
    expect(await als(kopf, MA, async () => (await eins(kopf, "select public.app_state_lesbar('state:lohnsaetze') b")).b,
    ), "le Mitarbeiter n'a pas le droit de cette clé").toBe(false);
    expect(ma.kette, "donc il n'en voit AUCUNE version archivée").toEqual([]);
    expect(Number(ma.anzahl)).toBe(0);
    // Et le compte qui a le droit la voit : la garde juge le droit, pas la clé.
    const adm = await helfer(ADMIN);
    expect(await als(kopf, ADMIN, async () => (await eins(kopf, "select public.app_state_lesbar('state:lohnsaetze') b")).b)).toBe(true);
    expect(adm.kette.map((d) => d.id)).toEqual(["probe-recht-v1"]);
    await q(kopf, "delete from public.dokumente_versionen where key = 'state:lohnsaetze'");
  });
});

describe("⑤ une ligne d'archive illisible est sautée et COMPTÉE, pas mortelle", () => {
  it("la chaîne vit, l'illisible est nommée par son nombre", async () => {
    await modus(kopf, "kv");
    await q(kopf, `insert into public.dokumente_versionen (key, id, wurzel, version, daten_text)
                   values ($1, 'a-v6', 'a', 6, $2)`, [KEY, '{"id":"a-v6","wurzel":"a","felder":{"a":{"wert":"Nullbyte \\u0000 mitten im Text"}}}']);
    const r = await ketteLesen(kopf, "a");
    expect(r.kette.length, "les 5 bonnes, et pas la sixième").toBe(5);
    expect(r.kette.map((d) => d.id)).not.toContain("a-v6");
    const h = (await eins(kopf, "select public.dokument_kette_archiv($1, 'a') r", [KEY])).r;
    expect(Number(h.unlesbar), "elle est COMPTÉE, pas passée sous silence").toBe(1);
    expect(Number(h.anzahl)).toBe(4);
    await q(kopf, "delete from public.dokumente_versionen where key = $1 and id = 'a-v6'", [KEY]);
  });
});

describe("⑥ un id dans la clé ET dans l'archive ne revient qu'UNE fois", () => {
  it("la première gagne — celle de la clé", async () => {
    await modus(kopf, "kv");
    await q(kopf, `insert into public.dokumente_versionen (key, id, wurzel, version, daten_text)
                   values ($1, 'a-v5', 'a', 5, $2)`, [KEY, JSON.stringify({ ...fiche("a-v5", { wurzel: "a", version: 5 }), felder: { a: { wert: "ALT" } } })]);
    const r = await ketteLesen(kopf, "a");
    expect(r.kette.length).toBe(5);
    expect(r.kette.filter((d) => d.id === "a-v5").length).toBe(1);
    expect(r.kette.find((d) => d.id === "a-v5").felder.a.wert, "celle de la clé, pas celle de l'archive").toBe("x");
    await q(kopf, "delete from public.dokumente_versionen where key = $1 and id = 'a-v5'", [KEY]);
  });
});

describe("⑦ lire ne déplace rien", () => {
  it("ni la clé, ni le miroir, ni l'archive, dans aucun mode", async () => {
    const etat = async () => ({
      kv: await eins(kopf, "select version, md5(value) h from public.app_state where key = $1", [KEY]),
      sp: (await eins(kopf, "select md5(string_agg(id || daten::text, ',' order by id)) h from public.ausgangsdokumente")).h,
      ar: (await eins(kopf, "select md5(string_agg(id || daten_text, ',' order by id)) h from public.dokumente_versionen")).h,
    });
    const vor = await etat();
    for (const m of MODI) {
      await modus(kopf, m);
      for (const w of ["a", "b", "gibt-es-nicht"]) {
        await ketteLesen(kopf, w);
        for (const sub of [ADMIN, MA]) await als(kopf, sub, () => ketteLesen(kopf, w));
      }
    }
    expect(await etat()).toEqual(vor);
    await q(kopf, "delete from public.kv_lese_abweichungen where domaene = 'dokumente'");
  });
});

describe("⑧ aucun droit existant n'a changé", () => {
  it("permissions, catalogue et policies : base et kopf sont la MÊME liste", async () => {
    const rp = async (db) => q(db, "select rolle::text as rolle, permission from public.role_permissions order by rolle, permission");
    expect(await rp(kopf)).toEqual(await rp(basis));
    const kat = async (db) => q(db, "select recht, art, gruppe, standard::text as standard, unentziehbar::text as unentziehbar from public.rechte_katalog order by recht");
    expect(await kat(kopf)).toEqual(await kat(basis));
    // AUCUNE exclusion : cette migration ne crée pas de table, donc pas de policy.
    const pol = async (db) => q(db, "select tablename, policyname, qual, with_check from pg_policies order by tablename, policyname");
    expect(await pol(kopf)).toEqual(await pol(basis));
  });

  it("et aucun interrupteur n'est posé : sans ligne `read_from`, la chaîne est entière quand même", async () => {
    await modus(kopf, null);
    expect((await q(kopf, "select 1 from public.app_config where key = 'read_from'")).length).toBe(0);
    expect((await q(kopf, `select 1 from public.app_config where key = 'read_from' or value ? 'dokumente:archiv'`)).length).toBe(0);
    const r = await ketteLesen(kopf, "a");
    expect(r.kette.length, "la chaîne entière ne dépend d'AUCUN interrupteur").toBe(5);
    expect(r.quelle).toBe("kv");
  });
});

// ============================================================
//  ⑨ L'INTERRUPTEUR NE COMMANDE PAS LA LECTURE (R3 #36, sur l'avis de
//  K3-PRÜFER-XY). La bévue D vaut AUSSI pour la position par défaut `kv` : le
//  passage de masse ne dépend d'AUCUN interrupteur, donc avec
//  `read_from["dokumente:archiv"]` ÉTEINT l'archive peut être pleine — et un
//  lecteur qui regardait l'interrupteur montrait 1 fassung pour une chaîne de
//  71. Les DEUX chemins qui remplissent l'archive sont pesés ici :
//    · le passage du script (`dokumente_vorversionen_auslagern`, service_role) ;
//    · la porte automatique (`dokument_version_archivieren`, le client).
//  Côté serveur il n'y a d'ailleurs AUCUN interrupteur à éteindre : ni cette
//  migration ni 124000 ne lisent `read_from["dokumente:archiv"]` — et c'est
//  exactement ce que ce bloc fixe, pour que personne n'en ajoute un.
// ============================================================
describe("⑨ Schalter AUS: beide Füllwege, und die Kette bleibt ganz", () => {
  it("KEINE Migration liest den Archiv-Schalter — die Lesung hängt an nichts", async () => {
    for (const f of ["20261031124000_k3_dokumente_vorversionen_archiv.sql",
                     "20261031124001_k3_dokument_kette_archiv.sql"]) {
      const src = fs.readFileSync(`supabase/migrations/${f}`, "utf8");
      // Der Name darf im Kommentar stehen; gelesen werden darf er nicht.
      const code = src.split("\n").filter((z) => !z.trimStart().startsWith("--")).join("\n");
      expect(code, f).not.toContain("dokumente:archiv");
      expect(code, f).not.toContain("schalter_an");
    }
  });

  it("Weg 1 · der Lauf aus dem Skript: Schalter AUS, Archiv voll, Kette 5/5 in allen drei Modi", async () => {
    // Der Lauf von `beforeAll` ist genau dieser Weg. Es gibt im ganzen
    // app_config keine Archiv-Schalter-Zeile — nichts ist angeschaltet.
    expect((await q(kopf, `select 1 from public.app_config where value::text like '%dokumente:archiv%'`)).length).toBe(0);
    expect(Number((await eins(kopf, "select count(*)::int n from public.dokumente_versionen where key = $1", [KEY])).n)).toBe(6);
    for (const m of MODI) {
      await modus(kopf, m);
      expect((await ketteLesen(kopf, "a")).kette.length, `Schalter AUS · ${m}`).toBe(5);
    }
    await modus(kopf, null);
    expect((await ketteLesen(kopf, "a")).kette.length, "ohne read_from-Zeile überhaupt").toBe(5);
  });

  it("Weg 2 · die automatische Tür: was SIE auslagert, bleibt mit Schalter AUS sichtbar", async () => {
    await modus(kopf, null);
    // Eine neue Fassung kommt dazu, damit a-v5 eine abgeloeste nackte wird.
    const v6 = JSON.stringify(fiche("a-v6", { wurzel: "a", vorgaenger: "a-v5", version: 6 }));
    const liste = JSON.parse((await eins(kopf, "select value from public.app_state where key = $1", [KEY])).value);
    await q(kopf, "update public.app_state set value = $2, version = version + 1 where key = $1",
      [KEY, JSON.stringify([...liste, JSON.parse(v6)])]);
    await q(kopf, "select public.kv_spiegel_angleichen('dokumente', true)");
    const vj = Number((await eins(kopf, "select version from public.app_state where key = $1", [KEY])).version);

    // Die automatische Tuer, als Client (sie ist SECURITY INVOKER).
    const r = await als(kopf, ADMIN, async () =>
      (await eins(kopf, "select public.dokument_version_archivieren($1, 'a-v5', $2) r", [KEY, vj])).r);
    expect(r.ok, JSON.stringify(r)).toBe(true);
    expect(Number((await eins(kopf, "select count(*)::int n from public.dokumente_versionen where key = $1 and id = 'a-v5'", [KEY])).n)).toBe(1);
    // Im Schluessel liegt jetzt NUR noch a-v6; fuenf Fassungen sind im Archiv.
    expect(JSON.parse((await eins(kopf, "select value from public.app_state where key = $1", [KEY])).value)
      .filter((d) => (d.wurzel || d.id) === "a").map((d) => d.id)).toEqual(["a-v6"]);

    // UND DIE KETTE IST GANZ — Schalter AUS, in allen drei Modi.
    await q(kopf, "select public.kv_spiegel_angleichen('dokumente', true)");
    for (const m of MODI) {
      await modus(kopf, m);
      const k = await ketteLesen(kopf, "a");
      expect(k.kette.length, `automatische Tür · Schalter AUS · ${m}`).toBe(6);
      expect(Number(k.im_archiv), `${m}`).toBe(5);
    }
    await modus(kopf, null);
    expect((await ketteLesen(kopf, "a")).kette.length).toBe(6);
    await q(kopf, "delete from public.kv_lese_abweichungen where domaene = 'dokumente'");
  });
});
