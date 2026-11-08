// ============================================================
//  PLAN KV — CORRECTION 20261027021000 : les valeurs que le code écrit
//  vraiment entrent, et une valeur hors liste ne se perd plus en silence.
//   ① verf : 'plus' (« möchte arbeiten », la seule valeur positive de la
//     production) → ja ; 'nein' → nein ; parité 0 sur la forme de production ;
//   ② verf : une valeur inconnue → kv_spiegel_fehler (nommée), l'écriture du
//     KV passe, les autres jours entrent ;
//   ③ bareme : les sept stratégies du code (STRATEGIE) entrent ;
//   ④ dokumentationen : vorlaeufig | endgueltig | absent entrent ; un autre
//     stand → kv_spiegel_fehler, au lieu de devenir « vorlaeufig » sans un mot.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let v = 9000;
async function kv(key, wert) {
  v += 1;
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
                  on conflict (key) do update set value = excluded.value, version = excluded.version`,
    [key, JSON.stringify(wert), v]);
}
let an = {};
const schalter = (dom) => {
  an = { ...an, [dom]: "an" };
  return db.query(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
                   on conflict (key) do update set value = excluded.value`, [JSON.stringify(an)]);
};
const paritaet = async (dom) => (await eins("select public.kv_spiegel_angleichen($1, false) r", [dom])).r.paritaet;
const fehlerVon = async (dom) => (await q("select meldung from public.kv_spiegel_fehler where domaene = $1 order by am", [dom])).map((r) => r.meldung);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  expect(migrationsListe()).toContain("20261027021000_kvs_korrektur_werte.sql");
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.query(`insert into public.mitarbeiter (name, source_key) values ('Verf Plus', 'ma:vp1'), ('Verf Zwei', 'ma:vp2')`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Korrektur · verf", () => {
  it("① 'plus' → ja, 'nein' → nein : la forme de la production entre entière, parité 0", async () => {
    await schalter("verf");
    await kv("state:verf", { vp1: { "2026-11-02": "plus", "2026-11-03": "nein", "2026-11-04": "plus" },
      vp2: { "2026-11-02": "plus" } });
    const z = await q(`select m.source_key, v.tag::text, v.wert::text from public.ma_verfuegbarkeit v
                       join public.mitarbeiter m on m.id = v.mitarbeiter_id where v.daten is not null order by 1, 2`);
    expect(z).toEqual([
      { source_key: "ma:vp1", tag: "2026-11-02", wert: "ja" },
      { source_key: "ma:vp1", tag: "2026-11-03", wert: "nein" },
      { source_key: "ma:vp1", tag: "2026-11-04", wert: "ja" },
      { source_key: "ma:vp2", tag: "2026-11-02", wert: "ja" },
    ]);
    expect(await fehlerVon("verf")).toEqual([]);
    expect(await paritaet("verf")).toMatchObject({ kv: 4, tabelle: 4, fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
    // l'original reste dans daten
    expect((await eins("select daten from public.ma_verfuegbarkeit where tag = '2026-11-04'")).daten).toBe("plus");
  });

  it("① 'plus' → 'nein' : la ligne suit ; un jour retiré part", async () => {
    await kv("state:verf", { vp1: { "2026-11-02": "nein", "2026-11-03": "nein" }, vp2: { "2026-11-02": "plus" } });
    expect((await q("select tag::text, wert::text from public.ma_verfuegbarkeit where daten is not null order by 1, 2")))
      .toEqual([{ tag: "2026-11-02", wert: "ja" }, { tag: "2026-11-02", wert: "nein" }, { tag: "2026-11-03", wert: "nein" }]);
    expect(await paritaet("verf")).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
  });

  it("② une valeur inconnue : erreur nommée, le KV passe, les autres jours entrent", async () => {
    await kv("state:verf", { vp1: { "2026-11-02": "nein", "2026-11-05": "vielleicht" }, vp2: { "2026-11-02": "ja" } });
    expect((await eins("select value from public.app_state where key = 'state:verf'")).value).toContain("vielleicht");
    expect(await fehlerVon("verf")).toEqual([expect.stringContaining("valeur inconnue « vielleicht »")]);
    expect((await q("select tag::text from public.ma_verfuegbarkeit where daten is not null order by 1")).map((r) => r.tag))
      .toEqual(["2026-11-02", "2026-11-02"]);
    expect(await paritaet("verf")).toMatchObject({ fehlt: 1 });
  });
});

describe("Korrektur · bareme", () => {
  it("③ les sept stratégies de STRATEGIE (einsatzsteuerung/logic.js) entrent", async () => {
    const src = fs.readFileSync("src/modules/einsatzsteuerung/logic.js", "utf8");
    const block = src.slice(src.indexOf("export const STRATEGIE = {"), src.indexOf("};", src.indexOf("export const STRATEGIE = {")));
    const code = [...block.matchAll(/^\s+[A-Z_]+: "([a-z_]+)"/gm)].map((m) => m[1]);
    expect(code).toHaveLength(7);
    const enumWerte = (await eins("select enum_range(null::public.barem_strategie)::text[] w")).w;
    expect([...enumWerte].sort()).toEqual([...code].sort());

    await schalter("bareme");
    await kv("state:bareme", { historie: code.map((s, i) => ({ abIso: `2026-11-0${i + 1}`, wer: "A", strategie: s, baremId: "b" + i })) });
    expect(await fehlerVon("bareme")).toEqual([]);
    expect((await q("select strategie::text s from public.bareme where daten is not null order by 1")).map((r) => r.s))
      .toEqual([...code].sort());
    expect(await paritaet("bareme")).toMatchObject({ kv: 7, tabelle: 7, fehlt: 0, abweichend: 0 });
  });
});

describe("Korrektur · dokumentationen", () => {
  const eintrag = (id, extra) => ({ id, nummer: id.replace(/-v\d+$/, ""), version: 1, schluesselLinie: "el|monat|" + id,
    abteilungId: "einsatzleitung", art: "monat", schluessel: "2026-10", fingerprint: "f-" + id, ...extra });
  it("④ vorlaeufig | endgueltig | absent entrent ; un autre stand est une erreur nommée", async () => {
    await schalter("dokumentationen");
    await kv("state:dokumentationen", { eintraege: [
      eintrag("DOK-2026-EL-0101-v1", { stand: "vorlaeufig" }),
      eintrag("DOK-2026-EL-0102-v1", { stand: "endgueltig" }),
      eintrag("DOK-2026-EL-0103-v1", {}),
      eintrag("DOK-2026-EL-0104-v1", { stand: "archiviert" }),
    ] });
    expect((await q("select kv_id, stand from public.dokumentationen where daten is not null order by 1")))
      .toEqual([
        { kv_id: "DOK-2026-EL-0101-v1", stand: "vorlaeufig" },
        { kv_id: "DOK-2026-EL-0102-v1", stand: "endgueltig" },
        { kv_id: "DOK-2026-EL-0103-v1", stand: "vorlaeufig" },
      ]);
    expect(await fehlerVon("dokumentationen")).toEqual([expect.stringContaining("stand inconnu « archiviert »")]);
  });
});
