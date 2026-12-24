// ============================================================
//  W4 « Lese-Umstellung » (27.10.2026) — les deux miroirs qui ne portaient
//  pas la valeur (migration 20261027080000) :
//   ① l'enveloppe appelle l'ancien miroir TEL QUEL (wochen_bestaetigungen,
//     material_inventar se remplissent comme avant), puis la forme commune ;
//   ② la parité du registre reste l'ancienne (bancs du Plan KV) ; la parité
//     EXACTE de la forme commune = celle que calcule lese-schalter.mjs (0) ;
//   ③ ce que le KV retire quitte la table ; l'interrupteur éteint, rien ne bouge ;
//   ④ l'alignement complet de conf2 aligne aussi state:conf (v1, plus jamais écrite) ;
//   ⑤ l'échec d'une moitié ne retient pas l'autre : il se note.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { nachSchluesselZeilen } from "../audit-serveur-1224/_leseregel.js";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const FAELLE = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/w4/lese-faelle.json"), "utf8"));
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let v = 8000;
const kv = (key, wert) => { v += 1; return q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), v]); };
const schalter = (an) => q(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify({ bestaetigungen: an, material: an })]);
const registerParitaet = async (d) => (await eins("select public.kv_spiegel_angleichen($1, false) r", [d])).r.paritaet;
// la parité exacte, par le SQL même du script (domaine de LECTURE)
let sqlFuer;
const paritaet = async (d) => (await eins(sqlFuer("spiegelparitaet", d))).r.paritaet;
const fehler = async (d) => (await eins("select count(*)::int n from public.kv_spiegel_fehler where domaene = $1", [d])).n;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await schalter("an");
  ({ sqlFuer } = await import("../../../scripts/w4/lese-schalter.mjs"));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("W4 · miroirs bestaetigungen et material en forme commune", () => {
  it("le registre pointe vers les enveloppes, mêmes clés", async () => {
    expect(await q("select domaene, schluessel, funktion, paritaet, weitere_schluessel from public.kv_spiegel_quellen where domaene in ('bestaetigungen', 'material') order by 1"))
      .toEqual([
        { domaene: "bestaetigungen", schluessel: "state:conf2", funktion: "kvs_bestaetigungen_voll", paritaet: "kvs_bestaetigungen_paritaet", weitere_schluessel: ["state:conf"] },
        { domaene: "material", schluessel: "state:material", funktion: "kvs_material_voll", paritaet: "kvs_material_paritaet", weitere_schluessel: [] }]);
  });

  it("① ② bestaetigungen : l'ancien miroir remplit ses colonnes, la forme commune porte chaque entrée ; parité 0", async () => {
    await kv("state:conf2", FAELLE.bestaetigungen.a);
    await kv("state:conf", FAELLE.bestaetigungen_v1.a);
    expect(await fehler("bestaetigungen")).toBe(0);
    expect((await eins("select count(*)::int n from public.wochen_bestaetigungen")).n).toBeGreaterThan(0);   // ① l'ancien, tel quel
    const zeilen = await q("select quelle, eintrag_id, daten from public.bestaetigung_kv_eintraege order by 1, 2");
    expect(zeilen.filter((z) => z.quelle === "state:conf2").map((z) => [z.eintrag_id, z.daten]))
      .toEqual(Object.entries(FAELLE.bestaetigungen.a).sort(([a], [b]) => (a < b ? -1 : 1)));
    expect(zeilen.filter((z) => z.quelle === "state:conf")).toHaveLength(2);
    expect(await paritaet("bestaetigungen")).toMatchObject({ schluessel: 1, kv: 2, tabelle: 2, fehlt: 0, ueberzaehlig: 0, abweichend: 0, unlesbar: 0 });
    expect(await paritaet("bestaetigungen_v1")).toMatchObject({ schluessel: 1, kv: 2, tabelle: 2, fehlt: 0, ueberzaehlig: 0, abweichend: 0, unlesbar: 0 });
    expect(await registerParitaet("bestaetigungen")).toHaveProperty("schicht_antworten");   // ② l'ancienne, inchangée
  });

  it("③ une entrée retirée du KV quitte la table ; miroir éteint, rien ne bouge", async () => {
    await kv("state:conf2", FAELLE.bestaetigungen.b);
    expect(await paritaet("bestaetigungen")).toMatchObject({ kv: 1, tabelle: 1, fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
    await schalter("aus");
    await kv("state:conf2", {});
    expect((await eins("select count(*)::int n from public.bestaetigung_kv_eintraege where quelle = 'state:conf2'")).n).toBe(1);
    await schalter("an");
    await kv("state:conf2", FAELLE.bestaetigungen.b);
  });

  it("④ l'alignement complet de conf2 aligne aussi state:conf (v1)", async () => {
    await q("delete from public.bestaetigung_kv_eintraege");
    const r = (await eins("select public.kv_spiegel_angleichen('bestaetigungen', true) r")).r;
    expect(r.schluessel_unlesbar).toBe(0);
    expect(await paritaet("bestaetigungen")).toMatchObject({ kv: 1, tabelle: 1, fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
    expect(await paritaet("bestaetigungen_v1")).toMatchObject({ kv: 2, tabelle: 2, fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
    expect((await eins("select count(*)::int n from public.bestaetigung_kv_eintraege where quelle = 'state:conf'")).n).toBe(2);
  });

  it("① ② ③ material : inventar comme avant, et toute la valeur ; parité 0 à chaque valeur", async () => {
    for (const wert of [FAELLE.material.a, FAELLE.material.b]) {
      await kv("state:material", wert);
      expect(await fehler("material")).toBe(0);
      expect((await q("select id from public.material_inventar order by id")).map((z) => z.id)).toEqual(wert.inventar.map((a) => a.id).sort());
      const p = await paritaet("material");
      expect(p).toMatchObject({ schluessel: 1, fehlt: 0, ueberzaehlig: 0, abweichend: 0, unlesbar: 0 });
      expect(await registerParitaet("material")).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0 });   // l'ancienne (inventar), inchangée
    }
    expect((await q("select teil, eintrag_id from public.material_kv_eintraege where teil = 'bewegungen' order by 2")).map((z) => z.eintrag_id)).toEqual(["b1", "b2"]);
    expect((await eins("select daten from public.material_kv_eintraege where teil = 'geloeschteStammdaten'")).daten).toEqual(["m9", "m2"]);
  });

  it("⑤ l'échec d'une moitié se note, l'autre passe", async () => {
    // inventar illisible pour l'ancien miroir (objet attendu à la racine) : la forme commune lève aussi
    // → deux erreurs notées, aucune n'interrompt l'écriture du KV
    const avant = await fehler("material");
    await kv("state:material", ["pas un objet"]);
    expect(await fehler("material")).toBe(avant + 2);
    expect((await eins("select value from public.app_state where key = 'state:material'")).value).toBe('["pas un objet"]');
    // conf2 : une entrée que la reprise refuse n'empêche pas la forme commune
    await kv("state:conf2", { ...FAELLE.bestaetigungen.b, "sans-semaine": { gedeckt: true } });
    expect((await eins("select count(*)::int n from public.bestaetigung_kv_eintraege where quelle = 'state:conf2' and eintrag_id = 'sans-semaine'")).n).toBe(1);
  });

  it("les tables : RLS de la clé d'origine, aucune écriture par l'API", async () => {
    for (const t of ["bestaetigung_kv_eintraege", "material_kv_eintraege"]) {
      // fix32a (11.11.2026) : 20261111424000 (S-DROITS-01) pose sur chaque table atteignable la policy RESTRICTIVE
      // « konto_gueltig_sperre » (ET avec les autres, n'ouvre rien). Aussi strict : UNE permissive, la lecture de la
      // clé d'origine ; aucune restrictive hormis konto_gueltig_sperre.
      const alle = await q("select policyname, permissive, cmd, qual from pg_policies where tablename = $1", [t]);
      const pol = alle.filter((x) => x.permissive === "PERMISSIVE").map(({ cmd, qual }) => ({ cmd, qual }));
      expect(nachSchluesselZeilen(pol), t).toEqual([{ cmd: "SELECT", qual: "app_state_lesbar(quelle)" }]);
      expect(alle.filter((x) => x.permissive !== "PERMISSIVE").map((x) => x.policyname).filter((n) => n !== "konto_gueltig_sperre"), t).toEqual([]);
      // écrire : refusé par la RLS (aucune policy d'écriture), même avec les droits de table de Supabase
      await db.exec("set role authenticated");
      try {
        let err = null;
        try { await q(`insert into public.${t} (quelle, eintrag_id, daten) values ('state:x', 'x', '{}')`); } catch (e) { err = String(e.message); }
        expect(err, t).toMatch(/row-level security|permission/);
        expect((await q(`update public.${t} set daten = '{}' returning 1`)).length, t).toBe(0);
      } finally { await db.exec("reset role"); }
    }
  });
});
