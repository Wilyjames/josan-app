// ============================================================
//  W4 · Release 3.2 (27.10.2026) — LES PIN QUITTENT LE SERVEUR.
//  LOT S2 (03.11.2026) : le script mis à jour — sans sauvegarde en clair,
//  avec le miroir kv_zeilen, derrière la migration 20261103180300 (masque du
//  journal).
//
//  Le script supabase/nur-produktion/20261027_pins_entfernen.mjs, joué sur
//  PGlite avec toutes les migrations :
//   ① trockenlauf : un nombre par catégorie (dont le miroir kv_zeilen), jamais
//     une valeur ; le masque du journal est vu ;
//   ② --erwartet faux → rien n'est écrit ; sans le masque → rien n'est écrit ;
//   ③ écriture : dispoPin parti, rollen à "", fiches sans pin (clé, miroir ET
//     table), le reste de la clé intact, version +1 ; AUCUNE table de
//     sauvegarde (l'ancienne en clair est supprimée) ; journal = nombres
//     seulement ; le journal d'audit de la table ne porte aucun PIN en clair ;
//   ④ second passage : rien à faire, rien n'est écrit ; trockenlauf à zéro ;
//   ⑤ le Demo (demo:app:stammdaten) n'est jamais touché ; pas de retour.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import * as P from "../../../supabase/nur-produktion/20261027_pins_entfernen.mjs";
import fs from "node:fs";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
const KEY = "app:stammdaten";
// valeurs de banc, pas des PIN réels
const WERT = { dispoPin: "B-D", chefTel: "C", rollen: { teamleiter: "B-T", lohn: "", chefin: "B-C" },
  mitarbeiter: [{ id: "pe-1", name: "Anna", pin: "B-1", tel: "1" }, { id: "pe-2", name: "Bert", tel: "2" },
    { name: "Ohne Id", pin: "B-3" }] };
