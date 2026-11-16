// ============================================================
//  FIX Spiegel kaskaden (29.10.2026, K3-STORAGE, #36 6491325710).
//  Staging : kv_spiegel_fehler kaskaden = 21 (23505 kaskaden_offen_unik),
//  eine Absicht, je eine Schreibung des Journals. Der Ablauf hier ist der von
//  Staging : dieselbe Geste (gleiche id) dreimal, das Journal so geordnet wie
//  `beschneiden` (src/lib/kaskade-journal.js) es schreibt : offene vorne,
//  geschlossene nach beendetAm.
//   ① OHNE den Fix (alle Migrationen bis 3.5.5) : das Schliessen der zweiten
//     Absicht kommt nie an, sie bleibt in der Tabelle offen, die dritte faellt
//     auf kaskaden_offen_unik, bei JEDER weiteren Schreibung erneut ;
//   ② der Fix eingespielt : die naechste Schreibung heilt (die haengende
//     Zeile schliesst, die dritte Absicht wird offen gespiegelt), danach
//     0 neue Fehler, Paritaet fehlt 0 / abweichend 0 / offen_ohne_kv 0 ;
//   ③ ein frischer Ablauf mit dem Fix : 0 Fehler von Anfang an ;
//   ④ material : nicht_gespiegelt ist ein Zaehler der Listen, die der alte
//     Inventar-Spiegel nicht traegt ; die Form (material_kv_eintraege) traegt
//     sie alle, kv_lese_paritaet abweichend 0. Kein Fehler.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const FIX = "20261031020000_fix_kvs_kaskaden_alle_eintraege.sql";
let db;
let v = 6000;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const journal = async (liste) => {
  v += 1;
  await db.query(`insert into public.app_state (key, value, version) values ('state:kaskade_journal', $1, $2)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify(liste), v]);
};
const fehler = async () => (await eins("select count(*)::int n from public.kv_spiegel_fehler where domaene = 'kaskaden'")).n;
const offen = async (id) => (await q("select source_key from public.kaskaden where kaskade_id = $1 and offen order by source_key", [id])).map((z) => z.source_key);
const paritaet = async () => (await eins("select public.kvs_kaskaden_paritaet() p")).p;

const T = (min) => `2026-10-29T02:${String(min).padStart(2, "0")}:00.000Z`;
const absicht = (id, beg, ende = null) => ({ id, art: "baustelle_geloescht", wer: "Probe", drole: null, grund: null,
  ziele: [id.split(":")[1]], zweige: ["a"], erledigt: ende ? { a: { am: ende } } : {}, fehler: {},
  offen: !ende, versuche: 1, begonnenAm: beg, letzterVersuchAm: beg, ...(ende ? { beendetAm: ende } : {}),
  wiederaufnahmen: 0, letzteWiederaufnahmeAm: null, details: null });
/** Wie `beschneiden` : offene vorne, geschlossene nach beendetAm. */
const ordnen = (liste) => [...liste.filter((e) => e.offen),
  ...liste.filter((e) => !e.offen).sort((a, b) => Date.parse(a.beendetAm) - Date.parse(b.beendetAm))];

/** Der Ablauf von Staging, fuer eine id : drei Oeffnungen, zwei Schliessungen. */
async function ablauf(id, basis) {
  const a1 = absicht(id, T(basis)), z1 = absicht(id, T(basis), T(basis + 1));
  const a2 = absicht(id, T(basis + 2)), z2 = absicht(id, T(basis + 2), T(basis + 3));
  const a3 = absicht(id, T(basis + 4));
  await journal(ordnen([a1]));
  await journal(ordnen([z1]));
  await journal(ordnen([a2, z1]));
  await journal(ordnen([z1, z2]));
  await journal(ordnen([a3, z1, z2]));
  return { a3, z1, z2 };
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f !== FIX) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"kaskaden":"an","material":"an"}'::jsonb)
    on conflict (key) do update set value = excluded.value`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Spiegel kaskaden : dieselbe id mehrfach im Journal", () => {
  let stand;
  it("① ohne Fix : die zweite Absicht bleibt offen, die dritte faellt auf kaskaden_offen_unik, bei jeder Schreibung", async () => {
    expect(migrationsListe()).toContain(FIX);
    stand = await ablauf("baustelle_geloescht:x", 0);
    expect(await offen("baustelle_geloescht:x")).toEqual([`kv:baustelle_geloescht:x|${T(2)}`]);   // die geschlossene, die haengt
    const n = await fehler();
    expect(n).toBe(1);
    const z = await eins("select sqlstate, meldung from public.kv_spiegel_fehler where domaene = 'kaskaden' order by id desc limit 1");
    expect(z.sqlstate).toBe("23505");
    expect(z.meldung).toMatch(/kaskaden_offen_unik/);
    await journal(ordnen([{ ...stand.a3, versuche: 2 }, stand.z1, stand.z2]));   // jede weitere Schreibung : derselbe Fehler
    expect(await fehler()).toBe(2);
  });

  it("② Fix eingespielt : die naechste Schreibung heilt, danach 0 neue Fehler", async () => {
    await spielen(db, FIX);
    await journal(ordnen([{ ...stand.a3, versuche: 3 }, stand.z1, stand.z2]));
    expect(await fehler()).toBe(2);                                  // nichts Neues
    expect(await offen("baustelle_geloescht:x")).toEqual([`kv:baustelle_geloescht:x|${T(4)}`]);
    const zu = await eins("select offen, beendet_am from public.kaskaden where source_key = $1", [`kv:baustelle_geloescht:x|${T(2)}`]);
    expect(zu.offen).toBe(false);
    expect(new Date(zu.beendet_am).toISOString()).toBe(T(3));        // das Schliessen aus dem KV, nicht erfunden
    const z3 = absicht("baustelle_geloescht:x", T(4), T(5));
    await journal(ordnen([stand.z1, stand.z2, z3]));
    expect(await offen("baustelle_geloescht:x")).toEqual([]);
    expect(await fehler()).toBe(2);
    expect(await paritaet()).toMatchObject({ kv: 3, tabelle: 3, fehlt: 0, abweichend: 0, offen_ohne_kv: 0, ueberzaehlig_historie: 0 });
  });

  it("③ frischer Ablauf mit dem Fix : 0 Fehler von Anfang an, nichts geloescht", async () => {
    const vor = await fehler();
    const zeilenVor = (await eins("select count(*)::int n from public.kaskaden")).n;
    await ablauf("baustelle_geloescht:y", 20);
    expect(await fehler()).toBe(vor);
    expect(await offen("baustelle_geloescht:y")).toEqual([`kv:baustelle_geloescht:y|${T(24)}`]);
    expect((await eins("select count(*)::int n from public.kaskaden")).n).toBe(zeilenVor + 3);
    // das Journal vergisst eine geschlossene (Archivgrenze) : die Zeile bleibt (Historie)
    await journal(ordnen([absicht("baustelle_geloescht:y", T(24))]));
    expect((await eins("select count(*)::int n from public.kaskaden")).n).toBe(zeilenVor + 3);
    expect(await fehler()).toBe(vor);
  });

  it("④ material : nicht_gespiegelt zaehlt nur, die Form traegt alle Listen, kein Fehler", async () => {
    const liste = (p, n) => Array.from({ length: n }, (_, i) => ({ id: `${p}${i}`, menge: i }));
    const wert = { inventar: liste("i", 3), audit: liste("a", 5), bewegungen: liste("b", 4), rueckgaben: liste("r", 2),
      verbrauch: [], nichtErhalten: [] };
    await db.query(`insert into public.app_state (key, value, version) values ('state:material', $1, 610)
      on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify(wert)]);
    const p = (await eins("select public.kvs_material_paritaet() p")).p;
    expect(p).toMatchObject({ kv: 3, tabelle: 3, fehlt: 0, abweichend: 0, fehler_24h: 0,
      nicht_gespiegelt: { audit: 5, bewegungen: 4, rueckgaben: 2, verbrauch: 0, nichtErhalten: 0 } });
    const teile = Object.fromEntries((await q("select teil, count(*)::int n from public.material_kv_eintraege where quelle = 'state:material' group by 1"))
      .map((z) => [z.teil, z.n]));
    expect(teile).toMatchObject({ inventar: 3, audit: 5, bewegungen: 4, rueckgaben: 2 });
    const lp = (await eins("select public.kv_lese_paritaet('material', false) p")).p;
    expect(lp).toMatchObject({ abweichend: 0, unlesbar: 0 });   // die Form selbst (trg_96) baut erst der Lese-Schalter ; Staging : form_fehlt 0
    expect((await eins("select count(*)::int n from public.kv_spiegel_fehler where domaene = 'material'")).n).toBe(0);
  });
});