const sd = async (key = KEY) => {
  const r = (await q("select value, version from public.app_state where key = $1", [key]))[0];
  return r ? { v: JSON.parse(r.value), version: Number(r.version) } : null;
};
const trocken = async () => Object.fromEntries((await q(P.trockenSql())).map((z) => [z.art, Number(z.n)]));
const tabPins = async () => (await q("select count(*)::int n from public.mitarbeiter where pin is not null"))[0].n;
const summe = (o) => Object.values(o).reduce((s, n) => s + n, 0);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await q(`insert into public.app_state (key, value, version) values ($1, $2, 3)
           on conflict (key) do update set value = excluded.value, version = 3`, [KEY, JSON.stringify(WERT)]);
  await q(`insert into public.app_state (key, value, version) values ('demo:app:stammdaten', $1, 1)
           on conflict (key) do update set value = excluded.value`, [JSON.stringify(WERT)]);
  await q("delete from public.mitarbeiter where source_key in ('pe-t1', 'pe-t2')");
  await q("insert into public.mitarbeiter (name, source_key, pin) values ('Tab Eins', 'pe-t1', 'B-T1'), ('Tab Zwei', 'pe-t2', null)");
  // le miroir : une ligne de fiche avec PIN (que le déversement l'ait posée ou non)
  await q(`insert into public.kv_zeilen (schluessel, domaene, teil, eintrag_id, daten, version)
           values ($1, 'stammdaten', 'mitarbeiter', 'pe-spiegel', '{"id":"pe-spiegel","name":"Spiegel","pin":"B-S"}', 3)
           on conflict do nothing`, [KEY]);
  // une ancienne sauvegarde en clair (forme du script d'avant)
  await q("create schema if not exists s0x_sicherung");
  await q(`create table if not exists ${P.ALTE_SICHERUNG} (art text, ref text, wert text, gesichert_am timestamptz)`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("R3.2 · PINs entfernen (Skript, Lot S2)", () => {
  let vorher;
  it("① trockenlauf : un nombre par catégorie, le miroir compris, et le masque est là", async () => {
    vorher = await trocken();
    expect(vorher).toMatchObject({ dispoPin: 1, rolle: 2, fiche_kv: 2 });
    expect(vorher.kv_zeile).toBeGreaterThanOrEqual(1);
    expect(vorher.fiche_tabelle).toBe(await tabPins());
    const zeilen = await q(P.trockenSql());
    expect(zeilen.every((z) => z.maske === true)).toBe(true);
    expect(zeilen.every((z) => z.alte_sicherung === true)).toBe(true);
    expect(JSON.stringify(zeilen)).not.toMatch(/B-/);   // aucune valeur ne sort
  });

  it("② --erwartet faux, ou masque absent : rien n'est écrit", async () => {
    expect(await fehler(q(P.anwendenSql({ erwartet: summe(vorher) + 1 })))).toMatch(/rien n'est écrit/);
    await q(`alter trigger ${P.MASKE_TRIGGER} on public.event_log rename to s2_banc_weg`);
    expect(await fehler(q(P.anwendenSql({ erwartet: summe(vorher) })))).toMatch(/absent.*rien n'est écrit/);
    await q(`alter trigger s2_banc_weg on public.event_log rename to ${P.MASKE_TRIGGER}`);
    expect((await sd()).v).toEqual(WERT);
    expect(await tabPins()).toBeGreaterThanOrEqual(1);
    expect(() => P.anwendenSql({ erwartet: -1 })).toThrow();
  });

  it("③ écriture : plus aucun PIN nulle part, le reste intact, aucune sauvegarde, journal en nombres", async () => {
    const gesamt = summe(vorher);
    const elVor = (await q("select coalesce(max(id), 0)::bigint m from public.event_log"))[0].m;
    await q(P.anwendenSql({ erwartet: gesamt }));
    const s = await sd();
    expect(s.version).toBe(4);
    expect(s.v.dispoPin).toBeUndefined();
    expect(s.v.rollen).toEqual({ teamleiter: "", lohn: "", chefin: "" });
    expect(s.v.mitarbeiter).toEqual([{ id: "pe-1", name: "Anna", tel: "1" }, { id: "pe-2", name: "Bert", tel: "2" }, { name: "Ohne Id" }]);
    expect(s.v.chefTel).toBe("C");
    expect(await tabPins()).toBe(0);
    const spiegel = await q("select daten from public.kv_zeilen where schluessel = $1 and daten ? 'pin'", [KEY]);
    expect(spiegel).toEqual([]);
    expect((await q("select daten from public.kv_zeilen where eintrag_id = 'pe-spiegel'"))[0].daten).toEqual({ id: "pe-spiegel", name: "Spiegel" });
    expect((await q(`select to_regclass('${P.ALTE_SICHERUNG}') t`))[0].t).toBeNull();
    expect((await q(`select count(*)::int n from pg_class where relname like '%backup_pins%'`))[0].n).toBe(0);
    const j = (await q("select payload from public.event_log where typ = 'sicherung.pins_entfernt'"))[0].payload;
    expect(j).toMatchObject({ gesamt, nachher: 0, alte_sicherung_geloescht: true, vorher: { n_dispoPin: 1, n_rolle: 2, n_fiche_kv: 2 } });
    expect(JSON.stringify(j)).not.toMatch(/B-/);
    // le journal d'audit de la table (mitarbeiter.update) : le PIN est masqué
    const neu = await q("select payload::text p from public.event_log where id > $1", [elVor]);
    expect(neu.length).toBeGreaterThan(0);
    expect(neu.map((r) => r.p).join("\n")).not.toMatch(/B-/);
    expect((await sd("demo:app:stammdaten")).v).toEqual(WERT);   // le Demo garde ses PIN
  });

  it("④ second passage : rien à faire, rien n'est écrit ; trockenlauf à zéro", async () => {
    const t = await trocken();
    expect(Object.values(t).every((n) => n === 0)).toBe(true);
    const n0 = (await q("select count(*)::int n from public.event_log"))[0].n;
    await q(P.anwendenSql({ erwartet: 0 }));
    expect((await q("select count(*)::int n from public.event_log"))[0].n).toBe(n0);
    expect((await sd()).version).toBe(4);
  });

  it("⑤ pas de retour : le script n'en propose plus", () => {
    expect(P.rollbackSql).toBeUndefined();
    expect(P.SICHERUNG).toBeUndefined();
  });
});
